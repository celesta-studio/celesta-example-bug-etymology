import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Circle, Line, Path, parseSvgPath } from '@celesta.studio/shapes';
import { BELL_SPEED, FONT } from '../theme.ts';
import { cue } from '../voice.ts';
import { Mark, Paper, Photo, Print, Slip, bump, gold, ink, ivory, lab, out, ramp, red, type SceneProps } from './Print.tsx';

export function Scene4Edison({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const rewind = f - voice.plan.scene('s4').from;
  const memo = f - cue(voice, 's4_01', 1);
  const traps = f - cue(voice, 's4_01', 3);
  const march = f - cue(voice, 's4_02');
  const november = f - cue(voice, 's4_05');
  const unknown = f - cue(voice, 's4_07', 3);

  if (memo < 0 || unknown >= 0) {
    const year = Math.round(1947 - 70 * out(rewind, cue(voice, 's4_01', 1) - voice.plan.scene('s4').from));
    return <Group>
      <Group x={540} y={960} scale={1.25 - 0.21 * out(unknown >= 0 ? unknown : rewind, 70)}>
        <Photo src={lab} w={1080} />
      </Group>
      <Rect width={1080} height={1920} fill="#160C0490" />
      {unknown < 0 ? <Group x={540} y={819}>
        <Print size={315} face={FONT.latinSerif} color={ivory}>{year}</Print>
        <Print size={71} y={251} color={gold}>約70年前へ</Print>
      </Group> : <Group x={540} y={725}>
        <Print y={-152} size={77} color={ivory}>最初に使った人は</Print>
        <Group scale={1 + bump(unknown - 9) * 0.12}>
          <Print y={65} size={153} face={FONT.latinSerif} color={gold}>UNKNOWN</Print>
          <Mark age={unknown - 8} w={838} y={179} />
        </Group>
        <Slip x={0} y={403} age={f - cue(voice, 's4_07', 4)} w={328} h={160}>
          <Print size={100} color={red}>不明</Print>
        </Slip>
      </Group>}
    </Group>;
  }

  const age = november >= 0 ? november : march >= 0 ? march : memo;
  const land = out(age + 1, 13);
  return <Group>
    <Group x={540} y={960}>
      {march < 0 ? <Photo src={lab} w={1190} /> : <Paper w={1080} h={1920} />}
    </Group>
    <Group x={540 + 1300 * (1 - land)} y={0} rotation={-9 * (1 - land)} blur={8 * (1 - out(age - 4, 7))}>
      <Rect x={-587} width={47} height={1920} fill="#46291435" />
      <Group y={960}><Paper w={1080} h={1920} /></Group>
      <Rect x={-489} y={0} width={3} height={1920} fill="#AA453335" />
      <Rect x={-480} y={0} width={1} height={1920} fill="#AA45334A" />
      <Print y={176} size={35} face={FONT.mono}>THOMAS A. EDISON</Print>
      <Rect x={-441} y={235} width={882} height={3} fill={ink} />
      <Rect x={-441} y={245} width={882} height={1} fill={ink} />
      <Print y={349} size={70}>{november >= 0 ? '1878年11月の手紙' : march >= 0 ? '1878年3月の手紙' : '1877年のメモ'}</Print>
      {march < 0 ? <>
        <Group y={784} rotation={-5 + ramp(memo, 105) * 4}>
          <Print y={-222} size={44} face={FONT.mono}>NS7704ZAQ</Print>
          <Group x={1210 * (1 - ramp(memo - 10, Math.max(1, memo - traps - 10)))}
            scale={1 + out(traps, 13) * 0.1}>
            <Print x={-1210} size={151} face={FONT.handwriting}>May 10, 1877</Print>
            <Print size={196} face={FONT.handwriting} color={red}>bug traps</Print>
            <Mark y={133} w={742} age={traps} />
          </Group>
        </Group>
        <Print y={1196} size={60}>発明家エジソンの技術メモ</Print>
      </> : november < 0 ? <Telephone voice={voice} /> : <Letter voice={voice} />}
    </Group>
  </Group>;
}

// 呼び出し装置の模式図。左右のベルに振り子を当て、故障の言葉で動きを止める。
const resonance = parseSvgPath('M 0 -79 Q 38 0 0 79 M 33 -110 Q 92 0 33 110');
function Telephone({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const phone = f - cue(voice, 's4_02', 1);
  const ring = f - cue(voice, 's4_02', 2);
  const bug = f - cue(voice, 's4_02', 3);
  const insect = f - cue(voice, 's4_03');
  const correction = f - cue(voice, 's4_04');
  const joke = f - cue(voice, 's4_04', 2);
  const phase = Math.sin(Math.max(0, Math.min(ring, ring - bug)) * BELL_SPEED);
  const strike = bug < 0 && ring > 0;
  return <Group>
    <Print y={509} size={68} face={FONT.handwriting}>To William Orton</Print>
    <Group y={806} scale={0.87 + 0.13 * out(phone, 20) + 0.08 * bump(bug)} rotation={4 * bump(insect)}>
      <Rect x={-317} y={-71} width={634} height={270} fill="#88491016" stroke={ink} strokeWidth={5} />
      {[-1,1].map(side => <Group key={side} x={side * 214} rotation={side < 0 ? 180 : 0}>
        {[154,145,122,111,37,29,10].map(r => <Circle key={r} anchorX={0.5} anchorY={0.5} radius={r}
          fill={r === 154 ? '#EAD5A6' : r === 10 ? ink : '#00000000'} stroke={ink} strokeWidth={r === 154 ? 6 : 2.5} />)}
        {Array.from({length:26}, (_,i) => <Group key={i} rotation={i * 3 + 31}>
          <Line x1={0} y1={126} x2={0} y2={141} stroke={ink} strokeWidth={2} />
        </Group>)}
        {strike && <Path x={186} commands={resonance} stroke={red} strokeWidth={6} opacity={0.5 + side * phase * 0.48} />}
      </Group>)}
      <Group y={166} rotation={phase * 12}>
        <Line x1={0} y1={0} x2={0} y2={-171} stroke={ink} strokeWidth={13} />
        <Circle y={-171} anchorX={0.5} anchorY={0.5} radius={26} fill={red} />
        <Circle anchorX={0.5} anchorY={0.5} radius={17} fill={ink} />
      </Group>
      {correction >= 0 && <Mark y={27} age={correction} w={872} circle />}
    </Group>
    <Group y={1179} rotation={-3} scale={1 + bump(insect) * 0.18 + bump(correction) * 0.11}>
      {bug < 0 ? <Print size={76}>{phone < 0 ? 'オートン宛て' : '電話の呼び出し装置'}</Print> :
        <Print size={insect < 0 ? 184 : 107} color={red} face={insect < 0 ? FONT.handwriting : FONT.serif}>
          {insect < 0 ? 'bug' : correction < 0 ? '虫？' : joke < 0 ? '不具合' : '学名風の冗談'}
        </Print>}
      <Mark y={81} age={joke} w={648} />
    </Group>
  </Group>;
}

function Letter({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const read = f - cue(voice, 's4_05', 1);
  const translate = f - cue(voice, 's4_05', 2);
  const echo = f - cue(voice, 's4_06');
  const who = f - cue(voice, 's4_06', 1);
  const explain = f - cue(voice, 's4_07');
  const shared = f - cue(voice, 's4_07', 1);
  const focus = out(echo, 13) - out(explain, 18);
  return <Group>
    <Group y={746 - focus * 28} rotation={-3 + out(read, 98) * 2} scale={1 + focus * 0.065}>
      <Group opacity={1 - focus}><Print y={-235} size={53} face={FONT.handwriting}>November 13, 1878</Print></Group>
      <Group clip={{x:-510,y:-182,width:1020 * out(read + 33, 51),height:157}}>
        <Print y={-102} size={98} face={FONT.handwriting}>“Bugs” — as such little</Print>
      </Group>
      <Group clip={{x:-510,y:-28,width:1020 * out(read, 61),height:158}}>
        <Print y={39} size={94} face={FONT.handwriting}>faults and difficulties</Print>
      </Group>
      <Group clip={{x:-510,y:130,width:1020 * out(read - 28, 51),height:174}}>
        <Print y={190} size={114 + 36 * focus} face={FONT.handwriting} color={red}>are called</Print>
      </Group>
      <Mark y={275} w={473 + 150 * focus} age={echo} />
    </Group>
    <Group y={1156} rotation={1.5}>
      {translate >= 0 && echo < 0 && <>
        <Print size={66} y={-51}>小さな欠陥や困難は</Print>
        <Print size={72} color={red} y={53}>バグと呼ばれている</Print>
      </>}
      {echo >= 0 && <>
        <Rect x={-391} y={-37} width={782 * out(echo, 15)} height={106} fill="#F0BA37A6" />
        <Print size={85}>{shared >= 0 ? '周りにも通じた？' : who >= 0 && explain < 0 ? '命名者は？' : '呼ばれている'}</Print>
        <Mark w={615} age={shared} y={75} />
      </>}
    </Group>
  </Group>;
}
