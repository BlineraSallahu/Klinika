// Vendos fjalekalimin per perdoruesit demo te databazes (database/schema.sql).
// Perdorimi: npm run db:seed            -> fjalekalimi "123456"
//            npm run db:seed -- Abc123  -> fjalekalim tjeter
import bcrypt from "bcryptjs";
import pool from "../config/db";

const DEMO_EMAILS = [
  "admin@klinika.com",
  "doktor@klinika.com",
  "recepsion@klinika.com",
  "pacient@klinika.com",
  "nderim@klinika.com",
];

async function main() {
  const password = process.argv[2] || "123456";
  const hash = await bcrypt.hash(password, 10);

  const result = await pool.query(
    "UPDATE users SET password_hash = $1 WHERE email = ANY($2) RETURNING email",
    [hash, DEMO_EMAILS]
  );

  if (result.rowCount === 0) {
    console.log("Asnje perdorues demo nuk u gjet. A e keni importuar database/schema.sql?");
  } else {
    console.log(`Fjalekalimi "${password}" u vendos per:`);
    result.rows.forEach((r) => console.log("  - " + r.email));
  }
}

main()
  .catch((e) => {
    console.error("Gabim:", e.code || "", e.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
