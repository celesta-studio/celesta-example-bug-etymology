import { Group, Rect, Span, Text, spring, useCurrentFrame, useTextMetrics } from '@celesta.studio/react';
import { SCRIPT, displayChunks } from '../script.ts';
import type { SpeakerId } from '../script.ts';
import { Paper, ink, red, gold, ivory } from '../scenes/Print.tsx';
import { FONT, FPS, SAFE } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export interface DialogueSubProps {
  voice: VoiceBundle;
}

const CHUNKS_BY_ID = new Map(SCRIPT.map((l) => [l.id, displayChunks(l)]));

/** 字幕内で視覚的に目立たせる重要キーワード */
const HIGHLIGHTS = [
  '「バグ」',
  '「本物の」',
  '「証拠」',
  '「Mark II」',
  '「呼ばれている」',
  '「最初のバグ」',
  '「本物の虫だったバグ」',
  '本物の蛾',
  '本物の事例の第1号',
  '本物じゃないバグ',
  '70年越し',
  '70番のリレー',
  'エジソン',
  'グレース・ホッパー',
  'スミソニアン博物館',
  'スミソニアン',
  'Mark II',
  'バグ',
  '虫',
  '蛾',
  '洒落',
];

function renderHighlightedText(text: string, accentColor: string) {
  for (const kw of HIGHLIGHTS) {
    const idx = text.indexOf(kw);
    if (idx !== -1) {
      const before = text.slice(0, idx);
      const after = text.slice(idx + kw.length);
      return (
        <>
          {before}
          <Span color={accentColor}>{kw}</Span>
          {after}
        </>
      );
    }
  }
  return text;
}

/**
 * 話者ごとに地色と強調色を変える切り抜き字幕。
 * VOICEVOX の実測ポーズ＆モーラ時刻（chunkStarts）に完全同期して切り替わる。
 */
export function DialogueSub({ voice }: DialogueSubProps) {
  const frame = useCurrentFrame();
  const { plan, chunkStarts } = voice;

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
  let chunkIndex = 0;

  if (chunks && chunks.length > 1) {
    const starts = chunkStarts.get(active.id);
    if (starts && starts.length === chunks.length) {
      for (let i = chunks.length - 1; i >= 0; i--) {
        if (local >= starts[i]) {
          displayText = chunks[i];
          chunkLocal = Math.max(0, local - starts[i]);
          chunkIndex = i;
          break;
        }
      }
    } else {
      const span = active.durationInFrames / chunks.length;
      const idx = Math.min(chunks.length - 1, Math.max(0, Math.floor(local / span)));
      displayText = chunks[idx];
      chunkLocal = Math.max(0, Math.round(local - idx * span));
      chunkIndex = idx;
    }
  }

  return <CaptionLine text={displayText} age={chunkLocal} question={isZunda} index={active.index + chunkIndex} />;
}

// 長い引用は意味の切れ目で二段組みにする。
const BREAKS: Record<string, string> = {
  '「バグが見つかった、本物の事例の第1号」。': '「バグが見つかった、\n本物の事例の第1号」。',
  '「小さな欠陥や困難は、バグと呼ばれている」。': '「小さな欠陥や困難は、\nバグと呼ばれている」。',
  '「この日誌はおそらく彼女のものではない」と': '「この日誌はおそらく\n彼女のものではない」と',
  '「午後3時45分、70番のリレー」って': '「午後3時45分、\n70番のリレー」って',
};

function CaptionLine({ text, age, question, index }: {
  text: string; age: number; question: boolean; index: number;
}) {
  const copy = BREAKS[text] ?? text;
  const style = { fontFamily: FONT.sans, fontWeight: 800, fontSize: 76, lineHeight: 99, align: 'center' } as const;
  const metrics = useTextMetrics(copy, style);
  const width = metrics.width + 74;
  const height = metrics.height + 34;
  const pop = spring({ frame: age + 1, fps: FPS, config: { stiffness: 480, damping: 24, mass: 0.72 } });
  const scale = Math.min(1, SAFE.width / width) * (0.90 + 0.1 * pop);
  const tilt = (index % 2 ? 1 : -1) * (question ? 1.7 : 0.7);
  return <Group x={SAFE.centerX} y={1440 + 27 * (1 - pop)} rotation={tilt} scale={scale}>
    <Rect x={6} y={10} anchorX={0.5} anchorY={0.5} width={width} height={height} fill="#160D076B" />
    {question ? <>
      <Paper w={width} h={height} />
      <Rect anchorX={0.5} anchorY={0.5} width={width} height={height} fill="#FFCE49A6" />
    </> : <Rect anchorX={0.5} anchorY={0.5} width={width} height={height} fill="#1B1714F5" />}
    <Text anchorX={0.5} anchorY={0.5} style={style} color={question ? ink : ivory}>
      {renderHighlightedText(copy, question ? red : gold)}
    </Text>
  </Group>;
}
