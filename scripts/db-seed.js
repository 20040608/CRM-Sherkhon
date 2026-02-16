require("dotenv").config();

const { Client } = require("pg");

const seedContacts = [
  {
    full_name: "Aziza Karimova",
    email: "aziza.karimova@example.com",
    phone: "+998901001122",
    company: "Sherkhon Trade",
    status: "lead",
  },
  {
    full_name: "Bekzod Rahimov",
    email: "bekzod.rahimov@example.com",
    phone: "+998901223344",
    company: "Rahimov Group",
    status: "prospect",
  },
  {
    full_name: "Dilshod Akbarov",
    email: "dilshod.akbarov@example.com",
    phone: "+998901334455",
    company: "Akbarov Logistics",
    status: "customer",
  },
];

async function run() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  await client.connect();

  for (const contact of seedContacts) {
    await client.query(
      `INSERT INTO contacts (full_name, email, phone, company, status)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (email)
       DO UPDATE SET
         full_name = EXCLUDED.full_name,
         phone = EXCLUDED.phone,
         company = EXCLUDED.company,
         status = EXCLUDED.status,
         updated_at = NOW()`,
      [
        contact.full_name,
        contact.email,
        contact.phone,
        contact.company,
        contact.status,
      ]
    );
  }

  await client.end();
  console.log(`Seed completed (${seedContacts.length} contacts)`);
}

run().catch((error) => {
  console.error("Seed failed:", error.message);
  process.exit(1);
});
