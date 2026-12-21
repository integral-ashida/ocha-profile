お茶。さんのサイト　AdSense 再審査前の修正版
2026年12月22日

今回の ZIP だけで反映できます。前回の ocha-root-index.zip は不要です。
GitHub Pages で公開中の２つのリポジトリに対する差分です。ZIP の中だけでは動きません。
この README.txt と apply-mac.sh は公開用フォルダに入れません。

■ Mac と GitHub Desktop での反映

１　ZIP は「ダウンロード」など、リポジトリの外で展開してください。
　　GitHub Desktop で次の２つをそれぞれ main に合わせ、Fetch origin を実行します。
　　Pull origin が表示されたら、手元の未保存の変更を確認してから取り込みます。
　　・integral-ashida/ocha-profile
　　・integral-ashida/integral-ashida.github.io
　　手元にない場合は File → Clone Repository で該当リポジトリを選びます。
　　実際の保存先はそれぞれ Repository → Show in Finder で確認できます。

２　「ターミナル」を起動し、半角で bash と打ってスペースを１つ入れます。
　　展開した中の apply-mac.sh をターミナルにドラッグして Return を押します。
　　最初の画面で手元の ocha-profile、２回目で integral-ashida.github.io を選びます。
　　ここで選ぶのは GitHub Desktop で管理しているフォルダです。
　　スクリプトがファイルの内容を照合したあと、保存先２か所を確認し、半角の y と Return でコピーします。
　　コピーに通信は使いません。コミット、プッシュ、削除も行いません。
　　公開版か前回のルート修正版と内容が異なる対象ファイルがあれば、事前照合で止まります。
　　その場合は表示されたファイルの手元の編集を残し、変更点を比較してください。
　　中断後も、同じ内容のファイルは飛ばして再開できます。

　　手作業で行う場合
　　ZIP 内の２つのフォルダの中身を、それぞれ同名リポジトリの同じ階層にコピーします。
　　既存のフォルダ全体を「置き換える」と、写真などを失うおそれがあります。
　　js、images、seo、_layouts、.github は階層を開いて中身を統合してください。
　　隠しフォルダは ⌘ ＋ Shift ＋ ピリオド で表示できます。
　　.github/workflows/seo-pages.yml も含めてください。

３　GitHub Desktop で変更点を確認し、次の順でそれぞれ Commit to main → Push origin。
　　① ocha-profile　最大171ファイル。公開完了を待ち、図鑑の検索と写真の表示を確認。
　　② integral-ashida.github.io　最大４ファイル。index.html、ads.txt、robots.txt、sitemap.xml。
　　前回の修正状況などにより変更数が少なくなる場合があります。削除は０件です。
　　GitHub の Actions で Pages の反映状況を確認できます。今回の ZIP には生成済みの図鑑も入っています。

■ 公開後のチェック

・https://integral-ashida.github.io/
　「日本の主なゲンゴロウ」と羽化１時間後、11時間後、24時間後の写真が並びます。
・https://integral-ashida.github.io/ads.txt
　下の１行が表示されます。サイトに以前から設定してある広告コードと同じ発行者番号です。
　google.com, pub-1265325926040161, DIRECT, f08c47fec0942fa0
・https://integral-ashida.github.io/ocha-profile/
　従来の個人サイトに入り、ブログ、クイズ、ポケモンダブル、水生昆虫へ進めます。
・https://integral-ashida.github.io/ocha-profile/privacy.html
　広告・アクセス解析の説明と設定先、連絡方法が表示されます。

AdSense の［サイト］で integral-ashida.github.io を選び、実際の指摘とアカウント側の未完了項目を確認してください。
発行者番号が手元の AdSense のものと一致することを確認し、指摘を解消したら審査をリクエストします。
ads.txt は広告枠の販売者を示すファイルです。表示されるだけでサイト審査が承認されるわけではありません。
欧州経済領域・英国・スイス向けにパーソナライズド広告を出す場合は、AdSense の［プライバシーとメッセージ］等で
Google 認定の同意管理の設定も確認してください。ZIP にアカウント設定の変更は含まれていません。

Google 公式ヘルプ
承認状況　https://support.google.com/adsense/answer/12170222?hl=ja
要確認の場合　https://support.google.com/adsense/answer/12176698?hl=ja
ads.txt　https://support.google.com/adsense/answer/7532444?hl=ja
プライバシー　https://support.google.com/adsense/answer/1348695?hl=ja
同意管理　https://support.google.com/adsense/answer/13554116?hl=ja

■ 今回の判断と確認範囲

・本文がなかったドメイン直下に、公開中の記録と実際の写真から読めるページを追加。
　個人サイトの従来のトップとURLも維持しています。既存の AdSense とアクセス解析の識別子を使用。
・広告コードをトップ２ページ、図鑑一覧、観察記録などを選んだ19種、公開ブログ３記事に限定しました。
　この掲載先は今回の編集判断です。Google がページ数や文字数の条件を示したものではありません。
　図鑑の対象は seo/generate.cjs の features で管理します。
・広告設定の説明、連絡先、サイト内のリンク、３本のサイトマップ、古い種別URL、更新履歴を整備。
　クイズとポケモンの活動記録に公開中の写真に沿った説明を追加。掲載画像の利用権や写り込みの許諾は外部から確認できません。
・図鑑58種の本文・ラベルを照合。空画像の指定17種を整理。シャープゲンゴロウモドキは登録済みの背側・腹側の写真を使用。
　ゴマダラチビゲンゴロウは元の gomadarachibi.webp が公開元にないため、採集記録と解説を表示。
　写真が用意できたら images/web に保存し、js/species-data.js の gomadarachibi の image にパスを入れられます。
・表示できなかった HEIC 形式の図鑑26枚とブログ表紙３枚のWebP版と、サイトアイコンを images/compatible に追加。
　一覧の写真57枚は合計37,533,603バイトから1,643,700バイトに軽量化。大きな写真と原本は残しています。
　写真の更新時は画像パス image と一覧専用の cardImage を確認してください。cardImage を省くと image が使われます。
・公開中の３記事、非公開の３記事、クイズ問題、写真の原本、ゲームとセーブ機能は変更していません。
・ローカルで Jekyll ビルド、図鑑の再生成、サイト内参照、WebKit での表示と操作を検証。
　画面幅320・390・1280pxで74経路ずつ、計222件が合格。画像232点のデコード、検索、写真拡大、クイズ96問の進行も確認。
　広告や解析への送信と外部動画再生は止めてテスト。実機の Safari、広告の配信、審査結果は未確認です。
　Mac 用コピー処理はテスト用フォルダと Bash で検証しました。Mac の選択ダイアログ自体は未検証です。
　外部の X、広告の設定サービスは自動アクセス制限等により、遷移先の確認が一部できていません。
　この時点では公開サイトの更新と再審査の申請は行っていません。
