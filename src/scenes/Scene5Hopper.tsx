import { Group, Image, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Path, parseSvgPath } from '@celesta.studio/shapes';
import { FONT } from '../theme.ts';
import { cue } from '../voice.ts';
import { Mark, Paper, Photo, Print, defocus, ease, ink, ivory, log, out, ramp, red, type SceneProps } from './Print.tsx';
import { Typewriter } from './Typewriter.tsx';

const navy = '#193448';
const shadow = { color: '#2915037D', offsetX: 9, offsetY: 17, blur: 22 };
const glint = parseSvgPath('M -242 -75 Q -207 -207 -62 -247');

export function Scene5Hopper({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const start = f - voice.plan.scene('s5').from;
  const name = f - cue(voice, 's5_01', 1);
  const back = f - cue(voice, 's5_03');
  const finder = f - cue(voice, 's5_04');
  const writer = f - cue(voice, 's5_04', 1);
  const spread = f - cue(voice, 's5_04', 2);
  if (spread >= 0) return <Circulation voice={voice} />;

  const enter = ease(name + 10, 15);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3460} /></Group>
    {enter < 1 && <Group x={540} y={836} rotation={-4 + 3 * ramp(start, 60)}>
      <Photo src={log} w={2860 + 445 * ramp(start, 60)} u={0.29} v={0.61} />
    </Group>}
    {enter > 0 && back < 0 && <Group y={1920 * (1 - enter)} blur={8 * (1 - enter)}>
      <Byline voice={voice} age={name} />
    </Group>}
    {back >= 0 && <Evidence voice={voice} back={back} finder={finder} writer={writer} />}
  </Group>;
}

function Byline({ voice, age }: SceneProps & { age: number }) {
  const f = useCurrentFrame();
  const team = f - cue(voice, 's5_02', 1);
  const rank = f - cue(voice, 's5_02', 3);
  const name = 'Grace Hopper';
  const n = Math.floor((age - 8) / 2);
  const slot = Math.max(0, Math.min(n, name.length - 1));
  const fire = n >= 0 && n < name.length && age % 2 === 0 && name[n] !== ' ';
  const feed = ease(age - 32, 13);
  const roll = ease(team, 15);
  const lift = ease(rank, 13);
  const advance = 206 * feed + 165 * roll + 145 * lift;
  const x = 540 + (slot - 5.5) * 71 - 787 * feed;
  return <Typewriter x={x} strike={fire} letter={name[slot]} advance={advance}>
    <Group opacity={1 - roll}>
      <Print y={-274} size={117} color={red}>発見者？</Print>
      <Mark y={-274} w={643} circle age={age - 45} />
    </Group>
    {/* 常に全文を組み、マスクだけ一字ずつ開く。p のディセンダーで基準線が動かない。 */}
    {n >= 0 && <Group clip={{ x: -441, y: -114, width: 15 + (slot + 1) * 71, height: 222 }}>
      <Print size={118} face={FONT.mono} color={navy}>{name}</Print>
    </Group>}
    <Group opacity={feed}>
      <Print y={141} size={76}>グレース・ホッパー</Print>
    </Group>
    {team >= 0 && <Group y={309} opacity={roll}>
      <Print size={78} face={FONT.mono} color={navy}>MARK II  /  HARVARD</Print>
      <Mark w={341} x={-273} y={55} age={team + 1} />
    </Group>}
    {rank >= 0 && <Group y={486} rotation={-3 + 14 * (1 - lift)} x={1080 * (1 - lift)} shadow={shadow}>
      <Image src="./assets/navy-o7.png" x={-229} width={406} anchorX={0.5} anchorY={0.5} />
      <Print x={215} size={77} color={navy}>米海軍少将</Print>
    </Group>}
  </Typewriter>;
}

// 博物館の原文を読み、所有者の推定と発見者・筆者の特定を区別する。
function Evidence({ voice, back, finder, writer }: SceneProps & { back: number; finder: number; writer: number }) {
  const f = useCurrentFrame();
  const museum = f - cue(voice, 's5_03', 1);
  const owner = f - cue(voice, 's5_03', 2);
  const not = f - cue(voice, 's5_03', 3);
  const open = ease(museum + 8, 19);
  const look = finder >= 0 ? 1 : 0;
  const track = ease(writer + 4, 21);
  const w = 1170 + 410 * out(back, 24) + 980 * look;
  const u = 0.50 - 0.16 * look - 0.025 * track;
  const v = 0.50 + 0.116 * look + 0.040 * track;
  const y = 770 - 265 * open * (1 - look);
  const x = 540 + 1200 * (1 - out(back + 1, 13));
  return <Group>
    <Group x={x} y={y} blur={defocus(museum + 8, 19) * 0.80 + defocus(writer + 4, 21) * 0.55} shadow={shadow}>
      <Photo src={log} w={w} u={u} v={v} />
    </Group>
    {open > 0 && finder < 0 && <Group x={540} y={1016 + 950 * (1 - open)} rotation={-2} shadow={shadow} blur={defocus(museum + 8, 18) * 0.38}>
      <Paper w={1240} h={823} />
      <Group opacity={ease(museum - 6, 8)}>
        <Print y={-315} face={FONT.latinSerif} size={88}>Smithsonian</Print>
        <Rect x={-448} y={-245} width={896} height={4} fill={ink} />
        <Rect x={-448} y={-234} width={896} height={2} fill={ink} />
        <Print y={-181} size={41} face={FONT.mono}>1994.0191.01</Print>
      </Group>
      <Group opacity={out(owner + 7, 14)}>
        <Print y={-52} face={FONT.latinSerif} size={95}>“This log book was</Print>
        <Print y={79} face={FONT.latinSerif} size={88}>probably not Hopper’s…”</Print>
        <Mark x={-269} w={336} age={owner + 1} y={151} />
        <Mark x={137} w={467} age={not} y={151} />
        <Print y={238} size={60} color={red}>{not < 0 ? 'おそらく' : 'おそらく、彼女のものではない'}</Print>
      </Group>
    </Group>}
    {finder >= 0 && <Loupe x={412 + 85 * track} y={770 + 145 * track}
      blur={defocus(writer + 4, 21) * 0.96} page={{ x, y, w, u, v }} />}
    {writer >= 12 && <Group x={260} y={1180} rotation={-12} scale={1.54 - 0.54 * out(writer - 12, 7)}>
      <Rect x={-192} y={-107} width={384} height={214} fill="#F8EBDBF0" stroke={red} strokeWidth={9} />
      <Print size={136} color={red}>不明</Print>
    </Group>}
  </Group>;
}

// 同一写真をレンズ中心から拡大。写真が動いても縁の内外で注視点が一致する。
function Loupe({ x, y, page, blur }: { blur: number; x: number; y: number; page: { x: number; y: number; w: number; u: number; v: number } }) {
  const zoom = 1.87;
  return <Group x={x} y={y} shadow={shadow}>
    <Group rotation={-38}>
      <Rect x={-44} y={272} width={88} height={680} cornerRadius={42} fill="#201510" stroke="#100F0B" strokeWidth={7} />
      <Rect x={-25} y={370} width={13} height={511} cornerRadius={7} fill="#563C2A" />
      {[281, 365, 894].map(d => <Rect key={d} x={-50} y={d} width={100} height={37} fill="#B6864A" stroke="#3A260D" strokeWidth={6} />)}
    </Group>
    <Rect x={-322} y={-322} width={644} height={644} cornerRadius={322} fill={{
      type: 'linear', start: { x: 0, y: 40 }, end: { x: 520, y: 590 },
      stops: ['#442B10', '#FFE9A7', '#A26C31', '#3E270E', '#FFDA88', '#462811'].map((color, i) => ({color, offset:i/5})),
    }} stroke="#4E2E10" strokeWidth={7} />
    <Group mask={<Rect x={-293} y={-293} width={586} height={586} cornerRadius={293} fill="#FFFFFF" />}>
      <Group x={(page.x - x) * zoom} y={(page.y - y) * zoom} blur={blur}>
        <Photo src={log} w={page.w * zoom} u={page.u} v={page.v} />
      </Group>
      <Path commands={glint} stroke="#FFFFFF86" strokeWidth={19} cap="round" />
    </Group>
  </Group>;
}

function Circulation({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const age = f - cue(voice, 's5_04', 2);
  const role = f - cue(voice, 's5_04', 3);
  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3520} /></Group>
    <Rect width={1080} height={1920} fill="#0D161A77" />
    <Group x={540} y={659 - 365 * ease(role + 8, 17)} scale={1.23 - 0.23 * ease(role + 8, 17)}>
      <Print size={77} color={ivory}>ホッパーたちが</Print>
      <Group opacity={out(role, 6)}><Print y={151} size={122} color={ivory}>広めた言葉</Print></Group>
    </Group>
    <Group x={540} y={767} scale={0.97 + 0.12 * ease(age - 36, 88)}>
      {[0, 1].map(i => {
        const t = role - i * 17;
        if (t < 0) return null;
        const dir = i ? -1 : 1;
        const slide = dir * (1 - out(t, 22));
        return <Group x={-1510 * slide} y={i * 315} key={i} rotation={dir * (-4 + 12 * slide)}
          shadow={shadow}>
          <Paper w={1460} h={339} />
          {[-137, 137].map(y => <Group y={y} key={y}>
            {Array.from({ length: 24 }, (_, j) =>
              <Rect key={j} x={-721 + j * 62} y={-10} width={20} height={20} cornerRadius={10} fill="#463729" />)}
          </Group>)}
          <Print face={FONT.mono} size={i ? 155 : 116} color={i ? red : navy}>{i ? 'debug' : 'computer bug'}</Print>
          <Mark x={i ? 87 : 310} w={i ? 297 : 231} age={t - 35} y={i ? 92 : 78} />
        </Group>;
      })}
    </Group>
  </Group>;
}
