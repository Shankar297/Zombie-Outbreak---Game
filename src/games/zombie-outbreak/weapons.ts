import type { Weapon, WeaponType } from './types';

export const INITIAL_WEAPONS: Record<WeaponType, Weapon> = {
  bazooka: {
    type: 'bazooka',
    name: 'Bazooka Rocket',
    damage: 40, // 40 damage per hit -> 3 rocket hits = 120 HP kill!
    fireRate: 1.5,
    ammoMax: 18,
    currentAmmo: 18,
    totalReserve: 90,
    reloadTime: 1.6,
    spread: 0.02,
    pellets: 1,
    knockback: 25,
    range: 1200,
    icon: '🚀',
    color: '#ef4444',
  },
  rifle: {
    type: 'rifle',
    name: 'Assault Rifle',
    damage: 40, // 40 damage per hit -> 3 bullet hits = 120 HP kill!
    fireRate: 8.5,
    ammoMax: 30,
    currentAmmo: 30,
    totalReserve: 300,
    reloadTime: 1.4,
    spread: 0.04,
    pellets: 1,
    knockback: 10,
    range: 1100,
    icon: '⚡',
    color: '#facc15',
  },
  shotgun: {
    type: 'shotgun',
    name: 'Heavy Shotgun',
    damage: 40, // 40 damage per pellet hit -> 3 hits = kill!
    fireRate: 1.6,
    ammoMax: 10,
    currentAmmo: 10,
    totalReserve: 80,
    reloadTime: 1.8,
    spread: 0.22,
    pellets: 4,
    knockback: 20,
    range: 700,
    icon: '💥',
    color: '#f97316',
  },
  pistol: {
    type: 'pistol',
    name: 'Combat Pistol',
    damage: 40, // 40 damage -> 3 hits = kill!
    fireRate: 4.5,
    ammoMax: 16,
    currentAmmo: 16,
    totalReserve: 160,
    reloadTime: 0.9,
    spread: 0.01,
    pellets: 1,
    knockback: 12,
    range: 1000,
    icon: '🔫',
    color: '#38bdf8',
  },
  katana: {
    type: 'katana',
    name: 'Tactical Blade',
    damage: 40, // 40 damage per slash -> 3 strikes = kill!
    fireRate: 3.2,
    ammoMax: Infinity,
    currentAmmo: Infinity,
    totalReserve: Infinity,
    reloadTime: 0,
    spread: 0.8,
    pellets: 1,
    knockback: 25,
    range: 130,
    icon: '⚔️',
    color: '#e2e8f0',
  },
};

export function createWeaponsList(): Weapon[] {
  return JSON.parse(JSON.stringify([
    INITIAL_WEAPONS.bazooka,
    INITIAL_WEAPONS.rifle,
    INITIAL_WEAPONS.shotgun,
    INITIAL_WEAPONS.pistol,
    INITIAL_WEAPONS.katana,
  ]));
}
