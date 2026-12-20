import { Group, Rect } from '@celesta.studio/react';
import { relayTiming } from '../relayTiming.ts';
import { bump, ease, gold, ivory, out } from './Print.tsx';

// 接点は左端で回転する。コイルに電流が流れ、接点が閉じてから右側に色を送る。
export function Contact({ age, jammed = false }: { age: number; jammed?: boolean }) {
  const sinceStrike = age - relayTiming.strike;
  // bump は4フレーム目が最大。閉じ切らずに戻る瞬間をクリック音に合わせる。
  const closed = jammed
    ? 0.43 * relayTiming.attempts.reduce<number>((sum, at) => sum + bump(age - at + 4), 0)
    : ease(sinceStrike + 5, 5);
  const live = !jammed && sinceStrike >= 0;
  const coilAge = jammed ? age - 14 : age;
  return <Group>
    <Rect x={-355} width={169} height={12} y={-6} fill={gold} />
    <Rect x={186} width={169} height={12} y={-6} fill={ivory} />
    {live && <Rect x={186} width={169 * ease(sinceStrike, 5)} height={12} y={-6} fill={gold} />}
    <Rect x={-122} y={63} width={272} height={37} fill="#8C9385" />
    {Array.from({ length: 9 }, (_, i) =>
      <Group x={-90 + i * 26} y={81} key={i} rotation={10}>
        <Rect x={-10} y={-47} width={20} height={94} cornerRadius={9} fill="#A96A40" />
        <Rect x={-10} y={-47} width={20} height={94} cornerRadius={9} fill={gold} opacity={out(coilAge - 6 - i, 3)} />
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
