const express = require("express");
const pool = require("../config/db");
const HttpError = require("../errors/http-error");
const {
  parseId,
  parseListQuery,
  validateCreatePayload,
  validateUpdatePayload,
} = require("../validators/contact.validator");

const router = express.Router();

const baseContactSelect =
  "id, full_name, email, phone, company, status, last_contacted_at, created_at, updated_at";

router.get("/", async (req, res, next) => {
  try {
    const { q, status, limit, offset } = parseListQuery(req.query);
    const conditions = [];
    const values = [];

    if (q) {
      values.push(`%${q}%`);
      conditions.push(
        `(full_name ILIKE $${values.length}
          OR email ILIKE $${values.length}
          OR COALESCE(phone, '') ILIKE $${values.length}
          OR COALESCE(company, '') ILIKE $${values.length})`
      );
    }

    if (status) {
      values.push(status);
      conditions.push(`status = $${values.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

    const countQuery = `SELECT COUNT(*)::int AS total FROM contacts ${whereClause}`;
    const countResult = await pool.query(countQuery, values);
    const total = countResult.rows[0].total;

    const dataValues = [...values, limit, offset];
    const listQuery = `
      SELECT ${baseContactSelect}
      FROM contacts
      ${whereClause}
      ORDER BY created_at DESC
      LIMIT $${dataValues.length - 1}
      OFFSET $${dataValues.length}
    `;

    const { rows } = await pool.query(listQuery, dataValues);

    res.json({
      data: rows,
      meta: {
        total,
        limit,
        offset,
        has_more: offset + rows.length < total,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { rows } = await pool.query(
      `SELECT ${baseContactSelect} FROM contacts WHERE id = $1`,
      [id]
    );

    if (!rows[0]) {
      throw new HttpError(404, "kontakt topilmadi");
    }

    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const { fullName, email, phone, company, status } = validateCreatePayload(
      req.body
    );

    const { rows } = await pool.query(
      `INSERT INTO contacts (full_name, email, phone, company, status)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING ${baseContactSelect}`,
      [fullName, email, phone, company, status]
    );

    return res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const payload = validateUpdatePayload(req.body);

    const fieldToColumn = {
      fullName: "full_name",
      email: "email",
      phone: "phone",
      company: "company",
      status: "status",
    };

    const values = [];
    const setParts = [];

    for (const [field, value] of Object.entries(payload)) {
      values.push(value);
      const column = fieldToColumn[field];
      setParts.push(`${column} = $${values.length}`);
    }

    values.push(id);

    const query = `
      UPDATE contacts
      SET ${setParts.join(", ")}, updated_at = NOW()
      WHERE id = $${values.length}
      RETURNING ${baseContactSelect}
    `;

    const { rows } = await pool.query(query, values);

    if (!rows[0]) {
      throw new HttpError(404, "kontakt topilmadi");
    }

    return res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const { rowCount } = await pool.query("DELETE FROM contacts WHERE id = $1", [
      id,
    ]);

    if (!rowCount) {
      throw new HttpError(404, "kontakt topilmadi");
    }

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
