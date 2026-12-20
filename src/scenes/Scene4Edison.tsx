import { Group, Image, Rect, Text, useCurrentFrame } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { FONT } from '../theme.ts';
import { cue } from '../voice.ts';
import { Fold, Mark, Paper, Photo, Print, bump, ease, gold, ink, ivory, lab, out, ramp, red, type SceneProps } from './Print.tsx';

const pen = '#18334A';
const script = FONT.handwriting;
const engraving = './assets/telephone-bonnafoux.jpg';
const patent = './assets/edison-us203017.png';
const needle = parseSvgPath('M -27 92 L 0 144 L 27 92 Z');
const cast = { color: '#1D100BA3', blur: 31, offsetX: 7, offsetY: 18 };

export function Scene4Edison({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const memo = f - cue(voice, 's4_01', 1);
  const march = f - cue(voice, 's4_02');
  const november = f - cue(voice, 's4_05');
  const unknown = f - cue(voice, 's4_07', 3);
  if (memo < 0) return <Rewind voice={voice} />;

  // 新しい紙を差し込む。暗い机を一瞬だけ挟まないよう次の紙を下に敷く。
  const age = november >= 0 ? november : march >= 0 ? march : memo;
  const move = 1 - out(age + 1, 15);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1870s.jpg" w={3520} /></Group>
    <Group x={570} y={940} rotation={3}><Paper w={1000} h={2010} /></Group>
    <Group x={540 + 1120 * move} y={948 - 116 * move} rotation={-0.7 - 6 * move + 1.5 * ease(age, 280)}
      shadow={cast} blur={10 * move}>
      <Paper w={1020} h={2030} />
      <Fold x={-203} h={2030} w={130} />
      <Fold x={244} h={2030} w={80} />
      <Group y={-948}>
        {march < 0 ? <Memo voice={voice} /> : november < 0 ? <Telephone voice={voice} /> :
          unknown < 0 ? <Letter voice={voice} /> : <Origin age={unknown} stamp={f - cue(voice, 's4_07', 4)} />}
      </Group>
    </Group>
  </Group>;
}

// 読み始めと読み終わりを長く残し、途中だけ急加速。端点では正確に静止する。
function easeInOutExpo(age: number, duration: number) {
  const t = ramp(age, Math.max(1, duration));
  if (t === 0 || t === 1) return t;
  return t < 0.5 ? 2 ** (20 * t - 11) : 1 - 2 ** (9 - 20 * t);
}

function Rewind({ voice }: SceneProps) {
  const start = voice.plan.scene('s4').from;
  const age = useCurrentFrame() - start;
  const run = cue(voice, 's4_01', 1) - start;
  const progress = easeInOutExpo(age, run - 4);
  const year = 1947 - 70 * progress;
  return <Group>
    <Group x={540 + 124 * progress} y={953} scale={1.38 - 0.12 * progress}>
      <Photo src={lab} w={1110} />
    </Group>
    <Rect width={1080} height={1920} fill="#110B0780" />
    <Group x={540} y={775} scale={0.84 + 0.16 * ease(age, 12) + 0.06 * bump(age - run + 12)}>
      <Print y={-85} size={310} face={FONT.latinSerif} color={ivory}>{Math.round(year)}</Print>
      <Rect x={-590} width={1180} height={155} y={119} fill="#1F1209" />
      {Array.from({ length: 115 }, (_, i) => {
        const mark = 1855 + i;
        const x = (mark - year) * 29;
        if (Math.abs(x) > 712) return null;
        return <Group key={i} x={x} y={135}>
          <Rect x={-2} width={mark % 5 ? 2 : 4} height={mark % 5 ? 27 : 59} fill={ivory} />
          {mark % 10 === 0 && <Print y={90} size={35} face={FONT.mono} color={ivory}>{mark}</Print>}
        </Group>;
      })}
      <Path commands={needle} fill={gold} />
      <Rect x={-4} y={135} width={8} height={147} fill={gold} />
      <Print y={416} size={74} color={gold}>約70年前へ</Print>
    </Group>
  </Group>;
}

// 年月は整理用の見出し。引用の筆記体から独立させる。
function Heading({ title, date }: { title: string; date: string }) {
  return <Group y={204}>
    <Text x={-425} anchorY={0.5} fontFamily={FONT.serif} fontSize={47} fontWeight={700} color={ink}>{title}</Text>
    <Text x={427} anchorX={1} anchorY={0.5} fontFamily={FONT.mono} fontSize={35} color={pen}>{date}</Text>
    <Rect x={-430} y={57} width={860} height={3} fill={ink} />
    <Rect x={-430} y={66} width={860} height={1} fill={ink} />
  </Group>;
}

function Memo({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const age = f - cue(voice, 's4_01', 1);
  const glide = f - cue(voice, 's4_01', 2);
  const traps = f - cue(voice, 's4_01', 3);
  const pan = easeInOutExpo(glide + 9, glide - traps + 12);
  const sweep = Math.sin(Math.PI * pan);
  return <Group>
    <Heading title="エジソンの技術メモ" date="NS7704ZAQ" />
    <Group y={819 - 67 * sweep} rotation={-7 + 4 * pan} scale={0.93 + 0.17 * ease(age, 26) + 0.27 * sweep - 0.1 * ease(traps, 20)}>
      {[0, 1, 2, 3, 4, 5].map(i => <Rect key={i} x={-770} y={i * 177 - 413} width={1540} height={2} fill="#28435D44" />)}
      <Group x={1280 * (1 - pan) - 28 * bump(traps)} blur={sweep * 11}>
        <Print x={-1280} y={-94} size={158} face={script} color={pen}>May 10, 1877</Print>
        <Print x={-1200} y={100} size={107} face={script} color={pen}>T. A. Edison</Print>
        <Print y={-62} size={219} face={script} color={pen}>bug traps</Print>
        <Mark age={traps - 3} y={101} w={804} />
      </Group>
    </Group>
    <Group x={236} y={1190} rotation={-5} opacity={out(traps, 8)}>
      <Print size={68} color={red}>1877年</Print>
      <Mark age={traps - 8} circle w={368} />
    </Group>
  </Group>;
}

function Telephone({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const age = f - cue(voice, 's4_02');
  const phone = f - cue(voice, 's4_02', 1);
  const ring = f - cue(voice, 's4_02', 2);
  const bug = f - cue(voice, 's4_02', 3);
  const insect = f - cue(voice, 's4_03');
  const correction = f - cue(voice, 's4_04');
  const genus = f - cue(voice, 's4_04', 2);

  if (insect >= 0) return <Group>
    <Heading title="オートン宛の手紙" date="MAR. 1878" />
    <Group y={624} rotation={-4} scale={1 + 0.15 * bump(insect)}>
      <Print y={-165} size={88} face={script} color={pen}>I did find a</Print>
      <Print size={221} face={script} color={pen}>“bug”</Print>
      {correction >= 0 && <Mark y={20} w={552} age={correction} circle />}
      <Print y={205} size={84} face={script} color={pen}>in my apparatus</Print>
    </Group>
    <Group y={1119} scale={1 + 0.13 * bump(correction)}>
      {genus < 0 ? <Print size={129} color={red}>{correction < 0 ? '虫？' : '不具合'}</Print> :
        <Group rotation={-3 + 3 * ease(genus, 59)} scale={1.18 - 0.18 * out(genus, 12)}>
          <Print y={-110} size={58} face={script}>of the genus</Print>
          <Print size={147} face={script} color={red}>“callbellum”</Print>
          <Mark y={101} age={genus - 5} w={751} />
        </Group>}
    </Group>
  </Group>;

  return <Group>
    <Heading title={ring < 0 ? 'オートン宛の手紙' : '電話の呼び出し装置'} date={ring < 0 ? 'MAR. 1878' : 'US 203,017'} />
    {ring < 0 ? <Group>
      <Group x={-57} y={820} opacity={ease(age - 10, 9)} rotation={-2} scale={0.83 + 0.19 * ease(phone + 7, 24) + 0.06 * ramp(age, 90)} blendMode="multiply">
        <Image src={engraving} width={748} anchorX={0.5} anchorY={0.5} />
      </Group>
      <Group x={380} y={580}>
        {Array.from('当時の電話機').map((letter, i) =>
          <Group key={i} y={i * 90} opacity={out(phone - 2 * i, 6)}><Print size={82} color={red}>{letter}</Print></Group>)}
      </Group>
    </Group> : <Group>
      <Group clip={{x:-504, y:301, width:1008, height:1007}} blendMode="multiply">
        <Image src={patent} y={780} anchorX={0.471} anchorY={0.455 + 0.095 * ease(ring, 34)}
          width={1530 + 553 * ease(ring, 31) + 222 * bump(bug)} />
      </Group>
      <Group x={236} y={529} rotation={9} opacity={out(bug, 7)} scale={1 + 0.21 * bump(bug)}>
        <Print size={152} face={script} color={red}>bug!</Print>
        <Mark w={280} y={112} age={bug - 3} />
      </Group>
    </Group>}
  </Group>;
}

function Letter({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const age = f - cue(voice, 's4_05');
  const read = f - cue(voice, 's4_05', 1);
  const translate = f - cue(voice, 's4_05', 2);
  const echo = f - cue(voice, 's4_06');
  const who = f - cue(voice, 's4_06', 1);
  const explain = f - cue(voice, 's4_07');
  const shared = f - cue(voice, 's4_07', 1);

  // 宛名を見せたあと斜めに走り、読む間は静止。聞き返しで「are called」に寄る。
  const scan = easeInOutExpo(read + 14, 38);
  const settle = easeInOutExpo(translate + 4, 29);
  const detail = ease(echo - 4, 14) - ease(explain, 21);
  const zoom = 1.19 + 0.18 * ease(age, 35) - 0.37 * settle + 0.74 * detail;
  return <Group>
    <Heading title="プスカシュ宛の手紙" date="NOV. 13, 1878" />
    <Group clip={{ x: -510, y: 302 + 254 * detail, width: 1020, height: 988 - 217 * settle - 254 * detail }}>
      <Group x={(122 - 237 * scan) * (1 - settle) + detail * 51} y={1177 - 459 * scan + 39 * settle - 261 * detail}
        rotation={-6 + 4 * settle - 2 * detail} scale={zoom} blur={5 * Math.sin(Math.PI * scan)}>
        <Print x={-25} y={-387} size={71} face={script} color={pen}>To T. Puskas</Print>
        <Print x={-10} y={-197} size={90} face={script} color={pen}>“Bugs” — as such little</Print>
        <Group opacity={ease(read + 7, 9)}><Print y={-44} size={94} face={script} color={pen}>faults and difficulties</Print></Group>
        <Group opacity={ease(read + 2, 10)}><Print x={-26} y={145} size={123} face={script} color={pen}>are called</Print></Group>
        <Mark x={-27} y={224} w={523} age={echo - 3} />
      </Group>
    </Group>
    <Group y={1178} opacity={out(translate, 8)}>
      {echo < 0 ? <>
        <Print y={-66} size={57}>小さな欠陥や困難は</Print>
        <Print y={40} size={69} color={red}>バグと呼ばれている</Print>
      </> : <Group scale={1 + 0.11 * bump(who)}>
        <Print size={84} color={red}>{shared >= 0 ? '周りにも通じた？' : who >= 0 && explain < 0 ? '命名者は？' : '呼ばれている'}</Print>
        <Mark age={shared} w={675} y={75} />
      </Group>}
    </Group>
  </Group>;
}

function Origin({ age, stamp }: {age: number; stamp: number}) {
  return <Group>
    <Heading title="バグの語源" date="1877 - 1878" />
    <Group y={724} rotation={-3} scale={1 + 0.08 * ease(age, 66)}>
      <Print size={86} y={-171}>最初に使った人は</Print>
      <Rect x={-371} y={159} width={742} height={3} fill={ink} />
      <Print size={143} y={47} face={script} color={pen}>?</Print>
      {stamp >= 0 && <Group y={95} rotation={-12} scale={1.66 - 0.66 * out(stamp, 7)}>
        <Rect x={-283} y={-157} width={566} height={314} fill="#F3E9D4" stroke={red} strokeWidth={10} />
        <Print size={160} color={red}>不明</Print>
        <Print size={46} y={108} face={FONT.mono} color={red}>UNKNOWN</Print>
      </Group>}
    </Group>
  </Group>;
}
