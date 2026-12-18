/** Vị trí x của từng nhân vật theo số lượng. */
export const slotsX = (n: number) =>
  n === 1 ? [500] : n === 2 ? [300, 700] : [210, 500, 790];
