import { Group, Rect, Text, useCurrentFrame, useTextMetrics } from '@celesta.studio/react';
import type { SceneId } from '../script.ts';
import { FONT, SAFE } from '../theme.ts';
import { cue, type VoiceBundle } from '../voice.ts';

export interface CreditBarProps {
  voice: VoiceBundle;
}

export function CreditBar({ voice }: CreditBarProps) {
  const frame = useCurrentFrame();
  const { plan } = voice;

  const scene = plan.scenes.find(
    (s) => frame >= s.from && frame < s.from + s.durationInFrames,
  );
  if (!scene) return null;

  const id = scene.id as SceneId;
  let credit: string;
  if (id === 's6' && frame >= cue(voice, 's6_04', 2) + 13) {
    credit = '所蔵：スミソニアン国立アメリカ歴史博物館 1994.0191.01';
  } else if (id === 's5' && frame >= cue(voice, 's5_01', 1) && frame < cue(voice, 's5_03')) {
    credit = frame < cue(voice, 's5_02', 3) ? '人物情報：スミソニアン国立アメリカ歴史博物館' : '肩章：米海軍 O-7（参考図）';
  } else if (id === 's5' && frame >= cue(voice, 's5_03', 1) && (frame < cue(voice, 's5_04') || frame >= cue(voice, 's5_04', 2))) {
    credit = '出典：スミソニアン国立アメリカ歴史博物館 1994.0191.01';
  } else if (id === 's4') {
    if (frame < cue(voice, 's4_02') || frame >= cue(voice, 's4_05')) {
      credit = '文面を再構成：Thomas A. Edison Papers（1877–1878）';
    } else if (frame < cue(voice, 's4_02', 2)) {
      credit = '当時の電話の挿絵：B. Bonnafoux（1880）';
    } else if (frame < cue(voice, 's4_03')) {
      credit = '参考図：エジソンの米国特許 US 203,017（1878年4月）';
    } else {
      credit = 'オートン宛の手紙（再構成） / Atlas Obscura';
    }
  } else if (id === 's3' && frame >= cue(voice, 's3_05') && frame < cue(voice, 's3_07')) {
    credit = '図はイメージ';
  } else if ((id === 's1' && frame < cue(voice, 's1_03'))
    || (id === 's2' && frame < plan.range('s2_04').from)
    || (id === 's6' && frame < cue(voice, 's6_02', 2))) {
    credit = '図はイメージ';
  } else {
    credit = '出典：米海軍歴史遺産司令部 NH 96566-KN（Public Domain）';
  }

  return <Source text={credit} />;
}

function Source({ text }: {text: string}) {
  const style = { fontFamily: FONT.sans, fontSize: 24, fontWeight: 500 } as const;
  const width = useTextMetrics(text, style).width;
  return (
    <Group x={SAFE.centerX} y={1612}>
      <Rect
        anchorX={0.5}
        anchorY={0.5}
        width={Math.min(width + 44, SAFE.width)}
        height={45}
        cornerRadius={0}
        fill="#0D0A08DA"
      />
      <Text
        anchorX={0.5}
        anchorY={0.5}
        maxWidth={SAFE.width - 24}
        fontFamily={FONT.sans}
        fontSize={24}
        fontWeight={500}
        color="#F0E9DD"
        style={{ align: 'center' }}
      >
        {text}
      </Text>
    </Group>
  );
}
