import type {
  PlayerState,
  Zombie,
  Bullet,
  Particle,
  Weapon,
  LevelData,
  ExplosiveBarrel,
  ItemDrop,
} from './types';
import { createZombie, updateZombieAI } from './zombies';
import { playTap, playSuccess, playError } from '../../utils/audio';
import { defaultEnv, defaultShooter, zombieAssets, getProcessedVideoFrame, getProcessedImageFrame } from './assets';
import type { AssetMeta } from './assets';

export class ZombieGameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  level: LevelData;

  selectedEnv: AssetMeta;
  selectedShooter: AssetMeta;

  player: PlayerState;
  weapons: Weapon[];
  currentWeaponIdx: number = 0; // Default Bazooka

  zombies: Zombie[] = [];
  bullets: Bullet[] = [];
  particles: Particle[] = [];
  barrels: ExplosiveBarrel[] = [];
  drops: ItemDrop[] = [];

  keys: Record<string, boolean> = {};
  mousePos: { x: number; y: number } = { x: 0, y: 0 };
  isMouseDown: boolean = false;
  touchAimVector: { x: number; y: number } | null = null;
  touchMoveVector: { x: number; y: number } | null = null;

  camera: { x: number; y: number } = { x: 0, y: 0 };
  fireCooldown: number = 0;
  reloadTimer: number = 0;
  isReloading: boolean = false;

  waveTimer: number = 0;
  spawnTimer: number = 0;
  animTime: number = 0;
  groundY: number = 0;

  onGameOver: (score: number, kills: number) => void;
  onVictory: (score: number, kills: number) => void;
  onHUDUpdate: () => void;

  constructor(
    canvas: HTMLCanvasElement,
    level: LevelData,
    weapons: Weapon[],
    selectedEnv: AssetMeta = defaultEnv,
    selectedShooter: AssetMeta = defaultShooter,
    onGameOver: (score: number, kills: number) => void,
    onVictory: (score: number, kills: number) => void,
    onHUDUpdate: () => void
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.level = level;
    this.weapons = weapons;
    this.selectedEnv = selectedEnv;
    this.selectedShooter = selectedShooter;
    this.onGameOver = onGameOver;
    this.onVictory = onVictory;
    this.onHUDUpdate = onHUDUpdate;

    this.groundY = canvas.height - 110;

    // Position Shooter on LEFT side
    this.player = {
      x: 230,
      y: this.groundY,
      vx: 0,
      vy: 0,
      facing: 'right',
      animFrame: 0,
      hp: 100,
      maxHp: 100,
      speed: 4.8,
      dashCooldown: 0,
      dashTimer: 0,
      isDashing: false,
      score: 0,
      kills: 0,
      comboCount: 0,
      comboTimer: 0,
    };

    this.barrels = JSON.parse(JSON.stringify(level.barrels));
    this.drops = JSON.parse(JSON.stringify(level.drops));
  }

  getCurrentWeapon(): Weapon {
    return this.weapons[this.currentWeaponIdx];
  }

  switchWeapon(idx: number) {
    if (idx >= 0 && idx < this.weapons.length) {
      this.currentWeaponIdx = idx;
      this.isReloading = false;
      this.reloadTimer = 0;
      playTap();
      this.onHUDUpdate();
    }
  }

  reloadCurrentWeapon() {
    const w = this.getCurrentWeapon();
    if (w.ammoMax === Infinity) return;
    if (w.currentAmmo < w.ammoMax && w.totalReserve > 0 && !this.isReloading) {
      this.isReloading = true;
      this.reloadTimer = w.reloadTime;
      this.onHUDUpdate();
    }
  }

  dash() {
    if (this.player.dashCooldown <= 0 && !this.player.isDashing) {
      this.player.isDashing = true;
      this.player.dashTimer = 0.25;
      this.player.dashCooldown = 1.8;
      playTap();

      for (let i = 0; i < 12; i++) {
        this.particles.push({
          x: this.player.x,
          y: this.groundY - 70,
          vx: (Math.random() - 0.5) * 6,
          vy: (Math.random() - 0.5) * 4,
          radius: Math.random() * 5 + 2,
          color: '#38bdf8',
          alpha: 0.8,
          decay: 0.08,
        });
      }
    }
  }

  shoot() {
    const weapon = this.getCurrentWeapon();
    if (this.fireCooldown > 0 || this.isReloading) return;

    if (weapon.ammoMax !== Infinity && weapon.currentAmmo <= 0) {
      playError();
      this.reloadCurrentWeapon();
      return;
    }

    this.fireCooldown = 1 / weapon.fireRate;
    if (weapon.ammoMax !== Infinity) {
      weapon.currentAmmo -= 1;
    }

    playTap();

    const spawnX = this.player.x + 65;
    const spawnY = this.groundY - 110;

    if (weapon.type === 'katana') {
      for (let i = 0; i < 8; i++) {
        this.particles.push({
          x: spawnX + i * 8,
          y: spawnY + (Math.random() - 0.5) * 40,
          vx: 10,
          vy: (Math.random() - 0.5) * 4,
          radius: 3.5,
          color: '#f8fafc',
          alpha: 0.9,
          decay: 0.08,
        });
      }

      for (const zombie of this.zombies) {
        const dx = zombie.x - this.player.x;
        if (dx > 0 && dx <= weapon.range) {
          this.damageZombie(zombie, weapon.damage, weapon.knockback);
        }
      }
    } else {
      for (let i = 0; i < weapon.pellets; i++) {
        const spreadY = (Math.random() - 0.5) * weapon.spread * 12;
        const speed = weapon.type === 'bazooka' ? 18 : 24;

        this.bullets.push({
          id: Math.random().toString(36).substr(2, 9),
          x: spawnX,
          y: spawnY,
          vx: speed,
          vy: spreadY,
          damage: weapon.damage,
          rangeLeft: weapon.range,
          radius: weapon.type === 'bazooka' ? 14 : 7,
          color: weapon.color,
          isRocket: weapon.type === 'bazooka',
          fromPlayer: true,
        });
      }

      for (let i = 0; i < 6; i++) {
        this.particles.push({
          x: spawnX,
          y: spawnY,
          vx: Math.random() * 6 + 2,
          vy: (Math.random() - 0.5) * 4,
          radius: Math.random() * 6 + 2,
          color: weapon.type === 'bazooka' ? '#ef4444' : '#fef08a',
          alpha: 1.0,
          decay: 0.15,
        });
      }
    }

    this.onHUDUpdate();
  }

  damageZombie(zombie: Zombie, damage: number, knockback: number) {
    zombie.hp -= damage;
    zombie.isHit = true;
    zombie.hitTimer = 0.15;
    zombie.x += knockback;

    for (let i = 0; i < 8; i++) {
      this.particles.push({
        x: zombie.x,
        y: this.groundY - 90,
        vx: Math.random() * 6 + 1,
        vy: -Math.random() * 5 - 1,
        radius: Math.random() * 5 + 2,
        color: '#dc2626',
        alpha: 0.95,
        decay: 0.025,
        isBlood: true,
      });
    }

    if (zombie.hp <= 0) {
      this.player.kills += 1;
      this.player.score += zombie.type === 'boss' ? 1000 : zombie.type === 'tank' ? 250 : 100;
      this.player.comboCount += 1;
      this.player.comboTimer = 3.0;

      this.onHUDUpdate();

      if (Math.random() < 0.45) {
        this.drops.push({
          id: Math.random().toString(36).substr(2, 9),
          x: zombie.x,
          y: this.groundY - 25,
          type: Math.random() < 0.5 ? 'ammo' : 'medkit',
          radius: 14,
          collected: false,
        });
      }
    }
  }

  triggerExplosion(x: number, y: number, radius: number, damage: number) {
    for (let i = 0; i < 40; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 2;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 9 + 4,
        color: Math.random() < 0.5 ? '#ef4444' : '#f97316',
        alpha: 1.0,
        decay: 0.03,
      });
    }

    for (const z of this.zombies) {
      const dist = Math.hypot(z.x - x, z.y - y);
      if (dist < radius) {
        this.damageZombie(z, damage, 25);
      }
    }
  }

  update(dt: number) {
    this.waveTimer += dt;
    this.animTime += dt;
    this.groundY = this.canvas.height - 110;

    if (this.fireCooldown > 0) this.fireCooldown -= dt;
    if (this.player.dashCooldown > 0) this.player.dashCooldown -= dt;
    if (this.player.dashTimer > 0) {
      this.player.dashTimer -= dt;
      if (this.player.dashTimer <= 0) this.player.isDashing = false;
    }

    if (this.player.comboTimer > 0) {
      this.player.comboTimer -= dt;
      if (this.player.comboTimer <= 0) {
        this.player.comboCount = 0;
        this.onHUDUpdate();
      }
    }

    if (this.isReloading) {
      this.reloadTimer -= dt;
      if (this.reloadTimer <= 0) {
        this.isReloading = false;
        const w = this.getCurrentWeapon();
        const needed = w.ammoMax - w.currentAmmo;
        const add = Math.min(needed, w.totalReserve);
        w.currentAmmo += add;
        w.totalReserve -= add;
        this.onHUDUpdate();
      }
    }

    if (this.isMouseDown || this.touchAimVector) {
      const w = this.getCurrentWeapon();
      if (w.type === 'rifle' || w.type === 'katana' || w.type === 'bazooka') {
        this.shoot();
      }
    }

    let moveX = 0;
    if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
    if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

    if (this.touchMoveVector) {
      moveX = this.touchMoveVector.x;
    }

    if (moveX !== 0) {
      const moveSpeed = this.player.isDashing ? this.player.speed * 2.2 : this.player.speed;
      this.player.vx = moveX * moveSpeed;
      this.player.animFrame += 0.2;
    } else {
      this.player.vx = 0;
      this.player.animFrame = 0;
    }

    this.player.x += this.player.vx;
    this.player.y = this.groundY;
    this.player.facing = 'right';

    this.player.x = Math.max(120, Math.min(Math.max(600, this.canvas.width * 0.45), this.player.x));

    // Spawn Zombies from Right Side (incorporating all zombies in zombies/ folder)
    this.spawnTimer += dt;
    const maxZombiesOnScreen = 14;

    if (this.spawnTimer >= 1.2 && this.zombies.length < maxZombiesOnScreen) {
      this.spawnTimer = 0;

      const spawnX = Math.min(this.level.width - 50, this.player.x + this.canvas.width + Math.random() * 200);

      const rand = Math.random();
      const zType = rand < 0.50 ? 'walker' : rand < 0.78 ? 'mohawk' : rand < 0.92 ? 'spitter' : 'tank';

      const newZ = createZombie(
        Math.random().toString(36).substr(2, 9),
        zType,
        spawnX,
        this.groundY
      );

      // Randomly select zombie asset (image or video) from discovered zombieAssets
      if (zombieAssets.length > 0) {
        const pickedAsset = zombieAssets[Math.floor(Math.random() * zombieAssets.length)];
        newZ.spriteAsset = pickedAsset;
        if (pickedAsset.type === 'image') {
          newZ.spriteImg = pickedAsset.image;
        }
      }

      this.zombies.push(newZ);
    }

    // Update Zombies
    for (let i = this.zombies.length - 1; i >= 0; i--) {
      const zombie = this.zombies[i];
      zombie.y = this.groundY;
      updateZombieAI(zombie, this.player.x, this.player.y, this.zombies);

      const distToPlayer = zombie.x - this.player.x;

      if (distToPlayer <= 85 && zombie.attackCooldown <= 0) {
        if (!this.player.isDashing) {
          const dmg = Math.max(18, zombie.damage);
          this.player.hp -= dmg;
          zombie.attackCooldown = 0.55;
          playError();
          this.onHUDUpdate();

          for (let p = 0; p < 8; p++) {
            this.particles.push({
              x: this.player.x + (Math.random() - 0.5) * 30,
              y: this.groundY - 100 + (Math.random() - 0.5) * 40,
              vx: (Math.random() - 0.5) * 8,
              vy: -Math.random() * 6 - 2,
              radius: Math.random() * 5 + 3,
              color: '#dc2626',
              alpha: 0.95,
              decay: 0.04,
              isBlood: true,
            });
          }

          if (this.player.hp <= 0) {
            this.player.hp = 0;

            for (let p = 0; p < 30; p++) {
              this.particles.push({
                x: this.player.x,
                y: this.groundY - 100,
                vx: (Math.random() - 0.5) * 12,
                vy: (Math.random() - 0.5) * 12,
                radius: Math.random() * 8 + 3,
                color: '#ef4444',
                alpha: 1.0,
                decay: 0.03,
                isBlood: true,
              });
            }

            this.onGameOver(this.player.score, this.player.kills);
            return;
          }
        }
      }

      if (zombie.hp <= 0) {
        this.zombies.splice(i, 1);
      }
    }

    // Update Bullets / Bazooka Rockets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const b = this.bullets[i];
      b.x += b.vx;
      b.y += b.vy;
      b.rangeLeft -= Math.abs(b.vx);

      let bulletDestroyed = false;

      if (b.isRocket) {
        this.particles.push({
          x: b.x - b.vx * 0.5,
          y: b.y,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          radius: Math.random() * 5 + 2,
          color: '#94a3b8',
          alpha: 0.7,
          decay: 0.07,
        });
      }

      if (b.rangeLeft <= 0 || b.x > this.level.width + 500) {
        bulletDestroyed = true;
      }

      if (!bulletDestroyed && b.fromPlayer) {
        for (const z of this.zombies) {
          const hitDx = Math.abs(z.x - b.x);
          const hitDy = Math.abs(this.groundY - 80 - b.y);

          if (hitDx < z.width * 1.5 + b.radius && hitDy < 100) {
            bulletDestroyed = true;
            if (b.isRocket) {
              this.triggerExplosion(b.x, b.y, 200, b.damage);
            } else {
              this.damageZombie(z, b.damage, 15);
            }
            break;
          }
        }
      }

      if (bulletDestroyed) {
        this.bullets.splice(i, 1);
      }
    }

    for (const drop of this.drops) {
      if (!drop.collected && Math.abs(this.player.x - drop.x) < 45) {
        drop.collected = true;
        playSuccess();
        if (drop.type === 'medkit') {
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 40);
        } else if (drop.type === 'ammo') {
          for (const w of this.weapons) {
            if (w.ammoMax !== Infinity) w.totalReserve += w.ammoMax * 2;
          }
        }
        this.onHUDUpdate();
      }
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx;
      p.y += p.vy;
      if (p.isBlood) p.vy += 0.25;
      p.alpha -= p.decay;
      if (p.alpha <= 0) this.particles.splice(i, 1);
    }

    this.camera.x = Math.max(0, this.player.x - 220);
  }

  render() {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.clearRect(0, 0, width, height);

    // 1. Sky Gradient Base
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
    skyGrad.addColorStop(0, '#0a0e1a');
    skyGrad.addColorStop(1, '#1c2842');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // 2. Render User-Selected Environment (image or video from env/ folder)
    let envSource: CanvasImageSource | null = null;
    let envNatWidth = 0;
    let envNatHeight = 0;

    if (this.selectedEnv.type === 'video') {
      const vCanvas = getProcessedVideoFrame(this.selectedEnv);
      if (vCanvas) {
        envSource = vCanvas;
        envNatWidth = vCanvas.width;
        envNatHeight = vCanvas.height;
      }
    } else if (this.selectedEnv.image && this.selectedEnv.image.complete && this.selectedEnv.image.naturalWidth > 0) {
      envSource = this.selectedEnv.image;
      envNatWidth = this.selectedEnv.image.naturalWidth;
      envNatHeight = this.selectedEnv.image.naturalHeight;
    }

    if (envSource && envNatWidth > 0 && envNatHeight > 0) {
      const imgWidth = (height * envNatWidth) / envNatHeight;
      const offsetX = -(this.camera.x * 0.35) % imgWidth;

      for (let x = offsetX - imgWidth; x < width + imgWidth; x += imgWidth) {
        ctx.drawImage(envSource, x, 0, imgWidth, height);
      }
    }

    ctx.save();
    ctx.translate(-this.camera.x, 0);

    const roadFeetY = this.groundY + 15;

    // Floating Item Drops
    for (const drop of this.drops) {
      if (drop.collected) continue;

      ctx.save();
      const floatY = roadFeetY - 30 - Math.sin(this.animTime * 4) * 6;

      ctx.beginPath();
      ctx.arc(drop.x, floatY, 18, 0, Math.PI * 2);
      ctx.fillStyle = drop.type === 'ammo' ? '#ef4444' : '#22c55e';
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText(drop.type === 'ammo' ? '🚀' : '➕', drop.x - 8, floatY + 5);
      ctx.restore();
    }

    // Render Zombies (using images/videos from zombies/ folder)
    for (const z of this.zombies) {
      ctx.save();

      const bounceY = Math.sin(z.animFrame) * 3;
      const zAsset = z.spriteAsset || zombieAssets[0];

      const sprWidth = z.width * 2.2;
      const sprHeight = z.height * 2.0;

      const drawX = z.x;
      const drawY = roadFeetY - sprHeight + bounceY;

      ctx.translate(drawX, drawY);

      if (zAsset?.type === 'spritesheet') {
        const sCanvas = getProcessedImageFrame(zAsset);
        if (sCanvas && zAsset.cols && zAsset.rows) {
          const totalF = zAsset.totalFrames || (zAsset.cols * zAsset.rows);
          const frameIndex = Math.floor(z.animFrame) % totalF;
          const col = frameIndex % zAsset.cols;
          const row = Math.floor(frameIndex / zAsset.cols);
          const frameWidth = sCanvas.width / zAsset.cols;
          const frameHeight = sCanvas.height / zAsset.rows;

          ctx.scale(-1, 1);
          if (z.isHit) {
            ctx.filter = 'brightness(2.8) sepia(1) hue-rotate(-50deg)';
          }

          ctx.drawImage(
            sCanvas,
            col * frameWidth,
            row * frameHeight,
            frameWidth,
            frameHeight,
            -sprWidth / 2,
            0,
            sprWidth,
            sprHeight
          );
          ctx.filter = 'none';
        }
      } else {
        let zSource: CanvasImageSource | null = null;
        if (zAsset?.type === 'video') {
          zSource = getProcessedVideoFrame(zAsset);
        } else if (z.spriteImg && z.spriteImg.complete && z.spriteImg.naturalWidth > 0) {
          zSource = getProcessedImageFrame(zAsset) || z.spriteImg;
        } else if (zAsset?.image && zAsset.image.complete && zAsset.image.naturalWidth > 0) {
          zSource = getProcessedImageFrame(zAsset) || zAsset.image;
        }

        if (zSource) {
          ctx.scale(-1, 1);
          if (z.isHit) {
            ctx.filter = 'brightness(2.8) sepia(1) hue-rotate(-50deg)';
          }

          ctx.drawImage(
            zSource,
            -sprWidth / 2,
            0,
            sprWidth,
            sprHeight
          );
          ctx.filter = 'none';
        } else {
          ctx.fillStyle = z.isHit ? '#ffffff' : z.color;
          ctx.fillRect(-sprWidth / 2, 0, sprWidth, sprHeight);
        }
      }

      ctx.restore();

      // Zombie HP Bar
      if (z.hp < z.maxHp) {
        const hpPct = Math.max(0, z.hp / z.maxHp);
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(z.x - 30, roadFeetY - sprHeight - 12, 60, 7);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(z.x - 30, roadFeetY - sprHeight - 12, 60 * hpPct, 7);
      }
    }

    // Render User-Selected Shooter Character (from shooters/ folder)
    ctx.save();

    const playerBounce = Math.sin(this.player.animFrame) * 3;
    const shooterWidth = 200;
    const shooterHeight = 200;

    const shooterDrawX = this.player.x;
    const shooterDrawY = roadFeetY - shooterHeight + playerBounce;

    ctx.translate(shooterDrawX, shooterDrawY);

    const shooterAsset = this.selectedShooter;
    let shooterSource: CanvasImageSource | null = null;

    if (shooterAsset.type === 'video') {
      shooterSource = getProcessedVideoFrame(shooterAsset);
    } else if (shooterAsset.image && shooterAsset.image.complete && shooterAsset.image.naturalWidth > 0) {
      shooterSource = shooterAsset.image;
    }

    if (shooterSource) {
      ctx.scale(1, 1);

      if (this.player.isDashing) {
        ctx.globalAlpha = 0.5;
        ctx.drawImage(shooterSource, -100, -10, shooterWidth, shooterHeight);
        ctx.globalAlpha = 1.0;
      }

      ctx.drawImage(
        shooterSource,
        -100,
        0,
        shooterWidth,
        shooterHeight
      );
    } else {
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(-25, 0, 50, shooterHeight);
    }

    ctx.restore();

    // Bullets / Rockets
    for (const b of this.bullets) {
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fillStyle = b.color;
      ctx.fill();
    }

    // Particles
    for (const p of this.particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.fill();
      ctx.globalAlpha = 1.0;
    }

    ctx.restore();
  }
}
