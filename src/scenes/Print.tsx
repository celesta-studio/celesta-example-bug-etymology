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

// false で時刻・リレー番号から英文への移動をハードカットに戻す。
export const followLogbook = true;
export const relayView = { w: 1960, u: 0.565, v: 0.61, y: 755, rotation: 1 };

export const ramp = (age: number, frames: number) => Math.min(1, Math.max(0, age / frames));
export const out = (age: number, frames = 10) => 1 - (1 - ramp(age, frames)) ** 3;
export function ease(age: number, duration: number) {
  const t = ramp(age, duration);
  return t * t * (3 - 2 * t);
}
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
    <Rect x={2} y={5} anchorX={0.5} anchorY={0.5} width={w} height={h} fill="#1F0D0080" blur={6} />
    <Group shadow={{color: '#251A0D60', blur: 16, offsetX: 8, offsetY: 12}}><Paper w={w} h={h} /></Group>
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

// 機械の金具と紙の折り目に共通の斜光。
export function Fold({ x, h, w = 68 }: {x: number; h: number; w?: number}) {
  return <Rect x={x - w / 2} y={-h / 2} width={w} height={h} fill={{
    type: 'linear', start: { x: 0, y: 0 }, end: { x: w, y: 0 },
    stops: [
      { offset: 0, color: '#5A3B1900' }, { offset: 0.46, color: '#5A3B1910' },
      { offset: 0.5, color: '#5A3B1942' }, { offset: 0.54, color: '#FFFCE976' },
      { offset: 1, color: '#FFFCE900' },
    ],
  }} />;
}

const wire = parseSvgPath('M -10 52 L -10 -12 C -10 -32 16 -32 16 -12 L 16 95 C 16 126 -27 126 -27 95 L -27 -32 C -27 -76 34 -76 34 -32 L 34 65');
export function Clip({ x, y, angle = 0 }: {x: number; y: number; angle?: number}) {
  return <Group x={x} y={y} rotation={angle} shadow={{ color: '#25180995', offsetX: 4, offsetY: 6, blur: 4 }}>
    <Path commands={wire} stroke="#563B1A" strokeWidth={10} cap="round" />
    <Path commands={wire} stroke="#C79756" strokeWidth={6} cap="round" />
    <Path commands={wire} x={-1} stroke="#FFF4BB" strokeWidth={2} cap="round" />
  </Group>;
}

const corner = parseSvgPath('M -10 -10 L 112 -10 L 112 8 L 9 8 L 9 109 L -10 109 Z');
// 標本箱の内張り。冒頭と結末の写真を同じ枠に収める。
export function SpecimenBox({ zoom, tilt }: {zoom: number; tilt: number}) {
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1870s.jpg" w={3520} /></Group>
    <Group x={540} y={917} rotation={-1.25 + tilt * 0.2}
      shadow={{color:'#0C0503DA', offsetX:12,offsetY:25,blur:26}}>
      <Rect x={-497} y={-842} width={994} height={1684} fill="#382215" stroke="#23150F" strokeWidth={13} />
      <Rect x={-483} y={-826} width={966} height={1652} fill="#10100F" stroke="#B18852" strokeWidth={3} />
      <Group clip={{x:-479, y:-822, width:958, height:1644}}>
        <Rect x={-480} y={-823} width={960} height={1646} fill="#10201E" />
        <Group x={0} y={-160} blendMode="screen" rotation={tilt} scale={zoom}>
          <Photo src={specimen} w={1360} />
        </Group>
        <Rect x={-480} y={-823} width={960} height={1646} opacity={0.18} blendMode="softLight"
          fill="#808080" noise={{amount:0.35, seed:14}} />
      </Group>
      {[-1,1].flatMap(sx => [-1,1].map(sy => <Group key={sx + ':' + sy} x={sx * 479} y={sy * 822} scaleX={-sx} scaleY={-sy}>
        <Path commands={corner} fill="#C1995D" />
        <Rect x={18} y={18} width={17} height={17} rotation={45} fill="#CFAC71" />
      </Group>))}
    </Group>
  </Group>;
}
