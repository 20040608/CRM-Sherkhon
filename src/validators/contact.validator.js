const HttpError = require("../errors/http-error");

const ALLOWED_STATUSES = ["lead", "prospect", "customer", "inactive"];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeText(value) {
  if (value === undefined || value === null) {
    return null;
  }

  const text = String(value).trim();
  return text.length ? text : null;
}

function parseId(value) {
  const id = Number.parseInt(value, 10);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, "id noto'g'ri formatda");
  }
  return id;
}

function parseListQuery(query) {
  const q = normalizeText(query.q);
  const statusInput = normalizeText(query.status);
  const status = statusInput ? statusInput.toLowerCase() : null;
  const limit = query.limit ? Number.parseInt(query.limit, 10) : 20;
  const offset = query.offset ? Number.parseInt(query.offset, 10) : 0;

  if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
    throw new HttpError(400, "limit 1 dan 100 gacha bo'lishi kerak");
  }

  if (!Number.isInteger(offset) || offset < 0) {
    throw new HttpError(400, "offset 0 yoki undan katta bo'lishi kerak");
  }

  if (status && !ALLOWED_STATUSES.includes(status)) {
    throw new HttpError(400, "status noto'g'ri");
  }

  return { q, status, limit, offset };
}

function validateCreatePayload(body) {
  const fullName = normalizeText(body.full_name);
  const emailInput = normalizeText(body.email);
  const email = emailInput ? emailInput.toLowerCase() : null;
  const phone = normalizeText(body.phone);
  const company = normalizeText(body.company);
  const statusInput = normalizeText(body.status);
  const status = statusInput ? statusInput.toLowerCase() : "lead";

  if (!fullName) {
    throw new HttpError(400, "full_name majburiy");
  }

  if (!email) {
    throw new HttpError(400, "email majburiy");
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new HttpError(400, "email noto'g'ri formatda");
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    throw new HttpError(400, "status noto'g'ri");
  }

  return { fullName, email, phone, company, status };
}

function validateUpdatePayload(body) {
  const payload = {};

  if (Object.prototype.hasOwnProperty.call(body, "full_name")) {
    const fullName = normalizeText(body.full_name);
    if (!fullName) {
      throw new HttpError(400, "full_name bo'sh bo'lishi mumkin emas");
    }
    payload.fullName = fullName;
  }

  if (Object.prototype.hasOwnProperty.call(body, "email")) {
    const emailInput = normalizeText(body.email);
    const email = emailInput ? emailInput.toLowerCase() : null;
    if (!email) {
      throw new HttpError(400, "email bo'sh bo'lishi mumkin emas");
    }

    if (!EMAIL_REGEX.test(email)) {
      throw new HttpError(400, "email noto'g'ri formatda");
    }

    payload.email = email;
  }

  if (Object.prototype.hasOwnProperty.call(body, "phone")) {
    payload.phone = normalizeText(body.phone);
  }

  if (Object.prototype.hasOwnProperty.call(body, "company")) {
    payload.company = normalizeText(body.company);
  }

  if (Object.prototype.hasOwnProperty.call(body, "status")) {
    const statusInput = normalizeText(body.status);
    const status = statusInput ? statusInput.toLowerCase() : null;
    if (!status || !ALLOWED_STATUSES.includes(status)) {
      throw new HttpError(400, "status noto'g'ri");
    }
    payload.status = status;
  }

  if (!Object.keys(payload).length) {
    throw new HttpError(400, "yangilash uchun kamida bitta maydon yuboring");
  }

  return payload;
}

module.exports = {
  ALLOWED_STATUSES,
  parseId,
  parseListQuery,
  validateCreatePayload,
  validateUpdatePayload,
};
