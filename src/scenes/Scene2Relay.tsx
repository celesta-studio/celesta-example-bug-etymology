import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { FONT } from '../theme.ts';
import { cue, withinChunk } from '../voice.ts';
import { Mark, Photo, Print, Slip, board, bump, defocus, ease, gold, ivory, log, out, ramp, red, relayView, type SceneProps } from './Print.tsx';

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
  const clear = ease(f - voice.plan.scene('s3').from + 14, 14);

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
      {switchOn >= 0 && find < 0 && <RelayStrip age={switchOn} rows={rows} find={find} />}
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

// 接点は左端で回転する。コイルに電流が流れ、接点が閉じてから右側に色を送る。
function Contact({ age }: { age: number }) {
  const closed = ease(age - 16, 5);
  return <Group>
    <Rect x={-355} width={169} height={12} y={-6} fill={gold} />
    <Rect x={186} width={169} height={12} y={-6} fill={ivory} />
    <Rect x={186} width={169 * ease(age - 21, 5)} height={12} y={-6} fill={gold} />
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
        <Rect x={-25} y={-25} width={50} height={50} cornerRadius={25} fill={x < 0 || age >= 21 ? gold : ivory} />
        <Rect x={-14} y={-4} width={28} height={8} rotation={-30} fill="#573A1B" />
      </Group>)}
  </Group>;
}

function RelayStrip({ age, rows, find }: { age: number; rows: number; find: number }) {
  const pull = ease(rows + 5, 16);
  const lift = 1 - out(age + 1, 9) + ease(find + 9, 9);
  return <Group x={540} y={529 - 874 * lift} rotation={-2 + 5 * lift}
    shadow={{ color: '#180B04B0', blur: 19, offsetX: 6, offsetY: 15 }}>
    <Rect x={-610} y={-295} width={1220} height={590} fill="#10282A" noise={{ amount: 0.045, seed: 13 }} />
    {[-264, 264].map(y => <Rect key={y} x={-610} y={y} width={1220} height={3} fill="#CAAE73" />)}
    <Print size={85} y={-171} color={ivory}>リレー</Print>
    <Group y={79} scale={1 - 0.54 * pull}>
      <Contact age={age} />
      {rows >= -5 && <>
        <Group x={-765}><Contact age={rows + 11} /></Group>
        <Group x={765}><Contact age={rows + 7} /></Group>
      </>}
    </Group>
  </Group>;
}
