import type { Zombie, ZombieType } from './types';
import { zombieAssets } from './assets';

export function createZombie(id: string, type: ZombieType, x: number, y: number): Zombie {
  // Pick random zombie asset from auto-discovered zombies/ folder if available
  const randomAsset = zombieAssets.length > 0
    ? zombieAssets[Math.floor(Math.random() * zombieAssets.length)]
    : null;

  switch (type) {
    case 'mohawk':
      return {
        id,
        type: 'mohawk',
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 35,
        width: 75,
        height: 120,
        hp: 120, // 3 hits to kill
        maxHp: 120,
        speed: 6.5,
        damage: 12,
        attackCooldown: 0,
        color: '#22c55e',
        eyeColor: '#facc15',
        facing: 'left',
        animFrame: 0,
        isHit: false,
        hitTimer: 0,
        spriteImg: randomAsset?.image,
        spriteAsset: randomAsset || undefined,
      };

    case 'tank':
      return {
        id,
        type: 'tank',
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 50,
        width: 110,
        height: 155,
        hp: 240, // 6 hits to kill
        maxHp: 240,
        speed: 3.2,
        damage: 25,
        attackCooldown: 0,
        color: '#15803d',
        eyeColor: '#ef4444',
        facing: 'left',
        animFrame: 0,
        isHit: false,
        hitTimer: 0,
        spriteImg: randomAsset?.image,
        spriteAsset: randomAsset || undefined,
      };

    case 'spitter':
      return {
        id,
        type: 'spitter',
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 38,
        width: 80,
        height: 125,
        hp: 120,
        maxHp: 120,
        speed: 4.8,
        damage: 14,
        attackCooldown: 0,
        color: '#10b981',
        eyeColor: '#a3e635',
        facing: 'left',
        animFrame: 0,
        isHit: false,
        hitTimer: 0,
        shootCooldown: 0,
        spriteImg: randomAsset?.image,
        spriteAsset: randomAsset || undefined,
      };

    case 'boss':
      return {
        id,
        type: 'boss',
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 65,
        width: 140,
        height: 195,
        hp: 600,
        maxHp: 600,
        speed: 3.8,
        damage: 40,
        attackCooldown: 0,
        color: '#047857',
        eyeColor: '#facc15',
        facing: 'left',
        animFrame: 0,
        isHit: false,
        hitTimer: 0,
        shootCooldown: 0,
        spriteImg: randomAsset?.image,
        spriteAsset: randomAsset || undefined,
      };

    case 'walker':
    default:
      return {
        id,
        type: 'walker',
        x,
        y,
        vx: 0,
        vy: 0,
        radius: 35,
        width: 75,
        height: 120,
        hp: 120,
        maxHp: 120,
        speed: 4.5,
        damage: 15,
        attackCooldown: 0,
        color: '#4ade80',
        eyeColor: '#facc15',
        facing: 'left',
        animFrame: 0,
        isHit: false,
        hitTimer: 0,
        spriteImg: randomAsset?.image,
        spriteAsset: randomAsset || undefined,
      };
  }
}

export function updateZombieAI(
  zombie: Zombie,
  playerX: number,
  _playerY: number,
  _otherZombies: Zombie[]
) {
  zombie.facing = 'left';

  if (zombie.hitTimer > 0) {
    zombie.hitTimer -= 1 / 60;
    if (zombie.hitTimer <= 0) zombie.isHit = false;
  }

  const distToShooter = zombie.x - playerX;

  if (distToShooter <= 75) {
    zombie.vx = 0;
    zombie.x = playerX + 75;
    zombie.animFrame = 0;
  } else {
    // Fast zombie movement towards shooter
    const moveSpeed = zombie.spriteAsset?.type === 'video' ? zombie.speed * 0.9 : zombie.speed;
    zombie.vx = -moveSpeed;
    zombie.x += zombie.vx;
    zombie.animFrame += 0.25;
  }

  // Synchronize video loop restart with zombie.x position shift so zombie NEVER jumps backward!
  if (zombie.spriteAsset?.type === 'video' && zombie.spriteAsset.video) {
    const video = zombie.spriteAsset.video;
    if (video.currentTime !== undefined && video.duration > 0) {
      if (zombie.lastVideoTime !== undefined && video.currentTime < zombie.lastVideoTime - 0.5) {
        // Video has looped back to 0s!
        // Shift zombie.x leftward by the internal walk distance of 1 video cycle
        // so visual screen position stays 100% continuous and seamless.
        if (distToShooter > 85) {
          const sprWidth = zombie.width * 2.2;
          const loopShiftX = sprWidth * 0.42;
          zombie.x -= loopShiftX;
        }
      }
      zombie.lastVideoTime = video.currentTime;
    }
  }

  if (zombie.attackCooldown > 0) {
    zombie.attackCooldown -= 1 / 60;
  }

  if (zombie.shootCooldown !== undefined && zombie.shootCooldown > 0) {
    zombie.shootCooldown -= 1 / 60;
  }
}
