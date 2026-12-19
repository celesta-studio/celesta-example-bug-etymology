import { Easings, Group, Rect, Text, interpolate, useCurrentFrame, useTextMetrics } from '@celesta.studio/react';
import { SCENE_META } from '../script.ts';
import type { SceneId } from '../script.ts';
import { CANVAS, COLORS, FONT } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface QTagProps {
  voice: VoiceBundle;
}

/** Q. カードのタイミング（章頭からのフレーム）。SE スコアも同じ値を使う */
export const Q_CARD = {
  /** カードが机の上に貼り付く（着地する）フレーム */
  landFrame: 7,
  /** 1文字目をタイプし始めるフレーム */
  typeStart: 10,
  framesPerChar: 2,
  /** 退場を始めるフレーム */
  exitStart: 50,
  exitFrames: 10,
} as const;

const CARD_W = 860;
const CARD_H = 290;
const TEXT_SIZE = 62;
const QUESTION_STYLE = {
  fontFamily: FONT.serif,
  fontSize: TEXT_SIZE,
  fontWeight: 700,
} as const;

interface QCardContentProps {
  sceneIndex: number;
  question: string;
  local: number;
}

function QCardContent({ sceneIndex, question, local }: QCardContentProps) {
  // 着地：上から少し回転しながら落ちて、わずかに沈んで止まる
  const drop = interpolate(local, [0, Q_CARD.landFrame], [1, 0], {
    easing: Easings.easeInCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const settle = local >= Q_CARD.landFrame && local < Q_CARD.landFrame + 6
    ? Math.sin(((local - Q_CARD.landFrame) / 6) * Math.PI) * 0.03
    : 0;

  // 退場：右へ払うように抜ける
  const exit = interpolate(local, [Q_CARD.exitStart, Q_CARD.exitStart + Q_CARD.exitFrames], [0, 1], {
    easing: Easings.easeInCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const baseRot = sceneIndex % 2 === 0 ? -2.4 : 1.9;
  const x = CANVAS.width / 2 + exit * 1000;
  const y = 600 - drop * 420;
  const rotation = baseRot - drop * 7 + exit * 9;
  const scale = 1.06 + drop * 0.12 - settle;

  // タイプ
  const chars = Array.from(question);
  const typed = Math.max(
    0,
    Math.min(chars.length, Math.floor((local - Q_CARD.typeStart) / Q_CARD.framesPerChar) + 1),
  );
  const shown = chars.slice(0, typed).join('');
  const typeEnd = Q_CARD.typeStart + chars.length * Q_CARD.framesPerChar;
  const caretOn = typed < chars.length || Math.floor(local / 6) % 2 === 0;

  // ネイティブテキスト計測で正確な幅を取得（欧文・引用符のはみ出しを完全防止）
  const fullMetrics = useTextMetrics(question, QUESTION_STYLE);
  const shownMetrics = useTextMetrics(shown, QUESTION_STYLE);
  const fullW = fullMetrics.width;
  const shownW = shown.length > 0 ? shownMetrics.width : 0;

  // 赤鉛筆の下線
  const underline = interpolate(local, [typeEnd + 2, typeEnd + 10], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const textX = -CARD_W / 2 + 56;
  const textY = 34;

  const dim = Math.min(
    interpolate(local, [0, 6], [0, 0.38], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
    interpolate(local, [Q_CARD.exitStart, Q_CARD.exitStart + Q_CARD.exitFrames], [0.38, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    }),
  );

  const ruleTop = -CARD_H / 2 + 72;

  return (
    <Group>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#0B0806" opacity={dim} />

      <Group x={x} y={y} rotation={rotation} scale={scale}>
        {/* 影 */}
        <Rect x={10} y={16} anchorX={0.5} anchorY={0.5} width={CARD_W} height={CARD_H} cornerRadius={4} fill="#00000066" />
        {/* カード本体 */}
        <Rect
          anchorX={0.5}
          anchorY={0.5}
          width={CARD_W}
          height={CARD_H}
          cornerRadius={4}
          fill="#F4EDDC"
          stroke={{ paint: { type: 'solid', color: '#00000022' }, width: 1.5 }}
        />
        {/* 罫線：赤い見出し線と青い横罫 */}
        <Rect x={0} y={ruleTop} anchorX={0.5} anchorY={0.5} width={CARD_W} height={3} fill="#D0645C" />
        {[1, 2, 3].map((k) => (
          <Rect
            key={k}
            x={0}
            y={ruleTop + k * 56}
            anchorX={0.5}
            anchorY={0.5}
            width={CARD_W}
            height={2}
            fill="#7FA6C455"
          />
        ))}
        {/* 見出し行：Q 番号（スタンプ風） */}
        <Text
          x={-CARD_W / 2 + 56}
          y={-CARD_H / 2 + 38}
          anchorX={0}
          anchorY={0.5}
          fontFamily={FONT.mono}
          fontSize={36}
          fontWeight={700}
          color={COLORS.accentRed}
        >
          {`Q${sceneIndex + 1}.`}
        </Text>
        {/* 問い（タイプ） */}
        <Text
          x={textX}
          y={textY}
          anchorX={0}
          anchorY={0.5}
          fontFamily={FONT.serif}
          fontSize={TEXT_SIZE}
          fontWeight={700}
          color="#1F1812"
        >
          {shown}
        </Text>
        {/* キャレット */}
        {caretOn && local < Q_CARD.exitStart ? (
          <Rect
            x={textX + shownW + 6}
            y={textY}
            anchorX={0}
            anchorY={0.5}
            width={5}
            height={TEXT_SIZE * 0.9}
            fill="#1F1812AA"
          />
        ) : null}
        {/* 赤鉛筆の下線（少し傾けて手で引いた感じに） */}
        {underline > 0 ? (
          <Rect
            x={textX - 4}
            y={textY + TEXT_SIZE * 0.62}
            anchorX={0}
            anchorY={0.5}
            width={(fullW + 8) * underline}
            height={6}
            cornerRadius={3}
            rotation={-0.8}
            fill="#C8372DD8"
          />
        ) : null}
        {/* マスキングテープ */}
        <Rect x={-CARD_W / 2 + 40} y={-CARD_H / 2 + 6} anchorX={0.5} anchorY={0.5} width={120} height={34} rotation={-32} fill="#E8DCBFB8" />
        <Rect x={CARD_W / 2 - 40} y={-CARD_H / 2 + 6} anchorX={0.5} anchorY={0.5} width={120} height={34} rotation={30} fill="#E8DCBFB8" />
      </Group>
    </Group>
  );
}

/**
 * 章頭の問いかけ。罫線入りの情報カード（1940年代の事務用インデックスカード）を
 * テープで画面に貼り、問いを1文字ずつタイプしてから赤鉛筆で下線を引く。
 */
export function QTag({ voice }: QTagProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const qScenes = plan.scenes.filter((s) => SCENE_META[s.id as SceneId]?.qTag);
  const sceneIndex = qScenes.findIndex(
    (s) => frame >= s.from && frame < s.from + Q_CARD.exitStart + Q_CARD.exitFrames,
  );
  if (sceneIndex < 0) return null;

  const scene = qScenes[sceneIndex];
  const question = SCENE_META[scene.id as SceneId].qTag!;
  const local = frame - scene.from;

  return <QCardContent sceneIndex={sceneIndex} question={question} local={local} />;
}
