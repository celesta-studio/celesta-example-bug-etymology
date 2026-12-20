import { Easings, Group, Image, Rect, Text, interpolate, spring, useCurrentFrame } from '@celesta.studio/react';
import { CANVAS, COLORS, FONT, FPS } from '../theme.ts';
import { StickyNote } from '../ui/StickyNote.tsx';
import type { VoiceBundle } from '../voice.ts';

export interface SceneProps {
  voice: VoiceBundle;
}

/**
 * S5 Q. 見つけたのはホッパー？（1:30–1:50）
 * - c-30e29671f2: 前半からしっかり動く4拍カメラワーク（蛾への寄り → Mark II名札へのスイング → 日誌本文 → スミソニアン付箋）
 * - c-cb91ea2c70: AI風ダークカードバッジを廃止し、1947年の机になじむ「赤インクのアーカイブ・スタンプ押印」と
 *   「マスキングテープ留めの紙メモ」に刷新
 */
export function Scene5Hopper({ voice }: SceneProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const s5 = plan.scene('s5');
  const s5_01 = plan.range('s5_01');
  const s5_02 = plan.range('s5_02');
  const s5_03 = plan.range('s5_03');
  const s5_04 = plan.range('s5_04');
  const s5End = s5.from + s5.durationInFrames;

  const cx = CANVAS.width / 2;
  const lbW = 980;
  const lbH = 775;

  // ずんだもん「見つけたのってホッパーさんなんでしょ？」で軽いパンチズーム
  const dQ = frame - s5_01.from;
  const qPunch = dQ >= 0 && dQ < 22
    ? (dQ < 6 ? Easings.easeOutCubic(dQ / 6) : 1 - Easings.easeOutCubic((dQ - 6) / 16)) * 0.08
    : 0;

  // 4拍のメリハリあるカメラワーク（寄り・パン・チルト）
  const zoom = interpolate(
    frame,
    [s5.from, s5_01.from + 18, s5_02.from + 14, s5_03.from + 16, s5_04.from + 16, s5End],
    [0.92, 1.32, 1.22, 1.06, 1.15, 1.23],
    { easing: Easings.easeInOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  ) + qPunch;

  const panX = interpolate(
    frame,
    [s5.from, s5_01.from + 18, s5_02.from + 14, s5_03.from + 16, s5_04.from + 16, s5End],
    [-170, 120, -180, 20, -10, 30],
    { easing: Easings.easeInOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const panY = interpolate(
    frame,
    [s5.from, s5_01.from + 18, s5_02.from + 14, s5_03.from + 16, s5_04.from + 16, s5End],
    [60, 10, 180, 60, 50, 35],
    { easing: Easings.easeInOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );

  const baseRot = interpolate(
    frame,
    [s5.from, s5_01.from + 18, s5_02.from + 14, s5_03.from + 16, s5End],
    [-2.4, 1.5, -1.6, 0.7, -0.5],
    { easing: Easings.easeInOutCubic, extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const tSec = frame / FPS;
  const rot = baseRot + Math.sin(tSec * 1.1) * 0.55;

  // Mark II チーム名札のポップイン
  const nameplatePop = spring({
    frame: Math.max(0, frame - (s5_02.from - 6)),
    fps: FPS,
    config: { stiffness: 280, damping: 20 },
  });

  // 赤インクスタンプ押印（s5_03: 発見者・記述者未確定）＋押印ショック
  const stampStart = s5_03.from + 10;
  const stampProg = frame >= stampStart
    ? spring({ frame: frame - stampStart, fps: FPS, config: { stiffness: 420, damping: 22 } })
    : 0;
  const dStamp = frame - stampStart;
  const stampShakeX = dStamp >= 0 && dStamp < 10 ? Math.sin(frame * 3.8) * (1 - dStamp / 10) * 8 : 0;
  const stampShakeY = dStamp >= 0 && dStamp < 10 ? Math.cos(frame * 4.3) * (1 - dStamp / 10) * 6 : 0;

  // 紙メモのスライドイン（s5_04: 広めた側）
  const slipStart = s5_04.from + 12;
  const slipPop = frame >= slipStart
    ? spring({ frame: frame - slipStart, fps: FPS, config: { stiffness: 300, damping: 21 } })
    : 0;

  return (
    <Group x={stampShakeX} y={stampShakeY}>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#16110D" />

      {/* 1947年ヴィンテージ机＋実写日誌＋Mark II チーム名札 */}
      <Group x={cx + panX} y={760 + panY} scale={zoom} rotation={rot}>
        <Image src="./assets/desk-1947.jpg" anchorX={0.5} anchorY={0.5} width={2200} height={2400} fit="cover" />
        <Rect x={12} y={18} anchorX={0.5} anchorY={0.5} width={lbW + 14} height={lbH + 14} cornerRadius={4} fill="#00000068" />
        <Image src="./assets/logbook-nh96566.jpg" anchorX={0.5} anchorY={0.5} width={lbW} height={lbH} fit="cover" />

        {/* Mark II チーム名札（人物写真は使わない） */}
        <Group
          x={255}
          y={-220 + (1 - nameplatePop) * -32}
          rotation={2.6}
          scale={0.86 + 0.14 * nameplatePop}
          opacity={Math.min(1, nameplatePop)}
        >
          <Rect x={8} y={12} anchorX={0.5} anchorY={0.5} width={370} height={172} cornerRadius={4} fill="#00000060" />
          <Rect anchorX={0.5} anchorY={0.5} width={370} height={172} cornerRadius={4} fill={COLORS.paperCream} stroke={{ paint: { type: 'solid', color: '#8A7B63' }, width: 2 }} />
          <Rect x={0} y={-62} anchorX={0.5} anchorY={0.5} width={354} height={34} cornerRadius={2} fill="#24344D" />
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

      {/* c-cb91ea2c70: AI風ダークカードを廃止し、1947年の紙資料になじむ「赤スタンプ押印カード」と「テープ留め索引メモ」 */}
      {stampProg > 0 ? (
        <Group
          x={cx - 210}
          y={205}
          scale={1.38 - 0.38 * stampProg}
          rotation={-3.6}
          opacity={Math.min(1, stampProg * 1.4)}
        >
          {/* 落ち影 */}
          <Rect x={7} y={10} anchorX={0.5} anchorY={0.5} width={416} height={124} cornerRadius={3} fill="#00000055" />
          {/* 生成り紙カード本体 */}
          <Rect anchorX={0.5} anchorY={0.5} width={416} height={124} cornerRadius={3} fill="#F4ECDA" stroke={{ paint: { type: 'solid', color: '#A39278' }, width: 1.5 }} />
          {/* 赤インクの二重ゴム印枠 */}
          <Rect anchorX={0.5} anchorY={0.5} width={394} height={102} cornerRadius={2} fill="#B4241C08" stroke={{ paint: { type: 'solid', color: '#B4241CE0' }, width: 3.5 }} />
          <Rect anchorX={0.5} anchorY={0.5} width={382} height={90} cornerRadius={1} fill="#B4241C0C" stroke={{ paint: { type: 'solid', color: '#B4241C99' }, width: 1.4 }} />
          <Text x={0} y={-23} anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={19} fontWeight={700} color="#9E221B" style={{ align: 'center', letterSpacing: 1.5 }}>
            見つけた人・書いた人
          </Text>
          <Text x={0} y={18} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={36} fontWeight={700} color="#B4241C" style={{ align: 'center', letterSpacing: 2 }}>
            確定していない
          </Text>
        </Group>
      ) : null}

      {slipPop > 0 ? (
        <Group
          x={cx + 225 + (1 - slipPop) * 56}
          y={222 + (1 - slipPop) * -14}
          scale={0.92 + 0.08 * slipPop}
          rotation={2.2}
          opacity={Math.min(1, slipPop)}
        >
          {/* 落ち影 */}
          <Rect x={7} y={10} anchorX={0.5} anchorY={0.5} width={420} height={124} cornerRadius={3} fill="#00000058" />
          {/* クリーム紙の索引メモ */}
          <Rect anchorX={0.5} anchorY={0.5} width={420} height={124} cornerRadius={3} fill="#F6EEDB" stroke={{ paint: { type: 'solid', color: '#8C7B62' }, width: 1.5 }} />
          {/* 紙上端の半透明マスキングテープ */}
          <Rect x={0} y={-60} anchorX={0.5} anchorY={0.5} width={118} height={24} cornerRadius={1} fill="#E4CF9EBC" rotation={-1.5} />
          {/* 罫線 */}
          <Rect x={0} y={-8} anchorX={0.5} anchorY={0.5} width={360} height={1.5} fill="#8C7B6266" />
          <Text x={0} y={-28} anchorX={0.5} anchorY={0.5} fontFamily={FONT.sans} fontSize={19} fontWeight={700} color="#5B4631" style={{ align: 'center', letterSpacing: 1.5 }}>
            この話を広めた側
          </Text>
          <Text x={0} y={24} anchorX={0.5} anchorY={0.5} fontFamily={FONT.serif} fontSize={34} fontWeight={700} color="#1C150E" style={{ align: 'center' }}>
            ホッパー ＆ チーム
          </Text>
        </Group>
      ) : null}
    </Group>
  );
}
