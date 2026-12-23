import type { Locale } from "../../../brand.config";

export type Dictionary = {
  nav: Record<string, string>;
  hero: Record<string, string>;
  home: Record<string, string>;
  pricing: Record<string, string>;
  auth: Record<string, string>;
  app: Record<string, string>;
  widget: Record<string, string>;
  cookie: Record<string, string>;
  legal: Record<string, string>;
  footer: Record<string, string>;
};

const en: Dictionary = {
  nav: {
    product: "Product",
    pricing: "Pricing",
    privacy: "Privacy",
    login: "Sign in",
    demo: "Open demo workspace",
    start: "Start free",
    language: "Language",
    currency: "Currency",
  },
  hero: {
    eyebrow: "Website-embeddable AI support",
    title: "Answers that stay faithful to your knowledge.",
    subtitle:
      "Train a grounded agent on documents, sites, and Q&A. Embed a quiet, branded widget. Escalate to humans when it matters.",
    ctaPrimary: "Try the live agent",
    ctaSecondary: "View pricing",
    sandboxTitle: "Ask the sample knowledge base",
    sandboxHint: "Live retrieval with citations. No signup required.",
    sandboxPlaceholder: "Ask about returns, shipping, or Atlas Cloud SSO…",
  },
  home: {
    trusted: "Built for support, success, and agency teams shipping globally.",
    channelsTitle: "One agent. Every channel your customers already use.",
    channelsSubtitle:
      "Website widget, WhatsApp, Telegram, Slack, Instagram, Shopify, Zendesk, and MCP — configured from a single workspace.",
    architectureTitle: "A calm architecture for grounded answers.",
    architectureSubtitle:
      "Ingest, retrieve, cite, meter, and escalate. Every turn is persisted and inspectable.",
    ingest: "Ingest",
    ingestBody: "Documents, URL crawls, and Q&A pairs become ranked chunks in SQLite FTS5.",
    retrieve: "Retrieve",
    retrieveBody: "Hybrid FTS + TF-IDF cosine ranking selects the passages that actually answer.",
    ground: "Ground",
    groundBody: "Replies cite sources, suggest follow-ups, capture leads, and escalate cleanly.",
    trustTitle: "Trust, residency, and compliance.",
    trustSubtitle: "GDPR-ready controls, export, erasure, and regional data residency settings.",
    faqTitle: "Questions teams ask before they embed.",
  },
  pricing: {
    title: "Simple credit plans for global teams.",
    subtitle: "Two months free on yearly billing. Display prices in USD, EUR, or GBP.",
    monthly: "Monthly",
    yearly: "Yearly · 2 months free",
    popular: "Most popular",
    perMonth: "/mo",
    billedYearly: "billed annually",
    compare: "Compare every plan",
    addonTitle: "White-Label Agency Add-on",
    addonBody: "Remove product branding and ship agents under your agency name.",
    ctaFree: "Start free",
    ctaPaid: "Choose plan",
    vatNote: "Prices exclude VAT. Collect a Tax ID at checkout for reverse-charge invoices.",
    feature: "Feature",
  },
  auth: {
    loginTitle: "Sign in to your workspace",
    signupTitle: "Create a workspace",
    email: "Email",
    password: "Password",
    name: "Full name",
    workspace: "Workspace name",
    submitLogin: "Sign in",
    submitSignup: "Create account",
    demo: "Continue with the demo workspace",
    noAccount: "Need an account?",
    hasAccount: "Already have an account?",
  },
  app: {
    overview: "Overview",
    agents: "Agents",
    knowledge: "Knowledge",
    conversations: "Inbox",
    leads: "Leads",
    analytics: "Analytics",
    widget: "Widget",
    channels: "Channels",
    billing: "Billing",
    settings: "Settings",
    credits: "Message credits",
    signOut: "Sign out",
    demoBadge: "Demo workspace",
    newAgent: "New agent",
    save: "Save",
    upload: "Upload source",
    export: "Export data",
    erase: "Delete workspace data",
    timezone: "Workspace timezone",
    residency: "Data residency",
    vatId: "VAT / Tax ID",
  },
  widget: {
    placeholder: "Write a message…",
    send: "Send",
    escalate: "Talk to a human",
    leadTitle: "Leave your details",
    leadName: "Name",
    leadEmail: "Email",
    leadSubmit: "Share details",
    sources: "Sources",
    poweredBy: "Powered by",
    online: "Typically replies instantly",
    close: "Close chat",
    open: "Open chat",
  },
  cookie: {
    title: "Cookie preferences",
    body: "We use essential cookies to run the product. Optional analytics cookies help us improve VelaChat.",
    accept: "Accept all",
    essential: "Essential only",
    save: "Save preferences",
    analytics: "Analytics",
    necessary: "Necessary",
    privacy: "Privacy policy",
  },
  legal: {
    privacyTitle: "Privacy Policy",
    termsTitle: "Terms of Service",
    updated: "Last updated",
  },
  footer: {
    rights: "All rights reserved.",
    product: "Product",
    company: "Company",
    legal: "Legal",
  },
};

function clone(dict: Dictionary, patch: Partial<Dictionary>): Dictionary {
  return {
    nav: { ...dict.nav, ...patch.nav },
    hero: { ...dict.hero, ...patch.hero },
    home: { ...dict.home, ...patch.home },
    pricing: { ...dict.pricing, ...patch.pricing },
    auth: { ...dict.auth, ...patch.auth },
    app: { ...dict.app, ...patch.app },
    widget: { ...dict.widget, ...patch.widget },
    cookie: { ...dict.cookie, ...patch.cookie },
    legal: { ...dict.legal, ...patch.legal },
    footer: { ...dict.footer, ...patch.footer },
  };
}

const es = clone(en, {
  nav: { product: "Producto", pricing: "Precios", privacy: "Privacidad", login: "Entrar", demo: "Abrir espacio demo", start: "Empezar gratis", language: "Idioma", currency: "Moneda" },
  hero: { eyebrow: "Soporte de IA integrable en tu web", title: "Respuestas fieles a tu conocimiento.", subtitle: "Entrena un agente con documentos, sitios y preguntas. Inserta un widget sobrio y de marca. Escala a humanos cuando importa.", ctaPrimary: "Probar el agente", ctaSecondary: "Ver precios", sandboxTitle: "Pregunta a la base de conocimiento de ejemplo", sandboxHint: "Recuperación en vivo con citas. Sin registro.", sandboxPlaceholder: "Pregunta por devoluciones, envíos o SSO de Atlas Cloud…" },
  home: { trusted: "Hecho para equipos de soporte, éxito y agencias que operan en todo el mundo.", channelsTitle: "Un agente. Todos los canales que ya usan tus clientes.", channelsSubtitle: "Widget web, WhatsApp, Telegram, Slack, Instagram, Shopify, Zendesk y MCP.", architectureTitle: "Una arquitectura serena para respuestas fundamentadas.", architectureSubtitle: "Ingiere, recupera, cita, mide y escala. Cada turno queda persistido.", ingest: "Ingerir", ingestBody: "Documentos, rastreos URL y pares de preguntas se convierten en fragmentos.", retrieve: "Recuperar", retrieveBody: "FTS + similitud coseno TF-IDF elige los pasajes correctos.", ground: "Fundamentar", groundBody: "Las respuestas citan fuentes, sugieren seguimientos y capturan leads.", trustTitle: "Confianza, residencia y cumplimiento.", trustSubtitle: "Controles GDPR, exportación, borrado y residencia de datos.", faqTitle: "Preguntas antes de integrar." },
  pricing: { title: "Planes de créditos simples para equipos globales.", subtitle: "Dos meses gratis en facturación anual. Precios en USD, EUR o GBP.", monthly: "Mensual", yearly: "Anual · 2 meses gratis", popular: "Más popular", billedYearly: "facturado anualmente", compare: "Comparar planes", addonTitle: "Complemento de agencia white-label", addonBody: "Elimina la marca del producto y publica agentes con el nombre de tu agencia.", ctaFree: "Empezar gratis", ctaPaid: "Elegir plan", vatNote: "Los precios no incluyen IVA. Recoge el NIF en el checkout.", feature: "Función" },
  auth: { loginTitle: "Entra en tu espacio", signupTitle: "Crea un espacio", email: "Correo", password: "Contraseña", name: "Nombre", workspace: "Nombre del espacio", submitLogin: "Entrar", submitSignup: "Crear cuenta", demo: "Continuar con el espacio demo", noAccount: "¿Necesitas una cuenta?", hasAccount: "¿Ya tienes cuenta?" },
  app: { overview: "Resumen", agents: "Agentes", knowledge: "Conocimiento", conversations: "Bandeja", leads: "Leads", analytics: "Analítica", widget: "Widget", channels: "Canales", billing: "Facturación", settings: "Ajustes", credits: "Créditos de mensajes", signOut: "Salir", demoBadge: "Espacio demo", newAgent: "Nuevo agente", save: "Guardar", upload: "Subir fuente", export: "Exportar datos", erase: "Borrar datos del espacio", timezone: "Zona horaria", residency: "Residencia de datos", vatId: "NIF / Tax ID" },
  widget: { placeholder: "Escribe un mensaje…", send: "Enviar", escalate: "Hablar con una persona", leadTitle: "Déjanos tus datos", leadName: "Nombre", leadEmail: "Correo", leadSubmit: "Enviar datos", sources: "Fuentes", poweredBy: "Con tecnología de", online: "Suele responder al instante", close: "Cerrar chat", open: "Abrir chat" },
  cookie: { title: "Preferencias de cookies", body: "Usamos cookies esenciales para el producto. Las de analítica son opcionales.", accept: "Aceptar todo", essential: "Solo esenciales", save: "Guardar", analytics: "Analítica", necessary: "Necesarias", privacy: "Política de privacidad" },
  legal: { privacyTitle: "Política de privacidad", termsTitle: "Términos del servicio", updated: "Última actualización" },
  footer: { rights: "Todos los derechos reservados.", product: "Producto", company: "Empresa", legal: "Legal" },
});

const fr = clone(en, {
  nav: { product: "Produit", pricing: "Tarifs", privacy: "Confidentialité", login: "Connexion", demo: "Ouvrir l’espace démo", start: "Commencer", language: "Langue", currency: "Devise" },
  hero: { eyebrow: "Agent de support IA intégrable", title: "Des réponses fidèles à vos connaissances.", subtitle: "Entraînez un agent sur documents, sites et FAQ. Intégrez un widget sobre. Escaladez vers un humain au bon moment.", ctaPrimary: "Essayer l’agent", ctaSecondary: "Voir les tarifs", sandboxTitle: "Interroger la base d’exemple", sandboxHint: "Recherche en direct avec citations. Sans inscription.", sandboxPlaceholder: "Retours, livraison ou SSO Atlas Cloud…" },
  home: { trusted: "Conçu pour le support, le succès client et les agences internationales.", channelsTitle: "Un agent. Tous les canaux de vos clients.", channelsSubtitle: "Widget, WhatsApp, Telegram, Slack, Instagram, Shopify, Zendesk et MCP.", architectureTitle: "Une architecture calme pour des réponses ancrées.", architectureSubtitle: "Ingérer, retrouver, citer, mesurer, escalader.", ingest: "Ingérer", ingestBody: "Documents, crawls et FAQ deviennent des fragments classés.", retrieve: "Retrouver", retrieveBody: "FTS + similarité cosinus TF-IDF sélectionne les bons passages.", ground: "Ancrer", groundBody: "Citations, suggestions, leads et escalade humaine.", trustTitle: "Confiance, résidence et conformité.", trustSubtitle: "Contrôles RGPD, export, effacement et résidence des données.", faqTitle: "Questions avant d’intégrer." },
  pricing: { title: "Des offres de crédits simples pour les équipes mondiales.", subtitle: "Deux mois offerts en annuel. Affichage USD, EUR ou GBP.", monthly: "Mensuel", yearly: "Annuel · 2 mois offerts", popular: "Le plus choisi", billedYearly: "facturé annuellement", compare: "Comparer les offres", addonTitle: "Option agence marque blanche", addonBody: "Retirez la marque produit et publiez sous le nom de votre agence.", ctaFree: "Commencer", ctaPaid: "Choisir", vatNote: "Prix hors TVA. Collectez le numéro de TVA au paiement.", feature: "Fonction" },
  auth: { loginTitle: "Connexion à l’espace", signupTitle: "Créer un espace", email: "E-mail", password: "Mot de passe", name: "Nom", workspace: "Nom de l’espace", submitLogin: "Se connecter", submitSignup: "Créer le compte", demo: "Continuer avec l’espace démo", noAccount: "Pas encore de compte ?", hasAccount: "Déjà un compte ?" },
  app: { overview: "Aperçu", agents: "Agents", knowledge: "Connaissances", conversations: "Boîte de réception", leads: "Leads", analytics: "Analytique", widget: "Widget", channels: "Canaux", billing: "Facturation", settings: "Réglages", credits: "Crédits messages", signOut: "Déconnexion", demoBadge: "Espace démo", newAgent: "Nouvel agent", save: "Enregistrer", upload: "Ajouter une source", export: "Exporter les données", erase: "Supprimer les données", timezone: "Fuseau horaire", residency: "Résidence des données", vatId: "N° TVA" },
  widget: { placeholder: "Écrire un message…", send: "Envoyer", escalate: "Parler à un humain", leadTitle: "Laissez vos coordonnées", leadName: "Nom", leadEmail: "E-mail", leadSubmit: "Envoyer", sources: "Sources", poweredBy: "Propulsé par", online: "Répond en général instantanément", close: "Fermer", open: "Ouvrir le chat" },
  cookie: { title: "Préférences cookies", body: "Cookies essentiels pour le produit. L’analytique est optionnelle.", accept: "Tout accepter", essential: "Essentiels uniquement", save: "Enregistrer", analytics: "Analytique", necessary: "Nécessaires", privacy: "Politique de confidentialité" },
  legal: { privacyTitle: "Politique de confidentialité", termsTitle: "Conditions d’utilisation", updated: "Dernière mise à jour" },
  footer: { rights: "Tous droits réservés.", product: "Produit", company: "Entreprise", legal: "Mentions" },
});

const de = clone(en, {
  nav: { product: "Produkt", pricing: "Preise", privacy: "Datenschutz", login: "Anmelden", demo: "Demo-Workspace öffnen", start: "Kostenlos starten", language: "Sprache", currency: "Währung" },
  hero: { eyebrow: "Einbettbarer KI-Support", title: "Antworten, die Ihrem Wissen treu bleiben.", subtitle: "Trainieren Sie Agenten mit Dokumenten, Websites und FAQ. Betten Sie ein ruhiges Widget ein. Eskalieren Sie bei Bedarf an Menschen.", ctaPrimary: "Live-Agent testen", ctaSecondary: "Preise ansehen", sandboxTitle: "Die Beispiel-Wissensbasis fragen", sandboxHint: "Live-Retrieval mit Quellen. Ohne Anmeldung.", sandboxPlaceholder: "Fragen zu Rückgabe, Versand oder Atlas-Cloud-SSO…" },
  home: { trusted: "Für Support-, Success- und Agenturteams weltweit.", channelsTitle: "Ein Agent. Alle Kanäle Ihrer Kunden.", channelsSubtitle: "Website-Widget, WhatsApp, Telegram, Slack, Instagram, Shopify, Zendesk und MCP.", architectureTitle: "Eine ruhige Architektur für belegte Antworten.", architectureSubtitle: "Aufnehmen, finden, zitieren, messen, eskalieren.", ingest: "Aufnehmen", ingestBody: "Dokumente, URL-Crawls und FAQ werden zu gerankten Chunks.", retrieve: "Finden", retrieveBody: "FTS plus TF-IDF-Kosinus wählt die passenden Passagen.", ground: "Belegen", groundBody: "Quellen, Follow-ups, Lead-Erfassung und Eskalation.", trustTitle: "Vertrauen, Residenz und Compliance.", trustSubtitle: "DSGVO-Kontrollen, Export, Löschung und Datenresidenz.", faqTitle: "Fragen vor dem Einbetten." },
  pricing: { title: "Klare Credit-Pläne für globale Teams.", subtitle: "Zwei Monate gratis bei Jahreszahlung. Anzeige in USD, EUR oder GBP.", monthly: "Monatlich", yearly: "Jährlich · 2 Monate gratis", popular: "Am beliebtesten", billedYearly: "jährlich abgerechnet", compare: "Pläne vergleichen", addonTitle: "White-Label-Agentur-Add-on", addonBody: "Produktbranding entfernen und unter Ihrem Agenturnamen ausliefern.", ctaFree: "Kostenlos starten", ctaPaid: "Plan wählen", vatNote: "Preise zzgl. MwSt. USt-IdNr. im Checkout erfassen.", feature: "Funktion" },
  auth: { loginTitle: "Im Workspace anmelden", signupTitle: "Workspace erstellen", email: "E-Mail", password: "Passwort", name: "Name", workspace: "Workspace-Name", submitLogin: "Anmelden", submitSignup: "Konto erstellen", demo: "Mit Demo-Workspace fortfahren", noAccount: "Noch kein Konto?", hasAccount: "Schon ein Konto?" },
  app: { overview: "Überblick", agents: "Agenten", knowledge: "Wissen", conversations: "Posteingang", leads: "Leads", analytics: "Analysen", widget: "Widget", channels: "Kanäle", billing: "Abrechnung", settings: "Einstellungen", credits: "Nachrichten-Credits", signOut: "Abmelden", demoBadge: "Demo-Workspace", newAgent: "Neuer Agent", save: "Speichern", upload: "Quelle hochladen", export: "Daten exportieren", erase: "Workspace-Daten löschen", timezone: "Zeitzone", residency: "Datenresidenz", vatId: "USt-IdNr." },
  widget: { placeholder: "Nachricht schreiben…", send: "Senden", escalate: "Mit einem Menschen sprechen", leadTitle: "Kontaktdaten hinterlassen", leadName: "Name", leadEmail: "E-Mail", leadSubmit: "Senden", sources: "Quellen", poweredBy: "Bereitgestellt von", online: "Antwortet in der Regel sofort", close: "Chat schließen", open: "Chat öffnen" },
  cookie: { title: "Cookie-Einstellungen", body: "Notwendige Cookies betreiben das Produkt. Analyse-Cookies sind optional.", accept: "Alle akzeptieren", essential: "Nur notwendige", save: "Speichern", analytics: "Analyse", necessary: "Notwendig", privacy: "Datenschutz" },
  legal: { privacyTitle: "Datenschutzerklärung", termsTitle: "Nutzungsbedingungen", updated: "Zuletzt aktualisiert" },
  footer: { rights: "Alle Rechte vorbehalten.", product: "Produkt", company: "Unternehmen", legal: "Rechtliches" },
});

const ja = clone(en, {
  nav: { product: "製品", pricing: "料金", privacy: "プライバシー", login: "ログイン", demo: "デモワークスペース", start: "無料で始める", language: "言語", currency: "通貨" },
  hero: { eyebrow: "サイト埋め込み型AIサポート", title: "知識に忠実な回答を。", subtitle: "文書・サイト・Q&Aでエージェントを学習。上品なウィジェットを埋め込み、必要なときは人へ引き継ぎます。", ctaPrimary: "ライブエージェントを試す", ctaSecondary: "料金を見る", sandboxTitle: "サンプル知識ベースに質問", sandboxHint: "出典付きのリアルタイム検索。登録不要。", sandboxPlaceholder: "返品、配送、Atlas CloudのSSOについて…" },
  home: { trusted: "グローバルなサポート、CS、代理店チームのために。", channelsTitle: "ひとつのエージェント。顧客が使うすべてのチャネル。", channelsSubtitle: "Webウィジェット、WhatsApp、Telegram、Slack、Instagram、Shopify、Zendesk、MCP。", architectureTitle: "根拠ある回答のための静かな設計。", architectureSubtitle: "取り込み、検索、引用、計測、エスカレーション。", ingest: "取り込み", ingestBody: "文書、URLクロール、Q&Aをランク付きチャンクへ。", retrieve: "検索", retrieveBody: "FTSとTF-IDFコサイン類似で適切な段落を選択。", ground: "根拠付け", groundBody: "出典、フォローアップ、リード獲得、有人対応。", trustTitle: "信頼、データ所在、コンプライアンス。", trustSubtitle: "GDPR対応、エクスポート、削除、データレジデンシー。", faqTitle: "導入前によくある質問。" },
  pricing: { title: "グローバルチーム向けのシンプルなクレジットプラン。", subtitle: "年額なら2か月分無料。USD / EUR / GBPで表示。", monthly: "月額", yearly: "年額 · 2か月無料", popular: "人気", billedYearly: "年額請求", compare: "プラン比較", addonTitle: "ホワイトラベル代理店アドオン", addonBody: "製品ブランドを外し、代理店名で提供できます。", ctaFree: "無料で始める", ctaPaid: "プランを選ぶ", vatNote: "表示価格は税抜です。請求時に税番号を収集します。", feature: "機能" },
  auth: { loginTitle: "ワークスペースにログイン", signupTitle: "ワークスペースを作成", email: "メール", password: "パスワード", name: "氏名", workspace: "ワークスペース名", submitLogin: "ログイン", submitSignup: "アカウント作成", demo: "デモワークスペースで続ける", noAccount: "アカウントが必要ですか？", hasAccount: "すでにアカウントがありますか？" },
  app: { overview: "概要", agents: "エージェント", knowledge: "ナレッジ", conversations: "受信箱", leads: "リード", analytics: "分析", widget: "ウィジェット", channels: "チャネル", billing: "請求", settings: "設定", credits: "メッセージクレジット", signOut: "ログアウト", demoBadge: "デモ", newAgent: "新規エージェント", save: "保存", upload: "ソースを追加", export: "データを書き出す", erase: "ワークスペースデータを削除", timezone: "タイムゾーン", residency: "データ所在", vatId: "税番号" },
  widget: { placeholder: "メッセージを入力…", send: "送信", escalate: "担当者に相談", leadTitle: "連絡先を入力", leadName: "名前", leadEmail: "メール", leadSubmit: "送信", sources: "出典", poweredBy: "提供", online: "通常すぐに返信します", close: "閉じる", open: "チャットを開く" },
  cookie: { title: "Cookie設定", body: "必須Cookieで製品を動作させます。分析Cookieは任意です。", accept: "すべて許可", essential: "必須のみ", save: "保存", analytics: "分析", necessary: "必須", privacy: "プライバシーポリシー" },
  legal: { privacyTitle: "プライバシーポリシー", termsTitle: "利用規約", updated: "最終更新" },
  footer: { rights: "無断転載を禁じます。", product: "製品", company: "会社", legal: "法務" },
});

const zh = clone(en, {
  nav: { product: "产品", pricing: "定价", privacy: "隐私", login: "登录", demo: "打开演示工作区", start: "免费开始", language: "语言", currency: "货币" },
  hero: { eyebrow: "可嵌入网站的 AI 支持", title: "回答始终忠实于你的知识库。", subtitle: "用文档、网站和问答训练智能体。嵌入克制、可品牌化的聊天组件。必要时转接人工。", ctaPrimary: "试用实时智能体", ctaSecondary: "查看定价", sandboxTitle: "向示例知识库提问", sandboxHint: "实时检索并附带来源。无需注册。", sandboxPlaceholder: "询问退货、物流或 Atlas Cloud 单点登录…" },
  home: { trusted: "为全球支持、客户成功与代理团队而建。", channelsTitle: "一个智能体，覆盖客户已在使用的渠道。", channelsSubtitle: "网站组件、WhatsApp、Telegram、Slack、Instagram、Shopify、Zendesk 与 MCP。", architectureTitle: "为有据回答而设计的沉静架构。", architectureSubtitle: "接入、检索、引用、计量与升级处理。", ingest: "接入", ingestBody: "文档、网址抓取与问答会变成可排序的片段。", retrieve: "检索", retrieveBody: "FTS 与 TF-IDF 余弦相似度选出真正相关的段落。", ground: "落地", groundBody: "回复附带来源、追问建议、线索收集与人工升级。", trustTitle: "信任、驻留与合规。", trustSubtitle: "GDPR 控制、导出、删除与数据驻留设置。", faqTitle: "嵌入前团队常问的问题。" },
  pricing: { title: "面向全球团队的简洁积分方案。", subtitle: "年付赠送两个月。可用美元、欧元或英镑显示。", monthly: "月付", yearly: "年付 · 赠两个月", popular: "最受欢迎", billedYearly: "按年计费", compare: "对比全部方案", addonTitle: "白标代理附加项", addonBody: "移除产品品牌，以你的代理品牌交付智能体。", ctaFree: "免费开始", ctaPaid: "选择方案", vatNote: "价格不含增值税。结账时可收集税号。", feature: "功能" },
  auth: { loginTitle: "登录工作区", signupTitle: "创建工作区", email: "邮箱", password: "密码", name: "姓名", workspace: "工作区名称", submitLogin: "登录", submitSignup: "创建账户", demo: "使用演示工作区继续", noAccount: "还没有账户？", hasAccount: "已有账户？" },
  app: { overview: "总览", agents: "智能体", knowledge: "知识库", conversations: "收件箱", leads: "线索", analytics: "分析", widget: "组件", channels: "渠道", billing: "账单", settings: "设置", credits: "消息积分", signOut: "退出", demoBadge: "演示工作区", newAgent: "新建智能体", save: "保存", upload: "上传来源", export: "导出数据", erase: "删除工作区数据", timezone: "时区", residency: "数据驻留", vatId: "增值税号 / 税号" },
  widget: { placeholder: "输入消息…", send: "发送", escalate: "转人工", leadTitle: "留下联系方式", leadName: "姓名", leadEmail: "邮箱", leadSubmit: "提交", sources: "来源", poweredBy: "技术支持", online: "通常即时回复", close: "关闭聊天", open: "打开聊天" },
  cookie: { title: "Cookie 偏好", body: "必要 Cookie 用于运行产品。分析 Cookie 为可选。", accept: "全部接受", essential: "仅必要", save: "保存偏好", analytics: "分析", necessary: "必要", privacy: "隐私政策" },
  legal: { privacyTitle: "隐私政策", termsTitle: "服务条款", updated: "最近更新" },
  footer: { rights: "保留所有权利。", product: "产品", company: "公司", legal: "法律" },
});

export const dictionaries: Record<Locale, Dictionary> = { en, es, fr, de, ja, zh };

export const LOCALE_LABELS: Record<Locale, string> = {
  en: "English",
  es: "Español",
  fr: "Français",
  de: "Deutsch",
  ja: "日本語",
  zh: "中文",
};
