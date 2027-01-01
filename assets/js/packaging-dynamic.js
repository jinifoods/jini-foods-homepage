// 포장재 페이지: Supabase에서 자재 목록을 불러와 표시하고, 공용 분리배출 안내 QR코드를 생성합니다.
document.addEventListener("DOMContentLoaded", async () => {
  renderMaterialsList();
  renderRecyclingQr();
});

async function renderMaterialsList() {
  const root = document.querySelector("#packaging-list-public");
  if (!root) return;

  const client = window.supabaseClient;
  const { data: materials, error } = await client
    .from("packaging_materials")
    .select("*")
    .order("created_at", { ascending: true });

  if (error) {
    console.error("포장재 목록을 불러오지 못했습니다", error);
    return;
  }

  if (materials.length === 0) {
    const empty = document.createElement("p");
    empty.className = "placeholder-note";
    empty.textContent = "포장재 정보가 곧 업데이트될 예정입니다.";
    root.appendChild(empty);
    return;
  }

  materials.forEach((item) => {
    const categoryLabel = window.PACKAGING_CATEGORIES[item.category] || item.category;

    const card = document.createElement("div");
    card.className = "packaging-card";

    if (item.image_url) {
      const img = document.createElement("img");
      img.src = item.image_url;
      img.alt = item.name;
      img.className = "packaging-card-img";
      card.appendChild(img);
    }

    const body = document.createElement("div");
    body.className = "packaging-card-body";

    const tag = document.createElement("span");
    tag.className = "tag";
    tag.textContent = categoryLabel;
    body.appendChild(tag);

    const title = document.createElement("h3");
    title.textContent = item.name;
    body.appendChild(title);

    const specList = document.createElement("dl");
    specList.className = "packaging-spec-list";
    const specs = [
      ["사이즈", item.size],
      ["무게", item.weight],
      ["재질", item.material_spec],
    ];
    specs.forEach(([label, value]) => {
      if (!value) return;
      const dt = document.createElement("dt");
      dt.textContent = label;
      const dd = document.createElement("dd");
      dd.textContent = value;
      specList.appendChild(dt);
      specList.appendChild(dd);
    });
    body.appendChild(specList);

    if (item.description) {
      const desc = document.createElement("p");
      desc.textContent = item.description;
      body.appendChild(desc);
    }

    card.appendChild(body);
    root.appendChild(card);
  });
}

function renderRecyclingQr() {
  const qrWrap = document.querySelector("#packaging-recycling-qr");
  if (!qrWrap) return;

  const recyclingUrl = `${window.location.origin}/recycling.html`;

  const qr = qrcode(0, "M");
  qr.addData(recyclingUrl);
  qr.make();

  const qrImg = document.createElement("img");
  qrImg.src = qr.createDataURL(8, 4);
  qrImg.alt = "분리배출 안내 QR코드";
  qrWrap.appendChild(qrImg);

  const qrCaption = document.createElement("span");
  qrCaption.textContent = "분리배출 안내 QR";
  qrWrap.appendChild(qrCaption);

  const downloadLink = document.createElement("a");
  downloadLink.href = qrImg.src;
  downloadLink.download = "jini-kimchi-recycling-qr.png";
  downloadLink.className = "btn btn-secondary packaging-qr-download";
  downloadLink.textContent = "QR 다운로드 (PNG)";
  qrWrap.appendChild(downloadLink);

  const svgString = qr.createSvgTag({ cellSize: 8, margin: 4 });
  const svgBlob = new Blob([svgString], { type: "image/svg+xml" });
  const svgDownloadLink = document.createElement("a");
  svgDownloadLink.href = URL.createObjectURL(svgBlob);
  svgDownloadLink.download = "jini-kimchi-recycling-qr.svg";
  svgDownloadLink.className = "btn btn-secondary packaging-qr-download";
  svgDownloadLink.textContent = "QR 다운로드 (SVG, 인쇄/라벨용)";
  qrWrap.appendChild(svgDownloadLink);

  const visitLink = document.createElement("a");
  visitLink.href = "recycling.html";
  visitLink.className = "btn packaging-qr-download";
  visitLink.textContent = "분리배출 안내 바로가기";
  qrWrap.appendChild(visitLink);
}
