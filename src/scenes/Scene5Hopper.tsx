import { Easings, Group, Image, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import { StickyNote } from '../ui/StickyNote.tsx';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S5 Q. 見つけたのはホッパー？（1:30–1:50）
 * c-50bd80f07e 対応：動きのある1947年ヴィンテージ机＋実写日誌＋Mark II チーム名札＋スミソニアン付箋を復活させ、
 * 会話に合わせて「発見者：? 不明」「広めた側：ホッパー＆チーム」の立体スタンプバッジが弾みながら登場する。
 */
export function Scene5Hopper({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s5 = plan.scene('s5');
  const s5_02 = plan.range('s5_02');
  const s5_03 = plan.range('s5_03');
  const s5_04 = plan.range('s5_04');

  const cx = CANVAS.width / 2;
  const lbW = 980;
  const lbH = 775;

  // ダイナミックなパン＆ズーム（左からスッと入って、名札 → 日誌＆所蔵へフォーカス移動）
  const zoom = interpolate(
    frame,
    [s5.from, s5.from + 30, s5_03.from, s5.from + s5.durationInFrames],
    [0.92, 1.04, 1.14, 1.24],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const panX = interpolate(
    frame,
    [s5.from, s5.from + 30, s5_03.from + 20, s5.from + s5.durationInFrames],
    [-160, -40, 30, 60],
    { easing: Easings.easeOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const tSec = frame / FPS;
  const rot = Math.sin(tSec * 0.9) * 0.55;

  // Mark II チーム名札のポップイン
  const nameplatePop = spring({
    frame: Math.max(0, frame - (s5_02.from - 6)),
    fps: FPS,
    config: { stiffness: 280, damping: 20 },
  });

  // 役割整理スタンプ（s5_03: 発見者不明 / s5_04: 広めた側）
  const unknownBadge = frame >= s5_03.from + 12
    ? spring({ frame: frame - (s5_03.from + 12), fps: FPS, config: { stiffness: 320, damping: 18 } })
    : 0;
  const spreadBadge = frame >= s5_04.from + 14
    ? spring({ frame: frame - (s5_04.from + 14), fps: FPS, config: { stiffness: 320, damping: 18 } })
    : 0;

  return (
    <Group>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#16110D" />

      {/* 1947年ヴィンテージ机＋実写日誌＋Mark II チーム名札 */}
      <Group x={cx + panX} y={760} scale={zoom} rotation={rot}>
        <Image src="./assets/desk-1947.jpg" anchorX={0.5} anchorY={0.5} width={2200} height={2400} fit="cover" />
        <Rect x={12} y={18} anchorX={0.5} anchorY={0.5} width={lbW + 14} height={lbH + 14} cornerRadius={6} fill="#00000068" />
        <Image src="./assets/logbook-nh96566.jpg" anchorX={0.5} anchorY={0.5} width={lbW} height={lbH} fit="cover" />

        {/* Mark II チーム名札（人物写真は使わない） */}
        <Group
          x={260}
          y={-310 + (1 - nameplatePop) * -26}
          rotation={2.6}
          scale={0.88 + 0.12 * nameplatePop}
          opacity={Math.min(1, nameplatePop)}
        >
          <Rect x={8} y={12} anchorX={0.5} anchorY={0.5} width={370} height={172} cornerRadius={6} fill="#00000060" />
          <Rect anchorX={0.5} anchorY={0.5} width={370} height={172} cornerRadius={6} fill={COLORS.paperCream} stroke={{ paint: { type: 'solid', color: '#8A7B63' }, width: 2 }} />
          <Rect x={0} y={-62} anchorX={0.5} anchorY={0.5} width={354} height={34} cornerRadius={3} fill="#24344D" />
          <Text x={0} y={-62} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={14} fontWeight={600} color="#F4EBD9" style={{ align: 'center', letterSpacing: 1.5 }}>
            HARVARD COMPUTATION LAB · 1947
          </Text>
          <Text x={0} y={14} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={36} fontWeight={700} color={COLORS.inkDark} style={{ align: 'center' }}>
            Mark II チーム
          </Text>
          <Text x={0} y={56} anchorX={0.5} anchorY={0.5} fontFamily={FONT.mono} fontSize={15} color={COLORS.inkMuted} style={{ align: 'center' }}>
            AIKEN RELAY CALCULATOR
          </Text>
        </Group>

        {/* 所蔵付箋 */}
        <StickyNote
          x={20}
          y={250}
          text="所蔵：スミソニアン国立アメリカ歴史博物館"
          enterFrame={s5_03.from + 6}
          rotation={-1.4}
          width={490}
          tone="cream"
          fontSize={21}
        />
      </Group>

      {/* 会話連動の立体スタンプバッジ（動き＆情報の明快さの両立） */}
      {unknownBadge > 0 ? (
        <Group
          x={cx - 190}
          y={240 + (1 - unknownBadge) * -20}
          scale={0.82 + 0.18 * unknownBadge}
          rotation={-2.2}
          opacity={Math.min(1, unknownBadge)}
        >
          <Rect x={6} y={10} anchorX={0.5} anchorY={0.5} width={410} height={112} cornerRadius={12} fill="#00000070" />
          <Rect anchorX={0.5} anchorY={0.5} width={410} height={112} cornerRadius={12} fill="#241414F2" stroke={{ paint: { type: 'solid', color: COLORS.accentRed }, width: 3 }} />
          <Text x={0} y={-24} anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={21} fontWeight={700} color="#FF8A80" style={{ align: 'center' }}>
            見つけた人・書いた人
          </Text>
          <Text x={0} y={20} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={36} fontWeight={700} color="#FAF3E6" style={{ align: 'center' }}>
            ? 確定していない
          </Text>
        </Group>
      ) : null}

      {spreadBadge > 0 ? (
        <Group
          x={cx + 210}
          y={260 + (1 - spreadBadge) * -20}
          scale={0.82 + 0.18 * spreadBadge}
          rotation={2.0}
          opacity={Math.min(1, spreadBadge)}
        >
          <Rect x={6} y={10} anchorX={0.5} anchorY={0.5} width={430} height={112} cornerRadius={12} fill="#00000070" />
          <Rect anchorX={0.5} anchorY={0.5} width={430} height={112} cornerRadius={12} fill="#1E1A12F2" stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 3 }} />
          <Text x={0} y={-24} anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={21} fontWeight={700} color={COLORS.marisaAccent} style={{ align: 'center' }}>
            この話を広めた側
          </Text>
          <Text x={0} y={20} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={34} fontWeight={700} color="#FAF3E6" style={{ align: 'center' }}>
            ホッパー ＆ チーム
          </Text>
        </Group>
      ) : null}
    </Group>
  );
}
