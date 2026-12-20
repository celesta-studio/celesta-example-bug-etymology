import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { FONT } from '../theme.ts';
import { cue } from '../voice.ts';
import { Mark, Photo, Print, Slip, board, bump, gold, ivory, log, out, red, SpecimenBox, type SceneProps } from './Print.tsx';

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

  if (turn < 0) return <Group>
    <Group x={540 + Math.sin(breakDown * 2) * 26 * bump(breakDown)} y={810}
      rotation={-4 + out(machine, 44) * 7 - bump(breakDown) * 4}
      scale={1 + out(machine, 47) * 0.55 + out(breakDown, 8) * 0.38 - out(famous, 12) * 0.5}>
      <Photo src={board} w={2670} u={0.54} v={0.485} />
    </Group>
    <Slip y={345} w={540} h={170} age={breakDown} angle={-7}>
      <Print size={101} color={red}>{famous < 0 ? '故障！' : '有名な説'}</Print>
    </Slip>
  </Group>;

  // 一瞬暗くしてから日誌の実物を机に滑り込ませる。まだ答えの単語は指さない。
  const land = out(evidence, 15);
  const zoom = out(twist + 4, 13);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3500} /></Group>
    <Rect width={1080} height={1920} fill="#160E07" opacity={0.85 - land * 0.8} />
    <Group x={540 + (1 - land) * 1640 + 280 * zoom} y={790 - zoom * 130}
      rotation={12 - land * 14 + zoom * 3} scale={1 + out(evidence, 68) * 0.29 + zoom * 1.02}>
      <Photo src={log} w={1070} />
    </Group>
    {evidence < 0 ? <Print x={540} y={770} size={153} color={ivory}>でもね、</Print> :
      <Slip y={twist < 0 ? 268 : 350} w={twist < 0 ? 530 : 710} h={156} age={twist < 0 ? evidence : twist}>
        <Print size={84} color={twist < 0 ? undefined : red}>{twist < 0 ? '証拠の日誌' : '話が違う。'}</Print>
      </Slip>}
  </Group>;
}
