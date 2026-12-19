import { Group, Rect } from '@celesta.studio/react';
import { COLORS, WORLD } from '../theme.ts';
import type { VoiceBundle } from '../voice.ts';
import { EdisonArea } from './EdisonArea.tsx';
import { LogbookArea } from './LogbookArea.tsx';
import { RelayArea } from './RelayArea.tsx';

export interface DeskWorldProps {
  voice: VoiceBundle;
}

/**
 * 左（1870年代）— 中央（1947年日誌）— 右（Mark II リレー盤）を
 * 1枚の広大な真上視点作業机として配置する。
 */
export function DeskWorld({ voice }: DeskWorldProps) {
  return (
    <Group>
      {/* 画面外引き時にも黒抜けしない深い暗色ベース */}
      <Rect x={-1200} y={-800} width={WORLD.width + 2400} height={WORLD.height + 1600} fill={COLORS.bgDark} />

      <EdisonArea voice={voice} />
      <LogbookArea voice={voice} />
      <RelayArea voice={voice} />

      {/* 1870年代の机と1947年の机の境界を自然に馴染ませるソフトシャドウ帯 */}
      <Rect
        x={WORLD.logbook.deskX - 180}
        y={0}
        width={360}
        height={WORLD.height}
        fill={{
          type: 'linearGradient',
          start: { x: 0, y: 0.5 },
          end: { x: 1, y: 0.5 },
          stops: [
            { offset: 0, color: '#1A120C00' },
            { offset: 0.5, color: '#1A120CD8' },
            { offset: 1, color: '#1A120C00' },
          ],
        }}
      />

      {/* 1947年机とリレーエリアの継ぎ目を馴染ませるソフト帯 */}
      <Rect
        x={WORLD.relay.deskX - 160}
        y={0}
        width={320}
        height={WORLD.height}
        fill={{
          type: 'linearGradient',
          start: { x: 0, y: 0.5 },
          end: { x: 1, y: 0.5 },
          stops: [
            { offset: 0, color: '#1A120C00' },
            { offset: 0.5, color: '#1A120CB0' },
            { offset: 1, color: '#1A120C00' },
          ],
        }}
      />
    </Group>
  );
}
