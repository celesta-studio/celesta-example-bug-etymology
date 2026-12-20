import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { BenchLight, Contact } from './Contact.tsx';
import { relayTiming } from '../relayTiming.ts';
import { FONT } from '../theme.ts';
import { cue, withinChunk } from '../voice.ts';
import { Mark, Photo, Print, Slip, board, bump, defocus, ease, followLogbook, gold, ivory, log, out, ramp, red, relayView, type SceneProps } from './Print.tsx';

export function Scene2Relay({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const start = f - voice.plan.scene('s2').from;
  const mark = f - cue(voice, 's2_01', 2);
  const switchOn = f - cue(voice, 's2_01', 3);
  const rows = f - cue(voice, 's2_01', 4);
  const find = f - cue(voice, 's2_02');
  const caught = f - cue(voice, 's2_02', 1);
  const reaction = f - cue(voice, 's2_03', 1);
  const paste = f - cue(voice, 's2_04');
  const tape = f - cue(voice, 's2_04', 1);
  const time = f - cue(voice, 's2_04', 2);
  const relay = f - withinChunk(voice, 's2_04', 2, 0.49);
  const pan = out(paste + 5, 16);
  const clear = followLogbook ? ease(f - voice.plan.scene('s3').from + 14, 14) : 0;

  return <Group>
    {pan < 1 && <Group clip={{ width: 1080, height: 1920 }}>
      {/* 最初は隣の列を見る。発見の声で接点の蛾まで移動。 */}
      <Group x={540} y={800} blur={defocus(find, 21) * 0.64} rotation={-3 + ramp(start, 230) * 5}
        scale={1.09 + out(switchOn, 15) * 0.54 - out(rows, 20) * 0.62 + out(find, 35) * 0.31 + out(caught, 8) * 0.68 + bump(reaction) * 0.2}>
        <Photo src={board} w={3140} u={0.247 + ramp(start, 225) * 0.07 + out(find, 36) * 0.222}
          v={0.51 - out(rows, 40) * 0.09 + out(find, 30) * 0.065} />
      </Group>
      {switchOn < 0 && <Group>
        <Rect width={1080} height={1920} fill="#120B0566" />
        <Group x={540} y={740 - 130 * out(mark)} scale={1 + ramp(start, 100) * 0.11 - out(mark) * 0.38}>
          <Print size={275} face={FONT.latinSerif} color={ivory}>1947</Print>
          <Print size={49} y={175} color={gold}>ハーバード大学</Print>
        </Group>
        <Slip y={1000} w={724} h={232} age={mark}>
          <Print size={165} face={FONT.latinSerif}>Mark II</Print>
        </Slip>
      </Group>}
      {switchOn >= 0 && find < 0 && <RelayBank age={switchOn} rows={rows} find={find} />}
      <Slip y={334} w={607} h={133} angle={3} age={caught}>
        <Print size={53} face={FONT.mono}>Relay #70</Print>
      </Slip>
      <Group x={540} y={800} rotation={-32} scale={1 + bump(reaction) * 0.1}>
        <Mark w={890} circle age={caught} color={gold} />
      </Group>
    </Group>}
    {pan > 0 && <Group clip={{ x: 1080 * (1 - pan), width: 1080, height: 1920 }}>
      <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3600} /></Group>
      <Group x={540} y={relayView.y} blur={defocus(tape, 15)} rotation={relayView.rotation - (1 - out(tape, 30)) * 5}>
        <Photo src={log} w={1170 + out(tape, 17) * 1690 - out(time, 14) * (2860 - relayView.w)}
          u={0.5 - out(tape, 17) * 0.21 - out(time, 14) * 0.105 + out(relay, 17) * (relayView.u - 0.185)}
          v={0.5 + out(tape, 17) * (relayView.v - 0.5)} />
      </Group>
      <Group y={-245 * clear} opacity={1 - clear}>
        <Slip x={265} y={400} w={348} h={148} age={time}>
          <Print face={FONT.mono} size={92} color={red}>15:45</Print>
        </Slip>
        <Slip x={728} y={397} w={493} h={148} age={relay} angle={3}>
          <Print face={FONT.mono} size={47}>Relay #70 Panel F</Print>
        </Slip>
      </Group>
    </Group>}
  </Group>;
}

// 奥の二基が入るまでに、手前の一基を斜め上から横へ回り込んで見る。
function RelayBank({ age, rows, find }: { age: number; rows: number; find: number }) {
  const pull = ease(rows + 8, 24);
  const yaw = -0.44 + 0.66 * ease(age, 39) + 0.18 * pull;
  const enter = out(age + 1, 8);
  const leave = ease(find + 10, 10);
  return <Group opacity={enter * (1 - leave)}>
    <BenchLight />
    <Group x={540} y={300 - 25 * pull} scale={0.9 + 0.1 * enter - 0.15 * pull}>
      <Print size={146} color={ivory}>リレー</Print>
      <Mark age={age - 5} y={100} w={410} color={gold} />
    </Group>
    {pull > 0 && relayTiming.bank.map((strike, i) =>
      <Group key={strike} x={289 + i * 502} y={785 - 190 * pull} opacity={pull} scale={0.51}>
        <Contact age={rows + relayTiming.strike - strike} yaw={yaw} pitch={0.38} />
      </Group>)}
    <Group x={540} y={790 + 132 * pull + 164 * (1 - enter)} scale={1 - 0.22 * pull}>
      <Contact age={age} yaw={yaw} pitch={0.18 + 0.14 * pull} />
    </Group>
  </Group>;
}
