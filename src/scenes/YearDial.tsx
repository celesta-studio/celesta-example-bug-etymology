import { Group, Rect, Static } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { FONT } from '../theme.ts';
import { Glass, Screw, brass, enamel, metal } from './Materials.tsx';
import { Print, bump, gold, ivory, ramp } from './Print.tsx';

const memo = 1877;
const logbook = 1947;
const years = logbook - memo;
const pointer = parseSvgPath('M -29 0 H 29 L 0 38 Z');

function Rail({ y }: { y: number }) {
  return <Group y={y}>
    <Rect x={-600} y={-12} width={1200} height={28} fill="#070807" />
    <Rect x={-600} y={-12} width={1200} height={21} fill={metal(21, brass)} />
    <Rect x={-600} y={-7} width={1200} height={2} fill="#F8E5B4" />
  </Group>;
}

// 桁上がりの最後の一年だけ上位のドラムが連動する。
function Drum({ year, unit, speed }: { year: number; unit: number; speed: number }) {
  const digit = Math.floor(year / unit);
  const phase = ramp(year - (digit + 1) * unit + 1, 1);
  return <Group>
    <Rect x={-103} y={-164} width={206} height={328} fill={metal(328, ['#0D100E','#43453E','#252824','#0A0D0C'])} />
    <Group clip={{x:-102, y:-162, width:204, height:324}}>
      <Group blur={Math.min(22, 9 * speed / unit)}>
        {[-1, 0, 1, 2].map(i => {
          const a = (i - phase) * 1.26;
          if (Math.abs(a) > 1.5) return null;
          return <Group key={i} y={248 * Math.sin(a)} scaleY={Math.cos(a)}>
            <Print size={272} face={FONT.mono} color={ivory}>{(digit + i) % 10}</Print>
          </Group>;
        })}
      </Group>
    </Group>
    <Rect x={-103} y={-164} width={206} height={328}
      fill={metal(328, ['#040504ED','#FFFADE0A','#FFFFFF00','#090A090B','#000000F2'])} />
    <Rect x={-103} y={-164} width={3} height={328} fill="#FBEFCB39" />
  </Group>;
}

function Cursor({ x, y, h }: { x: number; y: number; h: number }) {
  return <Group x={x} y={y} shadow={{color:'#130800CC', blur:5, offsetX:5, offsetY:4}}>
    <Rect x={-4} y={9} width={8} height={h} fill={gold} />
    <Path commands={pointer} fill={gold} />
    <Rect x={-34} y={-23} width={68} height={28} cornerRadius={5} fill={metal(28, brass)} />
    <Rect x={-23} y={-15} width={46} height={9} cornerRadius={3} fill="#AF3219" />
  </Group>;
}

export function YearDial({ position, velocity }: { position: number; velocity: number }) {
  const year = logbook - years * position;
  const speed = years * velocity;
  return <Group shadow={{ color:'#0F0802CC', blur:31, offsetX:7, offsetY:28 }}>
    <Static deps={[]}>
      <Rect x={-620} y={-316} width={1240} height={622} fill={metal(622, enamel)} noise={{ amount:0.04, seed:7 }} />
      <Rail y={-309} />
      <Rect x={-450} y={-272} width={900} height={381} cornerRadius={25} fill={metal(381, brass)} />
      <Rect x={-437} y={-256} width={874} height={353} cornerRadius={18} fill="#050806" />
      <Screw x={-488} y={-84} />
      <Screw x={488} y={-84} angle={-39} />
      <Rect x={-600} y={138} width={1200} height={167} fill={metal(167, ['#030604','#213732','#12201E','#040807'])} />
    </Static>
    <Group y={-80}>
      {[1000,100,10,1].map((unit, i) => <Group x={216 * (i - 1.5)} key={unit}>
        <Drum unit={unit} year={year} speed={speed} />
      </Group>)}
      <Glass w={860} h={333} shift={-92 + 180 * position} />
    </Group>
    <Group y={164} blur={Math.min(7, speed * 2)}>
      {Array.from({length:47}, (_, i) => {
        const mark = Math.floor(year) + i - 23;
        return <Group key={mark} x={(mark - year) * 29}>
          <Rect x={-2} width={mark % 5 ? 2 : 5} height={mark % 5 ? 27 : 55} fill={ivory} />
          {mark % 10 === 0 && <Print y={91} size={38} face={FONT.mono} color={ivory}>{mark}</Print>}
        </Group>;
      })}
    </Group>
    <Rail y={139} />
    <Rail y={298} />
    <Cursor x={0} y={150} h={127} />
  </Group>;
}

export function YearSpan({ span, reveal, age }: {span: number; reveal: number; age: number}) {
  const travel = 840 * span;
  return <Group shadow={{ color:'#251508A0', blur:16, offsetX:2, offsetY:13 }}>
    <Static deps={[]}>
      <Rect x={-540} y={-135} width={1080} height={270} fill={metal(270, ['#030706','#234038','#172F2D','#0A1717','#030605'])}
        noise={{amount:0.045, seed:12}} />
      <Rail y={-129} />
      <Rail y={125} />
      <Screw x={-491} angle={-37} />
      <Screw x={491} />
      <Print x={-328} y={-39} size={87} face={FONT.mono} color={ivory}>{memo}</Print>
      {Array.from({length:years + 1}, (_, i) =>
        <Rect key={i} x={i * 840 / years - 421} y={61} width={i % 10 ? 2 : 5}
          height={i % 10 ? i % 5 ? 18 : 29 : 45} fill="#EDDCB5" />)}
    </Static>
    <Group x={328} y={-39} opacity={reveal}>
      <Print size={87} face={FONT.mono} color={ivory}>{logbook}</Print>
    </Group>
    {age >= 0 && <Group y={-47} scale={1 + bump(age - 21) * 0.12}>
      <Print size={104} color={gold}>{Math.round(years * span)}年</Print>
    </Group>}
    <Glass w={1080} h={226} shift={-145 + 170 * span} />
    <Rect x={-540} y={37} width={1080} height={14} fill="#040605" />
    <Rect x={-420} y={39} width={travel} height={8} fill={gold} />
    <Cursor x={-420 + travel} y={49} h={53} />
  </Group>;
}
