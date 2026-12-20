import { Group, Rect, Static } from '@celesta.studio/react';
import { defineShader } from '@celesta.studio/shader';
import { relayTiming } from '../relayTiming.ts';
import model from './relay.wgsl';
import { bump, ease, out } from './Print.tsx';

const relay = defineShader({
  name: 'relay', wgsl: model,
  params: { axis: 'vec2', live: 'f32', coil: 'f32', yaw: 'f32', pitch: 'f32', zoom: 'f32', focus: 'vec2' },
});

export function Contact({ age, jammed = false, yaw = 0, pitch = 0.22, zoom = 1, focus = [0, 0] }: {
  age: number; jammed?: boolean; yaw?: number; pitch?: number; zoom?: number; focus?: [number, number];
}) {
  const closed = jammed
    ? 0.43 * relayTiming.attempts.reduce<number>((t, at) => t + bump(age - at + 4), 0)
    : ease(age - relayTiming.strike + 5, 5);
  const angle = 0.365 * (1 - closed);
  return <Group>
    {!jammed && <Rect x={-468} y={193} width={936} height={172} fill={{
      type: 'radial', center: { x: 468, y: 86 }, radius: 487,
      stops: [{ offset: 0, color:'#020907F0' }, { offset: 1, color:'#02090700' }],
    }} blur={36} />}
    <Rect x={-540} y={-403} width={1080} height={806} fill="#122824" shader={relay({
      axis: [Math.cos(angle), Math.sin(angle)], live: jammed ? 0 : out(age - relayTiming.strike + 1, 4),
      coil: ease(age - (jammed ? 19 : 5), 10), yaw, pitch, zoom, focus,
    })} />
  </Group>;
}

// 梨地の奥に拡散した照明を当て、暗い筐体の輪郭を出す。
export function BenchLight() {
  return <Static deps={[]}>
    <Rect width={1080} height={1920} noise={{ amount: 0.036, seed: 8 }} fill={{
      type: 'radial', center: { x: 464, y: 703 }, radius: 853,
      stops: [{offset:0, color:'#476059'}, {offset:0.7, color:'#122828'}, {offset:1, color:'#091616'}],
    }} />
  </Static>;
}
