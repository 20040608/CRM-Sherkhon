require("dotenv").config();

const fs = require("fs");
const path = require("path");
const { Client } = require("pg");

async function run() {
  const schemaPath = path.join(__dirname, "..", "db", "schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");

  const client = new Client({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  await client.connect();
  await client.query(sql);
  await client.end();

  console.log("Migration finished successfully");
}

run().catch((error) => {
  console.error("Migration failed:", error.message);
  process.exit(1);
});
