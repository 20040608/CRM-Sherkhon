require("dotenv").config();

const app = require("../src/app");
const pool = require("../src/config/db");

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function run() {
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });

  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  const randomEmail = `qa_${Date.now()}@example.com`;

  try {
    let response = await fetch(`${baseUrl}/`);
    assert(response.status === 200, "frontend root failed");
    const html = await response.text();
    assert(html.includes("CRM Sherkhon"), "frontend html mismatch");

    response = await fetch(`${baseUrl}/api/health`);
    assert(response.status === 200, "health endpoint failed");

    response = await fetch(`${baseUrl}/api/contacts`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        full_name: "QA Contact",
        email: randomEmail,
        phone: "+998901234567",
        company: "QA LLC",
        status: "lead",
      }),
    });
    assert(response.status === 201, "contact create failed");
    const created = await response.json();
    assert(created.id, "created contact id missing");

    response = await fetch(`${baseUrl}/api/contacts/${created.id}`);
    assert(response.status === 200, "get by id failed");

    response = await fetch(`${baseUrl}/api/contacts/${created.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        status: "customer",
        company: "QA Updated LLC",
      }),
    });
    assert(response.status === 200, "update failed");
    const updated = await response.json();
    assert(updated.status === "customer", "status not updated");

    response = await fetch(
      `${baseUrl}/api/contacts?q=QA%20Contact&status=customer&limit=5&offset=0`
    );
    assert(response.status === 200, "list with filters failed");
    const listBody = await response.json();
    assert(Array.isArray(listBody.data), "list data format invalid");
    assert(listBody.meta && Number.isInteger(listBody.meta.total), "meta invalid");

    response = await fetch(`${baseUrl}/api/contacts/${created.id}`, {
      method: "DELETE",
    });
    assert(response.status === 204, "delete failed");

    response = await fetch(`${baseUrl}/api/contacts/${created.id}`);
    assert(response.status === 404, "deleted contact should return 404");

    console.log("E2E checks passed");
  } finally {
    await new Promise((resolve) => server.close(resolve));
    await pool.end();
  }
}

run().catch((error) => {
  console.error("E2E checks failed:", error.message);
  process.exit(1);
});
