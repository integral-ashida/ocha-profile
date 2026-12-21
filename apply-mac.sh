#!/bin/bash
# Mac 用。２つの作業フォルダを選び、確認したファイルだけをコピーします。
# ネットワーク通信、コミット、プッシュ、ファイル削除は行いません。
set -euo pipefail
base=$(cd "$(dirname "$0")" && pwd -P)
cd "$base"
fail(){ printf '\n%s\n' "$*" >&2; exit 1; }
select_repo(){
  /usr/bin/osascript -e "POSIX path of (choose folder with prompt \"GitHub Desktop で使っている $1 フォルダを選択してください\")"
}
if [ "$#" -eq 2 ];then
  profile=$1; site=$2
elif [ "$#" -eq 0 ];then
  profile=$(select_repo "ocha-profile")
  site=$(select_repo "integral-ashida.github.io")
else
  fail "２つのリポジトリのフォルダを指定してください。"
fi
profile=$(cd "$profile" && pwd -P)
site=$(cd "$site" && pwd -P)
[ "$profile" != "$site" ] || fail "同じフォルダが２回選択されています。"
for d in "$profile" "$site";do
  [ -e "$d/.git" ] && [ -f "$d/index.html" ] || fail "GitHub Desktop で管理するフォルダを選んでください。 $d"
  case "$base/" in "$d/"*) fail "ZIPはリポジトリの外で展開してください。";;esac
done
[ -f "$profile/js/species-data.js" ] && [ ! -f "$site/js/species-data.js" ] || fail "選んだ２つのフォルダとその順序を確認してください。"
files(){
cat <<'FILES'
ocha-profile/.github/workflows/seo-pages.yml f56297072cde222fe05a5ee056c23ac32752430aef414913beb5c936c137b7d4 ac05aa62b6a7ed2b0a464816386179058b71ddf620504a42a84ffda875d8dca9 -
ocha-profile/_layouts/journal.html e3d910e458971da65219512c8d9f5a99d96f973b3f613391993977718ae1726d 858c24c6522b177c8cebea9e9204c4342d1ee3c83b82f114cf7dd087fcdaf34a -
ocha-profile/about.html c2242f7005bc028aade508799b4ade9b4cd1102ad817ebdfc820588fb44433c6 76e18534b7a0bb4f70e64ade341ab09bef350760f354f40049ef903f86de5b6c -
ocha-profile/catalog-history.html f8c3ba5c5835bd9951b44277771bff84617b49f3694f8d3ab1844cbd3ab714a1 02cc4142dcfbc6e318badc4401a8d90ed23b11cc0af7c9c321631b85f9eb68b9 -
ocha-profile/db.html e426cc570c5927e3f81147594f2419767d5567cadfcb32ea4cf5bbb30402fa28 1f80f876a0585b0bc4787ff262480324bad2b775680e7d74f8a8ecca5574e69d -
ocha-profile/images/compatible/blog/auction.webp - 5a6c161c1c8091f6ea2f663748136eb9c612300e923f2fa5001063e9cd91d972 -
ocha-profile/images/compatible/blog/my_world.webp - 45a36b63b17dca7e8e2119a2a6b39b586f502e8d29faec592ab677a34250c451 -
ocha-profile/images/compatible/blog/small_space.webp - dc124d6dfbf2094b0e135554dcb69d79ee1f7a77a64ccfa5b154e5d11203bf0c -
ocha-profile/images/compatible/icon.png - bf0077b013514f98cf66fbe4659605cf7bbca3aa55b2638cb2e45eea8f0f0fa8 -
ocha-profile/images/compatible/web/chibi.webp - b3a4c4cb5e4cb879ae9dbc52dbe7733822f93192eb2837624549afa651b63936 -
ocha-profile/images/compatible/web/chibi_s1.webp - 9c0fcc618d4b5699d9b69abcc5463fe80af8679d288662d4fd3deb5455b9c822 -
ocha-profile/images/compatible/web/ezogenmo_b.webp - 550f357c5d61d728b7746ee4533f302272cb78bf0b30ad002ac9f5841a370b27 -
ocha-profile/images/compatible/web/ezogenmo_s1.webp - 340737014041fc5f2e4340604cc6fd3552210e14c95afc47744e50f70d647b88 -
ocha-profile/images/compatible/web/ezogenmo_s2.webp - 602358719f4702812a6a8de7ff7c3a7bde3079c4bce96ec0dd563ed3de25ca77 -
ocha-profile/images/compatible/web/fuchitori_s1.webp - e5b0e3d5e69d275481295a0364501f4bcc2afb6f36bd2763ade6d68826579537 -
ocha-profile/images/compatible/web/genmo_k.webp - ba2227349bb3034d9a9d47a9db54af6158e854b240e8977545d32bb50b0ca739 -
ocha-profile/images/compatible/web/kiberikurohime_b1.webp - 1be4f51c4b8816b85118f3c0deedd0d5e29f0e35a6ef86918c11eb2eadf67129 -
ocha-profile/images/compatible/web/kiberikurohime_b2.webp - be2201aab30b15d2e2ed1d5a4b68e840410bdf6934904aa89fc64366e2ef17b9 -
ocha-profile/images/compatible/web/kiberimame_s1.webp - 231ee04f76ea91a4481e7cc5eec70ba4a1267373e7ebaaa43c096a46a9747331 -
ocha-profile/images/compatible/web/kogatano_s3.webp - 8aa5ff33a781da01fb8636b1a9634156a20c56717f18f62ca5858062b1f3dd6d -
ocha-profile/images/compatible/web/kogatano_s4.webp - 25b792d27aa53061734f465dbc6156e64995c3dc530e8a1fc7b80f1d2345856b -
ocha-profile/images/compatible/web/kuro_s_aka.webp - c4ca2f2b803c2d28184685ef2616120677cd3bf420d21f027867e917d542e5fb -
ocha-profile/images/compatible/web/maruchibi_b.webp - 09392f58c83378ce914f3b001f3b4e62416b541b323304585b8fd750f938b22c -
ocha-profile/images/compatible/web/mesusuji_s1.webp - 86d7ca06bfb481d54046a09c92fa953a55e3be81a34166bc2325dbd79d2b311b -
ocha-profile/images/compatible/web/monji_b1.webp - fea98ce7ed3ff2a43e10c768e5fd3662f8a2db6a3e4ac16318a4361fe7401cab -
ocha-profile/images/compatible/web/monji_b2.webp - 709d485c96472060c1d28a82df10e77f04e8945528f6c7130118c63bb416124d -
ocha-profile/images/compatible/web/monkimame_b.webp - 3a50e3ceb4508d653ef13b0e9a86336c7376340501834383e5b2410cb9e0d13e -
ocha-profile/images/compatible/web/monkimame_s1.webp - 7e2975959597c12c32973d2758e0784c7e3e00d2a4b5d44047f2b2e7f57110c5 -
ocha-profile/images/compatible/web/monkimame_s2.webp - 8ba60455d7ecad1dc093331d8aeffacba72bb5c719b1b69f930fccecdedc4c25 -
ocha-profile/images/compatible/web/nami_s5.webp - d48843f16c8dab97d04e2bf7742642c1abd07a7b4094365fc6707775125ae5f8 -
ocha-profile/images/compatible/web/nami_s6.webp - aa0ca3039f1b604d1bad4e7b87091ee728c4ba2acea7a1e49308525a5806a99d -
ocha-profile/images/compatible/web/nami_s7.webp - b02ef69a16c846ff17f0e65eecc2944e631b01eb61c016c3c0e78081af0340d0 -
ocha-profile/images/compatible/web/nami_y3.webp - 90d22bc5e0cd9f3e5214f4974d907c57575f96c9aa50bfbeeaaf42f8e5189333 -
ocha-profile/images/compatible/web/okinawasuji_s1.webp - be4a07454a604fe833cabde1e53ed6467bf48fbf882df2e920096f43e494c0c9 -
ocha-profile/images/compatible/web/usuiroshima_s1.webp - df2a6c277ac6107e0ae8ea68ef85239ed80b662a9d93c5055f5104f6d2ea3a24 -
ocha-profile/images/thumbs/NOG_title.webp - 43f5c6fb17d8f502bbaef802a77ff3d5bd5e1bd022b1d616e864e67427ec99b2 -
ocha-profile/images/thumbs/atohoshihiratamame.webp - d7a319f05d293cb3550714e7e2e22c6a79413bbb0f9e646fb2827407b2f9b112 -
ocha-profile/images/thumbs/chairomame.webp - e211b708ca9a176b94459487dba57c3a2a890df7dd9cd5f8d35217f5fddc3c99 -
ocha-profile/images/thumbs/chibi.webp - 6d0c91f399a75a1ec13320fdf0718aa890dfce79391675777f6d24297068d0e6 -
ocha-profile/images/thumbs/ezogenmo.webp - e5820c37c0b6a99b867520ab7a5db7ac1cf694ee35b7a3345ee193a27d0b5ae4 -
ocha-profile/images/thumbs/ezohiratahime.webp - b61cfb27575b945be962a8c4839c6afba5b732a4dd46045f6ebb028f2995b76e -
ocha-profile/images/thumbs/fuchitori.webp - 1ccab301dff658f4e03591b86d94264991f5035e4826431630dc2529c21f32b8 -
ocha-profile/images/thumbs/genmo.webp - c781a849a3874c1040b2ea007a2ed676112b09e41da7a12dd352876da2bc1a3d -
ocha-profile/images/thumbs/haiiro.webp - 967e6009696cad12f252d0e849ee028a55069012d4894404ee5749ff6e735626 -
ocha-profile/images/thumbs/hikosansesuji.webp - 11146a2a51daac173f96109d554ee5d7e681f252848fc097dab5abe7ca43ace1 -
ocha-profile/images/thumbs/hime_h1.webp - 9266bdfc602f8dde32e5ac04c9749e0cc40329496873ff6f1c871117a0333318 -
ocha-profile/images/thumbs/himefuchitori.webp - 8a6983c38677ca657103b0d7086995f702b5160c2492d475ae7a65bf81d86724 -
ocha-profile/images/thumbs/hosokuromame.webp - 5b7c74f37a9303585797cbd99e757f971cce197292bd2fb50ed45d30a925aee7 -
ocha-profile/images/thumbs/hososesuji_h.webp - b96845cc0e4ce41a038fafa7043612e51a4c543a4ab09d454cf8d945a2ac7eca -
ocha-profile/images/thumbs/karafutomarugata_h1.webp - f095baba25513389d2b20b44e019053d30dd161557d9f6fd5027550dc6e2b128 -
ocha-profile/images/thumbs/kayahashikurohime.webp - 142107653b6fe07fa2b8e54a7384f06afef7705cd7e965595f0514c7511610aa -
ocha-profile/images/thumbs/kiberikurohime.webp - 539fe1896f3bb0dd46e61789828331ac9d873202ee00b441f16d0e9b9d405abe -
ocha-profile/images/thumbs/kiberimame.webp - 0fcc7ad62f252dc6d6a49c1482e5c9fe8b67d18517c0847a9e09a8a23bd0a0ba -
ocha-profile/images/thumbs/kiboshikeshi.webp - 5f61398e1b45d47ceda0f981c711a6e9b0cfdd965560c40df30b78df05586ff1 -
ocha-profile/images/thumbs/kiboshitsubu.webp - 716b772a7ea9b806123abe2db98728695fd6ca33cca7fb292de9ee6066f0a410 -
ocha-profile/images/thumbs/kogatano.webp - 77136ccb79bc9c244a3d31ba3264f9f79c8d25b5c7626a9e24a52ffc4cc5e7e1 -
ocha-profile/images/thumbs/komarukeshi.webp - 3aae7983517ecaa5226889242f9460439e627c88df94626e66676be7f8f8de6e -
ocha-profile/images/thumbs/kosesuji.webp - adcbbfc2c0d9161d16dd090fd9fab0fb56a9cc72f0337e795b6ff6753ca06f0c -
ocha-profile/images/thumbs/koshima.webp - 7c2a589ca33c71a3f8cf5367393c6d8e82fd42780f1693727570d51876513332 -
ocha-profile/images/thumbs/kotsubu.webp - 9bdbb6de74d76618e9479e5f40384407b5b167bd5b11b1711af5211f995ccf0a -
ocha-profile/images/thumbs/kuro.webp - 6178294c58a0b356420e76e28d122775dc48ba24497838a0f89fe7160f277e83 -
ocha-profile/images/thumbs/kuromame.webp - 5fe07f27fde2596ce6cffcb8b9492f519d620931a2ddfb8d6b3f41670b317fca -
ocha-profile/images/thumbs/kurozumame.webp - b9cf3f86e1ad5d6f7356d84e266cb4f2b022ab9927a71b2806684a44085396d7 -
ocha-profile/images/thumbs/mame.webp - b1d86fa2fc0e8f6371c3f9f0e40d7dbc39482bb8e20ac74604cf446f34be3e5c -
ocha-profile/images/thumbs/maruchibi.webp - 1a541a30bdf4dee2e26c8d1341d5655ae9ae641999e987b87280d78280e0699b -
ocha-profile/images/thumbs/marugata_s1.webp - 2910b782f0ab72749103e7d1c78fbbb0d00a1b07db71029ef60a6366964d724c -
ocha-profile/images/thumbs/marukogatano_hh.webp - 78000a8a8316ec07c99bb98a33c72e0ba1bfbcdbaf0f8c24d0ef2b133f9a50a4 -
ocha-profile/images/thumbs/mesusuji_hh.webp - 399a12bcf52070ac4e9afc54c14275b6b8cc4a8a0ab5119a7f3784d88df09ad0 -
ocha-profile/images/thumbs/monji.webp - 1bdcdd7773d2060ab441561f66244624173c7e0d7743e8efd706682e236141e6 -
ocha-profile/images/thumbs/monkimame_s2.webp - e2ea2c722a247caf93c8494a50a8cc168b916cdfc17a2f4b6da326d55f152317 -
ocha-profile/images/thumbs/mumonchibikotsubu.webp - 813a517a54cb3164243a998227452fac22bfbc8b381905b3e207f4558dc4bf91 -
ocha-profile/images/thumbs/nachisesuji.webp - 79296e92dec4a28850827958fc00a33b53f3bb3c4a3c08fec120b356170cf5b2 -
ocha-profile/images/thumbs/nami.webp - 81bf3483421d06f407b18a5300e71c0cabc47ae016fb6204c9b3d9dd981990d8 -
ocha-profile/images/thumbs/nami_s7.webp - 43d5d7c6619ff79b307886ac103c4e14e227d1c170b52945f492c3c518ca3b72 -
ocha-profile/images/thumbs/nami_s8.webp - 9197372071992b05bc10e02cccd9c18fb795e3533869c1c995d2cfbc88162149 -
ocha-profile/images/thumbs/nami_s9.webp - 2b1bad01ed52e1ea1d5406cddc1f894a0c3697f2620f2952e78275cdce011504 -
ocha-profile/images/thumbs/okinawasuji_hh.webp - 7fa61d6495c5ce5d57ed5a06e1fe99cdb420c35bc500fd27fac9a4a321ade06c -
ocha-profile/images/thumbs/onigirimarukeshi.webp - e7012b29385f5d43ad22a0c76b4e815f06b6693367b48f88530dbc634d3b19ad -
ocha-profile/images/thumbs/oohime.webp - 0cc6f2b6049f61203a912c910239dba7943e0fb548aef16ed85081ee62f384fd -
ocha-profile/images/thumbs/ooshima_hh.webp - a52921b3bd21b68325236269a8c442136a563f78bd33b899ef5ef200b40a602a -
ocha-profile/images/thumbs/ryumonji_hh.webp - 4becfe2c05e785c9605895789f128ef34bb6eab55b49dcbca105b6987b1c5a6a -
ocha-profile/images/thumbs/sawadamame_h.webp - 545f743de0810b681f5838b4733da6b3595f3a864db7e4a85a5b51c6495dec77 -
ocha-profile/images/thumbs/shapugenmo.webp - 478a3fbaf93fd6e5749e1ac173679a4bb995087927f8575d082d122c29569dd6 -
ocha-profile/images/thumbs/shaputsubu.webp - 3b79569f11eb4856839aaf084425e0dfee36e76685b5a5b9e84eb53218f7e2f8 -
ocha-profile/images/thumbs/shima.webp - 5fe850b9e58745b514419b198f784732816265b7a5f4f981341d2234728cab20 -
ocha-profile/images/thumbs/suji.webp - ca3b77d89cfca8007249ca02f7ccb4289c4ca2e981008e46e9bd27280ad5335d -
ocha-profile/images/thumbs/tobiiro_hh.webp - 7b91d8d85379886c33fdf3012060df2c6fa7c6ea69c460dd16a59e26a99f4203 -
ocha-profile/images/thumbs/todasesuji_h.webp - 5ac3e5e21f3c1fff577583f058f6c6de2c1282024d0c5fe07f671db137409d42 -
ocha-profile/images/thumbs/tohokunagakeshi.webp - 2592f79204929076daa959e97de362fac59b1a009b9c3e26ec17f27e48ba4891 -
ocha-profile/images/thumbs/tsubu.webp - 0cdde17599f261831ee668d3fdd50e8ce759c297495136fcd921b9add62320c6 -
ocha-profile/images/thumbs/tsuyakotsubu.webp - 5a7e50bbfa70560e22604570d6772e85db0c297188744cbe95e2479fa8045513 -
ocha-profile/images/thumbs/usuironagakeshi.webp - c07fa29c5ed9a3e8fe43b7277614376da07196dd7b889fdcdc9d39aad6cd470b -
ocha-profile/images/thumbs/usuiroshima_h1.webp - 4a7e981bbfb7a5c392fd734f15f3428d0eba15e5c123b95779b32e5acb530272 -
ocha-profile/images/thumbs/watanabenagakeshi.webp - 02dc37517715a7df8a49e3b562a576f3ef79cf881e61b88dd4c7d442b0188399 -
ocha-profile/images/thumbs/yaeyamasesuji.webp - 5a7a482097dfebca51cf18b949827984654f627019f9dbd5eb03a3e67d183b37 -
ocha-profile/images/thumbs/yamonji_hh.webp - 99920059ce392df43d42ea932aa5059e992eac766e15b53fdb400952ec070a19 -
ocha-profile/index.html 5f2c1484b08c61764b965dcd5618e4754d76d69637d264985b0ce9bd554192b7 6db3c0c3f3e404ade72760b9873f12835c5f892454c93b623b6e2511f0f86cbf -
ocha-profile/js/catalog-releases.js 7c035cd36d4232dd2ca98e1dbafba81688cb022f93f512ea81741b9c16d7967c f4139f5908e6e782571b3d789784dc077a15bcce6699db3c057c16df2247a99c -
ocha-profile/js/catalog.js 723a3a6627bb67d1a891470b36f8e6606f5ebb43528b2478cd1df27dacbc8803 722a89aad05d6b3c9c04249c3ea983392c1ce3908930c7d18ca139315f486ade -
ocha-profile/js/gallery-video.js b6db5e883137783f069b65f4a0b7ff2e4d5b10d419972d312d1ce87ce8e26385 1461d5db4d64fc3ca9280b24eaa4b815997f6fa25567595e9b2e6ec7e1911021 -
ocha-profile/js/photo-label-flip.js c24a72e0ca854c29f8fbef68be0c2dc17b0ac8d7d1c493ed586d28460d816cb0 1bff5e426deed54bad98d01acb46d02ca3e24625c11618c757b95581fa07958b -
ocha-profile/js/species-data.js db2fb9dbfc4430ed92561254ca3a11ffc8a8db9a53ea640656014d147a91673a 88e713b527390bbc8d797ea149841872abc86aeada7facca604662907defef1a -
ocha-profile/js/species-name-fit.js 605f5b55cd8fd1e1779bbbc1c0dd4f3441ad3a572b6df20546c5b831c8e9fca6 000feeed1abf51a1764a50f639df7e244f7d6b0998794003d5d8ee8b25878610 -
ocha-profile/js/species-seo.js 937dee5d89a35d97ac4a41650c18ee3165afb026b10be4911ca8aca661e5e3ea c4b70015dde64446edb79fa4a3fb06acc3bdadd202c58acd9450e879fe78948e -
ocha-profile/js/species.js c878d68136eb433d7c8e2288162f1f77f16790fbd28c5fe9df9837e2da33caac 19b398a9f1a701fd61fc06e9abbbc77b9e943c905ea1fd86f85827566f9bcc16 -
ocha-profile/pk.html 19e104cea8c2307991710f76887a08e4aeae46d082e19275c64111a21c429163 f08c4be39d43f96aa2303ea50615e008e32c843ceaf7728fb4fe91ed9c920d15 -
ocha-profile/play.html 4663fd1f16487fae58a43dbff701e697b092588ec13816c3af8fee86d0f919b6 09706a4fa61dd8f6cbf433b654b00b7ceaa7be95ea02d6092dded7f5278f0f8f -
ocha-profile/privacy.html 0d0d3e2674fa2dede89b624ea171eab439a305efeacf1d9f4fd3518982c8d8d1 f2004f7bfd1f961ea7d34a6beb189cbb7c6a327fb119aab6f24c97084782b49c -
ocha-profile/quiz.html 24667893f7a089c0b0b648caef600f3249d12a363f8bf6553801e8ea2299ca8b 05290ecf338f329b9f8040dd3068fa46b36a08be536cc2638513823f9a43c86a -
ocha-profile/seo/generate.cjs ce3cf9cd8a743cab6a1707c685bb943e424c95753fe71bedab74305559860c73 bfda72dd2280be190d9c5f6d6fa440dd6281c77c4aafb613836e3c3e739e38aa -
ocha-profile/sitemap.xml 2fc004b23577d18933212e18bc89908b77a6f1dd4735ff84d1354476e303ab7c 07f21f6283b2f728bb3910571afabab572b6f019ab9a2b0b836d9411e724bf68 -
ocha-profile/species-atohoshihiratamame.html e034696b30f2d710d5e6886149fca55eb06088a69ddcad6b127ad86639b04419 ea7e8e9f0bd3e0c21a6ad5bfecddca7e1a891864dfc1e2e618cf14f8a6aafd65 -
ocha-profile/species-chairomame.html 77d25c9381bd9591cd2950bb6ce2986ca13d99cf7b418b5776c629e6455180bd e9609618767d2e6dc50d4213f45a0bfa6ed4c895495068d4e794a4795ae39ec4 -
ocha-profile/species-chibi.html 459d1805e6fe2917a7a63d115a6cab8d6620049649979aa10370778eef6ba4ce 61662cbbfdd5508dfd01c0b7a211aafc8671e23bdf360db1b8508d4108825d2d -
ocha-profile/species-ezogenmo.html c2fd52372a00355aa1a52a354b6e2ed91d9b57dc30400a840526deafb7d9c16e 12111f1f5f1305b004e0eb285201590d1a82288b14b71c1ffed562d4b2c4b070 -
ocha-profile/species-ezohiratahime.html d1eaf97390941988a3dbe70e47ecdd6f1a89e59ed4f7a3972637b8bf07445398 cf0a446a18a02376b329ea5c5084d67599767d13307befc2297b7cc62158a9f0 -
ocha-profile/species-fuchitori.html 8eeae262dd077dfa693e38d8a7cc15987142224ef2e83e925ce81be018ebe53e a112347cf116f10868257e67a614aac319d3f997e6697db07332211667206aa1 -
ocha-profile/species-genmo.html 862ee4148ec676e631e408d11c2b65a207b5c4d5056f1b0e327ecd7490480920 b2070419455ac10b2e67f496b52ac53a95546b20e233e8bd477a4cc21c9b3a33 -
ocha-profile/species-gomadarachibi.html 8228a3faaf77db65776312ec489f102f647b43e3db7a7c3af311b62688d62a34 1f8e6bfee75981b84a10cf8cf3229aa2ca1b3e30166b2e56d13f10b88bb6a389 -
ocha-profile/species-haiiro.html e40cb824304819c67dcccf8a2b86bcb813ad7beaf8c924607e7d5df23aadde55 1d501e274f9578239cc72ea9354af06e6ae6529bf1cc278fe8ae2be53d2434a7 -
ocha-profile/species-hikosansesuji.html 82f00336d90250a08a80aebb851c196be3cc1397527d84ac163db5bbca12099f 033f1befb490bef84d1434410e06a50d97ee6773ff60828832255238c4dfcdee -
ocha-profile/species-hime.html 397b6c7aa62ae17eba68348d087eb1f124490494826f47619168e6d094c939fe 796a7f5ea30c02b455e11d1b3b154593c0cb6447134ff7ecfb341eb413f0543d -
ocha-profile/species-himefuchitori.html 58d552cd64c2461f969b24e3b031c2d41587406f30cc44f80a45df9a2981f40e e0f5b1722351aa559217883863921d5621dc8757e0e66fa70e320c71cb9a55f1 -
ocha-profile/species-hosokuromame.html d20e2cf21c4a3d17d84f4a7437819184219e0aaa21c2390044612e7ab618daf5 4add0f8fedd0546364d2205ea71032fa5bd07f2e574f0ad293d6206c79a8f8e5 -
ocha-profile/species-hososesuji.html 0177387eafc2b6e709b2467f4f75b4e08352c9757b6cd8836f5b9b749a1b45bb 588b3ba53d8081141251bdaee16dd82cd023144503457db2185e4f156b677544 -
ocha-profile/species-karafutomarugata.html aea7946ffe27a9a45ca0a3c3a36b5b44d3113f3cea67f4bffcf752e8971d7713 922682e01bc246edd294fbd36081fa52d8cc610d56e988c15f5f6e18bdec0c31 -
ocha-profile/species-kayahashikurohime.html e6ecfaa50b3bd5d1eeb5df360f11b7ca1d7ee1cf12ece823f6958d08c424f2dd e9c71ebec8a08558ae718b458b074142f4c2de924cf1deb81e9968b5f2af7fd9 -
ocha-profile/species-kiberikurohime.html 052f72cc079a0358fd453f8af8fc222de9be7e67aa112a10b9684fc938b7a6ca 157777e95781f193a53b98d3a3a04e62cd4c613a9667cbea8edf7e42fc32b634 -
ocha-profile/species-kiberimame.html 3bc5d7084db87a5a71703d2f3be26ce26fe84bcbb6410b93a7022992a84c0bd7 084bc29ea250a1edb7c3c3d559109d0d0dfe5232cbbda19f07761a5a993a9b55 -
ocha-profile/species-kiboshikeshi.html ccfc086223688baf44f402d5ebf01f3339320ebc53fcc227cf24c7c7ceebe111 37ab4ba73ab283343595b7988984e8b65ef91f7fe871cccc6fde5201073c9281 -
ocha-profile/species-kiboshitsubu.html 576348eace08c58226546e649a9869cdf49b999897d8c1817fb8f9a6d25da2e6 690d79b990b9b54b4781f51a369e2712c983e1d2a5f3e49e569e0ee4261c9b41 -
ocha-profile/species-kogatano.html 8e7b5b97c90d7d6bf895c2dc52788a5203bad5f247dd40da989e221d526cf3e0 6df380e38db009e06c3b8df831b1cc1a8c4015dffd5c8c079ca176bfeb86c99e -
ocha-profile/species-komarukeshi.html 226837c5e223599ff576163f2a66f50ff6e19b80aaa7c43d23ed9fefaacc89a0 027e2b5c35ce8e89ab04dbea1426fc1d2fe9b2430ff8d393951edbd62ae67786 -
ocha-profile/species-kosesuji.html 6de3000739bb11d71df796b631b8986ed7a12d23f4fbcf22f85f2dec29993f21 0fbbd66d5af0b481a8a11482c15b49521179cad98cc5aaca84087b022d7eff88 -
ocha-profile/species-koshima.html af49383013ad3a34d7f35246dd70e291175d3008791244ccc6ea594318b3e6bb 707c51fa941e2c57ddedb90c439708097efed652f0de1dba2a6efda43ab539b9 -
ocha-profile/species-kotsubu.html 4e3e64e6252595f0ca1b8560bf01f6b0bee336a6852bff8b31c29560839af7d2 803b675b11dffe72698d6064d0735f3d513f52617aaacf83de1baf6887477b82 -
ocha-profile/species-kuro.html 0a220049312ceb3dd040729d62c34772423d5abc76018199b24d9b0bf76e3ca3 6086d554f0b9bfa38a0b7350d28c5848d2c85b486c9a734067d09b024e88a23d -
ocha-profile/species-kuromame.html c8af89c1739da4ed022db94583168fc3272974bf317fdfd6c036b50807e1c0b2 5a59e5e527bc0e42094900b4b8c48a5ac5bbcca481c173197e21b96edc19d056 -
ocha-profile/species-kurozumame.html 558481ef9784cbdf8e5008e8e214994fd1a79e600070c79a9e1775db9bfa13d4 f04232f5f5424f3b7e26af0dc76a32dd71b793d0bd8adf04b8843a09cd564841 -
ocha-profile/species-mame.html 37f8a8b725edadc7472597556d36b5179fd135fe3609174606bb4fd20a985cb1 f9af10225bea5cf75e1345057722b87dcebea6fe7cacdcdcce26bfb54c5945b7 -
ocha-profile/species-maruchibi.html a77270ba4d2431706de9ba3515fa0a2a14fcff32d840827e2699f362a32785cf 9dcbeeeba55d17da4c78974516bde23a89af0a738b6ba88cf325210dc2cab4c2 -
ocha-profile/species-marugata.html c31fa4ace541e563e7f0c8cbf922c40e8cf2dfe2c6e96f4524befaa56fe7521e 30c8d7c7888c08c6ab9ace4a3f7d54d9be068afbf5da061872d9ae1a1507723d -
ocha-profile/species-marukogatano.html 0b495e289740f5e6506d391dda60573537575cc627af36a1a874e0736f1cfb97 03d2c96f36d5c6c797e19ceb46d2b0dcecc8f7c0a7d9a8dd0e521b85e6d4844c -
ocha-profile/species-mesusuji.html 8851abb084a7e41807b42d08a55f1178ccebfa9d9ef97b80b29ec693a61e300b 03b9cdb04566411553bae8a8302ef48e288c7df154f93ccf933efe008f093d90 -
ocha-profile/species-monji.html beb43d2a272084cd40cae80d33f32241247d637b9d192e91558a8f2ec1815e6b e590af13836a4a671f36f8ff198dd8e6f7c9481d60745c3599e90d1ede7de1f4 -
ocha-profile/species-monkimame.html df107191d3ed62a594fcf6b49c1d2f79d73de1778d1d75d7d2eec98bce491b81 55c9396ae6b201473223a1686bc57fdd48f34d5a443c39051db043613aa0bed4 -
ocha-profile/species-mumonchibikotsubu.html eb4082c942f8065480c6a68666ae8ad01b74d26c831ce88555010d1ca1a4fa70 f5eb06a2bbb6ee05ce734304e0ee08c85f06bcb0969d9fbabcc15f101ee7832d -
ocha-profile/species-nachisesuji.html 39b3ffcfe548dbf1ae89eaee8e74d71d1885c9cd9b72fb9a80e648f896fe4e57 63b05de3e2c611cba7f30ec9e53bf3aa61bbcd1c438d4eb2974e5e24477271c7 -
ocha-profile/species-nami.html 754c6c542ef6fd4379cb45cda6fc2f2f373ba196b90ae88a772e0bccc7608842 4cb18a86bea8c87938d8c3afe84ef3bcc3dcb2c2c0e33673b6508bc661f06d20 -
ocha-profile/species-okinawasuji.html 7658f62dea876dec0aa1667bf8b4f5737dd7231ba57b2f58318ebba37bee6dfa 2321b15b741463601aaf645afb417c72756bda3118d569fc5d8f974d5edb79b2 -
ocha-profile/species-onigirimarukeshi.html f538c0faa8fa989fb22b9c441c315ddfca7ed8eedf42b1f6d8007ba62d06c0e3 e7bcf647b12bbca716a31a9729a6e2f6498a28adda7f9604a9fbb53df72f18fb -
ocha-profile/species-oohime.html da204c13293721d7eee05d07173b190e7e57c7e48768e858eb73be4347815259 b317d896cf718690380787114104e82913b68c8ed31a8263b638c828233d3ea6 -
ocha-profile/species-ooshima.html 841f80bac98926169fca6eceeebbc7fe7d9c62f8ba51ebd57c965615706253db 22e76c950fdf9f6ac54349c3591d88517dd2c84a29ae3806054a10cffa7c4dd0 -
ocha-profile/species-ryumonji.html 4a84f7d1015109510d97c4b4b53eeee349a0216bd27b124a8b7e45129949f649 d79d59c207f1b12f194e2307d6c733225127064a952362ce57b5e0124be0db15 -
ocha-profile/species-sawadamame.html 0ab92934557a840d34ec8546e22e97adf60d2146468d8be9a364311cee6307b7 b4fd67bce1ef67ae67d6dd98f3428d77fe01c2ca514ee3a16e8dc564c491597d -
ocha-profile/species-shapu.html 967c2ae30fe20d7ddfd3d78f320f0f0658aae15ef6754318db2341e571a2ed3b 8f4c85fa33ac68ca2ac277fea3da141559c5f24cc9190a7678d643494508577b -
ocha-profile/species-sharptsubu.html ae2ff59efdcac0ec777ce67b3c53d30a97c3d648cf02f215cbf2c7dc87053e9e 1c1ad849ef69a77f8028b75be6da2bfee58516d74158556346fde5586d970b77 -
ocha-profile/species-shima.html 4f523227c9f72ad9ac0841f6a9d4b211107991fca04f012bf73dc9185278d95d 3c7a826e5e4a391d3c7edf5e08f16527ef75c9c5bb5c43cde02e41e232b25a65 -
ocha-profile/species-suji.html b46231e265ceb9b0c5e77ead38ceb24a4c2761b9bb2a06c4973f4b59123c7cbe 308390709d19a65bee9d691cfe80e8a858c54efbbd3cf55cb71a1d5cf7d806f3 -
ocha-profile/species-tobiiro.html 8fd78e6f7e6bec4bc279816336e42e3ff684f7b3aa12d4cd1e49f30b10a823e3 90b932bab70bc957181adebd9873266e106ccb73fb04386805e12cd33b1fc870 -
ocha-profile/species-todasesuji.html 26e36aa4ea263a95d08dfc6131b752e8809eaf84e3b94213df04e3800ab88249 f12a044ec1db1134c4ba4b29bc489d7d4f7c8864d316b83ad16eb4a87491c7c4 -
ocha-profile/species-tohokunagakeshi.html 94fb7cadf308918316d8fb087211878d9cbee3a445da2e491b63e9428b59ab1f aeb94b021bf086f234940681e7b4c7d47d8c1a0dc245b8baf7c5265d7759b0c5 -
ocha-profile/species-tsubu.html d259e760975872b516161f34637d85953b28dff151ac274476171e046ade158a 96fd66a011bc42762355542593558b0b4757c9ad2b110ab82687f4dceb0e517d -
ocha-profile/species-tuyakotsubu.html 92c42e1d8401494148c486141fab94adb9163f18c7f68c3d23b7fc29bf643e39 d3151927d271ba00f01cb89a5658847549aedc41cbc751d91660747952d36155 -
ocha-profile/species-usuironagakeshi.html bc32dfb85d77664bd77c72229822237c9492fdfdbc565e0e6d265c9a3973ca5a ee25ea2a28fc875da89561659da9dbc2115f841e0a37bba7fb1883f43c39179a -
ocha-profile/species-usuiroshima.html 49f5241a442d0d6c1f53cf54fa77a5b0e3dc4818986e7f1771c9da765c740fba 17d1b0513a59e0fb76f069ef91f96697ffba787e35cf5c349b9637caae7914b0 -
ocha-profile/species-watanabenagakeshi.html 6997a060a2a153ca4667d4720c229bb3d448ecbce60b869fd55b4a5e8ea1ef4e a558e64e1a943ee700efd97a28768cf3bfcff5c74b2fe464b7d0529ccdd31d96 -
ocha-profile/species-yaeyamasesuji.html db203c89f880de7635177ad51cceb912a60df1b712bc0842e7b557e51a2f0256 d020fe90fada619a0a46d6d20f1902df7e84cd7c22e2e785f7696a8ea8e3ce18 -
ocha-profile/species-yamonji.html 997d61a37c4d9a54b05e50eacff0f72bcccee72a0cf6c039b3fa7e3b667e3ce3 15ed3ecc839501f29c994501d8ce0ad8bb0531e7a25accebce785c80effcfd1a -
ocha-profile/species.html 1cc67383b92611969f886410b5bae1702a9bab1589d419db4845eb747877f9d2 92b0cf696bae72e17b032a500f4ff16d3f968c3bc9d8851e8779598080b74629 -
ocha-profile/zatsu.html 2063ce78ba3abc92a5007e3aa9b8d2f428b0fe586b8b499d32c31d4ff36c20eb 448fe356dc0c8f639ee48de49062cb8b452e0a1e5024f74b4b6712db4653cbcd -
integral-ashida.github.io/ads.txt - ea6b0aa199dc34a3caf54e2cce7a8c448458143e88263d179808493d1e2e1042 -
integral-ashida.github.io/index.html 4e251f5fdfb03502ac71b919033f32603f7149783b60b23bfef3d347b865b441 d197528db5199a0266504d87db038c68cbf2c3b9f92849eded2ab5f5250f1a5d ec4301a1b642b84727959bfbf8283ef33248c498a60ceeb28d3909c192a8e7ed
integral-ashida.github.io/robots.txt - f4f8e756f8b7e1f046520d9f9cd12f12946e9c7f21b13f4a106ec3431169298a -
integral-ashida.github.io/sitemap.xml - c6ac025f8cac4173e02d6e7228b020abf98e48a50ab1d58b8db6937f8bdd0243 -
FILES
}
hash(){
  local v
  v=$(shasum -a 256 < "$1") || return 1
  printf '%s' "${v%% *}"
}
check(){
  local path=$1 prefix=$2
  while [ "$path" != "$prefix" ];do
    if [ -L "$path" ];then fail "リンクのため中止しました。 $path";fi
    path=$(dirname "$path")
  done
}
check_old(){
  if [ -e "$dest" ];then
    [ -f "$dest" ] || fail "ファイルを確認できません。$dest"
    have=$(hash "$dest")
    if [ "$have" = "$new" ];then state=ok;return;fi
    if [ "$have" != "$old" ] && [ "$have" != "$prev" ];then
      fail "公開時点と内容が違うため上書きしません。変更を残したまま、このファイルを確認してください。 $dest"
    fi
  elif [ "$old" != "-" ];then
    fail "更新対象がありません。$dest"
  fi
  state=copy
}
printf '変更前のファイルを確認しています。しばらくお待ちください。\n'
count=0
for step in verify apply;do
  while read -r rel old new prev;do
    case "$rel" in
      ocha-profile/*) root="$profile";;
      integral-ashida.github.io/*) root="$site";;
      *) fail "対象が不明です。";;
    esac
    part=${rel#*/}
    dest="$root/$part"
    check "$dest" "$root"
    if [ "$step" = verify ];then
      [ -f "$base/$rel" ] && [ "$(hash "$base/$rel")" = "$new" ] || fail "ZIPをもう一度展開してください。 $rel"
      check_old
      if [ "$state" = copy ];then count=$((count+1));fi
    else
      check_old
      if [ "$state" = copy ];then
        mkdir -p "$(dirname "$dest")"
        cp "$base/$rel" "$dest"
        [ "$(hash "$dest")" = "$new" ] || fail "コピーの確認に失敗しました。$dest"
      fi
    fi
  done < <(files)
  if [ "$step" = verify ];then
    if [ "$count" = 0 ];then printf '全ファイルがすでに反映されています。\n';exit 0;fi
    printf '\n%s\n%s\n上記２か所に計 %s ファイルを反映します。\n' "$profile" "$site" "$count"
    printf '続ける場合は半角の y を入力して Return を押してください。 '
    read -r answer || exit 1
    case "$answer" in y|Y) printf 'コピーしています。\n';;*) printf '変更していません。\n'; exit 0;;esac
  fi
done
printf 'コピー完了。GitHub Desktop で変更点を確認してください。\n公開は ocha-profile 、続いて integral-ashida.github.io の順で行ってください。\n'
