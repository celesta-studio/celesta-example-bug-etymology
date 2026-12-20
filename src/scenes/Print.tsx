import { Group, Image, Rect, Text } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { FONT } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps { voice: VoiceBundle }
export const ink = '#201D1A';
export const red = '#AE261A';
export const ivory = '#FFF3D8';
export const gold = '#FFCF58';
export const log = './assets/logbook-nh96566.jpg';
export const board = './assets/relay-board.jpg';
export const specimen = './assets/moth-specimen-dark.jpg';
export const lab = './assets/edison-lab-1870s.jpg';

export const ramp = (age: number, frames: number) => Math.min(1, Math.max(0, age / frames));
export const out = (age: number, frames = 10) => 1 - (1 - ramp(age, frames)) ** 3;
export const bump = (age: number) => out(age, 4) - out(age - 4, 10);

// 細かな筆跡やコイルが高速で横切る間だけ、動きの前後で滑らかにピントを送る。
export const defocus = (age: number, duration: number) =>
  18 * ramp(age + 4, 5) * (1 - ramp(age - duration + 6, 8));

export function Print({ children, x = 0, y = 0, size, color = ink, face = FONT.serif, weight = 700 }: {
  children: React.ReactNode; x?: number; y?: number; size: number; color?: string; face?: string; weight?: number;
}) {
  return <Text x={x} y={y} anchorX={0.5} anchorY={0.5} fontFamily={face} fontSize={size}
    fontWeight={weight} color={color} style={{ align: 'center' }}>{children}</Text>;
}

// 紙素材の外周には撮影台が入っているので、内側だけ使う。
export function Paper({ w, h }: { w: number; h: number }) {
  return <Group clip={{ x: -w / 2, y: -h / 2, width: w, height: h }}>
    <Image src="./assets/paper-1870s.jpg" width={w * 1.16} height={h * 1.16} fit="cover" anchorX={0.5} anchorY={0.5} />
  </Group>;
}

// 写真上の注目点 (u, v) を原点に固定。拡大しても赤鉛筆と被写体が離れない。
export function Photo({ src, w, u = 0.5, v = 0.5 }: { src: string; w: number; u?: number; v?: number }) {
  return <Image src={src} width={w} anchorX={u} anchorY={v} />;
}

export function Slip({ children, x = 540, y, w, h, angle = -2, age = 20 }: {
  children: React.ReactNode; x?: number; y: number; w: number; h: number; angle?: number; age?: number;
}) {
  if (age < 0) return null;
  const travel = 1 - out(age, 7);
  return <Group x={x + 70 * travel} y={y - 130 * travel} rotation={angle + travel * 7}
    scale={1 + travel * 0.32 - bump(age) * 0.04} opacity={out(age + 1, 5)}>
    <Rect x={7} y={12} anchorX={0.5} anchorY={0.5} width={w} height={h} fill="#1F0D0055" />
    <Paper w={w} h={h} />
    {children}
  </Group>;
}

const pencil = parseSvgPath('M 0 5 Q 86 -3 201 2 Q 310 5 395 0 L 360 4 Q 150 1 26 10');
const oval = parseSvgPath('M -118 -41 C -28 -98 212 -78 199 3 C 191 80 -183 98 -198 12 C -206 -44 -47 -84 65 -65');
export function Mark({ x = 0, y = 0, w, age, circle = false, color = '#C22C20' }: {
  x?: number; y?: number; w: number; age: number; circle?: boolean; color?: string;
}) {
  if (age <= 0) return null;
  return <Group x={x} y={y} scale={w / 400}>
    <Path x={circle ? 0 : -200} commands={circle ? oval : pencil} stroke={color} strokeWidth={circle ? 7 : 5}
      cap="round" progress={out(age, circle ? 15 : 10)} />
  </Group>;
}
