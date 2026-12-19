# 【バグの語源】Celesta 公式デモ動画 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 脚本『【バグの語源】「最初のバグは蛾だった」は、日誌が自分で否定していた』を、YouTube Shorts 公開および checkout 再現可能な Celesta 公式デモ（縦 9:16、約2分、VOICEVOX 仮音声＋`@celesta-plugin/score` 音楽付き）として `/Users/natsuneko/ghq/github.com/mika-f/celesta-example-bug-etymology` に完成させる。

**Architecture:** 1枚の広大な「真上視点の作業机」仮想ワールド（左：1870年代セピア机／中央：1947年 Mark II 日誌／右：Mark II リレー盤）を `<Camera>` で移動するハイブリッド・ジオラマ構成。日誌はパブリックドメイン実写写真（`NH 96566-KN`）、机・リレー・古紙は Nano Banana 生成美術、エジソン文書3通は古紙上のコード組版、音声は `@celesta-plugin/voicevox`（後から `importVoiceFolder` へ差し替え可能な抽象層）、BGM/SE は `@celesta-plugin/score` でフレーム同期合成する。

**Tech Stack:** Celesta (`@celesta.studio/react`, `@celesta.studio/layout`, `@celesta.studio/shapes`, `@celesta.studio/text`, `@celesta.studio/character`, `@celesta.studio/math`), `@celesta-plugin/voicevox`, `@celesta-plugin/score`, TypeScript, VOICEVOX Engine (`127.0.0.1:50021`), `Celesta-export`.

**Spec:** `docs/superpowers/specs/2026-12-20-bug-etymology-design.md`

## Global Constraints

- 出力仕様：縦 `1080×1920`、`30 fps`、`<Composition lang="ja-JP">`、尺は音声実測ベース（目安 120〜140 秒）。
- 立ち絵なし・人物写真なし（声と字幕・話者カラーのみで表現）。
- Celesta React ランタイム規則厳守：HTML/CSS 禁止、色は `#RRGGBB`/`#RRGGBBAA` のみ、フレーム描画は純粋関数、非同期処理は `prepare()` に集約。
- セーフエリア：YouTube Shorts UI 回避のため、重要テキストは `x: [48, 940]`、`y: [110, 1640]` の範囲内に収める。
- 権利クリーン：外部実写はパブリックドメインの `NH 96566-KN` のみ。エジソン文書はスキャン画像を同梱せず、古紙テクスチャ上に PD 引用文を組版。`.celesta/` と `out/` は `.gitignore` に登録。
- 脚本ファクトシート厳守：表にない主張（「bug は虫由来」「エジソンが作った」「debug はこの事件から生まれた」等）は書かない。

## Review Focus

- **S3 `"actual"` 下線座標ズレ**：実写写真 `NH 96566-KN` の解像度・アスペクト比と下線パス座標がズレると見せ場が台無しになるため、Task 2 で実写画像のピクセル座標を目視計測し、Task 6 でクローズアップ PNG を目視確認する。
- **尺オーバー（140 秒超過）**：VOICEVOX の話速や `gap` によっては 2 分を大きく超える可能性がある。Task 3 で実測尺を計測し、必要に応じて `speedScale`（1.10〜1.18）や `gap` を調整する。
- **S3 無音ブレイクと BGM 再開のズレ**：`score` の無音区間が `"actual"` 停止フレームとズレると違和感が出る。Task 5 で `planDialogue` の実測フレームから直接 `actualStopFrame` と `resumeFrame` を算出して `defineScore` に渡す。
- **字幕と大字幕・付箋の重なり**：縦 9:16 で情報密度が高いため、大字幕帯・会話字幕・下端クレジットが衝突しやすい。Task 5 で垂直レーン（`y` 座標帯）を固定分離し、Task 6 のコンタクトシートで全シーンを目視確認する。
- **VOICEVOX 未起動時の挙動**：checkout した第三者が VOICEVOX なしで開いた場合の案内が不明瞭だと公式デモとして不親切。Task 3 の `voice.ts` に分かりやすいエラーガイドを入れ、Task 6 の `README.md` に手順を明記する。

---

### Task 1: プロジェクト基盤・設定・プラグイン宣言

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `celesta.config.json`
- Create: `.gitignore`

**Interfaces:**
- Produces: Celesta プロジェクトのルート設定（`voicevox`, `score`, `components` プラグイン利用可能状態）と TypeScript 型チェック環境。

- [ ] **Step 1: プロジェクト設定ファイルを作成する**
  - `.gitignore` に `.celesta/`, `node_modules/`, `out/`, `.DS_Store` を記述。
  - `package.json` にプロジェクトメタデータと型チェック用スクリプト（`"typecheck": "tsc --noEmit"`）を記述（`@celesta.studio/*` や `@celesta-plugin/*` は npm install しない）。
  - `tsconfig.json` に `.celesta/tsconfig.base.json`（または標準的な React JSX / ESNext 設定）を記述。

- [ ] **Step 2: Celesta プラグインを追加・確認する**
  - Run: `cd /Users/natsuneko/ghq/github.com/mika-f/celesta-example-bug-etymology && celesta plugin add voicevox score`
  - Expected: `celesta.config.json` と `celesta.lock` が生成・更新され、`voicevox` と `score` が解決される（もしオフライン等で `celesta plugin add` が使えない場合は `celesta.config.json` の構成と `celesta doctor` で確認し、バンドル済みプラグイン解決を確認する）。

- [ ] **Step 3: 初期コミット**
  - `docs/superpowers/` と基盤設定ファイルをコミットする。
  - Run: `git add .gitignore package.json tsconfig.json celesta.config.json docs/ && git commit -m "chore: scaffold bug-etymology Celesta project and design docs"`

---

### Task 2: 一次資料（NH 96566-KN）取得と Nano Banana ジオラマ素材生成

**Files:**
- Create: `assets/logbook-nh96566.jpg`
- Create: `assets/desk-1947.png`
- Create: `assets/relay-board.png`
- Create: `assets/desk-1870s.png`
- Create: `assets/paper-1870s.png`
- Create: `assets/ATTRIBUTIONS.md`

**Interfaces:**
- Produces: 全 5 点のビジュアルアセット（縦横比・解像度確定済み）と、`NH 96566-KN` 上の `"15:45"`, `"Relay #70 Panel F"`, `"First actual case of bug being found."`（および `"actual"` 単体）の正規化座標（`0..1`）メモ。

- [ ] **Step 1: Wikimedia Commons から `NH 96566-KN`（Public Domain）をダウンロードし目視確認する**
  - `curl -L` で高解像度版 `First_Computer_Bug,_1945.jpg`（ファイル名は歴史的に 1945 と付いているが中身は 1947年9月9日の NH 96566-KN）を `assets/logbook-nh96566.jpg` に保存。
  - `read_file` で画像を目視確認し、以下を検証する（脚本の監査チェックリスト F2・F3）：
    - 日付 `9/9`（1947年9月9日）
    - `15:45`、`Relay #70 Panel F (moth) in relay.`
    - `First actual case of bug being found.` の正確な位置（`x, y, w, h` 比率）と蛾の位置。

- [ ] **Step 2: Nano Banana (`image-generator`) で真上視点ジオラマ素材 4 点を生成する**
  - 統一ディレクション：真上90度トップダウン俯瞰（flat lay / overhead diorama）、映画的な柔らかい暖色スタジオ照明、テキスト・文字は一切入れない（文字はコード側で組版）。
  - 1) `assets/desk-1947.png`（16:9 または 4:3）：1947年ハーバード計算機研究室の落ち着いた木製作業机。四隅にアンティークの真鍮定規・鉛筆・クリップ・コーヒーの輪染み等の控えめな小道具、中央は日誌を置くために広く空ける。
  - 2) `assets/relay-board.png`（4:3）：1947年 Mark II 風の電気機械式リレー（銅コイル・金属接点・配線・番号プレートのない無地パネル）が整然と並ぶ基板ジオラマ。中央のリレー接点の隙間に小さな茶色い蛾が1匹挟まっている。
  - 3) `assets/desk-1870s.png`（16:9 または 4:3）：1870年代の濃いマホガニー作業机、セピア寄り暖色光。端に真鍮製の電信機（モールス電鍵）・万年筆・ガラスインク瓶・封蝋・古い封筒の束。中央は手紙を並べるために空ける。
  - 4) `assets/paper-1870s.png`（3:4）：1870年代の温かみのある古いコットン紙・便箋テクスチャ（わずかな経年シミ・縁の風合い、無地・文字なし）。
  - 生成した 4 枚をすべて `read_file` で目視確認し、破綻や不要な文字があれば再生成する。

- [ ] **Step 3: 出典・ライセンスメモ `assets/ATTRIBUTIONS.md` を作成しコミット**
  - `NH 96566-KN` の URL・Public Domain 根拠と、4 点の生成アセット一覧を記録。
  - Run: `git add assets/ && git commit -m "assets: add public-domain NH 96566-KN logbook photo and overhead diorama textures"`

---

### Task 3: テーマ・脚本データ・音声パイプライン（VOICEVOX 合成＋差し替え対応）

**Files:**
- Create: `src/theme.ts`
- Create: `src/script.ts`
- Create: `src/voice.ts`

**Interfaces:**
- Produces (`src/theme.ts`): `CANVAS` (`{ width: 1080, height: 1920 }`), `FPS` (`30`), `SAFE`（YouTube Shorts 回避座標）, `COLORS`（1947年／1870年代／魔理沙／霊夢／付箋／インク）, `FONTS`（Google Fonts 設定）, `WORLD`（仮想ワールド座標定数）。
- Produces (`src/script.ts`): `SceneId` (`'s1' | 's2' | 's3' | 's4' | 's5' | 's6'`), `SpeakerId` (`'marisa' | 'reimu'`), `ScriptLine`, `SCRIPT: ScriptLine[]`, `SCENE_META`（章タイトル・Q札テキスト）。
- Produces (`src/voice.ts`): `prepareVoices(): Promise<VoiceBundle>`, `getVoiceBundle(): VoiceBundle`（`plan: DialoguePlan`, `bgmVolume`, `cues` — 特に `actualRevealStart`, `actualStopFrame`, `actualResumeFrame` を含む）。

- [ ] **Step 1: `src/theme.ts` を実装する**
  - `1080×1920`, `30fps`, セーフエリア定数、カラーパレット（Hex 6/8桁のみ）、ワールド各エリアの中心座標（`WORLD.edison`, `WORLD.logbook`, `WORLD.relay`, `WORLD.overview`）を定義。

- [ ] **Step 2: `src/script.ts` に全 6 シーン・全セリフを正確に定義する**
  - 添付脚本の全セリフを漏れなく収録し、`spokenText` で読み仮名（`マークツー`, `リレー70ばん`, `アクチュアル`, `プスカシュ`, `グレース・ホッパー`, `スミソニアン` 等）を指定。
  - 各セリフに一意の `id`（例：`s1_01`, `s2_01`, `s3_01`...）と `gap`（間合い秒数、特に S3 の `「……『本物の』？」` の前後にドラマチックな間を設定）を付与。

- [ ] **Step 3: `src/voice.ts` を実装する**
  - `@celesta-plugin/voicevox` の `prepareNarration` で `marisa`（ずんだもん `styleId: 3`）と `reimu`（四国めたん `styleId: 2`）を `.celesta/voices/` に合成・キャッシュ。
  - 環境変数 `CELESTA_VOICE_DIR`（または `./voices/yukkuri/` の存在）がある場合は `@celesta.studio/character` の `importVoiceFolder` に切り替える分岐を用意（将来のゆっくり差し替え用）。
  - `matchVoiceLevels` で音量を均一化し、`planDialogue(lines, { fps: FPS, sceneLeadIn: 0.45 })` で全タイムラインを確定。
  - `duckingVolume(plan, { volume: 0.72, to: 0.34 }, { levels })` を生成し、さらに S3 の `"actual"` 停止フレームから霊夢のセリフ終了までの間は BGM を完全無音にするためのキーフレーム情報を `cues` として算出。

- [ ] **Step 4: VOICEVOX Engine での実合成と尺の確認**
  - 簡易検証（仮の最小 `film.tsx` または Node スクリプト経由で `Celesta-export --frame 0`）を実行し、全セリフが `.celesta/voices/` に合成されることと、合計尺が 120〜140 秒に収まることを確認（超える場合は `speedScale` と `gap` を微調整）。

- [ ] **Step 5: コミット**
  - Run: `git add src/theme.ts src/script.ts src/voice.ts && git commit -m "feat: add theme, full script, and VOICEVOX narration pipeline"`

---

### Task 4: 連続作業机ワールド＆カメラ軌道

**Files:**
- Create: `src/camera.ts`
- Create: `src/world/LogbookArea.tsx`
- Create: `src/world/RelayArea.tsx`
- Create: `src/world/EdisonArea.tsx`
- Create: `src/world/DeskWorld.tsx`

**Interfaces:**
- Consumes: `WORLD`, `COLORS` (`src/theme.ts`), `VoiceBundle` (`src/voice.ts`).
- Produces:
  - `cameraAt(frame: number, voice: VoiceBundle): CameraState`（`{ x, y, zoom, rotation, sepiaOpacity }`）
  - `<DeskWorld voice={voice} />`（全ワールド描画：机、日誌＋下線＋名札、リレー盤、1870年代机＋手紙3通、セピア色調・ビネット）

- [ ] **Step 1: `src/camera.ts` を実装する**
  - `plan.scene('s1'..'s6')` と各セリフの `startOf(id)` に完全連動したカメラ軌道 `cameraAt(frame, voice)` を実装：
    - **S1**：中央の日誌（`WORLD.logbook`）へ `zoom: 1.0 → 1.32` で滑らかにドリーイン。
    - **S2**：右の `WORLD.relay` へ横移動 → 接点の蛾へ `zoom: 1.85` で寄る → `s2_04`（「技術者たちは〜」）で `WORLD.logbook` へ戻る。
    - **S3**：`WORLD.logbook` の手書き文位置へ `zoom: 1.32 → 2.15` でゆっくり寄り、`"actual"` 停止タイミングで `zoom: 2.15 → 2.65` にグッと寄って静止。
    - **S4**：左の `WORLD.edison` へ長い横移動（同時に `sepiaOpacity: 0 → 0.28`）。3通のドキュメント（1877メモ → 1878年3月手紙 → 1878年11月手紙）へセリフに合わせて順次寄る。
    - **S5**：右の `WORLD.logbook`＋名札位置へ横移動（`sepiaOpacity: 0.28 → 0`）。
    - **S6**：`WORLD.overview`（1870年代と1947年が両方収まる `zoom ≈ 0.62`）へゆっくりズームアウト → 最後の2行で再び日誌の蛾へ `zoom: 1.55` まで寄って静止。

- [ ] **Step 2: `src/world/LogbookArea.tsx` を実装する**
  - `assets/desk-1947.png` の上に `assets/logbook-nh96566.jpg` を自然な影付きで配置。
  - Task 2 で計測した実写ピクセル座標に基づき、S2 の付箋（`Relay #70 Panel F`, `15:45`）を書き込み位置のそばに配置。
  - **S3 見せ場演出**：`"First"` → `"actual"` の順に手書き風の赤インク下線（`@celesta.studio/shapes` の `<Line>` / `<Path>` の `trimPath` またはプログレス幅）を走らせ、`"actual"` 到達時に強調ハイライト枠＆わずかなビネット強化を発火。
  - S5 で日誌の横に「Mark II チーム」の紙製名札カードを表示（人物写真なし）。

- [ ] **Step 3: `src/world/RelayArea.tsx` を実装する**
  - `assets/relay-board.png` を配置し、S2 で蛾へ寄る際に控えめなターゲットリング／ポインターを添える。

- [ ] **Step 4: `src/world/EdisonArea.tsx` を実装する**
  - `assets/desk-1870s.png` の上に、`assets/paper-1870s.png` を背景とした 3 通のドキュメントカードを少し角度を変えて配置：
    1. `May 10, 1877 — Technical Note (NS7704ZAQ)`：`"...bug traps..."` をハイライト。
    2. `March 1878 — Letter to William Orton`：電話試作機の呼び出し装置に `"bug"` を見つけた記述を象徴的に引用表示。
    3. `Nov 13, 1878 — Letter to Theodore Puskas (LB003487)`：`"“Bugs”—as such little faults and difficulties are called—"` を美しく組版。
  - 各手紙に付箋（`1877年のメモ：bug traps`, `1878年3月の手紙`, `1878年11月の手紙`）と、最終行で `誰が最初に使ったかは不明` の付箋を重ねる。

- [ ] **Step 5: `src/world/DeskWorld.tsx` で3エリアを1枚の連続空間に統合しコミット**
  - 3エリアの継ぎ目が自然に見えるよう木目グラデーション／ソフトフェードで接続し、`sepiaOpacity` に応じた暖色セピアオーバーレイを適用。
  - Run: `git add src/camera.ts src/world/ && git commit -m "feat: build continuous overhead desk world and scene-synced camera"`

---

### Task 5: 画面 UI（Q.札・付箋・大字幕・会話字幕・クレジット）と音楽・SE

**Files:**
- Create: `src/ui/QTag.tsx`
- Create: `src/ui/StickyNote.tsx`
- Create: `src/ui/BigCaption.tsx`
- Create: `src/ui/DialogueSub.tsx`
- Create: `src/ui/CreditBar.tsx`
- Create: `src/music.ts`

**Interfaces:**
- Consumes: `SAFE`, `COLORS`, `FONTS` (`src/theme.ts`), `VoiceBundle` (`src/voice.ts`), `SCENE_META` (`src/script.ts`).
- Produces:
  - UI コンポーネント群（すべてセーフエリア内に配置）
  - `prepareMusic(voice: VoiceBundle): Promise<Score>` / `getScore()`（`@celesta-plugin/score` による BGM ＆ SE）

- [ ] **Step 1: `src/ui/StickyNote.tsx` と `src/ui/QTag.tsx` を実装する**
  - `StickyNote`：紙質感の付箋カード（背景色・ドロップシャドウ・わずかな回転・スプリング出現アニメ）。ワールド内・画面内どちらでも再利用可能。
  - `QTag`：左上（`x: 52, y: 120`）の章札。S2〜S5 で `Q.` バッジ＋各章見出しを表示し、シーン切替時に滑らかにトランジション。

- [ ] **Step 2: `src/ui/BigCaption.tsx`, `src/ui/DialogueSub.tsx`, `src/ui/CreditBar.tsx` を実装する**
  - `BigCaption`：画面下3分の1の上部（`y: 1270` 付近）の強調帯。S1・S3（英文→和訳の2段階表示）・S4・S6（「言葉が先、蛾はあと」＋終盤「出典は概要欄に」）を表示。
  - `DialogueSub`：画面下3分の1の下部（`y: 1470` 付近、下端セーフエリア内）。`voice.plan.lines` を参照し、現在のセリフを話者カラー（魔理沙＝アンバー／霊夢＝クリムゾン）の左アクセントバー＋`lineBreak: 'phrase'` で明瞭に表示。
  - `CreditBar`：`y: 1625` に S2〜S3・S6 で `出典：米海軍歴史遺産司令部 NH 96566-KN（Public Domain）`、S4 で `引用：Thomas A. Edison Papers（1877–1878）` を控えめに表示。

- [ ] **Step 3: `src/music.ts` に `@celesta-plugin/score` で BGM ＆ SE を作曲・実装する**
  - `defineScore({ fps: FPS, durationInFrames: voice.plan.durationInFrames }, (s) => ...)` を構築。
  - 知的なミステリー／ドキュメンタリー風のミニマルループ（BPM 102〜108、`ep` / `pluck` / `vibes` / `bass` / 控えめな `shaker`）。
  - S1 冒頭に紙めくり風 `whoosh`、付箋・下線に繊細な `tick`/`click`。
  - **S3 `"actual"` 無音ブレイク**：`actualStopFrame` で全楽器をピタッと止め、`actualResumeFrame` から静かに再開。
  - S4（1870年代）は少し温かみのあるクラシカルなハーモニーへ移行し、S6 ラストはフェードアウト。

- [ ] **Step 4: コミット**
  - Run: `git add src/ui/ src/music.ts && git commit -m "feat: add Shorts-safe UI overlays and procedural score with S3 silence break"`

---

### Task 6: `film.tsx` 統合、ビジュアル検証、品質検査、MP4 書き出し、README 整備

**Files:**
- Create: `film.tsx`
- Create: `README.md`

**Interfaces:**
- Produces: 完成した Celesta エントリ `film.tsx`、検証済みコンタクトシート・代表 PNG、書き出し済み `out/bug-etymology.mp4`、公開用 `README.md`。

- [ ] **Step 1: `film.tsx` を実装する**
  - `prepare()` で `prepareVoices()` → `prepareMusic(voice)` を順に実行。
  - `<Composition width={1080} height={1920} fps={30} durationInFrames={voice.plan.durationInFrames} chapters={voice.plan.scenes} lang="ja-JP">` をレンダリング。
  - `<Assets>` で Google Fonts（`Shippori Mincho`, `Noto Sans JP`, `IBM Plex Mono` 等）をロード。
  - `<Camera>` 内に `<DeskWorld />`、カメラ外に `<QTag />`, `<BigCaption />`, `<DialogueSub />`, `<CreditBar />` を配置。
  - 全セリフの `<Sequence><Audio src={line.audio} volume={line.volume} /></Sequence>` と、ダッキング適用済みの `<ScoreAudio score={score} volume={voice.bgmVolume} />` を配置。

- [ ] **Step 2: TypeScript 型チェックと代表フレーム PNG レンダリング＆目視確認**
  - Run: `Celesta-export --json --react film.tsx --frames <s1,s2_relay,s2_log,s3_actual,s4_letter,s5_hopper,s6_out> /tmp/bug-check.png`
  - 出力された全 PNG を `read_file` で目視確認し、下線位置・文字サイズ・コントラスト・セーフエリア・色馴染みを微調整する。

- [ ] **Step 3: コンタクトシートと `--check-quality` を実行する**
  - Run: `Celesta-export --json --react film.tsx --every 120 --contact-sheet /tmp/bug-sheet.png` → `read_file` で全体の流れを確認。
  - Run: `Celesta-export --json --react film.tsx --check-quality` → 警告・エラー（`low_contrast_text`, `flashing` 等）があれば解消し再チェック。

- [ ] **Step 4: 最終 MP4 書き出し**
  - Run: `Celesta-export --json --react film.tsx out/bug-etymology.mp4`
  - Expected: 成功 JSON が返り、`out/bug-etymology.mp4` が生成され、尺が約 120〜140 秒であること。

- [ ] **Step 5: `README.md` を作成し最終コミット**
  - プロジェクト概要、再生・書き出し手順（VOICEVOX Engine 起動方法）、ゆっくり音声への差し替え手順、出典・ライセンス一覧、YouTube 概要欄テキストを記載。
  - Run: `git add film.tsx README.md && git commit -m "feat: integrate full bug-etymology composition and documentation"`
