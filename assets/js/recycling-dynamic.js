// recycling.html 렌더링: URL의 ?category= 값과 선택된 언어에 맞춰 분리배출 안내를 표시합니다.
(function () {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category") || "other";

  const langSelect = document.querySelector("#recycling-lang-select");
  window.RECYCLING_LANGUAGES.forEach((lang) => {
    const opt = document.createElement("option");
    opt.value = lang.code;
    opt.textContent = lang.label;
    langSelect.appendChild(opt);
  });

  function detectDefaultLang() {
    const saved = localStorage.getItem("recyclingLang");
    if (saved && window.RECYCLING_UI[saved]) return saved;
    const browserLang = (navigator.language || "ko").slice(0, 2);
    if (window.RECYCLING_UI[browserLang]) return browserLang;
    return "ko";
  }

  function render(lang) {
    const ui = window.RECYCLING_UI[lang] || window.RECYCLING_UI.ko;
    const categoryName = (window.RECYCLING_CATEGORY_NAMES[category] || {})[lang]
      || (window.RECYCLING_CATEGORY_NAMES.other || {})[lang] || category;
    const isRtl = window.RECYCLING_RTL_LANGS.includes(lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";

    document.querySelector("#page-title").textContent = `${ui.title} · Jini Kimchi`;
    document.querySelector("#recycling-lang-label").textContent = ui.selectLanguage;
    document.querySelector("#recycling-category-eyebrow").textContent = categoryName;
    document.querySelector("#recycling-title").textContent = ui.title;
    document.querySelector("#recycling-overview-heading").textContent = ui.overviewHeading;
    document.querySelector("#recycling-steps-heading").textContent = `${categoryName} — ${ui.stepsHeading}`;
    document.querySelector("#recycling-system-heading").textContent = ui.systemHeading;
    document.querySelector("#recycling-system-note").textContent = window.RECYCLING_COUNTRY_NOTES[lang] || window.RECYCLING_COUNTRY_NOTES.en;
    document.querySelector("#recycling-disclaimer").textContent = ui.disclaimer;
    document.querySelector("#recycling-visit-text").textContent = ui.visitText;
    document.querySelector("#recycling-back-link").textContent = ui.back;

    const overviewGrid = document.querySelector("#recycling-overview-grid");
    overviewGrid.innerHTML = "";
    window.RECYCLING_OVERVIEW_STEPS.forEach((step, i) => {
      const card = document.createElement("div");
      card.className = "recycling-overview-card";
      card.innerHTML = `
        <span class="recycling-overview-num">${i + 1}</span>
        <img src="${step.img}" alt="${step.text[lang] || step.text.en}" loading="lazy" />
        <p>${step.text[lang] || step.text.en}</p>
      `;
      overviewGrid.appendChild(card);
    });

    const stepsList = document.querySelector("#recycling-steps-list");
    stepsList.innerHTML = "";
    const phraseKeys = window.RECYCLING_CATEGORY_STEPS[category] || window.RECYCLING_CATEGORY_STEPS.other;
    phraseKeys.forEach((key) => {
      const li = document.createElement("li");
      const phrase = window.RECYCLING_PHRASES[key];
      li.textContent = (phrase && (phrase[lang] || phrase.en)) || "";
      stepsList.appendChild(li);
    });
  }

  const initialLang = detectDefaultLang();
  langSelect.value = initialLang;
  render(initialLang);

  langSelect.addEventListener("change", () => {
    localStorage.setItem("recyclingLang", langSelect.value);
    render(langSelect.value);
  });
})();
