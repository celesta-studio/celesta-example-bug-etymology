export const metal = (h: number, colors: string[]) => ({
  type: 'linear' as const, start: { x: 0, y: 0 }, end: { x: 0, y: h },
  stops: colors.map((color, i) => ({ color, offset: i / (colors.length - 1) })),
});
export const steel = ['#292624', '#E6DCCA', '#8E8577', '#403D39', '#171513'];
export const brass = ['#62421F', '#ECD097', '#BB8F57', '#4A2E10'];
export const enamel = ['#494A43', '#222522', '#111415', '#090906'];
