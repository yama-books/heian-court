# CHECKPOINT G1 実装｜2026-12-11 JST

- APP-ID/work_id: 正式未確認。採番は捏造しない。
- 正本: https://github.com/yama-books/heian-court
- 前基点: main a8e961e3165d08df0d57d03767d4a626b71d72df / PR #7。
- 開発ブランチ: feature/g1-fiction-sandbox / [PR #8](https://github.com/yama-books/heian-court/pull/8)。
- ユーザー承認: G1の架空3経路・4季節のWeb実装、GitHub保存・動作検証。Pages公開は別工程。
- 実装: web/index.html、style.css、app.js、engine.js。選択/抽選、優先義務・任意行動、NPC6名、創作イベント6種、架空補助職1枠、来歴、localStorage。外部通信なし。
- [実装記録](../G1_IMPLEMENTATION.md)、[G1ルール](../G1_RULES.md)。史実採用0、historical無効。最終仕様・史実の資格・歴史上の人名は未搭載。
- 初回CI [Run 48588712955](https://github.com/yama-books/heian-court/actions/runs/48588712955)：保存済みコードのNode構文検査、Q01〜Q18全件成功。browserはUbuntu 26.04でPlaywright 1.51.1の導入に失敗、テスト自体は未実行。
- CI修正: f0dde0018364008b81a01cfac37deb29dd5d9a2c でブラウザ検査をUbuntu 24.04へ固定。10424509594b832d06b42fc962927db61681c7cd で人物列伝の見出し検出をh2に限定。最新CI・統合結果はPR #8とそのActionsを参照し、未完了の検査を成功扱いしない。
- 未完: 実際の利用者によるPC/スマホでのプレイ評価、史料原典の照合、史実確定モード、Pages、非同期共有。
- 次の1操作: PR #8の最新HEADのengine/browserを確認し、合格後に統合・読戻し。G1の使用感を評価する。Pages設定は変更しない。
