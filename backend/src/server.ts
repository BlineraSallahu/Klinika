import app from "./app";
import pool from "./config/db";

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`Serveri është aktiv në portin ${PORT}`);

  // Kontrollo lidhjen me databazen qe ne fillim, qe gabimi te shihet menjehere
  try {
    await pool.query("SELECT 1");
  } catch (error: any) {
    console.error(
      `\n[!] Nuk u lidh me PostgreSQL (${process.env.DB_HOST}:${process.env.DB_PORT}, databaza "${process.env.DB_NAME}").\n` +
      `    Arsyeja: ${error.code || ""} ${error.message}\n` +
      `    Kontrollo: a eshte PostgreSQL i ndezur, a ekziston databaza dhe a jane te sakta te dhenat ne backend/.env\n`
    );
  }
});
