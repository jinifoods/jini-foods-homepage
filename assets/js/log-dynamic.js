// 진출로그 페이지: Supabase에서 국가 현황과 게시글을 불러와 화면에 동적으로 표시합니다.
document.addEventListener("DOMContentLoaded", async () => {
  const markersRoot = document.querySelector("#log-map-markers");
  const timelineRoot = document.querySelector("#log-timeline");
  if (!markersRoot && !timelineRoot) return;

  const client = window.supabaseClient;

  if (markersRoot) {
    const { data: countries, error } = await client
      .from("countries")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      console.error("국가 현황을 불러오지 못했습니다", error);
    } else {
      countries.forEach((row) => {
        const info = window.JINI_COUNTRY_BY_CODE[row.country_code];
        if (!info) return;
        const statusLabel = window.STATUS_LABELS[row.status] || row.status;
        const markerImg = window.STATUS_MARKER_IMG[row.status];

        const pin = document.createElement("div");
        pin.className = "log-map-pin";
        pin.style.left = info.left + "%";
        pin.style.top = info.top + "%";

        const label = document.createElement("span");
        label.className = "log-map-pin-label";
        label.innerHTML = `${info.ko}<span class="label-en">${info.en}</span>`;
        pin.appendChild(label);

        const iconWrap = document.createElement("span");
        iconWrap.className = `log-map-pin-icon status-${row.status}`;

        const img = document.createElement("img");
        img.src = markerImg;
        img.alt = `${statusLabel}: ${info.ko} (${info.en})`;
        img.title = `${statusLabel}: ${info.ko} (${info.en})`;
        iconWrap.appendChild(img);
        pin.appendChild(iconWrap);

        markersRoot.appendChild(pin);
      });
    }
  }

  if (timelineRoot) {
    const { data: posts, error } = await client
      .from("posts")
      .select("*")
      .order("published_on", { ascending: false });

    if (error) {
      console.error("게시글을 불러오지 못했습니다", error);
    } else if (posts.length === 0) {
      const empty = document.createElement("p");
      empty.className = "log-more";
      empty.textContent = "곧 진출 로그가 업데이트될 예정입니다.";
      timelineRoot.appendChild(empty);
    } else {
      posts.forEach((post) => {
        const country = window.JINI_COUNTRY_BY_CODE[post.country_code];
        const countryName = country ? country.ko : "";
        const countryNameEn = country ? country.en : "";
        const categoryLabel = window.CATEGORY_LABELS[post.category] || post.category;
        const date = new Date(post.published_on);
        const dateLabel = `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(date.getDate()).padStart(2, "0")}`;

        const article = document.createElement("article");
        article.className = "log-entry";
        article.dataset.stage = post.category;

        const card = document.createElement("div");
        card.className = "log-card";

        const meta = document.createElement("div");
        meta.className = "log-meta";
        meta.innerHTML = `
          <span class="log-date">${dateLabel}</span>
          <span class="log-country">${countryName}${countryNameEn ? ` <span class="country-en">${countryNameEn}</span>` : ""}</span>
          <span class="stage-badge">${categoryLabel}</span>
        `;
        card.appendChild(meta);

        const title = document.createElement("h3");
        title.textContent = post.title;
        if (post.title_en) {
          const titleEn = document.createElement("span");
          titleEn.className = "label-en";
          titleEn.textContent = post.title_en;
          title.appendChild(titleEn);
        }
        card.appendChild(title);

        const body = document.createElement("p");
        body.textContent = post.body;
        card.appendChild(body);

        if (post.body_en) {
          const bodyEn = document.createElement("p");
          bodyEn.className = "body-en";
          bodyEn.textContent = post.body_en;
          card.appendChild(bodyEn);
        }

        if (post.image_urls && post.image_urls.length > 0) {
          const media = document.createElement("div");
          media.className = "log-media";
          post.image_urls.forEach((url) => {
            const box = document.createElement("div");
            box.className = "media-box";
            const img = document.createElement("img");
            img.src = url;
            img.alt = post.title;
            img.loading = "lazy";
            box.appendChild(img);
            media.appendChild(box);
          });
          card.appendChild(media);
        }

        article.appendChild(card);
        timelineRoot.appendChild(article);
      });
    }

    // 게시글이 비동기로 추가되므로, 필터 버튼을 다시 연결합니다 (main.js의 초기 바인딩을 대체)
    const filterButtons = document.querySelectorAll(".filter-btn");
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        const stage = btn.dataset.stage;
        document.querySelectorAll(".log-entry").forEach((entry) => {
          entry.hidden = !(stage === "all" || entry.dataset.stage === stage);
        });
      });
    });
  }
});
