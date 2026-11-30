/* Food Duel — two dishes, one pick. */
(() => {
  const DISHES = (window.DISHES || []).filter(d => d && d.names && d.names.en);
  const LANGS = ["en", "es", "fr", "de", "pt", "ja", "ko", "ru", "ar", "zh"];
  const ROUNDS = 10;   // 一轮 10 组，和抖音二选一小游戏节奏一致

  // 结算页文案（与主文案分开，缺省回退英文）
  const RES = {
    en: { title: "Your picks", lead: (n) => `${n} rounds. Here is what you kept.`,
          again: "Play again", buy: "Get the recipe pack",
          foot: "Recipes for the dishes you kept, in one PDF.", empty: "No picks yet.", times: (k) => `picked ${k}×` },
    es: { title: "Tus elecciones", lead: (n) => `${n} rondas. Esto es lo que te quedaste.`,
          again: "Jugar otra vez", buy: "Recibir el recetario",
          foot: "Las recetas de tus platos, en un PDF.", empty: "Aún nada.", times: (k) => `elegido ${k}×` },
    fr: { title: "Tes choix", lead: (n) => `${n} manches. Voilà ce que tu as gardé.`,
          again: "Rejouer", buy: "Recevoir le recueil de recettes",
          foot: "Les recettes de tes plats, dans un PDF.", empty: "Rien pour l'instant.", times: (k) => `choisi ${k}×` },
    de: { title: "Deine Wahl", lead: (n) => `${n} Runden. Das ist übrig geblieben.`,
          again: "Nochmal spielen", buy: "Rezeptsammlung holen",
          foot: "Die Rezepte deiner Gerichte als PDF.", empty: "Noch nichts.", times: (k) => `${k}× gewählt` },
    pt: { title: "As suas escolhas", lead: (n) => `${n} rodadas. Isto é o que ficou.`,
          again: "Jogar de novo", buy: "Receber o livro de receitas",
          foot: "As receitas dos seus pratos, num PDF.", empty: "Nada ainda.", times: (k) => `escolhido ${k}×` },
    ja: { title: "あなたの選択", lead: (n) => `${n} 回戦。残ったのはこれ。`,
          again: "もう一度", buy: "レシピ集を受け取る",
          foot: "選んだ料理のレシピを PDF で。", empty: "まだありません。", times: (k) => `${k} 回選んだ` },
    ko: { title: "당신의 선택", lead: (n) => `${n} 라운드. 남은 음식입니다.`,
          again: "다시 하기", buy: "레시피북 받기",
          foot: "고른 음식의 레시피를 PDF로.", empty: "아직 없습니다.", times: (k) => `${k}회 선택` },
    ru: { title: "Ваш выбор", lead: (n) => `${n} раундов. Вот что осталось.`,
          again: "Ещё раз", buy: "Получить книгу рецептов",
          foot: "Рецепты выбранных блюд в одном PDF.", empty: "Пока пусто.", times: (k) => `выбрано ${k}×` },
    ar: { title: "اختياراتك", lead: (n) => `${n} جولات. هذا ما بقي.`,
          again: "العب مرة أخرى", buy: "احصل على كتاب الوصفات",
          foot: "وصفات الأطباق التي اخترتها في ملف PDF.", empty: "لا شيء بعد.", times: (k) => `اختير ${k}×` },
    zh: { title: "你的选择", lead: (n) => `${n} 组对决。这是你留下的。`,
          again: "再来一轮", buy: "购买食谱合集",
          foot: "把选中的菜谱打包成一个 PDF。", empty: "还没有选。", times: (k) => `选中 ${k} 次` }
  };
  const resText = () => RES[state.lang] || RES.en;

  const T = {
    en: {
      suggest: "Suggest a dish", about: "About", credits: "Credits",
      suggestTitle: "Suggest a dish", suggestSub: "What should be on the board?",
      fName: "Dish name", fWhere: "Where is it from?", fWhy: "Why does it deserve a spot?",
      fImg: "Image link (optional)", cancel: "Cancel", send: "Send",
      needName: "Please add a dish name.",
      copied: "Copied. There is no server yet — paste it to the author, or send it by email:",
      aboutTitle: "About",
      aboutBody: "Two dishes, one pick. No account, no server, nothing to sign up for.",
      legal1: "Photos are used under their Creative Commons or public-domain licences; authors are credited on the Credits page.",
      legal2: "This is a taste game only — not nutrition, medical or food-safety advice. If you have allergies, follow your doctor.",
      legal3: "Your votes stay in your own browser. Nothing is uploaded anywhere.",
      creditsLink: "Photo credits", ok: "OK", notNow: "Not now", wantRecipe: "Get the recipe",
      toast: "Want the full recipe for this one?",
      thanksTitle: "Photo credits", thanksSub: "Every photo here is used under a free licence. Thank you to the photographers."
    },
    es: {
      suggest: "Sugerir un plato", about: "Acerca de", credits: "Créditos",
      suggestTitle: "Sugerir un plato", suggestSub: "¿Qué debería estar en el tablero?",
      fName: "Nombre del plato", fWhere: "¿De dónde es?", fWhy: "¿Por qué merece un lugar?",
      fImg: "Enlace de imagen (opcional)", cancel: "Cancelar", send: "Enviar",
      needName: "Escribe el nombre del plato.",
      copied: "Copiado. Todavía no hay servidor: pégalo o envíalo por correo:",
      aboutTitle: "Acerca de",
      aboutBody: "Dos platos, una elección. Sin cuenta, sin servidor, sin registro.",
      legal1: "Las fotos se usan con licencias Creative Commons o de dominio público; los autores aparecen en Créditos.",
      legal2: "Esto es solo un juego de gustos: no es consejo nutricional, médico ni de seguridad alimentaria. Con alergias, sigue a tu médico.",
      legal3: "Tus votos se quedan en tu navegador. No se sube nada.",
      creditsLink: "Créditos de fotos", ok: "OK", notNow: "Ahora no", wantRecipe: "Ver la receta",
      toast: "¿Quieres la receta completa de este?",
      thanksTitle: "Créditos de fotos", thanksSub: "Todas las fotos se usan con licencia libre. Gracias a los fotógrafos."
    },
    fr: {
      suggest: "Proposer un plat", about: "À propos", credits: "Crédits",
      suggestTitle: "Proposer un plat", suggestSub: "Que faut-il ajouter au tableau ?",
      fName: "Nom du plat", fWhere: "D'où vient-il ?", fWhy: "Pourquoi mérite-t-il sa place ?",
      fImg: "Lien d'image (facultatif)", cancel: "Annuler", send: "Envoyer",
      needName: "Indiquez le nom du plat.",
      copied: "Copié. Pas encore de serveur : collez-le ou envoyez-le par e-mail :",
      aboutTitle: "À propos",
      aboutBody: "Deux plats, un choix. Sans compte, sans serveur, sans inscription.",
      legal1: "Les photos sont utilisées sous licence Creative Commons ou domaine public ; les auteurs sont cités dans Crédits.",
      legal2: "Ce n'est qu'un jeu de goût : pas un conseil nutritionnel, médical ou sanitaire. En cas d'allergie, suivez votre médecin.",
      legal3: "Vos votes restent dans votre navigateur. Rien n'est envoyé.",
      creditsLink: "Crédits photos", ok: "OK", notNow: "Plus tard", wantRecipe: "Voir la recette",
      toast: "Envie de la recette complète ?",
      thanksTitle: "Crédits photos", thanksSub: "Toutes les photos sont sous licence libre. Merci aux photographes."
    },
    de: {
      suggest: "Gericht vorschlagen", about: "Über", credits: "Bildnachweis",
      suggestTitle: "Gericht vorschlagen", suggestSub: "Was fehlt noch?",
      fName: "Name des Gerichts", fWhere: "Woher kommt es?", fWhy: "Warum verdient es einen Platz?",
      fImg: "Bildlink (optional)", cancel: "Abbrechen", send: "Senden",
      needName: "Bitte einen Namen eingeben.",
      copied: "Kopiert. Noch kein Server: einfügen oder per E-Mail senden:",
      aboutTitle: "Über",
      aboutBody: "Zwei Gerichte, eine Wahl. Kein Konto, kein Server, keine Anmeldung.",
      legal1: "Fotos stehen unter Creative-Commons- oder Gemeinfrei-Lizenzen; die Urheber stehen im Bildnachweis.",
      legal2: "Nur ein Geschmacksspiel – keine Ernährungs-, Medizin- oder Lebensmittelberatung. Bei Allergien gilt der Arzt.",
      legal3: "Deine Stimmen bleiben im Browser. Nichts wird hochgeladen.",
      creditsLink: "Bildnachweis", ok: "OK", notNow: "Später", wantRecipe: "Rezept ansehen",
      toast: "Das ganze Rezept dazu?",
      thanksTitle: "Bildnachweis", thanksSub: "Alle Fotos unter freier Lizenz. Danke an die Fotografinnen und Fotografen."
    },
    pt: {
      suggest: "Sugerir um prato", about: "Sobre", credits: "Créditos",
      suggestTitle: "Sugerir um prato", suggestSub: "O que deveria entrar no quadro?",
      fName: "Nome do prato", fWhere: "De onde é?", fWhy: "Por que merece um lugar?",
      fImg: "Link da imagem (opcional)", cancel: "Cancelar", send: "Enviar",
      needName: "Escreva o nome do prato.",
      copied: "Copiado. Ainda não há servidor: cole ou envie por e-mail:",
      aboutTitle: "Sobre",
      aboutBody: "Dois pratos, uma escolha. Sem conta, sem servidor, sem cadastro.",
      legal1: "As fotos são usadas sob licenças Creative Commons ou domínio público; os autores estão nos Créditos.",
      legal2: "É só um jogo de gosto — não é conselho nutricional, médico ou de segurança alimentar. Com alergias, siga seu médico.",
      legal3: "Seus votos ficam no seu navegador. Nada é enviado.",
      creditsLink: "Créditos das fotos", ok: "OK", notNow: "Agora não", wantRecipe: "Ver a receita",
      toast: "Quer a receita completa deste?",
      thanksTitle: "Créditos das fotos", thanksSub: "Todas as fotos sob licença livre. Obrigado aos fotógrafos."
    },
    ja: {
      suggest: "料理を提案", about: "このサイト", credits: "クレジット",
      suggestTitle: "料理を提案", suggestSub: "追加したい料理は？",
      fName: "料理名", fWhere: "どこの料理？", fWhy: "なぜ載せるべき？",
      fImg: "画像リンク（任意）", cancel: "キャンセル", send: "送信",
      needName: "料理名を入力してください。",
      copied: "コピーしました。サーバーは未設置なので、貼り付けかメールで送ってください：",
      aboutTitle: "このサイト",
      aboutBody: "料理ふたつ、選ぶのはひとつ。アカウントもサーバーも登録もありません。",
      legal1: "写真はクリエイティブ・コモンズまたはパブリックドメインの許諾で使用し、著者はクレジットに記載しています。",
      legal2: "味の遊びです。栄養・医療・食品安全の助言ではありません。アレルギーは医師の指示に従ってください。",
      legal3: "投票はブラウザ内だけに保存されます。どこにも送信しません。",
      creditsLink: "写真クレジット", ok: "OK", notNow: "あとで", wantRecipe: "レシピを見る",
      toast: "この料理のレシピを見ますか？",
      thanksTitle: "写真クレジット", thanksSub: "すべての写真は自由ライセンスで使用しています。撮影者に感謝します。"
    },
    ko: {
      suggest: "음식 제안", about: "소개", credits: "출처",
      suggestTitle: "음식 제안", suggestSub: "어떤 음식이 더 있어야 할까요?",
      fName: "음식 이름", fWhere: "어느 지역 음식인가요?", fWhy: "왜 올라갈 만한가요?",
      fImg: "이미지 링크 (선택)", cancel: "취소", send: "보내기",
      needName: "음식 이름을 적어 주세요.",
      copied: "복사했습니다. 아직 서버가 없으니 붙여넣거나 메일로 보내 주세요:",
      aboutTitle: "소개",
      aboutBody: "음식 둘, 선택은 하나. 계정도 서버도 가입도 없습니다.",
      legal1: "사진은 크리에이티브 커먼즈 또는 퍼블릭 도메인 라이선스로 사용하며, 촬영자는 출처에 표기합니다.",
      legal2: "그저 취향 놀이입니다. 영양·의료·식품 안전 조언이 아닙니다. 알레르기는 의사 지시를 따르세요.",
      legal3: "투표는 브라우저에만 저장됩니다. 어디에도 전송하지 않습니다.",
      creditsLink: "사진 출처", ok: "확인", notNow: "나중에", wantRecipe: "레시피 보기",
      toast: "이 음식의 전체 레시피를 볼까요?",
      thanksTitle: "사진 출처", thanksSub: "모든 사진은 자유 라이선스로 사용했습니다. 촬영자에게 감사합니다."
    },
    ru: {
      suggest: "Предложить блюдо", about: "О сайте", credits: "Авторы фото",
      suggestTitle: "Предложить блюдо", suggestSub: "Чего не хватает?",
      fName: "Название блюда", fWhere: "Откуда оно?", fWhy: "Почему оно достойно места?",
      fImg: "Ссылка на фото (необязательно)", cancel: "Отмена", send: "Отправить",
      needName: "Впишите название блюда.",
      copied: "Скопировано. Сервера пока нет — вставьте текст или отправьте письмом:",
      aboutTitle: "О сайте",
      aboutBody: "Два блюда, один выбор. Без аккаунта, без сервера, без регистрации.",
      legal1: "Фотографии используются по лицензиям Creative Commons или как общественное достояние; авторы указаны в разделе «Авторы фото».",
      legal2: "Это только игра вкусов — не совет по питанию, медицине или безопасности еды. При аллергии следуйте рекомендациям врача.",
      legal3: "Голоса хранятся только в вашем браузере. Ничего не отправляется.",
      creditsLink: "Авторы фото", ok: "ОК", notNow: "Не сейчас", wantRecipe: "Показать рецепт",
      toast: "Нужен полный рецепт?",
      thanksTitle: "Авторы фото", thanksSub: "Все фотографии под свободными лицензиями. Спасибо фотографам."
    },
    ar: {
      suggest: "اقترح طبقًا", about: "عن الموقع", credits: "المصادر",
      suggestTitle: "اقترح طبقًا", suggestSub: "ما الذي ينبغي إضافته؟",
      fName: "اسم الطبق", fWhere: "من أين هو؟", fWhy: "لماذا يستحق مكانًا؟",
      fImg: "رابط الصورة (اختياري)", cancel: "إلغاء", send: "إرسال",
      needName: "اكتب اسم الطبق.",
      copied: "تم النسخ. لا يوجد خادم بعد — الصقه أو أرسله بالبريد:",
      aboutTitle: "عن الموقع",
      aboutBody: "طبقان واختيار واحد. بلا حساب، بلا خادم، بلا تسجيل.",
      legal1: "تُستخدم الصور بموجب رخص المشاع الإبداعي أو الملكية العامة، وأسماء المصورين في صفحة المصادر.",
      legal2: "هذه لعبة أذواق فقط، وليست نصيحة تغذية أو طبية أو سلامة غذائية. في حال الحساسية اتبع طبيبك.",
      legal3: "تبقى أصواتك في متصفحك فقط. لا يُرسل شيء.",
      creditsLink: "مصادر الصور", ok: "حسنًا", notNow: "ليس الآن", wantRecipe: "اعرض الوصفة",
      toast: "هل تريد الوصفة الكاملة؟",
      thanksTitle: "مصادر الصور", thanksSub: "كل الصور برخص حرة. شكرًا للمصورين."
    },
    zh: {
      suggest: "提议一道菜", about: "关于", credits: "图片来源",
      suggestTitle: "提议一道菜", suggestSub: "你觉得还该加什么？",
      fName: "菜名", fWhere: "来自哪里", fWhy: "为什么它该上榜",
      fImg: "图片链接（可选）", cancel: "取消", send: "提交",
      needName: "至少填个菜名。",
      copied: "已复制。还没接服务器，可以贴给作者或用邮件发：",
      aboutTitle: "关于",
      aboutBody: "两道菜，选一个。没有账号、没有服务器、不用注册。",
      legal1: "图片按 CC 或公有领域许可使用，作者写在「图片来源」页。",
      legal2: "这只是口味游戏，不构成营养、医疗或食品安全建议。有过敏请遵医嘱。",
      legal3: "投票只存在你自己的浏览器里，不上传任何地方。",
      creditsLink: "图片来源", ok: "好", notNow: "暂时不要", wantRecipe: "看食谱",
      toast: "想看这道菜的完整食谱吗？",
      thanksTitle: "图片来源", thanksSub: "本站图片均使用自由许可，感谢各位摄影师。"
    }
  };

  // 图片来源：统一「侵删」声明
  const LEGAL4 = {
    en: "Some photos were found through web search and could not be traced to an author. If an image is yours and you want it removed, contact us and we will delete it.",
    es: "Algunas fotos se encontraron en la web y no se pudo identificar al autor. Si una imagen es tuya y quieres que la quitemos, escríbenos y la borraremos.",
    fr: "Certaines photos viennent d'une recherche web et n'ont pas pu être attribuées. Si une image vous appartient et que vous voulez son retrait, écrivez-nous : elle sera supprimée.",
    de: "Einige Fotos stammen aus einer Websuche und konnten keinem Urheber zugeordnet werden. Wenn ein Bild dir gehört und entfernt werden soll, schreib uns – wir löschen es.",
    pt: "Algumas fotos vieram de busca na web e não puderam ser atribuídas. Se uma imagem é sua e você quer removê-la, escreva para nós e ela será apagada.",
    ja: "一部の写真はウェブ検索で見つけたもので、撮影者を特定できませんでした。権利者の方で削除をご希望の場合はご連絡ください。速やかに削除します。",
    ko: "일부 사진은 웹 검색으로 찾은 것으로 촬영자를 확인할 수 없습니다. 권리자로서 삭제를 원하시면 알려 주세요. 즉시 삭제합니다.",
    ru: "Часть фотографий найдена в интернете, автор не установлен. Если изображение ваше и вы хотите его удалить, напишите нам — мы удалим его.",
    ar: "بعض الصور وُجدت عبر البحث في الويب ولم نتمكن من تحديد صاحبها. إذا كانت صورة لك وترغب في إزالتها فاكتب إلينا وسنحذفها.",
    zh: "部分图片来自网络搜索，未能追溯到原作者。若你是权利人并希望撤下，联系软软即刻删除。"
  };
  Object.keys(T).forEach(k => { T[k].legal4 = LEGAL4[k] || LEGAL4.en; });

  // 数据说明（有匿名统计后必须改口）
  const LEGAL3 = {
    en: "Your votes stay in your browser. We also count anonymous duel results (which dish beat which) plus an approximate country from the network — no IP stored, no cookies, no personal data.",
    es: "Tus votos se quedan en tu navegador. Además contamos resultados anónimos (qué plato ganó a cuál) y un país aproximado de la red: sin IP, sin cookies, sin datos personales.",
    fr: "Vos votes restent dans votre navigateur. Nous comptons aussi des résultats anonymes (quel plat a battu lequel) et un pays approximatif : pas d'IP stockée, pas de cookies, pas de données personnelles.",
    de: "Deine Stimmen bleiben im Browser. Zusätzlich zählen wir anonyme Duelle (welches Gericht gewonnen hat) und ein ungefähres Land — keine IP gespeichert, keine Cookies, keine persönlichen Daten.",
    pt: "Seus votos ficam no navegador. Também contamos resultados anônimos (qual prato venceu qual) e um país aproximado da rede: sem IP, sem cookies, sem dados pessoais.",
    ja: "投票はブラウザ内に保存されます。加えて、どの料理が勝ったかの匿名集計と、回線から推定した国のみ記録します。IP は保存せず、Cookie も使いません。",
    ko: "투표는 브라우저에 저장됩니다. 또한 어떤 음식이 이겼는지 익명 집계와 네트워크에서 추정한 국가만 기록합니다. IP 저장 없음, 쿠키 없음.",
    ru: "Ваши голоса остаются в браузере. Дополнительно мы считаем анонимные результаты (какое блюдо победило) и примерную страну — IP не сохраняется, cookie не используются.",
    ar: "تبقى أصواتك في متصفحك. كذلك نحسب نتائج مجهولة (أي طبق فاز) وبلدًا تقريبيًا من الشبكة: لا نخزن IP ولا نستخدم الكوكيز.",
    zh: "投票保存在你的浏览器里。另外会匿名统计对局结果（哪道菜赢了哪道）和大致国家：不存 IP、不用 cookie、不收集个人信息。"
  };
  Object.keys(T).forEach(k => { T[k].legal3 = LEGAL3[k] || LEGAL3.en; });

  // 底部「提意见」链接文案
  const FEEDBACK = { en:"Feedback", es:"Sugerencias", fr:"Retour", de:"Feedback", pt:"Sugestões",
    ja:"ご意見", ko:"의견", ru:"Отзыв", ar:"ملاحظات", zh:"提意见" };
  Object.keys(T).forEach(k => { T[k].feedback = FEEDBACK[k] || FEEDBACK.en; });

  const $ = id => document.getElementById(id);
  const cards = { A: $("cardA"), B: $("cardB") };
  const imgs = { A: $("imgA"), B: $("imgB") };
  const namesEl = { A: $("nameA"), B: $("nameB") };

  const KEY = "foodduel.v2";
  const state = { lang: "en", left: null, right: null, votes: {}, round: 0, nudges: 0 };

  // ---------- theme ----------
  const THEME_KEY = "foodduel.theme";
  function applyTheme(mode) {
    const dark = mode === "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    const btn = $("themeBtn");
    if (btn) {
      btn.textContent = dark ? "☀" : "☾";
      btn.setAttribute("aria-label", dark ? "Light mode" : "Dark mode");
      btn.title = dark ? "Light mode" : "Dark mode";
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? "#15100c" : "#fdf6ed");
    localStorage.setItem(THEME_KEY, dark ? "dark" : "light");
  }
  function initTheme() {
    // 默认白天，只有用户手动切过才跟随他的选择
    const saved = localStorage.getItem(THEME_KEY);
    applyTheme(saved === "dark" ? "dark" : "light");
  }

  // ---------- 匿名统计（无 cookie、无 IP）----------
  // 统计接口放在 Cloudflare Pages（yumzo-5t2.pages.dev），跨域提交
  const ANALYTICS = "https://yumzo-5t2.pages.dev/api/duel";
  function trackDuel(win, lose, round) {
    try {
      if (navigator.doNotTrack === "1") return;
      const payload = JSON.stringify({ w: win.key, l: lose.key, lang: state.lang, round });
      if (navigator.sendBeacon) {
        navigator.sendBeacon(ANALYTICS, payload);
      } else {
        fetch(ANALYTICS, { method: "POST", headers: { "content-type": "application/json" },
                           body: payload, keepalive: true }).catch(() => {});
      }
    } catch (_) {}
  }

  // ---------- language ----------
  function detectLang() {
    // 站点主语言是英文；只有用户自己选过才跟随
    const saved = localStorage.getItem(KEY + ".lang");
    return (saved && LANGS.includes(saved)) ? saved : "en";
  }

  function applyLang(lang) {
    state.lang = LANGS.includes(lang) ? lang : "en";
    localStorage.setItem(KEY + ".lang", state.lang);
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    $("lang").value = state.lang;
    const t = T[state.lang] || T.en;
    document.querySelectorAll("[data-i]").forEach(node => {
      const key = node.dataset.i;
      if (t[key]) node.textContent = t[key];
    });
    document.title = "Food Duel — " + (state.lang === "zh" ? "选一个" : state.lang === "ja" ? "ひとつ選ぶ" : "pick one");
    if (state.left) renderName("A", state.left);
    if (state.right) renderName("B", state.right);
  }

  // 联系地址：拆成两半拼，页面源码里搜不到完整邮箱（挡掉多数爬虫）
  // 想换地址只改这两行
  const CONTACT_USER = "m69315530";
  const CONTACT_DOMAIN = "163.com";
  const contactMail = (subject, body) => {
    const addr = CONTACT_USER + "@" + CONTACT_DOMAIN;
    let u = "mailto:" + addr + "?subject=" + encodeURIComponent(subject);
    if (body) u += "&body=" + encodeURIComponent(body);
    return u;
  };

  const AV = (typeof window !== "undefined" && window.ASSET_V) ? ("?v=" + window.ASSET_V) : "";
  const imgUrl = d => (d && d.img ? d.img + AV : "");

  const dishName = d => (d.names && (d.names[state.lang] || d.names.en)) || d.key;

  // 名字下面挂一个很轻的地区限定，只在容易混淆的菜（ramen / meatball…）出现
  function renderName(side, dish) {
    const node = namesEl[side];
    node.textContent = dishName(dish);
    if (dish.region) {
      const span = document.createElement("span");
      span.className = "rg";
      span.textContent = dish.region;
      node.appendChild(span);
    }
  }

  // ---------- 整轮预排 + 开局预加载（保证操作零延迟）----------
  let queue = [];
  function buildQueue(n) {
    const out = [];
    const used = new Set();
    let guard = 0;
    while (out.length < n && guard++ < 600) {
      const d = DISHES[Math.floor(Math.random() * DISHES.length)];
      if (!d || used.has(d.key)) continue;
      used.add(d.key);
      out.push(d);
    }
    return out;
  }
  function bootSet(done, total) {
    const pct = Math.round((done / Math.max(total, 1)) * 100);
    const fill = document.getElementById("bootFill");
    const text = document.getElementById("bootText");
    if (fill) fill.style.width = pct + "%";
    if (text) text.textContent = `加载图片 ${done}/${total}`;
  }
  async function preloadAll(list) {
    const imgs = list.filter(d => d && d.img);
    let done = 0;
    bootSet(0, imgs.length);
    await Promise.all(imgs.map(d => preload(imgUrl(d)).then(() => {
      done += 1;
      bootSet(done, imgs.length);
    })));
  }
  async function startRound() {
    document.body.classList.remove("done");
    const boot = document.getElementById("boot");
    if (boot) boot.style.display = "none";     // 不给访客看加载提示

    queue = buildQueue(ROUNDS + 1);
    const firstTwo = queue.slice(0, 2);
    await preloadAll(firstTwo);                // 只等这两张
    render("A", queue.shift());
    render("B", queue.shift());

    // 其余图片后台静默预载，访客毫无感知
    queue.forEach(d => preload(imgUrl(d)));
  }

  // ---------- pool ----------
  // 图片预加载缓存：同一条 URL 只请求一次，换图前先等它到手
  const imgCache = new Map();
  function preload(src) {
    if (!src) return Promise.resolve();
    if (imgCache.has(src)) return imgCache.get(src);
    const p = new Promise(resolve => {
      const im = new Image();
      let settled = false;
      const done = () => { if (!settled) { settled = true; resolve(); } };
      im.onload = done;
      im.onerror = done;
      im.src = src;
      setTimeout(done, 1200);   // 网络太慢也不让界面等太久
    });
    imgCache.set(src, p);
    return p;
  }
  function warm(d) {
    if (d && d.img) preload(imgUrl(d));
  }

  let recent = [];
  function pick(exclude = []) {
    const pool = DISHES.filter(d => !exclude.includes(d.key));
    for (let i = 0; i < 30; i++) {
      const d = pool[Math.floor(Math.random() * pool.length)];
      if (d && !recent.includes(d.key)) {
        recent.push(d.key);
        if (recent.length > 8) recent.shift();
        return d;
      }
    }
    return pool[0];
  }

  function render(side, dish) {
    if (!dish) return;
    if (side === "A") state.left = dish; else state.right = dish;
    const img = imgs[side];
    if (dish.img) {
      img.src = imgUrl(dish);
      img.alt = dishName(dish);
      img.style.visibility = "";
    } else {
      img.removeAttribute("src");
      img.style.visibility = "hidden";
    }
    renderName(side, dish);
    // 预热下一批，避免换图时空白
    warm(pick([state.left && state.left.key, state.right && state.right.key]));
  }

  // ---------- vote ----------
  function choose(side) {
    const win = side === "A" ? state.left : state.right;
    const lose = side === "A" ? state.right : state.left;
    if (!win || !lose) return;

    const v = state.votes;
    (v[win.key] || (v[win.key] = { w: 0 })).w += 1;
    (v[lose.key] || (v[lose.key] = { w: 0 }));
    state.round += 1;
    persistVotes();
    trackDuel(win, lose, state.round);

    const loseSide = side === "A" ? "B" : "A";
    const loseCard = cards[loseSide];

    // 胜者弹一下（juice）
    cards[side].classList.remove("pop");
    void cards[side].offsetWidth;
    cards[side].classList.add("pop");
    setTimeout(() => cards[side].classList.remove("pop"), 460);

    // 输的那张渐隐 → 换菜 → 渐显
    loseCard.classList.add("losing");
    setTimeout(async () => {
      let next = queue.shift();
      if (!next) next = pick([win.key]);
      // 兜底：万一和场上另一道撞了，换一道
      if (next.key === win.key) next = pick([win.key]);
      render(loseSide, next);   // 图在开局就预载完了，这里同步换，零等待
      loseCard.classList.remove("losing");
      loseCard.classList.add("enter");
      setTimeout(() => loseCard.classList.remove("enter"), 420);
    }, 160);

    // 满 10 组 → 结算页；否则偶尔软推食谱
    if (state.round >= ROUNDS) {
      setTimeout(showResults, 950);
    }
  }

  // ---------- results ----------
  function showResults() {
    const t = resText();
    const boot = document.getElementById("boot");
    if (boot) boot.classList.add("hide");     // 直接看结果时别被加载遮罩挡住
      document.body.classList.add("done");
    $("resTitle").textContent = t.title;
    $("resLead").textContent = t.lead(ROUNDS);
    $("resFoot").textContent = t.foot;
    $("againBtn").textContent = t.again;
    $("buyBtn").textContent = t.buy;

    const grid = $("resGrid");
    grid.className = "res-list";
    grid.innerHTML = "";
    const picks = Object.entries(state.votes)
      .filter(([, v]) => v && v.w > 0)
      .sort((a, b) => b[1].w - a[1].w);

    if (!picks.length) {
      const p = document.createElement("p");
      p.className = "lead";
      p.textContent = t.empty;
      grid.appendChild(p);
      return;
    }

    const maxWins = picks[0][1].w;
    const findDish = key => DISHES.find(x => x.key === key);
    const nameNode = dish => {
      const frag = document.createDocumentFragment();
      frag.appendChild(document.createTextNode(dishName(dish)));
      if (dish.region) {
        const rg = document.createElement("span");
        rg.className = "rg";
        rg.textContent = dish.region;
        frag.appendChild(rg);
      }
      return frag;
    };

    // 冠军：只有第一名有大图
    const top = picks[0];
    const topDish = findDish(top[0]);
    if (topDish) {
      const topBox = document.createElement("div");
      topBox.className = "res-top";

      const thumb = document.createElement("div");
      thumb.className = "thumb-big";
      if (topDish.img) {
        const im = document.createElement("img");
        im.src = imgUrl(topDish); im.alt = "";
        thumb.appendChild(im);
      }

      const info = document.createElement("div");
      info.className = "info";
      const nm = document.createElement("div");
      nm.className = "rname";
      nm.appendChild(nameNode(topDish));
      const cnt = document.createElement("div");
      cnt.className = "count";
      cnt.textContent = t.times(top[1].w);
      info.append(nm, cnt);

      topBox.append(thumb, info);
      grid.appendChild(topBox);
    }

    // 其余：累计条 + 小缩略图
    const rows = document.createElement("div");
    rows.className = "res-rows";
    picks.slice(1).forEach(([key, v], i) => {
      const dish = findDish(key);
      if (!dish) return;
      const row = document.createElement("div");
      row.className = "res-row";
      row.style.animationDelay = `${i * 40}ms`;

      const mini = document.createElement("img");
      mini.className = "mini";
      mini.loading = "lazy";
      mini.alt = "";
      if (dish.img) mini.src = imgUrl(dish);

      const PALETTE = ["#e0742f", "#d24b5a", "#3f8f6b", "#8a6fd1", "#c9a227", "#4f86c6", "#b8622e", "#6f8f3f"];
      const color = PALETTE[i % PALETTE.length];

      const wrap = document.createElement("div");
      wrap.className = "bar-wrap";

      const bar = document.createElement("div");
      bar.className = "bar";
      bar.style.width = `${Math.max(8, Math.round((v.w / maxWins) * 100))}%`;
      bar.style.background = `linear-gradient(90deg, ${color}, ${color}c9)`;
      bar.style.animationDelay = `${120 + i * 40}ms`;

      const label = document.createElement("div");
      label.className = "rlabel";
      const chip = document.createElement("span");
      chip.className = "rlabel-in";
      chip.appendChild(nameNode(dish));
      label.appendChild(chip);

      wrap.append(bar, label);

      const n = document.createElement("div");
      n.className = "n";
      n.textContent = v.w;

      row.append(mini, wrap, n);
      rows.appendChild(row);
    });

    if (rows.children.length) grid.appendChild(rows);
  }

  function playAgain() {
    state.round = 0;
    state.votes = {};
    state.nudges = 0;
    persistVotes();
    startRound();
  }

  // ---------- 食谱包购买（面包多，扫码自动发货）----------
  const PACK = {
    url: "",                                  // ← 拿到面包多商品链接后填这里
    qr: "assets/buy-qr.png",
    price: "9.9",
    zh: {
      kicker: "食谱包", title: "20 道世界菜谱",
      sub: "110 页 PDF · 付款后自动发货",
      steps: ["支付宝或微信扫码付款", "付款完成立即自动发货", "下载 PDF，手机电脑都能看"],
      go: "打开付款页", soon: "即将开放，敬请期待"
    },
    en: {
      kicker: "RECIPE PACK", title: "20 World Recipes",
      sub: "110-page PDF · instant download",
      steps: ["Scan with Alipay or WeChat Pay", "Delivered automatically after payment", "Download the PDF on any device"],
      go: "Open payment page", soon: "Coming soon"
    }
  };

  function openBuy() {
    const zh = state.lang === "zh";
    const c = zh ? PACK.zh : PACK.en;
    $("buyKicker").textContent = c.kicker;
    $("buyTitle").textContent = c.title;
    $("buySub").textContent = c.sub;
    $("buySteps").innerHTML = c.steps.map(x => "<li>" + x + "</li>").join("");
    $("buyNum").textContent = PACK.price;
    const qr = $("buyQr"), soon = $("buySoon"), go = $("buyGo");
    if (PACK.url) {
      qr.src = PACK.qr; qr.hidden = false; soon.hidden = true;
      go.href = PACK.url; go.textContent = c.go; go.hidden = false;
    } else {
      qr.hidden = true; soon.hidden = false; soon.textContent = c.soon; go.hidden = true;
    }
    $("buy").hidden = false;
  }

  function buyPack() {
    openBuy();          // 扫码付款 → 平台自动发货
  }

  function persistVotes() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ votes: state.votes, round: state.round, nudges: state.nudges }));
    } catch (_) {}
  }

  function loadVotes() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY) || "{}");
      state.votes = d.votes || {};
      state.round = d.round || 0;
      state.nudges = d.nudges || 0;
    } catch (_) {}
  }

  // ---------- nudge ----------
  let nudgeDish = null;

  // ---------- modals ----------
  function openSuggest() {
    $("suggestTip").textContent = "";
    $("suggestModal").hidden = false;
    $("fName").focus();
  }

  function sendSuggest() {
    const t = T[state.lang] || T.en;
    const name = $("fName").value.trim();
    if (!name) { $("suggestTip").textContent = t.needName; return; }
    const body = name;
    const mail = contactMail("Food suggestion: " + name, body);
    if (navigator.clipboard) navigator.clipboard.writeText(body).catch(() => {});
    $("suggestTip").innerHTML = `${t.copied} <a href="${mail}">${name}</a>`;
  }

  // ---------- bind ----------
  const buyBox = document.getElementById("buy");
  if (buyBox) {
    document.getElementById("buyClose").addEventListener("click", () => { buyBox.hidden = true; });
    buyBox.addEventListener("click", e => { if (e.target === buyBox) buyBox.hidden = true; });
    document.addEventListener("keydown", e => { if (e.key === "Escape") buyBox.hidden = true; });
  }

  cards.A.addEventListener("click", () => choose("A"));
  cards.B.addEventListener("click", () => choose("B"));
  document.addEventListener("keydown", e => {
    if (document.body.classList.contains("done")) return;
    if (e.key === "ArrowLeft" || e.key === "1") choose("A");
    if (e.key === "ArrowRight" || e.key === "2") choose("B");
    if (e.key === "Escape") {
      $("suggestModal").hidden = true;
      $("aboutModal").hidden = true;
        }
  });
  $("lang").addEventListener("change", e => applyLang(e.target.value));
  $("suggestBtn").addEventListener("click", openSuggest);
  $("againBtn").addEventListener("click", playAgain);
  $("buyBtn").addEventListener("click", buyPack);
  $("suggestCancel").addEventListener("click", () => { $("suggestModal").hidden = true; });
  $("suggestSend").addEventListener("click", sendSuggest);
  $("aboutBtn").addEventListener("click", () => { $("aboutModal").hidden = false; });
  $("aboutClose").addEventListener("click", () => { $("aboutModal").hidden = true; });
  document.querySelectorAll(".modal").forEach(m => {
    m.addEventListener("click", e => { if (e.target === m) m.hidden = true; });
  });

  // ---------- hover juice ----------
  function setHot(side) {
    const other = side === "A" ? "B" : "A";
    cards[side].classList.add("hot");
    cards[side].classList.remove("cool");
    cards[other].classList.add("cool");
    cards[other].classList.remove("hot");
  }
  function clearHot() {
    ["A", "B"].forEach(s => cards[s].classList.remove("hot", "cool"));
  }
  ["A", "B"].forEach(side => {
    const c = cards[side];
    c.addEventListener("mouseenter", () => setHot(side));
    c.addEventListener("pointerdown", () => setHot(side), { passive: true });
    c.addEventListener("mouseleave", clearHot);
    c.addEventListener("focus", () => setHot(side));
    c.addEventListener("blur", clearHot);
  });
  document.addEventListener("pointerleave", clearHot);

  // ---------- start ----------
  if (!DISHES.length) {
    document.body.innerHTML = "<p style='padding:40px;font-family:sans-serif'>data.js failed to load.</p>";
    return;
  }
  loadVotes();
  initTheme();
  applyLang(detectLang());
  $("themeBtn").addEventListener("click", () => {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  });
  if (state.round >= ROUNDS) {
    showResults();                            // 上次已打完，直接看结果
  } else {
    startRound();                             // 先备好整轮图片再开始
  }

  window.__FD = { state, DISHES };
})();
