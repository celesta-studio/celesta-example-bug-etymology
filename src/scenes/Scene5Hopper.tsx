import { Easings, Group, Image, Rect, Span, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { Line } from '@celesta.studio/shapes';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S5 Q. 見つけたのはホッパー？（1:30–1:50）
 * 人物写真を使わず、役割の関係図解（発見者・記述者：不明 vs 広めた側：ホッパー＆チーム）と
 * スミソニアン国立アメリカ歴史博物館のアーカイブ札で明快に整理する。
 */
export function Scene5Hopper({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s5_02 = plan.range('s5_02');
  const s5_03 = plan.range('s5_03');
  const s5_04 = plan.range('s5_04');

  const cx = CANVAS.width / 2;

  const card1Pop = spring({
    frame: Math.max(0, frame - (s5_02.from - 6)),
    fps: FPS,
    config: { stiffness: 250, damping: 24 },
  });
  const card2Pop = frame >= s5_03.from
    ? spring({ frame: frame - s5_03.from, fps: FPS, config: { stiffness: 250, damping: 24 } })
    : 0;
  const spreadLit = interpolate(frame, [s5_04.from + 12, s5_04.from + 26], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <Group>
      {/* 落ち着いたスレート・アーカイブ背景（机とは明確に差別化） */}
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#13161D" />

      {/* 繊細な背景グリッド */}
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
        <Line key={`v-${i}`} x1={i * 120} y1={0} x2={i * 120} y2={CANVAS.height} stroke="#FFFFFF08" strokeWidth={1} />
      ))}

      {/* 上部見出し */}
      <Group x={cx} y={210}>
        <Text x={0} y={-34} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={22} fontWeight={600} color="#9BB0CC" style={{ align: 'center', letterSpacing: 5 }}>
          SMITHSONIAN ARCHIVE NOTE
        </Text>
        <Text x={0} y={24} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={46} fontWeight={700} color="#F2F5FA" style={{ align: 'center' }}>
          ホッパーと Mark II チームの役割
        </Text>
      </Group>

      {/* 上段カード：発見者・記述者 ＝ 不明 */}
      <Group x={cx} y={480 + (1 - card2Pop) * 20} opacity={Math.max(0.28, card2Pop)}>
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={880}
          height={230}
          cornerRadius={16}
          fill="#1D1A1E"
          stroke={{ paint: { type: 'solid', color: card2Pop > 0.5 ? COLORS.accentRed : '#4A5260' }, width: 3 }}
        />
        {/* 左アイコン枠：? */}
        <Rect x={-320} y={0} anchorX={0.5} anchorY={0.5} width={140} height={140} cornerRadius={70} fill="#C8372D28" stroke={{ paint: { type: 'solid', color: COLORS.accentRed }, width: 3 }} />
        <Text x={-320} y={4} anchorX={0.5} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={84} fontWeight={700} color="#FF7A70" style={{ align: 'center' }}>
          ?
        </Text>
        {/* 右テキスト */}
        <Text x={-210} y={-52} anchorX={0} anchorY={0.5} fontFamily={FONT.sans} fontSize={24} fontWeight={700} color="#FF8A80">
          蛾を見つけた人・日誌を書いた人
        </Text>
        <Text x={-210} y={8} anchorX={0} anchorY={0.5} fontFamily={FONT.serif} fontSize={46} fontWeight={700} color="#FAF3E6">
          確定していない（不明）
        </Text>
        <Text x={-210} y={66} anchorX={0} anchorY={0.5} maxWidth={610} fontFamily={FONT.sans} fontSize={23} fontWeight={500} color="#C6CDD8">
          スミソニアン：「おそらくホッパーの日誌ではない」
        </Text>
      </Group>

      {/* 下段カード：広めた側 ＝ グレース・ホッパー ＆ Mark II チーム */}
      <Group x={cx} y={765 + (1 - card1Pop) * 24} opacity={Math.min(1, card1Pop)}>
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={880}
          height={240}
          cornerRadius={16}
          fill="#1A212C"
          stroke={{ paint: { type: 'solid', color: spreadLit > 0.2 ? '#F0B94B' : '#4E607A' }, width: spreadLit > 0.2 ? 3.5 : 2 }}
        />
        {/* 左バッジ */}
        <Rect x={-320} y={0} anchorX={0.5} anchorY={0.5} width={150} height={150} cornerRadius={16} fill="#263447" stroke={{ paint: { type: 'solid', color: '#F0B94B88' }, width: 2 }} />
        <Text x={-320} y={-20} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={22} fontWeight={700} color="#F0B94B" style={{ align: 'center' }}>
          MARK II
        </Text>
        <Text x={-320} y={22} anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={24} fontWeight={800} color="#F2F5FA" style={{ align: 'center' }}>
          TEAM
        </Text>
        {/* 右テキスト */}
        <Text x={-210} y={-56} anchorX={0} anchorY={0.5} fontFamily={FONT.sans} fontSize={24} fontWeight={700} color="#F0B94B">
          「computer bug」「debug」を広めた側
        </Text>
        <Text x={-210} y={6} anchorX={0} anchorY={0.5} fontFamily={FONT.serif} fontSize={40} fontWeight={700} color="#FAF3E6">
          グレース・ホッパー ＆ チーム
        </Text>
        <Text x={-210} y={66} anchorX={0} anchorY={0.5} maxWidth={610} fontFamily={FONT.sans} fontSize={23} fontWeight={500} color="#C6CDD8">
          Mark II の開発チームに所属（のちに米海軍少将）
        </Text>
      </Group>

      {/* 最下部：スミソニアン所蔵アーカイブ札＋実写日誌サムネイル */}
      <Group x={cx} y={1030} opacity={Math.min(1, card2Pop + 0.35)}>
        <Rect anchorX={0.5} anchorY={0.5} width={880} height={138} cornerRadius={12} fill="#191613" stroke={{ paint: { type: 'solid', color: '#D6B16A66' }, width: 2 }} />
        <Group x={-340} y={0} clip={{ width: 140, height: 100, cornerRadius: 6 }}>
          <Image src="./assets/logbook-nh96566.jpg" x={-70} y={-50} width={140} height={110} fit="cover" />
        </Group>
        <Text x={-240} y={-24} anchorX={0} anchorY={0.5} fontFamily={FONT.mono} fontSize={18} fontWeight={600} color="#D6B16A">
          COLLECTION · NMAH_334663
        </Text>
        <Text x={-240} y={18} anchorX={0} anchorY={0.5} fontFamily={FONT.serif} fontSize={29} fontWeight={700} color="#FAF3E6">
          所蔵：<Span color="#F0B94B">スミソニアン国立アメリカ歴史博物館</Span>
        </Text>
      </Group>
    </Group>
  );
}
