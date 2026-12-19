import { Easings, Group, Rect, Span, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { COLORS, FONT, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface BigCaptionProps {
  voice: VoiceBundle;
}

function fadeRange(frame: number, start: number, end: number, fade = 12): number {
  if (frame < start || frame > end) return 0;
  const inVal = interpolate(frame, [start, start + fade], [0, 1], {
    easing: Easings.easeOutCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const outVal = interpolate(frame, [end - fade, end], [1, 0], {
    easing: Easings.easeInCubic,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return inVal * outVal;
}

export function BigCaption({ voice }: BigCaptionProps) {
  const frame = useCurrentFrame();
  const { plan, cues } = voice;

  const s1 = plan.scene('s1');
  const s3 = plan.scene('s3');
  const s4 = plan.scene('s4');
  const s6 = plan.scene('s6');

  const s3_01 = plan.range('s3_01');
  const s3_02 = plan.range('s3_02');
  const s4_05 = plan.range('s4_05');
  const s6_02 = plan.range('s6_02');
  const s6_04 = plan.range('s6_04');

  // S1: 最初から表示（フレーム0のサムネイルを強くする）
  const s1Opacity = frame <= s1.from + s1.durationInFrames
    ? interpolate(frame, [s1.from + s1.durationInFrames - 14, s1.from + s1.durationInFrames], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0;

  // S3: 英文 → 和訳の順に表示
  const s3EnOpacity = fadeRange(frame, s3_01.from + 4, s3.from + s3.durationInFrames - 6, 10);
  const s3JaOpacity = fadeRange(frame, s3_02.from + 2, s3.from + s3.durationInFrames - 6, 10);
  const actualLit = frame >= cues.actualStopFrame - 2;

  // S4: エジソンの定義文
  const s4Opacity = fadeRange(frame, s4_05.from + 8, s4.from + s4.durationInFrames - 6, 12);

  // S6: 結論フレーズ＋出典案内
  const s6Opacity = fadeRange(frame, s6_02.from + 6, s6.from + s6.durationInFrames + 30, 14);
  const s6SubOpacity = fadeRange(frame, s6_04.from + 12, s6.from + s6.durationInFrames + 30, 14);

  const boxX = SAFE.centerX;
  const boxY = 1272;
  const boxW = SAFE.width;

  return (
    <Group>
      {/* S1 大字幕 */}
      {s1Opacity > 0 ? (
        <Group x={boxX} y={boxY} opacity={s1Opacity}>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={boxW}
            height={118}
            cornerRadius={12}
            fill={COLORS.captionBg}
            stroke={{ paint: { type: 'solid', color: COLORS.captionBorder }, width: 1.5 }}
          />
          <Text
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={boxW - 48}
            fontFamily={FONT.serif}
            fontSize={52}
            fontWeight={700}
            color={COLORS.textLight}
            style={{ align: 'center', lineBreak: 'phrase' }}
          >
            最初のバグは、
            <Span color={COLORS.marisaAccent}>本物の蛾</Span>
          </Text>
        </Group>
      ) : null}

      {/* S3 大字幕（英文 → 和訳） */}
      {s3EnOpacity > 0 ? (
        <Group x={boxX} y={boxY - 12} opacity={s3EnOpacity}>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={boxW}
            height={146}
            cornerRadius={12}
            fill="#110C09EC"
            stroke={{
              paint: { type: 'solid', color: actualLit ? COLORS.accentRed : COLORS.captionBorder },
              width: actualLit ? 2.5 : 1.5,
            }}
          />
          <Text
            x={0}
            y={s3JaOpacity > 0 ? -28 : 0}
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={boxW - 40}
            fontFamily={FONT.latinSerif}
            fontSize={38}
            fontWeight={700}
            color={COLORS.textLight}
            style={{ align: 'center' }}
          >
            {'First '}
            <Span color={actualLit ? '#FF6B5E' : COLORS.marisaAccent}>actual</Span>
            {' case of bug being found.'}
          </Text>
          {s3JaOpacity > 0 ? (
            <Text
              x={0}
              y={30}
              anchorX={0.5}
              anchorY={0.5}
              opacity={s3JaOpacity}
              maxWidth={boxW - 40}
              fontFamily={FONT.serif}
              fontSize={32}
              fontWeight={700}
              color={COLORS.textSubtle}
              style={{ align: 'center', lineBreak: 'phrase' }}
            >
              「バグが見つかった、
              <Span color="#FF6B5E">本物の</Span>
              事例の第1号」
            </Text>
          ) : null}
        </Group>
      ) : null}

      {/* S4 大字幕 */}
      {s4Opacity > 0 ? (
        <Group x={boxX} y={boxY} opacity={s4Opacity}>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={boxW}
            height={128}
            cornerRadius={12}
            fill={COLORS.captionBg}
            stroke={{ paint: { type: 'solid', color: COLORS.captionBorder }, width: 1.5 }}
          />
          <Text
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={boxW - 48}
            fontFamily={FONT.serif}
            fontSize={36}
            fontWeight={700}
            color={COLORS.textLight}
            style={{ align: 'center', lineHeight: 50, lineBreak: 'phrase' }}
          >
            小さな欠陥や困難は、
            <Span color={COLORS.marisaAccent}>「バグ」</Span>
            と呼ばれている
          </Text>
        </Group>
      ) : null}

      {/* S6 大字幕＋出典案内 */}
      {s6Opacity > 0 ? (
        <Group x={boxX} y={boxY - 6} opacity={s6Opacity}>
          <Rect
            anchorX={0.5}
            anchorY={0.5}
            width={boxW}
            height={s6SubOpacity > 0 ? 148 : 118}
            cornerRadius={12}
            fill={COLORS.captionBg}
            stroke={{ paint: { type: 'solid', color: COLORS.marisaAccent }, width: 2 }}
          />
          <Text
            x={0}
            y={s6SubOpacity > 0 ? -18 : 0}
            anchorX={0.5}
            anchorY={0.5}
            maxWidth={boxW - 48}
            fontFamily={FONT.serif}
            fontSize={52}
            fontWeight={700}
            color={COLORS.textLight}
            style={{ align: 'center' }}
          >
            言葉が先、
            <Span color={COLORS.marisaAccent}>蛾はあと</Span>
          </Text>
          {s6SubOpacity > 0 ? (
            <Text
              x={0}
              y={40}
              anchorX={0.5}
              anchorY={0.5}
              opacity={s6SubOpacity}
              fontFamily={FONT.sans}
              fontSize={24}
              fontWeight={500}
              color={COLORS.textSubtle}
              style={{ align: 'center', letterSpacing: 2 }}
            >
              出典は概要欄に
            </Text>
          ) : null}
        </Group>
      ) : null}
    </Group>
  );
}
