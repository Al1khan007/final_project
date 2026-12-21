// ==========================================================
// setup.js — runs schema.sql and seed.sql (Member 2)
// ==========================================================
const fs = require("fs");
const path = require("path");
require("dotenv").config({ quiet: true });
const pool = require("../db");

function readSql(fileName) {
  return fs.readFileSync(path.join(__dirname, fileName), "utf8");
}

async function setup() {
  try {
    await pool.query(readSql("schema.sql"));
    await pool.query(readSql("seed.sql"));
    const result = await pool.query("SELECT COUNT(*) FROM resources");
    console.log(`Done: 2 tables, ${result.rows[0].count} resources`);
  } catch (error) {
    console.error("Setup failed:", error.message);
  }
  await pool.end();
}

setup();
