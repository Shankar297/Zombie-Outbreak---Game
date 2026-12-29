import type { AssetMeta } from './assets';

export type WeaponType = 'bazooka' | 'rifle' | 'shotgun' | 'pistol' | 'katana';

export interface Weapon {
  type: WeaponType;
  name: string;
  damage: number;
  fireRate: number; // shots per sec
  ammoMax: number;
  currentAmmo: number;
  totalReserve: number;
  reloadTime: number;
  spread: number;
  pellets: number;
  knockback: number;
  range: number;
  icon: string;
  color: string;
}

export type ZombieType = 'walker' | 'mohawk' | 'tank' | 'spitter' | 'boss';

export interface Zombie {
  id: string;
  type: ZombieType;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  speed: number;
  damage: number;
  attackCooldown: number;
  color: string;
  eyeColor: string;
  facing: 'left' | 'right';
  animFrame: number;
  isHit: boolean;
  hitTimer: number;
  shootCooldown?: number;
  spriteImg?: HTMLImageElement;
  spriteAsset?: AssetMeta;
  lastVideoTime?: number;
}

export interface Bullet {
  id: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  damage: number;
  rangeLeft: number;
  radius: number;
  color: string;
  isRocket?: boolean;
  fromPlayer: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
  isBlood?: boolean;
}

export interface ExplosiveBarrel {
  id: string;
  x: number;
  y: number;
  radius: number;
  hp: number;
  maxHp: number;
  exploded: boolean;
}

export interface ItemDrop {
  id: string;
  x: number;
  y: number;
  type: 'medkit' | 'ammo' | 'speed' | 'keycard';
  radius: number;
  collected: boolean;
}

export interface MapObstacle {
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'wall' | 'car' | 'crate' | 'fence' | 'door';
  color: string;
  isLocked?: boolean;
}

export interface LevelData {
  level: number;
  name: string;
  description: string;
  width: number;
  height: number;
  ambientLight: number;
  useFlashlight: boolean;
  obstacles: MapObstacle[];
  barrels: ExplosiveBarrel[];
  drops: ItemDrop[];
  zombieSpawns: { x: number; y: number; type: ZombieType; waveDelay: number }[];
  exitZone: { x: number; y: number; width: number; height: number };
  lightSources?: any[];
  keycardPos?: { x: number; y: number };
  bossPos?: { x: number; y: number };
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 'left' | 'right';
  animFrame: number;
  hp: number;
  maxHp: number;
  speed: number;
  dashCooldown: number;
  dashTimer: number;
  isDashing: boolean;
  score: number;
  kills: number;
  comboCount: number;
  comboTimer: number;
}
