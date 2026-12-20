import { Group, Rect } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { Glass, brass, metal } from './Materials.tsx';

const shadow = { color: '#2915037D', offsetX: 9, offsetY: 17, blur: 22 };
const glint = parseSvgPath('M -242 -75 Q -207 -207 -62 -247');

// 同一写真をレンズ中心から拡大。写真が動いても縁の内外で注視点が一致する。
export function Loupe({ x, y, children, zoom = 1.87, blur = 0, handle = -38 }: {
  x: number; y: number; children: React.ReactNode; zoom?: number; blur?: number; handle?: number;
}) {
  return <Group x={x} y={y} shadow={shadow}>
    <Group rotation={handle}>
      <Rect x={-44} y={272} width={88} height={680} cornerRadius={42} fill={{
        type:'linear', start:{x:0,y:0}, end:{x:88,y:0},
        stops:['#110D09','#684428','#382014','#170E09','#070606'].map((color,i) => ({color,offset:i/4})),
      }} stroke="#100F0B" strokeWidth={7} />
      <Rect x={-25} y={370} width={13} height={511} cornerRadius={7} fill="#563C2A" />
      {[281, 365, 894].map(d => <Rect key={d} x={-50} y={d} width={100} height={37} fill={metal(37, brass)} stroke="#3A260D" strokeWidth={6} />)}
    </Group>
    <Rect x={-322} y={-322} width={644} height={644} cornerRadius={322} fill={{
      type: 'linear', start: { x: 0, y: 40 }, end: { x: 520, y: 590 },
      stops: ['#442B10', '#FFE9A7', '#A26C31', '#3E270E', '#FFDA88', '#462811'].map((color, i) => ({color, offset:i/5})),
    }} stroke="#4E2E10" strokeWidth={7} />
    <Rect x={-305} y={-305} width={610} height={610} cornerRadius={305} fill={metal(610,brass)} stroke="#41240E" strokeWidth={4} />
    <Group mask={<Rect x={-293} y={-293} width={586} height={586} cornerRadius={293} fill="#FFFFFF" />}>
      <Group scale={zoom} blur={blur}>
        <Group x={-x} y={-y}>{children}</Group>
      </Group>
      <Rect x={-293} y={-293} width={586} height={586} fill={{
        type:'radial', center:{x:297,y:302}, radius:301,
        stops:[{offset:0.60,color:'#457D7900'}, {offset:0.88,color:'#457D791B'}, {offset:0.95,color:'#27595660'}, {offset:1,color:'#191610EF'}],
      }} />
      <Glass w={586} h={586} shift={x - 395} />
      <Path commands={glint} stroke="#FFFFFF9A" strokeWidth={14} cap="round" />
    </Group>
  </Group>;
}
