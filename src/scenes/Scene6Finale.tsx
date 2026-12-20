import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Screw, brass, metal } from './Materials.tsx';
import { YearSpan } from './YearDial.tsx';
import { FONT } from '../theme.ts';
import { cue, withinChunk } from '../voice.ts';
import { Fold, Mark, Paper, Photo, Print, bump, defocus, ease, gold, ink, ivory, log, out, ramp, red, SpecimenBox, type SceneProps } from './Print.tsx';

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
  const store = f - cue(voice, 's6_04', 2);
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

  if (archive < 0) {
    const slide = out(moth, 17);
    const span = ease(years, 23);
    return <Group>
      <Group x={540} y={960}>
        <Paper w={1080} h={1920} />
        <Fold x={-380} h={1920} w={95} />
      </Group>
      <Group x={540} y={359} rotation={-6 + 4 * slide} scale={1.18 - 0.18 * out(word, 13)}>
        <Print y={-127} size={74} face={FONT.handwriting}>May 10, 1877</Print>
        <Print y={49} size={189} face={FONT.handwriting} color="#173652">bug traps</Print>
        <Mark y={69} x={-206} w={358} age={pun} circle />
      </Group>
      <Group y={811 + 1220 * (1 - slide)}>
        <Group clip={{ width: 1080, height: 1170 }}>
          <Group x={540} y={233} rotation={-1.9}>
            <Photo src={log} w={2440 + ramp(moth, 188) * 430} u={0.29} v={0.615} />
          </Group>
        </Group>
      </Group>
      {/* 1877 年の筆記と 1947 年の蛾を、同じ目盛りの両端で結ぶ。 */}
      <Group x={540} y={688}>
        <YearSpan span={span} reveal={slide} age={years} />
      </Group>
    </Group>;
  }

  const pull = out(keep, 41);
  const close = ease(store, 19);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3520} /></Group>
    <Group x={540} y={811 - 46 * pull} rotation={-2 + pull * 3} blur={defocus(keep + 2, 30) * 1.3} scale={1 - 0.12 * close}>
      <Rect x={-574} y={-494} width={1148} height={1037} fill="#132320" stroke="#694126" strokeWidth={21} />
      <Paper w={1100} h={924} />
      <Group clip={{ x: -1480 + 927 * pull, y: -1190 + 715 * pull, width: 2960 - 1854 * pull, height: 2360 - 1410 * pull }}>
        <Photo src={log} w={3700 - pull * 2680} u={0.29 + 0.21 * pull} v={0.615 - 0.115 * pull} />
      </Group>
      {/* 収納ケースの蓋を閉める。ラベルには写真番号と区別して博物館の資料番号を記す。 */}
      <Group y={1185 - 1671 * close} shadow={{color:'#1A0E0899', blur:21, offsetX:3, offsetY:-8}}>
        <Rect x={-564} width={1128} height={1009} fill={metal(1009,['#325451','#173835','#12332F','#0C2121'])} noise={{amount:0.055,seed:24}} />
        <Rect x={-564} y={997} width={1128} height={25} fill={metal(25,['#263F39','#0A1918'])} />
        <Rect x={-541} y={22} width={1082} height={963} fill="#00000000" stroke="#B29055" strokeWidth={4} />
        <Group y={474} opacity={ease(store - 13, 8)}>
          <Rect x={-478} y={-181} width={956} height={362} fill={metal(362,brass)} stroke="#644D2C" strokeWidth={8}
            shadow={{color:'#020703A8', offsetX:6, offsetY:13, blur:10}} />
          <Paper w={833} h={310} />
          <Screw x={-446} />
          <Screw x={446} angle={-48} />
          <Print size={102} y={-75} face={FONT.latinSerif}>Smithsonian</Print>
          <Print size={41} y={19} color={ink}>国立アメリカ歴史博物館</Print>
          <Print y={99} size={58} face={FONT.mono} color={red}>1994.0191.01</Print>
        </Group>
        <Group y={820} opacity={out(end, 8)}>
          <Print size={65} color={ivory}>出典は概要欄に</Print>
          <Mark age={end} w={448} y={58} color={gold} />
        </Group>
      </Group>
    </Group>
  </Group>;
}
