import { Group, Rect } from '@celesta.studio/react';

export const metal = (h: number, colors: string[]) => ({
  type: 'linear' as const, start: { x: 0, y: 0 }, end: { x: 0, y: h },
  stops: colors.map((color, i) => ({ color, offset: i / (colors.length - 1) })),
});
export const steel = ['#292624', '#E6DCCA', '#8E8577', '#403D39', '#171513'];
export const brass = ['#62421F', '#ECD097', '#BB8F57', '#4A2E10'];
export const enamel = ['#494A43', '#222522', '#111415', '#090906'];

export function Screw({ x, y = 0, angle = 25 }: { x: number; y?: number; angle?: number }) {
  return <Group x={x} y={y}>
    <Rect x={-19} y={-16} width={38} height={38} cornerRadius={19} fill="#100C09B0" />
    <Rect x={-17} y={-17} width={34} height={34} cornerRadius={17} fill={metal(34, brass)} stroke="#523614" strokeWidth={2} />
    <Group rotation={angle}>
      <Rect x={-14} y={-1} width={28} height={6} fill="#D5AB6E" />
      <Rect x={-14} y={-3} width={28} height={5} fill="#452808" />
    </Group>
  </Group>;
}

// 窓からの反射。ガラス面の奥の目盛りや資料は動かさない。
export function Glass({ w, h, shift = 0 }: { w: number; h: number; shift?: number }) {
  return <Rect x={-w / 2} y={-h / 2} width={w} height={h} fill={{
    type: 'linear', start: { x: -w * 0.28 + shift, y: 0 }, end: { x: w + shift, y: w * 0.54 },
    stops: [
      {offset:0, color:'#FFFFFF00'}, {offset:0.26, color:'#DAF1FA14'},
      {offset:0.263, color:'#DAF1FA03'}, {offset:0.293, color:'#DAF1FA03'},
      {offset:0.296, color:'#DAF1FA12'}, {offset:0.52, color:'#FFFFFF00'},
      {offset:0.91, color:'#F5F4D800'}, {offset:1, color:'#FFE0AB0B'},
    ],
  }} />;
}
