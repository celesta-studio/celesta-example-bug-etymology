export const CANVAS = {
  width: 1080,
  height: 1920,
} as const;

export const FPS = 30;

// 図の振り子と打音が同じ周期を参照する（ラジアン／フレーム）。
export const BELL_SPEED = 0.48;

/** YouTube Shorts UI 回避域（水平方向は画面中央 x=540 基準で左右に均等余白を取る） */
export const SAFE = {
  left: 80,
  right: 1000,
  top: 112,
  bottom: 1648,
  width: 920,
  centerX: 540,
} as const;

export const FONT = {
  serif: 'Shippori Mincho',
  sans: 'Noto Sans JP',
  latinSerif: 'EB Garamond',
  handwriting: 'Dancing Script',
  mono: 'IBM Plex Mono',
} as const;

export const COLORS = {
  bgDark: '#16110D',
  deskSeam: '#241911',
  inkDark: '#1C1612',
  inkMuted: '#4A3F35',
  paperCream: '#F4EBD9',
  paperEdge: '#D8C7A6',
  stickyYellow: '#F6E28B',
  stickyCream: '#F2E8CF',
  stickyInk: '#251D15',
  accentRed: '#C8372D',
  accentRedSoft: '#C8372D38',
  marisaAccent: '#F0B94B',
  marisaTint: '#2B2214E6',
  reimuAccent: '#E05A5A',
  reimuTint: '#2B1618E6',
  captionBg: '#120E0BD9',
  captionBorder: '#E9D8B844',
  textLight: '#F7F1E5',
  textSubtle: '#D6C7B0',
  creditText: '#E8DCC8B8',
  sepiaWash: '#7A4F22',
} as const;

/** 連続「真上視点の作業机」ワールドの基準座標 */
export const WORLD = {
  width: 6800,
  height: 2200,
  centerY: 1100,

  edison: {
    deskX: 0,
    deskWidth: 3000,
    deskHeight: 2200,
    centerX: 1560,
    centerY: 1020,
    letter1877: { x: 1160, y: 950, width: 420, height: 540, rotation: -3.2 },
    letter1878Mar: { x: 1620, y: 1010, width: 430, height: 550, rotation: 1.8 },
    letter1878Nov: { x: 2070, y: 950, width: 430, height: 550, rotation: -1.4 },
  },

  logbook: {
    deskX: 2450,
    deskWidth: 2700,
    deskHeight: 2200,
    centerX: 3560,
    centerY: 960,
    width: 980,
    height: 775,
    /** logbook-nh96566.jpg 内の正規化座標 (0..1) — 実写目視計測済み */
    mothNorm: { x: 0.29, y: 0.62 },
    timeNorm: { x: 0.08, y: 0.575 },
    relayNoteNorm: { x: 0.62, y: 0.59 },
    sentenceCenterNorm: { x: 0.46, y: 0.735 },
    actualNorm: { x: 0.293, y: 0.728 },
    /** "First actual case of bug being found." の各語の下線正規化座標 */
    wordsNorm: [
      { word: 'First', x0: 0.155, x1: 0.232, y: 0.742 },
      { word: 'actual', x0: 0.246, x1: 0.342, y: 0.742 },
      { word: 'case', x0: 0.360, x1: 0.428, y: 0.744 },
      { word: 'of', x0: 0.453, x1: 0.490, y: 0.747 },
      { word: 'bug', x0: 0.514, x1: 0.571, y: 0.749 },
      { word: 'being', x0: 0.598, x1: 0.662, y: 0.751 },
      { word: 'found.', x0: 0.678, x1: 0.768, y: 0.750 },
    ] as const,
    nameplate: { x: 3860, y: 615, width: 350, height: 170, rotation: 2.4 },
  },

  relay: {
    deskX: 4650,
    deskWidth: 2150,
    deskHeight: 2200,
    centerX: 5580,
    centerY: 970,
    width: 1440,
    height: 1080,
    /** relay-board.jpg 内の蛾の正規化座標 */
    mothNorm: { x: 0.54, y: 0.49 },
  },

  overview: {
    /** 左の1870年代の手紙と中央の1947年日誌が同時に収まる引き構図 */
    x: 2680,
    y: 1080,
    zoom: 0.43,
  },
} as const;

/** 日誌の正規化座標 (0..1) をワールド座標に変換する */
export function logbookPoint(nx: number, ny: number): { x: number; y: number } {
  const left = WORLD.logbook.centerX - WORLD.logbook.width / 2;
  const top = WORLD.logbook.centerY - WORLD.logbook.height / 2;
  return {
    x: left + nx * WORLD.logbook.width,
    y: top + ny * WORLD.logbook.height,
  };
}

/** リレー盤の正規化座標 (0..1) をワールド座標に変換する */
export function relayPoint(nx: number, ny: number): { x: number; y: number } {
  const left = WORLD.relay.centerX - WORLD.relay.width / 2;
  const top = WORLD.relay.centerY - WORLD.relay.height / 2;
  return {
    x: left + nx * WORLD.relay.width,
    y: top + ny * WORLD.relay.height,
  };
}
