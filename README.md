# CRM Sherkhon (Full Stack)

Express + PostgreSQL asosidagi mini CRM.

- Front-end: `public/` (vanilla HTML/CSS/JS)
- Back-end: `src/`
- Database schema: `db/schema.sql`
- Operatsion skriptlar: `scripts/`

## Asosiy funksiyalar

- Kontakt yaratish, o'qish, tahrirlash, o'chirish (CRUD)
- Qidiruv (`q`) va status filtri (`status`)
- Paginatsiya (`limit`, `offset`)
- Front-endda edit/delete, filter va paging UI
- API xatolari: `400`, `404`, `409`, `500`

## 1) Sozlash

1. `.env.example` nusxasidan `.env` yarating.
2. PostgreSQL ishlayotganini tekshiring.
3. Migratsiyani ishga tushiring:

```bash
npm run db:migrate
```

4. Ixtiyoriy demo ma'lumot:

```bash
npm run db:seed
```

## 2) Ishga tushirish

```bash
npm run dev
```

- UI: `http://localhost:5000/`
- API: `http://localhost:5000/api`

## 3) Skriptlar

- `npm run dev` - nodemon bilan run
- `npm run start` - oddiy run
- `npm run db:migrate` - `db/schema.sql`ni qo'llash
- `npm run db:seed` - demo kontaktlar qo'shish
- `npm run test:e2e` - API e2e tekshiruv

## 4) API

### Health

- `GET /api/health`

### Contacts

- `GET /api/contacts`
  - Query:
    - `q` (optional): text qidiruv
    - `status` (optional): `lead|prospect|customer|inactive`
    - `limit` (optional, default `20`, max `100`)
    - `offset` (optional, default `0`)
- `GET /api/contacts/:id`
- `POST /api/contacts`
- `PUT /api/contacts/:id`
- `DELETE /api/contacts/:id`

`POST / PUT` body namunasi:

```json
{
  "full_name": "Ali Valiyev",
  "email": "ali@example.com",
  "phone": "+998901112233",
  "company": "Sherkhon LLC",
  "status": "lead"
}
```
npm.cmd run dev