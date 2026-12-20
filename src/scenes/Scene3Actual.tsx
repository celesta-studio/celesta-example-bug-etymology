import { Group, Rect, Span, useCurrentFrame } from '@celesta.studio/react';
import { BenchLight, Contact } from './Contact.tsx';
import { FONT, WORLD } from '../theme.ts';
import { cue } from '../voice.ts';
import { Mark, Paper, Photo, Print, Slip, board, bump, ease, followLogbook, gold, ink, ivory, log, out, ramp, red, relayView, type SceneProps } from './Print.tsx';

export function Scene3Actual({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const { actualStopFrame, actualUnderlineStart } = voice.cues;
  const read = f - actualUnderlineStart;
  const hit = f - actualStopFrame;
  const question = f - cue(voice, 's3_03');
  const insist = f - cue(voice, 's3_04', 1);
  const rethink = f - cue(voice, 's3_05');

  if (rethink >= 0) return <TwoMeanings voice={voice} />;

  const approach = ramp(read, actualStopFrame - actualUnderlineStart);
  const punch = out(hit, 9);
  const pull = followLogbook ? ease(f - voice.plan.scene('s3').from, 22) : 1;
  const w = relayView.w + (1360 - relayView.w) * pull + 240 * approach + 3180 * punch + 580 * out(question, 11);
  const u = relayView.u + (0.462 - relayView.u) * pull - (0.462 - WORLD.logbook.actualNorm.x) * punch;
  const v = relayView.v + 0.114 * out(read, 55);
  const wipe = out(insist, 13);
  const translate = ease(f - cue(voice, 's3_02'), 9);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3600} /></Group>
    {hit >= 0 && <Group x={540} y={960} opacity={punch}><Paper w={1080} h={1920} /></Group>}
    <Group x={540} y={relayView.y + (722 - relayView.y) * pull} rotation={relayView.rotation - (relayView.rotation + 1) * pull + punch} clip={{x: -620, y: -870 + 643 * punch, width: 1240, height: 2200 - 1750 * punch}}>
      <Photo src={log} w={w} u={u} v={v} />
      {WORLD.logbook.wordsNorm.map(({ word, x0, x1, y }, i) => {
        const length = ramp(read - 18 - i * 8, 8);
        if (!length || (hit > 0 && i !== 1)) return null;
        return <Rect key={word} x={(x0 - u) * w} y={(y - v) * w * 2285 / 2889 + 3}
          width={(x1 - x0) * w * length} height={6 + 5 * punch} fill={i === 1 ? red : ink} />;
      })}
      <Mark w={w * 0.123} age={hit} circle />
    </Group>

    {hit >= 0 && <Group x={540} y={298} opacity={ease(hit - 2, 8)}>
      <Print face={FONT.latinSerif} size={231} color={red}>actual</Print>
    </Group>}
    {question < 0 ? <Slip y={1122} w={963} h={156 + 104 * translate} angle={1} age={read}>
      <Print size={58} y={-54 * translate} face={FONT.latinSerif}>First <Span color={hit >= 0 ? red : ink}>actual</Span> case of bug being found.</Print>
      {f >= cue(voice, 's3_02') && <Print size={41} y={48}>バグが見つかった、<Span color={red}>本物の</Span>事例の第1号</Print>}
    </Slip> : <Group x={540} y={1120} rotation={-3} scale={1 + 0.14 * bump(question)}>
      {wipe > 0 && <Rect width={502 * wipe} x={-250} y={-35} height={112} rotation={-2} fill="#F8BF3ECC" />}
      <Print size={122} color={red}>{insist < 0 ? '本物の？' : '本物の'}</Print>
      <Mark age={insist} y={72} w={436} />
    </Group>}
  </Group>;
}

// 画面を上下に割り、同じ語に違う絵が対応するのを見せる。写真と説明には別々の領域を確保。
function TwoMeanings({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const think = f - cue(voice, 's3_05');
  const metaphor = f - cue(voice, 's3_05', 1);
  const gear = f - cue(voice, 's3_06', 1);
  const common = f - cue(voice, 's3_06', 4);
  const moth = f - cue(voice, 's3_07');
  const journal = f - cue(voice, 's3_07', 2);
  const answer = f - cue(voice, 's3_07', 4);
  const split = out(moth, 15);
  const divide = 1080 - 469 * split;
  const introduce = ease(metaphor - 6, 19);
  const fault = introduce * (1 - ease(moth + 11, 11));
  const inspect = ease(gear - 4, 22) - ease(common + 6, 22);
  const titleY = 440 - (248 + 18 * inspect) * introduce + 33 * split;
  const titleScale = 1 - 0.35 * introduce - 0.07 * inspect + 0.02 * split;
  const explanation = gear >= 0 ? '機械の不具合' : metaphor >= 30 ? '接点が閉じない' : '虫じゃないバグ？';
  return <Group>
    <Group x={540} y={960}><Paper w={1080} h={1920} /></Group>
    <Group clip={{ width: 1080, height: divide }}>
      <Group x={540} y={515 - split * 190} rotation={-3 + ramp(think, 280) * 6}>
        <Photo src={board} u={0.22 + ramp(think, 260) * 0.093} w={2100 + 820 * out(gear, 18)} />
      </Group>
      <Rect width={1080} height={1080} fill="#160F09A8" />
      {/* さっきと同じ接点が今度は閉じない。右側へ電流が届かない例を見せる。 */}
      {fault > 0 && <Group opacity={fault}>
        <BenchLight />
        <Group x={540} y={671 + 30 * inspect} scale={0.95 + 0.05 * inspect}>
          <Contact age={metaphor} jammed yaw={-0.39 + 0.51 * ease(metaphor, 139)}
            pitch={0.16 - 0.08 * inspect} zoom={1 + 0.95 * inspect} focus={[1.28 * inspect, 0.53 * inspect]} />
          <Group x={240 - 175 * inspect} y={-109 + 95 * inspect} scaleY={1.7}>
            <Mark w={340 + 163 * inspect} color="#FF6849" age={gear - 5} circle />
          </Group>
        </Group>
      </Group>}
      <Group x={540} y={titleY} scale={titleScale + 0.15 * bump(think)}>
        <Print face={FONT.latinSerif} size={349} color={gold}>bug</Print>
      </Group>
      <Group x={540} opacity={1 - introduce + split} y={784 - 320 * split} scale={1 + bump(gear) * 0.14 - 0.24 * split}>
        <Print size={112} color={ivory}>{gear >= 0 ? '機械の不具合' : metaphor >= 0 ? '本物じゃない？' : '？'}</Print>
        <Mark age={gear} y={69} w={652} color={gold} />
      </Group>
    </Group>
    {moth < 0 ? <Group x={540} y={1210}>
      <Print size={88} color={red}>{common >= 0 ? 'すでに通じる言葉' : explanation}</Print>
      <Mark w={631} y={54} age={common} />
    </Group> : <>
      <Group clip={{ y: divide + 162, width: 1080, height: Math.max(0, 1137 - divide - 162) }}>
        <Group x={540} y={951} rotation={2 - 4 * out(journal, 55)}>
          <Photo src={log} w={2610 - out(journal, 18) * 610 + 420 * ramp(moth, 180)} u={0.288} v={0.615} />
        </Group>
      </Group>
      <Group x={540} y={divide + 81} scale={1 + 0.09 * bump(answer)}>
        <Group opacity={out(moth - 7, 6)}><Print size={106} color={red} face={FONT.latinSerif}>actual bug</Print></Group>
      </Group>
      <Group x={540} y={1250} opacity={out(moth - 8, 9)} scale={1 + 0.1 * bump(answer)}>
        <Print size={79} color={red}>{answer < 0 ? '本物の虫' : 'だから洒落に'}</Print>
        <Mark w={487} age={answer} y={53} />
      </Group>
    </>}
  </Group>;
}
