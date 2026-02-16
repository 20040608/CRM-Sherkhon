const contactsListEl = document.getElementById("contacts-list");
const contactsInfoEl = document.getElementById("contacts-info");
const formEl = document.getElementById("contact-form");
const refreshBtnEl = document.getElementById("refresh-btn");
const systemStatusEl = document.getElementById("system-status");
const searchInputEl = document.getElementById("search-input");
const statusFilterEl = document.getElementById("status-filter");
const prevPageBtnEl = document.getElementById("prev-page-btn");
const nextPageBtnEl = document.getElementById("next-page-btn");
const pageIndicatorEl = document.getElementById("page-indicator");
const toastEl = document.getElementById("toast");
const formTitleEl = document.getElementById("form-title");
const submitBtnEl = document.getElementById("submit-btn");
const cancelEditBtnEl = document.getElementById("cancel-edit-btn");

const state = {
  contacts: [],
  limit: 6,
  offset: 0,
  total: 0,
  query: "",
  status: "",
  editingId: null,
};

let toastTimer = null;
let searchTimer = null;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function showToast(message, type = "ok") {
  if (toastTimer) {
    window.clearTimeout(toastTimer);
  }

  toastEl.textContent = message;
  toastEl.classList.remove("ok", "error", "show");
  toastEl.classList.add(type, "show");

  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2400);
}

function setEditMode(contact) {
  state.editingId = contact.id;
  formEl.elements.full_name.value = contact.full_name || "";
  formEl.elements.email.value = contact.email || "";
  formEl.elements.phone.value = contact.phone || "";
  formEl.elements.company.value = contact.company || "";
  formEl.elements.status.value = contact.status || "lead";
  formTitleEl.textContent = `Kontaktni tahrirlash (#${contact.id})`;
  submitBtnEl.textContent = "Yangilash";
  cancelEditBtnEl.style.display = "inline-flex";
}

function resetFormMode() {
  state.editingId = null;
  formEl.reset();
  formEl.elements.status.value = "lead";
  formTitleEl.textContent = "Yangi kontakt";
  submitBtnEl.textContent = "Saqlash";
  cancelEditBtnEl.style.display = "none";
}

function buildListUrl() {
  const params = new URLSearchParams();
  params.set("limit", String(state.limit));
  params.set("offset", String(state.offset));

  if (state.query) {
    params.set("q", state.query);
  }

  if (state.status) {
    params.set("status", state.status);
  }

  return `/api/contacts?${params.toString()}`;
}

function renderContacts(contacts) {
  if (!contacts.length) {
    contactsListEl.innerHTML =
      '<div class="contact-card">Hozircha kontaktlar topilmadi.</div>';
    return;
  }

  contactsListEl.innerHTML = contacts
    .map((item) => {
      const createdAt = new Date(item.created_at).toLocaleString("uz-UZ");

      return `
        <article class="contact-card">
          <div class="contact-row">
            <span class="contact-name">${escapeHtml(item.full_name)}</span>
            <span class="pill">${escapeHtml(item.status)}</span>
          </div>
          <div class="contact-meta">${escapeHtml(item.email)}</div>
          <div class="contact-row contact-meta">
            <span>${escapeHtml(item.phone || "-")}</span>
            <span>${escapeHtml(item.company || "-")}</span>
          </div>
          <div class="contact-meta">Yaratilgan: ${createdAt}</div>
          <div class="contact-actions">
            <button class="action-btn" data-action="edit" data-id="${item.id}" type="button">
              Tahrirlash
            </button>
            <button class="action-btn delete" data-action="delete" data-id="${item.id}" type="button">
              O'chirish
            </button>
          </div>
        </article>
      `;
    })
    .join("");
}

function updateListMeta() {
  const page = Math.floor(state.offset / state.limit) + 1;
  const pageCount = Math.max(1, Math.ceil(state.total / state.limit));
  contactsInfoEl.textContent = `${state.total} ta kontakt topildi`;
  pageIndicatorEl.textContent = `${page}/${pageCount}-bet`;
  prevPageBtnEl.disabled = state.offset === 0;
  nextPageBtnEl.disabled = state.offset + state.contacts.length >= state.total;
}

async function loadSystemStatus() {
  try {
    const response = await fetch("/api/health");
    if (!response.ok) {
      throw new Error("health failed");
    }

    systemStatusEl.textContent = "Server va DB: ulandi";
    systemStatusEl.classList.add("status-ok");
    systemStatusEl.classList.remove("status-error");
  } catch (_error) {
    systemStatusEl.textContent = "Server ishlayapti, DB bilan muammo bor";
    systemStatusEl.classList.add("status-error");
    systemStatusEl.classList.remove("status-ok");
  }
}

async function loadContacts() {
  contactsInfoEl.textContent = "Yuklanmoqda...";

  try {
    const response = await fetch(buildListUrl());
    if (!response.ok) {
      throw new Error("list request failed");
    }

    const body = await response.json();
    const contacts = Array.isArray(body) ? body : body.data || [];
    const total = Array.isArray(body)
      ? contacts.length
      : Number(body.meta?.total || 0);

    state.contacts = contacts;
    state.total = total;
    renderContacts(contacts);
    updateListMeta();
  } catch (_error) {
    contactsInfoEl.textContent = "Kontaktlar olinmadi";
    contactsListEl.innerHTML =
      '<div class="contact-card">API yoki DB ulanishini tekshiring.</div>';
    pageIndicatorEl.textContent = "-";
    prevPageBtnEl.disabled = true;
    nextPageBtnEl.disabled = true;
  }
}

async function requestContactById(id) {
  const response = await fetch(`/api/contacts/${id}`);
  if (!response.ok) {
    throw new Error("Kontakt topilmadi");
  }
  return response.json();
}

async function submitContact(payload) {
  if (state.editingId) {
    const response = await fetch(`/api/contacts/${state.editingId}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(errorBody.message || "Yangilashda xato");
    }

    return response.json();
  }

  const response = await fetch("/api/contacts", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "Saqlashda xato");
  }

  return response.json();
}

async function deleteContact(id) {
  const response = await fetch(`/api/contacts/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "O'chirishda xato");
  }
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  const formData = new FormData(formEl);
  const selectedStatus = String(formData.get("status") || "").trim();

  const payload = {
    full_name: String(formData.get("full_name") || "").trim(),
    email: String(formData.get("email") || "").trim(),
    phone: String(formData.get("phone") || "").trim(),
    company: String(formData.get("company") || "").trim(),
  };

  if (selectedStatus) {
    payload.status = selectedStatus;
  }

  if (!state.editingId && !payload.status) {
    payload.status = "lead";
  }

  try {
    await submitContact(payload);
    const actionText = state.editingId ? "Kontakt yangilandi" : "Kontakt qo'shildi";
    resetFormMode();
    state.offset = 0;
    await loadContacts();
    showToast(actionText, "ok");
  } catch (error) {
    showToast(error.message, "error");
  }
});

cancelEditBtnEl.addEventListener("click", () => {
  resetFormMode();
});

contactsListEl.addEventListener("click", async (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) {
    return;
  }

  const action = target.getAttribute("data-action");
  const id = Number.parseInt(target.getAttribute("data-id"), 10);

  if (!Number.isInteger(id)) {
    showToast("Kontakt identifikatori noto'g'ri", "error");
    return;
  }

  if (action === "edit") {
    try {
      const contact = await requestContactById(id);
      setEditMode(contact);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      showToast(error.message, "error");
    }
    return;
  }

  if (action === "delete") {
    const confirmed = window.confirm("Kontaktni o'chirishni tasdiqlaysizmi?");
    if (!confirmed) {
      return;
    }

    try {
      await deleteContact(id);

      if (state.contacts.length === 1 && state.offset >= state.limit) {
        state.offset -= state.limit;
      }

      if (state.editingId === id) {
        resetFormMode();
      }

      await loadContacts();
      showToast("Kontakt o'chirildi", "ok");
    } catch (error) {
      showToast(error.message, "error");
    }
  }
});

searchInputEl.addEventListener("input", () => {
  if (searchTimer) {
    window.clearTimeout(searchTimer);
  }

  searchTimer = window.setTimeout(() => {
    state.query = searchInputEl.value.trim();
    state.offset = 0;
    loadContacts();
  }, 320);
});

statusFilterEl.addEventListener("change", () => {
  state.status = statusFilterEl.value;
  state.offset = 0;
  loadContacts();
});

refreshBtnEl.addEventListener("click", () => {
  loadSystemStatus();
  loadContacts();
});

prevPageBtnEl.addEventListener("click", () => {
  if (state.offset === 0) {
    return;
  }

  state.offset = Math.max(0, state.offset - state.limit);
  loadContacts();
});

nextPageBtnEl.addEventListener("click", () => {
  if (state.offset + state.contacts.length >= state.total) {
    return;
  }

  state.offset += state.limit;
  loadContacts();
});

resetFormMode();
loadSystemStatus();
loadContacts();
