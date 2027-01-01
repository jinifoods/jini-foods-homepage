// recycling.html 렌더링: 언어를 먼저 선택하게 한 뒤, 선택된 언어와 (있다면) URL의 ?category= 값에 맞춰
// 분리배출 안내를 표시합니다. ?category=가 없으면(포장재 페이지의 공용 QR로 들어온 경우) 모든 재질 분류를 보여줍니다.
(function () {
  const params = new URLSearchParams(window.location.search);
  const category = params.get("category");

  const gateSection = document.querySelector("#recycling-lang-gate");
  const contentSection = document.querySelector("#recycling-content");
  const gateGrid = document.querySelector("#recycling-gate-grid");
  const langSelect = document.querySelector("#recycling-lang-select");

  window.RECYCLING_LANGUAGES.forEach((lang) => {
    const opt = document.createElement("option");
    opt.value = lang.code;
    opt.textContent = lang.label;
    langSelect.appendChild(opt);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "recycling-gate-btn";
    btn.textContent = lang.label;
    btn.addEventListener("click", () => chooseLanguage(lang.code));
    gateGrid.appendChild(btn);
  });

  function chooseLanguage(lang) {
    localStorage.setItem("recyclingLang", lang);
    langSelect.value = lang;
    render(lang);
    gateSection.hidden = true;
    contentSection.hidden = false;
    window.scrollTo(0, 0);
  }

  function render(lang) {
    const ui = window.RECYCLING_UI[lang] || window.RECYCLING_UI.ko;
    const isRtl = window.RECYCLING_RTL_LANGS.includes(lang);

    document.documentElement.lang = lang;
    document.documentElement.dir = isRtl ? "rtl" : "ltr";

    document.querySelector("#page-title").textContent = `${ui.title} · Jini Kimchi`;
    document.querySelector("#recycling-lang-label").textContent = ui.selectLanguage;
    document.querySelector("#recycling-title").textContent = ui.title;
    document.querySelector("#recycling-overview-heading").textContent = ui.overviewHeading;
    document.querySelector("#recycling-system-heading").textContent = ui.systemHeading;
    document.querySelector("#recycling-system-note").textContent = window.RECYCLING_COUNTRY_NOTES[lang] || window.RECYCLING_COUNTRY_NOTES.en;
    document.querySelector("#recycling-disclaimer").textContent = ui.disclaimer;
    document.querySelector("#recycling-visit-text").textContent = ui.visitText;
    document.querySelector("#recycling-back-link").textContent = ui.back;

    const categoryEyebrow = document.querySelector("#recycling-category-eyebrow");
    if (category) {
      const categoryName = (window.RECYCLING_CATEGORY_NAMES[category] || {})[lang]
        || (window.RECYCLING_CATEGORY_NAMES.other || {})[lang] || category;
      categoryEyebrow.textContent = categoryName;
      categoryEyebrow.hidden = false;
    } else {
      categoryEyebrow.hidden = true;
    }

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

    const categoriesToShow = category
      ? [category]
      : Object.keys(window.RECYCLING_CATEGORY_STEPS);

    const container = document.querySelector("#recycling-categories-container");
    container.innerHTML = "";
    categoriesToShow.forEach((cat) => {
      const categoryName = (window.RECYCLING_CATEGORY_NAMES[cat] || {})[lang]
        || (window.RECYCLING_CATEGORY_NAMES.other || {})[lang] || cat;

      const heading = document.createElement("h2");
      heading.className = "recycling-subheading";
      heading.textContent = categoriesToShow.length > 1
        ? categoryName
        : `${categoryName} — ${ui.stepsHeading}`;
      container.appendChild(heading);

      const list = document.createElement("ol");
      list.className = "recycling-steps-list";
      const phraseKeys = window.RECYCLING_CATEGORY_STEPS[cat] || window.RECYCLING_CATEGORY_STEPS.other;
      phraseKeys.forEach((key) => {
        const li = document.createElement("li");
        const phrase = window.RECYCLING_PHRASES[key];
        li.textContent = (phrase && (phrase[lang] || phrase.en)) || "";
        list.appendChild(li);
      });
      container.appendChild(list);
    });
  }

  langSelect.addEventListener("change", () => {
    localStorage.setItem("recyclingLang", langSelect.value);
    render(langSelect.value);
  });

  const saved = localStorage.getItem("recyclingLang");
  if (saved && window.RECYCLING_UI[saved]) {
    chooseLanguage(saved);
  }
})();
