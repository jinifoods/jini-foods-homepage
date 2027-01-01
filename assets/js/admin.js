const client = window.supabaseClient;

const loginSection = document.querySelector("#login-section");
const adminSection = document.querySelector("#admin-section");
const loginForm = document.querySelector("#login-form");
const loginStatus = document.querySelector("#login-status");
const logoutBtn = document.querySelector("#logout-btn");

const countrySelect = document.querySelector("#country-select");
const postCountrySelect = document.querySelector("#post-country");
const countryForm = document.querySelector("#country-form");
const countryStatusMsg = document.querySelector("#country-status");
const countryList = document.querySelector("#country-list");

const postForm = document.querySelector("#post-form");
const postStatusMsg = document.querySelector("#post-status");
const postList = document.querySelector("#post-list");
const postEditId = document.querySelector("#post-edit-id");
const postSubmitBtn = document.querySelector("#post-submit-btn");
const postCancelBtn = document.querySelector("#post-cancel-btn");
const postDateInput = document.querySelector("#post-date");

function populateCountrySelects() {
  window.JINI_COUNTRIES.forEach((c) => {
    const flag = window.countryFlagEmoji(c.code);
    const opt1 = document.createElement("option");
    opt1.value = c.code;
    opt1.textContent = `${flag} ${c.ko}`;
    countrySelect.appendChild(opt1);

    const opt2 = opt1.cloneNode(true);
    postCountrySelect.appendChild(opt2);
  });
}

async function refreshAuthUI() {
  const { data } = await client.auth.getSession();
  if (data.session) {
    loginSection.hidden = true;
    adminSection.hidden = false;
    loadCountries();
    loadPosts();
    loadPackaging();
  } else {
    loginSection.hidden = false;
    adminSection.hidden = true;
  }
}

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginStatus.textContent = "로그인 중...";
  const email = document.querySelector("#login-email").value;
  const password = document.querySelector("#login-password").value;
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) {
    loginStatus.textContent = "로그인 실패: " + error.message;
  } else {
    loginStatus.textContent = "";
    refreshAuthUI();
  }
});

logoutBtn.addEventListener("click", async () => {
  await client.auth.signOut();
  refreshAuthUI();
});

// ---------- 국가 현황 ----------

async function loadCountries() {
  const { data, error } = await client
    .from("countries")
    .select("*")
    .order("created_at", { ascending: true });

  countryList.innerHTML = "";
  if (error) {
    countryList.textContent = "불러오기 실패: " + error.message;
    return;
  }

  data.forEach((row) => {
    const info = window.JINI_COUNTRY_BY_CODE[row.country_code];
    const flag = info ? window.countryFlagEmoji(info.code) : "";
    const name = info ? info.ko : row.country_code;

    const item = document.createElement("div");
    item.className = "admin-list-item";

    const label = document.createElement("span");
    label.textContent = `${flag} ${name}`;
    item.appendChild(label);

    const statusSel = document.createElement("select");
    Object.entries(window.STATUS_LABELS).forEach(([value, text]) => {
      const opt = document.createElement("option");
      opt.value = value;
      opt.textContent = text;
      if (value === row.status) opt.selected = true;
      statusSel.appendChild(opt);
    });
    statusSel.addEventListener("change", async () => {
      await client
        .from("countries")
        .update({ status: statusSel.value, updated_at: new Date().toISOString() })
        .eq("id", row.id);
    });
    item.appendChild(statusSel);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", async () => {
      if (!confirm(`${name} 항목을 삭제하시겠습니까?`)) return;
      await client.from("countries").delete().eq("id", row.id);
      loadCountries();
    });
    item.appendChild(delBtn);

    countryList.appendChild(item);
  });
}

countryForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  countryStatusMsg.textContent = "저장 중...";
  const { error } = await client.from("countries").insert({
    country_code: countrySelect.value,
    status: document.querySelector("#status-select").value,
  });
  countryStatusMsg.textContent = error ? "실패: " + error.message : "추가되었습니다";
  if (!error) loadCountries();
});

// ---------- 게시글 ----------

function resetPostForm() {
  postForm.reset();
  postEditId.value = "";
  postSubmitBtn.textContent = "게시글 등록";
  postCancelBtn.hidden = true;
  postDateInput.value = new Date().toISOString().slice(0, 10);
}

postCancelBtn.addEventListener("click", resetPostForm);

async function loadPosts() {
  const { data, error } = await client
    .from("posts")
    .select("*")
    .order("published_on", { ascending: false });

  postList.innerHTML = "";
  if (error) {
    postList.textContent = "불러오기 실패: " + error.message;
    return;
  }

  data.forEach((post) => {
    const info = window.JINI_COUNTRY_BY_CODE[post.country_code];
    const flag = info ? window.countryFlagEmoji(info.code) : "";
    const name = info ? info.ko : "";
    const categoryLabel = window.CATEGORY_LABELS[post.category] || post.category;

    const item = document.createElement("div");
    item.className = "admin-list-item admin-list-item-post";

    const summary = document.createElement("div");
    summary.innerHTML = `<strong>[${categoryLabel}] ${post.title}</strong><br>${flag} ${name} · ${post.published_on}`;
    item.appendChild(summary);

    const actions = document.createElement("div");

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn";
    editBtn.textContent = "수정";
    editBtn.addEventListener("click", () => {
      postEditId.value = post.id;
      document.querySelector("#post-category").value = post.category;
      postCountrySelect.value = post.country_code || "";
      postDateInput.value = post.published_on;
      document.querySelector("#post-title").value = post.title;
      document.querySelector("#post-body").value = post.body;
      document.querySelector("#post-title-en").value = post.title_en || "";
      document.querySelector("#post-body-en").value = post.body_en || "";
      postSubmitBtn.textContent = "수정 완료";
      postCancelBtn.hidden = false;
      window.scrollTo({ top: postForm.offsetTop - 80, behavior: "smooth" });
    });
    actions.appendChild(editBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", async () => {
      if (!confirm("이 게시글을 삭제하시겠습니까?")) return;
      await client.from("posts").delete().eq("id", post.id);
      loadPosts();
    });
    actions.appendChild(delBtn);

    item.appendChild(actions);
    postList.appendChild(item);
  });
}

async function uploadImages(files, bucket = "log-images") {
  const urls = [];
  for (const file of files) {
    const path = `${Date.now()}-${Math.random().toString(36).slice(2)}-${file.name}`;
    const { error } = await client.storage.from(bucket).upload(path, file);
    if (error) throw error;
    const { data } = client.storage.from(bucket).getPublicUrl(path);
    urls.push(data.publicUrl);
  }
  return urls;
}

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  postStatusMsg.textContent = "저장 중...";

  try {
    const files = document.querySelector("#post-images").files;
    const newImageUrls = files.length > 0 ? await uploadImages(files) : [];

    const editId = postEditId.value;
    const payload = {
      category: document.querySelector("#post-category").value,
      country_code: postCountrySelect.value || null,
      published_on: postDateInput.value,
      title: document.querySelector("#post-title").value,
      body: document.querySelector("#post-body").value,
      title_en: document.querySelector("#post-title-en").value || null,
      body_en: document.querySelector("#post-body-en").value || null,
    };

    if (editId) {
      if (newImageUrls.length > 0) {
        const { data: existing } = await client
          .from("posts")
          .select("image_urls")
          .eq("id", editId)
          .single();
        payload.image_urls = [...(existing?.image_urls || []), ...newImageUrls];
      }
      const { error } = await client.from("posts").update(payload).eq("id", editId);
      if (error) throw error;
    } else {
      payload.image_urls = newImageUrls;
      const { error } = await client.from("posts").insert(payload);
      if (error) throw error;
    }

    postStatusMsg.textContent = "저장되었습니다";
    resetPostForm();
    loadPosts();
  } catch (error) {
    postStatusMsg.textContent = "실패: " + error.message;
  }
});

// ---------- 포장재 ----------

const packagingForm = document.querySelector("#packaging-form");
const packagingStatusMsg = document.querySelector("#packaging-status");
const packagingList = document.querySelector("#packaging-list");
const packagingEditId = document.querySelector("#packaging-edit-id");
const packagingSubmitBtn = document.querySelector("#packaging-submit-btn");
const packagingCancelBtn = document.querySelector("#packaging-cancel-btn");
const packagingCategorySelect = document.querySelector("#packaging-category");

function populatePackagingCategorySelect() {
  Object.entries(window.PACKAGING_CATEGORIES).forEach(([value, label]) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = label;
    packagingCategorySelect.appendChild(opt);
  });
}

function resetPackagingForm() {
  packagingForm.reset();
  packagingEditId.value = "";
  packagingSubmitBtn.textContent = "자재 추가";
  packagingCancelBtn.hidden = true;
}

packagingCancelBtn.addEventListener("click", resetPackagingForm);

async function loadPackaging() {
  const { data, error } = await client
    .from("packaging_materials")
    .select("*")
    .order("created_at", { ascending: true });

  packagingList.innerHTML = "";
  if (error) {
    packagingList.textContent = "불러오기 실패: " + error.message;
    return;
  }

  data.forEach((item) => {
    const categoryLabel = window.PACKAGING_CATEGORIES[item.category] || item.category;

    const listItem = document.createElement("div");
    listItem.className = "admin-list-item admin-list-item-post";

    const summary = document.createElement("div");
    summary.innerHTML = `<strong>[${categoryLabel}] ${item.name}</strong><br>${item.size || ""} ${item.weight ? "· " + item.weight : ""}`;
    listItem.appendChild(summary);

    const actions = document.createElement("div");

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn";
    editBtn.textContent = "수정";
    editBtn.addEventListener("click", () => {
      packagingEditId.value = item.id;
      packagingCategorySelect.value = item.category;
      document.querySelector("#packaging-name").value = item.name;
      document.querySelector("#packaging-size").value = item.size || "";
      document.querySelector("#packaging-weight").value = item.weight || "";
      document.querySelector("#packaging-material-spec").value = item.material_spec || "";
      document.querySelector("#packaging-description").value = item.description || "";
      packagingSubmitBtn.textContent = "수정 완료";
      packagingCancelBtn.hidden = false;
      window.scrollTo({ top: packagingForm.offsetTop - 80, behavior: "smooth" });
    });
    actions.appendChild(editBtn);

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn";
    delBtn.textContent = "삭제";
    delBtn.addEventListener("click", async () => {
      if (!confirm(`${item.name} 항목을 삭제하시겠습니까?`)) return;
      await client.from("packaging_materials").delete().eq("id", item.id);
      loadPackaging();
    });
    actions.appendChild(delBtn);

    listItem.appendChild(actions);
    packagingList.appendChild(listItem);
  });
}

packagingForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  packagingStatusMsg.textContent = "저장 중...";

  try {
    const files = document.querySelector("#packaging-image").files;
    const newImageUrls = files.length > 0 ? await uploadImages(files, "packaging-images") : [];

    const editId = packagingEditId.value;
    const payload = {
      category: packagingCategorySelect.value,
      name: document.querySelector("#packaging-name").value,
      size: document.querySelector("#packaging-size").value || null,
      weight: document.querySelector("#packaging-weight").value || null,
      material_spec: document.querySelector("#packaging-material-spec").value || null,
      description: document.querySelector("#packaging-description").value || null,
    };

    if (newImageUrls.length > 0) {
      payload.image_url = newImageUrls[0];
    }

    if (editId) {
      const { error } = await client.from("packaging_materials").update(payload).eq("id", editId);
      if (error) throw error;
    } else {
      const { error } = await client.from("packaging_materials").insert(payload);
      if (error) throw error;
    }

    packagingStatusMsg.textContent = "저장되었습니다";
    resetPackagingForm();
    loadPackaging();
  } catch (error) {
    packagingStatusMsg.textContent = "실패: " + error.message;
  }
});

populateCountrySelects();
populatePackagingCategorySelect();
resetPostForm();
resetPackagingForm();
refreshAuthUI();
