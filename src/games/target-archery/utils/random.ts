export function getRandomNumber(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

export function getRandomDirection(): 1 | -1 {
  return Math.random() > 0.5 ? 1 : -1;
}

export function getRandomChoice<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
