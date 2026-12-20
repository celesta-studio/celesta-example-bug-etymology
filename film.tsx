import {
  Assets,
  Audio,
  Composition,
  Font,
  Group,
  Rect,
  Sequence,
  googleFont,
  interpolate,
  useCurrentFrame,
} from '@celesta.studio/react';
import { ScoreAudio } from '@celesta-plugin/score';

import { getScore, getSfxScore, prepareMusic } from './src/music.ts';
import { Scene1Hook } from './src/scenes/Scene1Hook.tsx';
import { Scene2Relay } from './src/scenes/Scene2Relay.tsx';
import { Scene3Actual } from './src/scenes/Scene3Actual.tsx';
import { Scene4Edison } from './src/scenes/Scene4Edison.tsx';
import { Scene5Hopper } from './src/scenes/Scene5Hopper.tsx';
import { Scene6Finale } from './src/scenes/Scene6Finale.tsx';
import { SCENE_META, UI_STRINGS } from './src/script.ts';
import type { SceneId } from './src/script.ts';
import { CANVAS, FONT, FPS } from './src/theme.ts';
import { BigCaption } from './src/ui/BigCaption.tsx';
import { CreditBar } from './src/ui/CreditBar.tsx';
import { DialogueSub } from './src/ui/DialogueSub.tsx';
import { QTag } from './src/ui/QTag.tsx';
import { getVoiceBundle, prepareVoices } from './src/voice.ts';

const ASCII = Array.from({ length: 0x7f - 0x20 }, (_, i) => String.fromCharCode(0x20 + i)).join('');
const JA_SUBSET = Array.from(new Set((UI_STRINGS.join('') + ASCII).split(''))).join('');

const FONT_URLS = [
  googleFont(FONT.serif, { weights: [500, 700], text: JA_SUBSET }),
  googleFont(FONT.sans, { weights: [500, 700, 800], text: JA_SUBSET }),
  googleFont(FONT.latinSerif, { weights: [400, 700] }),
  googleFont(FONT.handwriting, { weights: [500, 700] }),
  googleFont(FONT.mono, { weights: [400, 600, 700] }),
];

export async function prepare() {
  const voice = await prepareVoices();
  await prepareMusic(voice);
}

const CROSSFADE = 8;

function sceneOpacity(frame: number, from: number, end: number, isFirst: boolean, isLast: boolean): number {
  const fadeIn = isFirst
    ? 1
    : interpolate(frame, [from - CROSSFADE, from + 2], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  const fadeOut = isLast
    ? 1
    : interpolate(frame, [end - CROSSFADE, end + 2], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  return fadeIn * fadeOut;
}

function Stage() {
  const frame = useCurrentFrame();
  const voice = getVoiceBundle();
  const { plan } = voice;
  const progressRatio = Math.max(0, Math.min(1, frame / Math.max(1, plan.durationInFrames)));

  const s1 = plan.scene('s1');
  const s2 = plan.scene('s2');
  const s3 = plan.scene('s3');
  const s4 = plan.scene('s4');
  const s5 = plan.scene('s5');
  const s6 = plan.scene('s6');

  const scenes: Array<{
    id: SceneId;
    from: number;
    end: number;
    isFirst?: boolean;
    isLast?: boolean;
    render: () => React.ReactElement;
  }> = [
      { id: 's1', from: s1.from, end: s1.from + s1.durationInFrames, isFirst: true, render: () => <Scene1Hook voice={voice} /> },
      { id: 's2', from: s2.from, end: s2.from + s2.durationInFrames, render: () => <Scene2Relay voice={voice} /> },
      { id: 's3', from: s3.from, end: s3.from + s3.durationInFrames, render: () => <Scene3Actual voice={voice} /> },
      { id: 's4', from: s4.from, end: s4.from + s4.durationInFrames, render: () => <Scene4Edison voice={voice} /> },
      { id: 's5', from: s5.from, end: s5.from + s5.durationInFrames, render: () => <Scene5Hopper voice={voice} /> },
      { id: 's6', from: s6.from, end: s6.from + s6.durationInFrames, isLast: true, render: () => <Scene6Finale voice={voice} /> },
    ];

  return (
    <>
      <Rect width={CANVAS.width} height={CANVAS.height} fill="#0B0908" />

      {/* 6つの独立した映像表現シーンを滑らかなクロスフェードで繋ぐ */}
      {scenes.map((sc) => {
        if (frame < sc.from - CROSSFADE || frame > sc.end + CROSSFADE) return null;
        const op = sceneOpacity(frame, sc.from, sc.end, Boolean(sc.isFirst), Boolean(sc.isLast));
        if (op <= 0.001) return null;
        return (
          <Group key={sc.id} opacity={op}>
            {sc.render()}
          </Group>
        );
      })}

      {/* 下部字幕・クレジットの可読性を保証するソフト暗幕 */}
      <Rect
        x={0}
        y={1280}
        width={CANVAS.width}
        height={640}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: 0, y: 640 },
          stops: [
            { offset: 0, color: '#0A080600' },
            { offset: 0.35, color: '#0A0806B8' },
            { offset: 1, color: '#0A0806EC' },
          ],
        }}
      />

      {/* 画面固定 UI オーバーレイ */}
      <QTag voice={voice} />
      <BigCaption voice={voice} />
      <DialogueSub voice={voice} />
      <CreditBar voice={voice} />

      {/* 画面最上部の極細プログレスバー */}
      <Rect x={0} y={0} width={CANVAS.width} height={6} fill="#00000055" />
      <Rect
        x={0}
        y={0}
        width={CANVAS.width * progressRatio}
        height={6}
        fill={{
          type: 'linear',
          start: { x: 0, y: 0 },
          end: { x: CANVAS.width, y: 0 },
          stops: [
            { offset: 0, color: '#2EA44F' },
            { offset: 0.5, color: '#F0B94B' },
            { offset: 1, color: '#D4427A' },
          ],
        }}
      />
    </>
  );
}

export default function Root() {
  const voice = getVoiceBundle();
  const score = getScore();
  const sfx = getSfxScore();

  const chapters = voice.plan.scenes.map((s) => ({
    id: s.id,
    title: SCENE_META[s.id as SceneId]?.title ?? s.id,
    from: s.from,
    durationInFrames: s.durationInFrames,
  }));

  return (
    <Composition
      width={CANVAS.width}
      height={CANVAS.height}
      fps={FPS}
      durationInFrames={voice.plan.durationInFrames}
      chapters={chapters}
      lang="ja-JP"
    >
      <Assets>
        {FONT_URLS.map((src) => (
          <Font key={src} src={src} />
        ))}
      </Assets>

      <Stage />

      {/* 全セリフ音声 */}
      {voice.plan.lines.map((planned) => (
        <Sequence key={planned.id} from={planned.from} durationInFrames={planned.durationInFrames}>
          <Audio src={planned.line.audio!} volume={planned.line.volume ?? 1} />
        </Sequence>
      ))}

      {/* BGM：ローカルに外部 BGM があれば再生、無ければ @celesta-plugin/score に自動フォールバック */}
      {voice.externalBgm ? (
        <Audio src={voice.externalBgm} volume={0.65} fadeIn={0.3} fadeOut={2.0} loop />
      ) : (
        <ScoreAudio score={score} volume={voice.bgmVolume} />
      )}
      {/* 効果音（BGM とは別トラック。ダッキングしない） */}
      <ScoreAudio score={sfx} volume={0.9} />
    </Composition>
  );
}
