import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { FONT } from '../theme.ts';
import { cue } from '../voice.ts';
import { Mark, Photo, Print, board, bump, defocus, ease, gold, ivory, log, out, red, SpecimenBox, type SceneProps } from './Print.tsx';

const spark = parseSvgPath('M 0 0 L 109 -48 L 96 -11 L 243 -72 L 73 21 L 85 -17 Z');

export function Scene1Hook({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const bug = f - cue(voice, 's1_01', 1);
  const machine = f - cue(voice, 's1_02');
  const breakDown = f - cue(voice, 's1_02', 1);
  const famous = f - cue(voice, 's1_02', 2);
  const turn = f - cue(voice, 's1_03');
  const evidence = f - cue(voice, 's1_03', 1);
  const twist = f - cue(voice, 's1_03', 2);

  if (machine < 0) return <Group>
    <SpecimenBox tilt={-8 + 11 * out(f, 24)} zoom={1.055 - out(f, 15) * 0.115 + f * 0.001 + bump(bug) * 0.09} />
    <Group x={540} y={235} rotation={-1.3}>
      <Print face={FONT.mono} size={36} color={gold}>1947. 09. 09</Print>
      {[-1,1].map(side => <Rect key={side} x={side * 264} anchorX={0.5} width={194} height={2} fill="#B99B66" />)}
    </Group>
    <Group x={540} y={393} rotation={-1.3}>
      <Print size={111} color={ivory}>最初のバグは</Print>
    </Group>
    <Group x={540} y={1150} scale={1 + bump(bug) * 0.07} rotation={-3}>
      <Print x={-138} size={117} color={ivory}>本物の</Print>
      <Group x={165} y={-8} scale={1 + bump(bug) * 0.13}>
        <Print size={226} color={gold}>蛾</Print>
      </Group>
      <Print x={337} size={166} color={gold} face={FONT.latinSerif}>?</Print>
      <Mark w={405} x={-132} y={88} age={bug} />
    </Group>
  </Group>;

  // 接点の蛾から、同じ位置に貼られた標本へつなぐ。
  const pull = ease(evidence, 27);
  const zoom = ease(twist + 5, 18);
  return <Group>
    {turn >= 0 && <>
      <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3500} /></Group>
      <Group x={540} y={808 - 92 * zoom} rotation={-3 + 4 * zoom}
        blur={defocus(evidence, 27) + defocus(twist + 5, 18)} shadow={{color:'#1E1108B0',offsetX:9,offsetY:12,blur:23}}>
        <Photo src={log} w={2620 - 1290 * pull + 1095 * zoom}
          u={0.29 + 0.17 * pull - 0.07 * zoom} v={0.615 + 0.057 * zoom} />
      </Group>
    </>}
    {turn < 0 && <Group>
      <Group x={540 + Math.sin(breakDown * 2) * 26 * bump(breakDown)} y={810}
        rotation={-4 + out(machine, 44) * 7 - bump(breakDown) * 4}
        scale={1 + out(machine, 47) * 0.55 + out(breakDown, 8) * 0.38 - out(famous, 12) * 0.5}>
        <Photo src={board} w={2670} u={0.54} v={0.485} />
      </Group>
      {breakDown >= 0 && breakDown < 23 && <Group x={444} y={774} opacity={1 - ease(breakDown - 8, 15)}>
        {[-109, -83, -31, 1, 65, 140, 170].map((angle, i) =>
          <Group key={angle} rotation={angle}>
            <Path commands={spark} x={132 + 117 * out(breakDown, 15)} scale={(i % 2 ? 0.7 : 1.1) * out(breakDown, 4)}
              fill={i % 2 ? ivory : gold} stroke="#A97623" strokeWidth={3} />
          </Group>)}
      </Group>}
    </Group>}
    {twist >= 0 && <Group x={802} y={1083} rotation={-11} scale={out(twist, 7)}>
      <Print size={270} face={FONT.handwriting} color={red}>?</Print>
    </Group>}
  </Group>;
}
