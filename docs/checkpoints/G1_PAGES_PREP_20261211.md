# G1 Pages試遊公開の準備｜2026-12-11 JST

- ユーザーの明示承認：G1を公開URLで試遊する。外部API・非同期交流・史実確定モードは対象外。
- 作業開始時のmain: 66236ea0ca0f649246c7e0118799c0305c18afb7、push CI #48589358537 success。公開設定 has_pages=false。
- 配備: .github/workflows/g1-test.yml のengine/browser両方に合格したmainのみ、web/をPagesへ配備。手動実行もmain限定。開発ブランチ・PRでは配備しない。
- URL予定: https://yama-books.github.io/heian-court/
- 初回はSettings > Pages > SourceをGitHub Actionsに設定する必要あり。GitHub連携ではPages設定の変更ができない。公開設定・デプロイ成功・HTTP確認を別々に記録する。
- 次の操作: PagesのSourceをGitHub Actionsに設定し、G1 offline testsをmainで実行（失敗済みdeployがあれば再実行）。公開URLの表示と試遊を確認する。APP-ID/work_id未確定。
