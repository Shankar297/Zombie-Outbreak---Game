import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { useArcheryStore } from '../store/useArcheryStore';
import { ARCHERY_LEVELS } from '../engine/levelConfigs';
import { simulateArrowTrajectory, TARGET_RADIUS, type ArrowFlightPoint } from '../engine/physics';
import { archeryAudio } from '../engine/audioManager';

interface ArcheryCanvasProps {
  onHit: (score: number, isBullseye: boolean) => void;
}

export const ArcheryCanvas: React.FC<ArcheryCanvasProps> = ({ onHit }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const currentLevelIndex = useArcheryStore((s) => s.currentLevel);
  const status = useArcheryStore((s) => s.status);
  const setStatus = useArcheryStore((s) => s.setStatus);
  const windSpeed = useArcheryStore((s) => s.windSpeed);
  const windAngle = useArcheryStore((s) => s.windAngle);
  const recordHit = useArcheryStore((s) => s.recordHit);
  const setAimOffset = useArcheryStore((s) => s.setAimOffset);
  const setPullAmount = useArcheryStore((s) => s.setPullAmount);

  const levelConfig = ARCHERY_LEVELS.find((l) => l.id === currentLevelIndex) || ARCHERY_LEVELS[0];
  const targetDistance = levelConfig.distanceMeters;

  // Touch / Drag aiming state refs
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const aimOffsetRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const pullRef = useRef<number>(0);

  // Three.js Scene refs
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);

  // Mesh refs
  const bowGroupRef = useRef<THREE.Group | null>(null);
  const bowStringRef = useRef<THREE.Line | null>(null);
  const arrowInHandRef = useRef<THREE.Group | null>(null);
  const targetGroupRef = useRef<THREE.Group | null>(null);
  const flyingArrowRef = useRef<THREE.Group | null>(null);
  const stuckArrowsGroupRef = useRef<THREE.Group | null>(null);
  const trajectoryLineRef = useRef<THREE.Line | null>(null);
  const aimPointerConeRef = useRef<THREE.Mesh | null>(null);
  const trajectoryBeadsGroupRef = useRef<THREE.Group | null>(null);

  // Flight animation state
  const flightPointsRef = useRef<ArrowFlightPoint[]>([]);
  const flightProgressRef = useRef<number>(0);
  const isAnimatingFlightRef = useRef<boolean>(false);

  // Target movement
  const targetTimeRef = useRef<number>(0);

  // Helper: Create Target Canvas Texture
  const createTargetTexture = (): THREE.CanvasTexture => {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    const cx = 512;
    const cy = 512;
    const maxR = 480;
    const ringR = maxR / 10;

    const colors = [
      '#ffffff', '#ffffff', // 1, 2 White
      '#18181b', '#18181b', // 3, 4 Black
      '#3b82f6', '#3b82f6', // 5, 6 Blue
      '#ef4444', '#ef4444', // 7, 8 Red
      '#facc15', '#facc15', // 9, 10 Yellow
    ];

    // Background straw texture pattern
    ctx.fillStyle = '#d97706';
    ctx.fillRect(0, 0, 1024, 1024);

    for (let i = 0; i < 10; i++) {
      const r = maxR - i * ringR;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = colors[i];
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#00000033';
      ctx.stroke();
    }

    // Inner X crosshair
    ctx.beginPath();
    ctx.arc(cx, cy, ringR * 0.4, 0, Math.PI * 2);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#00000077';
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 15, cy);
    ctx.lineTo(cx + 15, cy);
    ctx.moveTo(cx, cy - 15);
    ctx.lineTo(cx, cy + 15);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#00000077';
    ctx.stroke();

    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
  };

  // Helper: Build High-Detail Bow Mesh
  const createBowMesh = (): THREE.Group => {
    const group = new THREE.Group();

    // Riser (Center Handle)
    const riserGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.45, 16);
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.9,
      roughness: 0.2,
    });
    const riser = new THREE.Mesh(riserGeo, goldMat);
    group.add(riser);

    // Leather Grip
    const gripGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.18, 16);
    const leatherMat = new THREE.MeshStandardMaterial({ color: 0x27272a, roughness: 0.9 });
    const grip = new THREE.Mesh(gripGeo, leatherMat);
    group.add(grip);

    // Sight Scope Ring & Pin (Positioned at x = -0.1, y = 0.12)
    const sightRingGeo = new THREE.TorusGeometry(0.05, 0.008, 12, 32);
    const sightRing = new THREE.Mesh(sightRingGeo, goldMat);
    sightRing.position.set(-0.1, 0.12, -0.05);
    sightRing.rotation.y = Math.PI / 2;
    group.add(sightRing);

    const pinGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.05, 8);
    const pinMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
    const pin = new THREE.Mesh(pinGeo, pinMat);
    pin.position.set(-0.1, 0.12, -0.05);
    group.add(pin);

    // Upper Limb
    const upperCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.22, 0),
      new THREE.Vector3(0, 0.55, -0.1),
      new THREE.Vector3(0, 0.9, -0.25),
    ]);
    const upperGeo = new THREE.TubeGeometry(upperCurve, 20, 0.02, 10, false);
    const limbMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.2 });
    const upperLimb = new THREE.Mesh(upperGeo, limbMat);
    group.add(upperLimb);

    // Lower Limb
    const lowerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.22, 0),
      new THREE.Vector3(0, -0.55, -0.1),
      new THREE.Vector3(0, -0.9, -0.25),
    ]);
    const lowerGeo = new THREE.TubeGeometry(lowerCurve, 20, 0.02, 10, false);
    const lowerLimb = new THREE.Mesh(lowerGeo, limbMat);
    group.add(lowerLimb);

    // Archer Arm / Hand Holding Bow Grip
    const armGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.7, 12);
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.6 });
    const arm = new THREE.Mesh(armGeo, skinMat);
    arm.position.set(0.1, -0.35, 0.2);
    arm.rotation.z = -0.3;
    arm.rotation.x = 0.4;
    group.add(arm);

    // Bowstring Line
    const stringPoints = [
      new THREE.Vector3(0, 0.9, -0.25),
      new THREE.Vector3(0, 0, 0), // Nock point pulled back
      new THREE.Vector3(0, -0.9, -0.25),
    ];
    const stringGeo = new THREE.BufferGeometry().setFromPoints(stringPoints);
    const stringMat = new THREE.LineBasicMaterial({ color: 0xffffff, linewidth: 3 });
    const bowString = new THREE.Line(stringGeo, stringMat);
    bowStringRef.current = bowString;
    group.add(bowString);

    return group;
  };

  // Helper: Create Thick, Highly Visible Arrow Mesh
  const createArrowMesh = (): THREE.Group => {
    const arrow = new THREE.Group();

    // Arrow Shaft (Thick 0.014m cylinder, 0.85m long)
    const shaftGeo = new THREE.CylinderGeometry(0.014, 0.014, 0.85, 16);
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xd97706, // Golden wood finish shaft
      roughness: 0.3,
      metalness: 0.2,
    });
    const shaft = new THREE.Mesh(shaftGeo, shaftMat);
    shaft.rotation.x = Math.PI / 2;
    arrow.add(shaft);

    // Metallic Silver Arrow Tip
    const tipGeo = new THREE.ConeGeometry(0.022, 0.1, 16);
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.95, roughness: 0.1 });
    const tip = new THREE.Mesh(tipGeo, tipMat);
    tip.rotation.x = -Math.PI / 2;
    tip.position.z = -0.45; // Front tip pointing forward
    arrow.add(tip);

    // Large Vibrant Red & Yellow Fletching (Feathers)
    const featherGeo = new THREE.BoxGeometry(0.004, 0.06, 0.16);
    const featherMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.5 });
    for (let i = 0; i < 3; i++) {
      const f = new THREE.Mesh(featherGeo, featherMat);
      f.rotation.z = (i * Math.PI * 2) / 3;
      f.position.z = 0.35; // Back fletching
      arrow.add(f);
    }

    return arrow;
  };

  // Helper: Create Target Stand Assembly
  const createTargetStand = (): THREE.Group => {
    const group = new THREE.Group();

    // Target Disc Mesh
    const discGeo = new THREE.CylinderGeometry(TARGET_RADIUS, TARGET_RADIUS, 0.12, 48);
    const targetTex = createTargetTexture();
    const materials = [
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }), // sides
      new THREE.MeshStandardMaterial({ map: targetTex, roughness: 0.4 }), // front
      new THREE.MeshStandardMaterial({ color: 0x78350f, roughness: 0.9 }), // back
    ];
    const disc = new THREE.Mesh(discGeo, materials);
    disc.rotation.x = Math.PI / 2;
    disc.position.y = 1.6; // Eye height center
    group.add(disc);

    // Wooden Tripod Legs
    const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8);
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x451a03, roughness: 0.8 });

    const leg1 = new THREE.Mesh(legGeo, woodMat);
    leg1.position.set(-0.5, 0.9, -0.3);
    leg1.rotation.z = 0.3;
    leg1.rotation.x = -0.2;
    group.add(leg1);

    const leg2 = new THREE.Mesh(legGeo, woodMat);
    leg2.position.set(0.5, 0.9, -0.3);
    leg2.rotation.z = -0.3;
    leg2.rotation.x = -0.2;
    group.add(leg2);

    const leg3 = new THREE.Mesh(legGeo, woodMat);
    leg3.position.set(0, 0.9, 0.5);
    leg3.rotation.x = 0.35;
    group.add(leg3);

    return group;
  };

  // Helper: Create Environment (Terrain & Palm Trees)
  const createEnvironment = (scene: THREE.Scene) => {
    // Terrain Ground
    const groundGeo = new THREE.PlaneGeometry(120, 200, 32, 32);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x15803d, // Lush green grass
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -40;
    ground.receiveShadow = true;
    scene.add(ground);

    // Pathway
    const pathGeo = new THREE.PlaneGeometry(4, 100);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.9 });
    const path = new THREE.Mesh(pathGeo, pathMat);
    path.rotation.x = -Math.PI / 2;
    path.position.set(0, 0.01, -40);
    scene.add(path);

    // Palm Trees along range sides
    const treeTrunkGeo = new THREE.CylinderGeometry(0.15, 0.25, 6, 10);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x78350f });
    const leafGeo = new THREE.ConeGeometry(2.2, 0.8, 6);
    const leafMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.6 });

    for (let i = 0; i < 16; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      const zPos = -i * 6 - 5;
      const xPos = side * (5 + Math.random() * 3);

      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(treeTrunkGeo, trunkMat);
      trunk.position.y = 3;
      tree.add(trunk);

      const crown = new THREE.Mesh(leafGeo, leafMat);
      crown.position.y = 5.8;
      tree.add(crown);

      tree.position.set(xPos, 0, zPos);
      scene.add(tree);
    }
  };

  // Main Scene Setup
  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x38bdf8); // Sky blue
    scene.fog = new THREE.FogExp2(0x38bdf8, 0.008);
    sceneRef.current = scene;

    // Camera focused forward on target
    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 300);
    camera.position.set(0, 1.6, 0.5); // First person height
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.2);
    sunLight.position.set(20, 40, 20);
    sunLight.castShadow = true;
    scene.add(sunLight);

    // Add Environment & Props
    createEnvironment(scene);

    // Target Stand
    const targetGroup = createTargetStand();
    targetGroup.position.set(0, 0, -targetDistance);
    scene.add(targetGroup);
    targetGroupRef.current = targetGroup;

    // Stuck Arrows Group
    const stuckGroup = new THREE.Group();
    targetGroup.add(stuckGroup);
    stuckArrowsGroupRef.current = stuckGroup;

    // First Person Bow & Arrow Positioned in View
    const bowGroup = createBowMesh();
    bowGroup.position.set(0.2, -0.15, -0.55); // Right side stance
    camera.add(bowGroup);
    bowGroupRef.current = bowGroup;

    // Arrow aligned through sight scope ring at x=-0.1, y=0.12
    const arrowInHand = createArrowMesh();
    arrowInHand.position.set(-0.1, 0.12, -0.1);
    bowGroup.add(arrowInHand);
    arrowInHandRef.current = arrowInHand;

    // 3D Trajectory Guidance Arc Line
    const dummyPoints = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0, -1)];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(dummyPoints);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0xfacc15, // Bright yellow guide arc line
      linewidth: 4,
      transparent: true,
      opacity: 0, // Hidden until dragging
    });
    const trajLine = new THREE.Line(lineGeo, lineMat);
    scene.add(trajLine);
    trajectoryLineRef.current = trajLine;

    // 3D Forward Landing Arrow Pointer Cone Mesh
    const coneGeo = new THREE.ConeGeometry(0.14, 0.45, 16);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0,
    });
    const aimCone = new THREE.Mesh(coneGeo, coneMat);
    scene.add(aimCone);
    aimPointerConeRef.current = aimCone;

    // Trajectory Glowing Beads Group
    const beadsGroup = new THREE.Group();
    const sphereGeo = new THREE.SphereGeometry(0.08, 12, 12);
    const sphereMat = new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0 });

    for (let i = 0; i < 8; i++) {
      const bead = new THREE.Mesh(sphereGeo, sphereMat);
      beadsGroup.add(bead);
    }
    scene.add(beadsGroup);
    trajectoryBeadsGroupRef.current = beadsGroup;

    scene.add(camera);

    // Resize Handler
    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId: number;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);

      // Target horizontal movement if level is moving
      if (levelConfig.isMoving && targetGroupRef.current) {
        targetTimeRef.current += 0.016;
        const speed = levelConfig.moveSpeed || 1.5;
        const range = levelConfig.moveRange || 3.0;
        targetGroupRef.current.position.x = Math.sin(targetTimeRef.current * speed) * range;
      }

      // Pulse 3D Landing Cone
      if (aimPointerConeRef.current && (aimPointerConeRef.current.material as THREE.MeshBasicMaterial).opacity > 0) {
        aimPointerConeRef.current.rotation.y += 0.03;
      }

      // Flying Arrow Animation
      if (isAnimatingFlightRef.current && flyingArrowRef.current && cameraRef.current) {
        flightProgressRef.current += 0.04;
        const points = flightPointsRef.current;
        const index = Math.floor(flightProgressRef.current * points.length);

        if (index < points.length) {
          const pt = points[index];
          flyingArrowRef.current.position.copy(pt.position);
          flyingArrowRef.current.rotation.copy(pt.rotation);

          // Follow Camera
          cameraRef.current.position.copy(pt.position).add(new THREE.Vector3(0, 0.4, 1.2));
          cameraRef.current.lookAt(pt.position);
        } else {
          // Flight ended
          isAnimatingFlightRef.current = false;
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      if (renderer.domElement && containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, [currentLevelIndex, targetDistance]);

  // Update 3D Trajectory Guidance Arc Line & 3D Forward Pointer Arrow while dragging
  const updateTrajectoryArc = () => {
    if (!trajectoryLineRef.current || !cameraRef.current) return;

    const launchSpeed = 45 + pullRef.current * 20;
    const startPos = new THREE.Vector3(0, 1.5, -0.4);

    const aimDir = new THREE.Vector3(0, 0, -1);
    aimDir.applyEuler(cameraRef.current.rotation);

    const targetPos = targetGroupRef.current
      ? targetGroupRef.current.position.clone().add(new THREE.Vector3(0, 1.6, 0))
      : new THREE.Vector3(0, 1.6, -targetDistance);

    const windAngleRad = (windAngle * Math.PI) / 180;

    const { trajectory, hitResult } = simulateArrowTrajectory(
      startPos,
      aimDir,
      launchSpeed,
      windSpeed,
      windAngleRad,
      targetPos,
      TARGET_RADIUS,
      2.0,
      0.04
    );

    const points3D = trajectory.map((pt) => pt.position);
    trajectoryLineRef.current.geometry.dispose();
    trajectoryLineRef.current.geometry = new THREE.BufferGeometry().setFromPoints(points3D);

    const lineMat = trajectoryLineRef.current.material as THREE.LineBasicMaterial;
    lineMat.opacity = 0.9;

    // Position 3D Forward Arrow Pointer Cone over exact predicted target hit location!
    if (aimPointerConeRef.current && hitResult.hitPosition) {
      aimPointerConeRef.current.position.copy(hitResult.hitPosition).add(new THREE.Vector3(0, 0.35, 0.05));
      aimPointerConeRef.current.rotation.x = Math.PI; // Cone pointing down at hit spot
      const coneMat = aimPointerConeRef.current.material as THREE.MeshBasicMaterial;
      coneMat.opacity = 0.95;
    }

    // Position Glowing Beads along trajectory
    if (trajectoryBeadsGroupRef.current) {
      const beads = trajectoryBeadsGroupRef.current.children as THREE.Mesh[];
      const step = Math.max(1, Math.floor(points3D.length / beads.length));
      beads.forEach((bead, i) => {
        const ptIdx = Math.min(i * step, points3D.length - 1);
        bead.position.copy(points3D[ptIdx]);
        const bMat = bead.material as THREE.MeshBasicMaterial;
        bMat.opacity = 0.8;
      });
    }
  };

  const hideTrajectoryArc = () => {
    if (trajectoryLineRef.current) {
      (trajectoryLineRef.current.material as THREE.LineBasicMaterial).opacity = 0;
    }
    if (aimPointerConeRef.current) {
      (aimPointerConeRef.current.material as THREE.MeshBasicMaterial).opacity = 0;
    }
    if (trajectoryBeadsGroupRef.current) {
      trajectoryBeadsGroupRef.current.children.forEach((b) => {
        ((b as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0;
      });
    }
  };

  // Handle Touch/Mouse Aiming & Shooting Controls
  const handlePointerDown = (e: React.PointerEvent) => {
    if (status !== 'PLAYING' && status !== 'AIMING') return;
    isDraggingRef.current = true;
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    setStatus('AIMING');
    archeryAudio.playDrawSound();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !bowGroupRef.current || !arrowInHandRef.current) return;

    // Calculate drag offsets
    const dx = (e.clientX - dragStartRef.current.x) / window.innerWidth;
    const dy = (e.clientY - dragStartRef.current.y) / window.innerHeight;

    // Tight limit on aim angles so camera never spins 180 degrees!
    const clampedX = Math.max(-0.15, Math.min(0.15, dx * 0.4));
    const clampedY = Math.max(-0.12, Math.min(0.12, -dy * 0.4));

    aimOffsetRef.current = { x: clampedX, y: clampedY };
    setAimOffset(aimOffsetRef.current);

    // Pull distance calculation
    const dist = Math.sqrt(dx * dx + dy * dy);
    pullRef.current = Math.min(1.0, dist * 3.0 + 0.35);
    setPullAmount(pullRef.current);

    // Animate bow string pull & arrow position
    if (bowStringRef.current && arrowInHandRef.current) {
      const pullDist = pullRef.current * 0.3;
      
      // Arrow pulls back visibly along Z towards player's shoulder while tip stays pointing at target!
      arrowInHandRef.current.position.z = -0.1 + pullDist;

      // Update bowstring vertex
      const positions = bowStringRef.current.geometry.attributes.position;
      positions.setXYZ(1, 0, 0, pullDist); // pull back point
      positions.needsUpdate = true;
    }

    // Steady precision camera orientation locked facing target
    if (cameraRef.current) {
      cameraRef.current.rotation.y = -clampedX;
      cameraRef.current.rotation.x = clampedY;
      cameraRef.current.fov = 55 - pullRef.current * 18; // Smooth zoom into scope
      cameraRef.current.updateProjectionMatrix();
    }

    // Update 3D visual arc trajectory & forward pointer arrow
    updateTrajectoryArc();
  };

  const handlePointerUp = () => {
    if (!isDraggingRef.current || !sceneRef.current || !cameraRef.current) return;
    isDraggingRef.current = false;
    setStatus('FLYING');

    hideTrajectoryArc();
    archeryAudio.playReleaseSound();

    // Hide held arrow and reset camera FOV
    if (arrowInHandRef.current) arrowInHandRef.current.visible = false;
    if (cameraRef.current) {
      cameraRef.current.fov = 55;
      cameraRef.current.updateProjectionMatrix();
    }

    // Launch arrow simulation
    const launchSpeed = 45 + pullRef.current * 20; // 45 to 65 m/s
    const startPos = new THREE.Vector3(0, 1.5, -0.4);

    // Aim direction vector from camera orientation
    const aimDir = new THREE.Vector3(0, 0, -1);
    aimDir.applyEuler(cameraRef.current.rotation);

    const targetCenterPos = targetGroupRef.current
      ? targetGroupRef.current.position.clone().add(new THREE.Vector3(0, 1.6, 0))
      : new THREE.Vector3(0, 1.6, -targetDistance);

    const windAngleRad = (windAngle * Math.PI) / 180;

    const { trajectory, hitResult } = simulateArrowTrajectory(
      startPos,
      aimDir,
      launchSpeed,
      windSpeed,
      windAngleRad,
      targetCenterPos,
      TARGET_RADIUS
    );

    // Create 3D Flying Arrow
    const flyingArrow = createArrowMesh();
    sceneRef.current.add(flyingArrow);
    flyingArrowRef.current = flyingArrow;

    flightPointsRef.current = trajectory;
    flightProgressRef.current = 0;
    isAnimatingFlightRef.current = true;

    // Finish shot after trajectory ends
    setTimeout(() => {
      isAnimatingFlightRef.current = false;
      if (flyingArrowRef.current && sceneRef.current) {
        sceneRef.current.remove(flyingArrowRef.current);
      }

      // Add permanent stuck arrow on target face if hit
      if (hitResult.hitTarget && stuckArrowsGroupRef.current) {
        const stuckArrow = createArrowMesh();
        stuckArrow.position.set(hitResult.localHitPos.x, hitResult.localHitPos.y, 0.05);
        stuckArrow.rotation.x = Math.PI / 2;
        stuckArrowsGroupRef.current.add(stuckArrow);
      }

      // CINEMATIC TARGET IMPACT CLOSE-UP CAMERA
      // Position camera directly in front of target face (1.8 meters away) facing target
      if (cameraRef.current && targetGroupRef.current) {
        const tgtPos = targetGroupRef.current.position;
        cameraRef.current.position.set(tgtPos.x, 1.6, tgtPos.z + 1.8);
        cameraRef.current.lookAt(tgtPos.x, 1.6, tgtPos.z);
      }

      if (arrowInHandRef.current) arrowInHandRef.current.visible = true;

      archeryAudio.playHitTarget(hitResult.score);

      recordHit({
        score: hitResult.score,
        x: hitResult.localHitPos.x,
        y: hitResult.localHitPos.y,
        isBullseye: hitResult.isBullseye,
        distanceFromCenter: hitResult.distanceFromCenter,
      });

      onHit(hitResult.score, hitResult.isBullseye);

      // Hold target close-up view for 2 seconds, then reset camera to archer position
      setTimeout(() => {
        if (cameraRef.current) {
          cameraRef.current.position.set(0, 1.6, 0.5);
          cameraRef.current.rotation.set(0, 0, 0);
        }
      }, 2000);
    }, trajectory.length * 16 + 200);
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="w-full h-full relative cursor-crosshair touch-none select-none"
    />
  );
};
