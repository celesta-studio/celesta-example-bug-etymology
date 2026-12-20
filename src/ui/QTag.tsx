import { Group, Rect, Text, useCurrentFrame, useTextMetrics } from '@celesta.studio/react';
import { Paper, Mark, ink, red, ease, out } from '../scenes/Print.tsx';
import { SCENE_META, type SceneId } from '../script.ts';
import { FONT } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';

export const Q_CARD = { landFrame: 7, typeStart: 7, framesPerChar: 2, exitStart: 50, exitFrames: 10 };

function Question({ text, age }: { text: string; age: number }) {
  const style = { fontFamily: FONT.serif, fontWeight: 700, fontSize: 66 } as const;
  const width = useTextMetrics(text, style).width;
  const slide = 1 - out(age, 9) + ease(age - Q_CARD.exitStart, Q_CARD.exitFrames);
  const typed = Math.max(0, 1 + Math.floor((age - Q_CARD.typeStart) / Q_CARD.framesPerChar));
  const end = Q_CARD.typeStart + text.length * Q_CARD.framesPerChar;
  return <Group x={54 - (width + 333) * slide} y={227} rotation={-1.6 + 3 * slide}
    shadow={{color:'#15090090', offsetX: 5, offsetY: 12, blur: 14}}>
    <Group x={width / 2 + 47}><Paper w={width + 293} h={170} /></Group>
    <Rect x={-65} y={-85} width={169} height={170} fill="#922C21" />
    <Text x={8} y={-4} anchorY={0.5} fontFamily={FONT.latinSerif} fontSize={94} color="#FFF0CB" fontWeight={700}>Q.</Text>
    <Text x={136} anchorY={0.5} style={style} color={ink}>{text.slice(0, typed)}</Text>
    <Mark x={134 + width / 2} y={49} w={width} color={red} age={age - end} />
  </Group>;
}

export function QTag({ voice }: { voice: VoiceBundle }) {
  const frame = useCurrentFrame();
  const chapter = voice.plan.scenes.find(s => frame >= s.from && frame < s.from + Q_CARD.exitStart + Q_CARD.exitFrames);
  if (!chapter) return null;
  const text = SCENE_META[chapter.id as SceneId].qTag;
  return text ? <Question text={text} age={frame - chapter.from} /> : null;
}
