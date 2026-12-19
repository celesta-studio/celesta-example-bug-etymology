import { Easings, Group, Text, interpolate, useCurrentFrame } from '@celesta.studio/react';
import { SCRIPT } from '../script.ts';
import type { SpeakerId } from '../script.ts';
import { FONT, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface DialogueSubProps {
  voice: VoiceBundle;
}

const CHUNKS_BY_ID = new Map(SCRIPT.map((l) => [l.id, l.chunks]));

/**
 * 枠・話者名なしの「言葉のみ」字幕。
 * 長いセリフは短いフレーズ（chunks）に文字数按分で分割し、
 * 大きく・テンポ良くポンポン切り替えて表示する。
 */
export function DialogueSub({ voice }: DialogueSubProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const active = plan.lines.find(
    (line) => frame >= line.from && frame < line.from + line.durationInFrames + 3,
  );
  if (!active) return null;

  const speaker = active.line.speaker as SpeakerId;
  const isZunda = speaker === 'zunda';

  const local = frame - active.from;
  const chunks = CHUNKS_BY_ID.get(active.id);
  let displayText = String(active.line.text);
  let chunkLocal = local;

  if (chunks && chunks.length > 1) {
    const weights = chunks.map((c) => Math.max(4, c.length));
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    let cursor = 0;
    for (let i = 0; i < chunks.length; i++) {
      const span = i === chunks.length - 1
        ? active.durationInFrames - cursor + 4
        : Math.round((weights[i] / totalWeight) * active.durationInFrames);
      if (local < cursor + span || i === chunks.length - 1) {
        displayText = chunks[i];
        chunkLocal = Math.max(0, local - cursor);
        break;
      }
      cursor += span;
    }
  }

  // チャンク切り替わり時の小気味よいポップイン（4フレーム）
  const pop = interpolate(chunkLocal, [0, 4], [0, 1], {
    easing: Easings.easeOutBack,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scale = 0.92 + 0.08 * pop;
  const dy = (1 - pop) * 10;

  const fillColor = isZunda ? '#F4FFF5' : '#FFFFFF';
  const outlineColor = isZunda ? '#143D1D' : '#16110E';
  const outerGlow = isZunda ? '#0A2410B8' : '#000000B8';

  return (
    <Group x={SAFE.centerX} y={1478 + dy} scale={scale}>
      <Text
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 12}
        style={{
          fontFamily: FONT.sans,
          fontSize: 52,
          fontWeight: 900,
          lineHeight: 68,
          align: 'center',
          lineBreak: 'phrase',
          fill: { type: 'solid', color: fillColor },
          stroke: [
            { paint: { type: 'solid', color: outerGlow }, width: 22 },
            { paint: { type: 'solid', color: outlineColor }, width: 13 },
          ],
        }}
      >
        {displayText}
      </Text>
    </Group>
  );
}
