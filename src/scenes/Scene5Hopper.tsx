import { Group, Rect, useCurrentFrame } from '@celesta.studio/react';
import { Circle } from '@celesta.studio/shapes';
import { FONT } from '../theme.ts';
import { cue } from '../voice.ts';
import { Mark, Paper, Photo, Print, Slip, bump, defocus, ivory, log, out, ramp, red, type SceneProps } from './Print.tsx';

const navy = '#193448';

// ファイルの見出しを残しつつ紙を送る。日誌の筆跡と人物の情報を混同させない。
function IndexCard({ children, title }: { children: React.ReactNode; title: string }) {
  return <Group>
    <Rect x={-459} y={-406} width={940} height={847} fill="#23140655" />
    <Paper w={935} h={844} />
    <Rect x={-468} y={-324} width={936} height={110} fill={navy} />
    <Print y={-271} size={54} color={ivory} face={FONT.mono}>{title}</Print>
    {[-350, 0, 350].map(x => <Circle key={x} x={x} y={-375} anchorX={0.5} anchorY={0.5}
      radius={19} stroke="#C2AF8F" strokeWidth={6} fill="#584436" />)}
    {[10, 140, 270].map(y => <Rect key={y} x={-468} y={y} width={936} height={2} fill="#536F7F55" />)}
    {children}
  </Group>;
}

export function Scene5Hopper({ voice }: SceneProps) {
  const f = useCurrentFrame();
  const start = f - voice.plan.scene('s5').from;
  const name = f - cue(voice, 's5_01', 1);
  const team = f - cue(voice, 's5_02', 1);
  const navyRank = f - cue(voice, 's5_02', 3);
  const back = f - cue(voice, 's5_03');
  const museum = f - cue(voice, 's5_03', 1);
  const owner = f - cue(voice, 's5_03', 2);
  const finder = f - cue(voice, 's5_04');
  const writer = f - cue(voice, 's5_04', 1);
  const spread = f - cue(voice, 's5_04', 2);
  const role = f - cue(voice, 's5_04', 3);
  const enter = out(name, 13);
  const leave = out(back, 14);
  const type = 'Grace Hopper'.slice(0, Math.max(0, Math.floor((name - 6) / 2)));

  return <Group>
    <Group x={540} y={960}><Photo src="./assets/desk-1947.jpg" w={3460} /></Group>
    <Group x={540} y={836} blur={defocus(back, 14)} rotation={-4 + 9 * enter - 7 * leave + 3 * out(finder, 33)}>
      <Photo src={log} w={2860 - 1080 * enter + 470 * leave + 850 * out(finder, 14) + ramp(start, 680) * 180}
        u={0.29 + 0.19 * enter - 0.19 * leave + 0.16 * out(writer, 15)}
        v={0.61 - 0.12 * enter + 0.12 * leave + 0.109 * out(writer, 14)} />
    </Group>
    {name >= 0 && leave < 1 && <Group x={540 + (1 - enter) * 1200 - 1300 * leave}
      y={806 - out(team, 18) * 94} rotation={-6 + 8 * out(team, 19) - 13 * leave}
      scale={0.92 + 0.1 * ramp(name, 234) + 0.06 * bump(navyRank)}>
      <IndexCard title="HARVARD   /   MARK II">
        <Print face={FONT.latinSerif} size={120} color={navy} y={-81}>{type}</Print>
        <Print size={75} y={73}>グレース・ホッパー</Print>
        {team < 0 ? <Group rotation={-4}>
          <Print size={80} color={red} y={215}>発見者？</Print>
          <Mark y={217} circle w={536} age={name - 47} />
        </Group> : <>
          <Print y={206} size={71} color={navy}>Mark II チームの一員</Print>
          <Mark y={256} w={685} age={team} />
          {navyRank >= 0 && <Print y={340} size={67} color={red}>のちの米海軍少将</Print>}
        </>}
      </IndexCard>
    </Group>}

    {back >= 0 && finder < 0 && <>
      <Slip y={314} w={864} h={202} age={museum} angle={1}>
        <Print y={-39} size={67}>スミソニアン博物館</Print>
        <Print y={51} size={42} color={navy}>日誌の所蔵先</Print>
      </Slip>
      <Slip y={1150} w={916} h={267} age={owner} angle={-2}>
        <Print y={-55} size={59}>この日誌は、おそらく</Print>
        <Print y={36} size={65} color={red}>ホッパーのものではない</Print>
        <Mark y={90} w={750} age={owner - 21} />
      </Slip>
    </>}

    {finder >= 0 && <Group x={-out(spread, 14) * 1150}>
      <Slip y={336} w={806} h={191} age={finder} angle={2}>
        <Print size={81}>蛾を見つけた人</Print>
      </Slip>
      <Slip y={1160} w={760} h={189} age={writer}>
        <Print size={81}>日誌を書いた人</Print>
      </Slip>
      {writer >= 12 && <Group x={540} y={738} rotation={-13} scale={1.7 - 0.7 * out(writer - 12, 6)}>
        <Rect x={-263} y={-123} width={526} height={246} fill="#F7EADAED" stroke={red} strokeWidth={13} />
        <Print size={157} color={red}>不明</Print>
      </Group>}
    </Group>}
    {spread >= 0 && <Group x={540 + 1200 * (1 - out(spread, 13))} y={776}
      rotation={3 - 6 * out(role, 59)} scale={0.92 + 0.1 * out(role, 75)}>
      <IndexCard title="HARVARD   /   MARK II">
        <Print y={-87} size={80} color={navy}>ホッパーたちは</Print>
        <Print y={76} size={71}>この話を</Print>
        {role >= 0 && <Group y={234} scale={1 + 0.17 * bump(role)}>
          <Print size={130} color={red}>広めた側</Print>
          <Mark y={88} age={role} w={599} />
        </Group>}
      </IndexCard>
    </Group>}
  </Group>;
}
