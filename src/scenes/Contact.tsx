import { Group, Rect } from '@celesta.studio/react';
import { bump, ease, gold, ivory, out } from './Print.tsx';

// 接点は左端で回転する。コイルに電流が流れ、接点が閉じてから右側に色を送る。
export function Contact({ age, jammed = false }: { age: number; jammed?: boolean }) {
  const closed = jammed ? 0.43 * (bump(age - 16) + bump(age - 37)) : ease(age - 16, 5);
  const live = !jammed && age >= 21;
  return <Group>
    <Rect x={-355} width={169} height={12} y={-6} fill={gold} />
    <Rect x={186} width={169} height={12} y={-6} fill={ivory} />
    {live && <Rect x={186} width={169 * ease(age - 21, 5)} height={12} y={-6} fill={gold} />}
    <Rect x={-122} y={63} width={272} height={37} fill="#8C9385" />
    {Array.from({ length: 9 }, (_, i) =>
      <Group x={-90 + i * 26} y={81} key={i} rotation={10}>
        <Rect x={-10} y={-47} width={20} height={94} cornerRadius={9} fill="#A96A40" />
        <Rect x={-10} y={-47} width={20} height={94} cornerRadius={9} fill={gold} opacity={out(age - 6 - i, 3)} />
        <Rect x={-6} y={-39} width={4} height={77} fill={ivory} opacity={0.6} />
      </Group>)}
    <Group x={-186} rotation={-19 * (1 - closed)}>
      <Rect y={-23} width={380} height={21} fill={gold} />
      <Rect y={-23} width={380} height={6} fill={ivory} />
    </Group>
    {[-186, 186].map(x =>
      <Group key={x} x={x}>
        <Rect x={-25} y={-25} width={50} height={50} cornerRadius={25} fill={x < 0 || live ? gold : ivory} />
        <Rect x={-14} y={-4} width={28} height={8} rotation={-30} fill="#573A1B" />
      </Group>)}
  </Group>;
}
