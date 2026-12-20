import { Screw, metal, steel, brass, enamel } from './Materials.tsx';
import { Group, Rect } from '@celesta.studio/react';
import { FONT } from '../theme.ts';
import { Paper, Print, ivory } from './Print.tsx';

// カメラは用紙を追う。紙面は固定し、活字とリボンガイドが一字ずつ右へ進む。
const keys = ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];

function Key({ letter, down }: { letter: string; down: boolean }) {
  return <Group y={down ? 24 : 0} scaleY={0.79} scaleX={0.91}>
    <Rect x={-54} y={-42} width={108} height={127} cornerRadius={54} fill={{
      type:'linear',start:{x:0,y:0},end:{x:108,y:0},
      stops:['#0A0909','#544E43','#211E1A','#0D0B09','#040304'].map((color,i) => ({color, offset:i/4})),
    }} />
    <Rect x={-52} y={-50} width={104} height={104} cornerRadius={52} fill={metal(104, steel)} />
    <Rect x={-43} y={-41} width={86} height={86} cornerRadius={43} fill={{
      type:'radial',center:{x:31,y:13},radius:75,
      stops:[{offset:0,color:down ? '#AA6D28' : '#47433C'},{offset:1,color:'#121310'}],
    }} stroke="#080805" strokeWidth={4} />
    <Print size={51} face={FONT.mono} color={ivory}>{letter}</Print>
  </Group>;
}

export function Typewriter({ children, x, strike, letter, advance }: {
  children: React.ReactNode; x: number; strike: boolean; letter: string; advance: number;
}) {
  return <Group>
    <Group x={540} y={220}><Paper w={1060} h={1550} /></Group>
    <Group clip={{ x: 10, y: 0, width: 1060, height: 932 }}>
      <Group x={540} y={752 - advance}>{children}</Group>
    </Group>
    <Rect x={10} y={698} width={1060} height={181} fill={metal(181, ['#FFF9DF00','#FFF6C818','#6B462814','#271306AD'])} />
    <Rect y={869} width={1080} height={1060} fill="#151613" />
    <Rect y={863} width={1080} height={123} fill={metal(123, enamel)} />
    <Rect y={876} width={1080} height={31} fill={metal(31, steel)} />
    <Rect y={947} width={1080} height={25} fill={metal(25, brass)} />
    <Group y={926}>
      {Array.from({length: 55}, (_, i) =>
        <Rect key={i} x={i * 20} width={i % 5 ? 2 : 4} height={i % 5 ? 10 : 19} fill="#E7C384" />)}
    </Group>
    {/* 二色リボン。リボンガイドの間を活字が通る。 */}
    <Group y={827}>
      <Rect y={-13} width={1080} height={33} fill="#211E1B" noise={{amount:0.08, seed:1}} />
      <Rect y={20} width={1080} height={26} fill="#8E281F" noise={{amount:0.09, seed:2}} />
      {[-1, 1].map(dir => <Group key={dir} x={x + 64 * dir}>
        <Rect x={-16} y={-32} width={32} height={148} cornerRadius={8} fill={metal(148, steel)} />
        <Rect x={-9} y={-5} width={18} height={40} cornerRadius={6} fill="#201B1A" />
      </Group>)}
    </Group>
    <Group x={x} y={strike ? 734 : 923} shadow={{color:'#0D070699',offsetX:strike ? 5 : 12,offsetY:7,blur:8}}>
      <Rect x={-13} width={26} height={371} fill="#786F62" stroke="#100E09" strokeWidth={5} />
      <Rect x={-37} width={74} height={85} cornerRadius={8} fill={metal(85, steel)} />
      <Rect x={-27} y={8} width={54} height={66} fill="#342E28" />
      <Print y={39} size={41} face={FONT.mono} color="#D7B577">{letter}</Print>
    </Group>
    <Group x={540} y={1010}>
      <Rect x={-750} width={1500} height={943} cornerRadius={35} fill={metal(310, enamel)} />
      <Rect x={-750} y={12} width={1500} height={5} fill="#8A8775" />
      <Rect x={-750} y={30} width={1500} height={2} fill="#AE905A" />
      <Rect x={-513} y={56} width={1026} height={323} cornerRadius={100} fill="#080705" stroke="#514C40" strokeWidth={5} />
      <Screw x={-460} y={323} angle={-64} />
      <Screw x={460} y={323} />
      {keys.map((row, i) => <Group key={i} y={97 + i * 97} scale={0.93 + 0.065 * i}>
        {Array.from(row, (key, j) =>
          <Group key={key} x={(j - (row.length - 1) / 2) * 108}>
            <Key letter={key} down={strike && key === letter.toUpperCase()} />
          </Group>)}
      </Group>)}
    </Group>
  </Group>;
}
