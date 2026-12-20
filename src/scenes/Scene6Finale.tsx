import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { FONT } from '../theme.ts';
import { cue, withinChunk } from '../voice.ts';
import { Clip, Fold, Mark, Paper, Photo, Print, Slip, bump, defocus, gold, ink, ivory, log, out, ramp, red, SpecimenBox, type SceneProps } from './Print.tsx';

export function Scene6Finale({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const start = f - voice.plan.scene('s6').from;
  const first = f - cue(voice, 's6_01', 1);
  const actual = f - cue(voice, 's6_02');
  const number = f - cue(voice, 's6_02', 1);
  const word = f - cue(voice, 's6_02', 2);
  const moth = f - withinChunk(voice, 's6_02', 2, 0.49);
  const pun = f - cue(voice, 's6_02', 4);
  const years = f - cue(voice, 's6_03');
  const archive = f - cue(voice, 's6_04');
  const keep = f - cue(voice, 's6_04', 1);
  const end = f - cue(voice, 's6_04', 3);

  if (word < 0) return <Group>
    <SpecimenBox zoom={1.22 - out(start, 27) * 0.3 + out(actual, 15) * 0.10} tilt={1 - 6 * out(actual, 17)} />
    <Group x={540} y={345} rotation={-1.3}>
      <Print size={actual < 0 ? 121 : 100} color={ivory}>{actual < 0 ? '最初のバグ' : '本物の虫だった'}</Print>
      {actual < 0 && <Mark w={706} age={first} />}
    </Group>
    <Group x={540} y={1162} rotation={-4} scale={1 + bump(number) * 0.13}>
      <Print size={146} face={FONT.latinSerif} color={gold}>{actual < 0 ? 'bug' : 'actual bug'}</Print>
    </Group>
  </Group>;

  if (archive < 0) return <Group>
    <Group x={540} y={960}>
      <Paper w={1080} h={1920} />
      <Fold x={-380} h={1920} w={95} />
    </Group>
    <Group x={540} y={388} scale={1.15 - 0.15 * out(word, 10)}>
      <Print y={-134} size={66} face={FONT.mono}>1877</Print>
      <Print size={165}>言葉が先</Print>
      <Print y={162} size={107} face={FONT.handwriting} color={red}>bug traps</Print>
    </Group>
    <Group y={707 + 1370 * (1 - out(moth, 14))}>
      <Group clip={{ width: 1080, height: 1350 }}>
        <Group x={540} y={396} rotation={-2}>
          <Photo src={log} w={2430 + ramp(moth, 188) * 534} u={0.29} v={0.615} />
        </Group>
      </Group>
      <Group x={540} y={44} rotation={-2} shadow={{ color: '#25160999', blur: 15, offsetX: 3, offsetY: 13 }}>
        <Paper w={1200} h={213} />
        <Rect x={-600} y={-107} width={1200} height={214} fill="#B32D23" blendMode="multiply" />
        <Print size={154} color={ivory}>蛾はあと</Print>
        <Clip x={-431} y={-77} angle={10} />
      </Group>
      <Slip x={220} y={282} w={263} h={116} angle={-6} age={moth - 7}>
        <Print size={66} face={FONT.mono}>1947</Print>
      </Slip>
    </Group>
    {years >= 0 ? <Slip y={367} w={950} h={498} age={years} angle={-5}>
      <Print size={183} y={-82} color={red}>70年越し</Print>
      <Print size={99} y={119}>の言葉遊び</Print>
    </Slip> : <Mark x={540} y={551} w={477} age={pun} circle />}
  </Group>;

  const pull = out(keep, 41);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3520} /></Group>
    <Group x={540} y={811} blur={defocus(keep, 28)} rotation={-2 + pull * 4} scale={1 + 0.14 * ramp(end, 65)}>
      <Photo src={log} w={3700 - pull * 2600} u={0.29 + 0.21 * pull} v={0.615 - 0.115 * pull} />
    </Group>
    <Slip y={258} w={894} h={171} age={keep} angle={-1}>
      <Print size={46} y={-19} color={ink}>スミソニアン国立アメリカ歴史博物館</Print>
      <Print y={55} size={31} face={FONT.mono} color={red}>NH 96566-KN</Print>
    </Slip>
    {end >= 0 && <Group x={540} y={1222} scale={out(end, 7)}>
      <Rect x={-352} y={-74} width={704} height={148} fill={ink} />
      <Print size={69} color={ivory}>出典は概要欄に</Print>
    </Group>}
  </Group>;
}
