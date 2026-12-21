// ==========================================================
// routes/resources.js — library resources (Member 4)
// GET    /api/resources      all, newest first 200
// POST   /api/resources      add a resource   201 / 400
// DELETE /api/resources/:id  delete one       204 / 404
// ==========================================================
const express = require("express");
const pool = require("../db");

const router = express.Router();

const RESOURCE_TYPES = ["E-book", "Video course", "Guide", "Database", "Podcast", "Template"];

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

function getResourceError(resource) {
  if (resource.title === "") return "Title is required";
  if (resource.title.length > 120) return "Title is longer than 120 characters";
  if (!RESOURCE_TYPES.includes(resource.type)) return "Choose a type from the list";
  if (resource.author === "") return "Author is required";
  if (resource.author.length > 100) return "Author is longer than 100 characters";
  if (resource.description === "") return "Description is required";
  if (resource.description.length > 300) return "Description is longer than 300 characters";
  return "";
}

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, title, type, author, description FROM resources ORDER BY id DESC"
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

router.post("/", async (req, res) => {
  const body = req.body || {};
  const resource = {
    title: cleanText(body.title),
    type: cleanText(body.type),
    author: cleanText(body.author),
    description: cleanText(body.description)
  };

  const errorText = getResourceError(resource);
  if (errorText !== "") {
    res.status(400).json({ error: errorText });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO resources (title, type, author, description)
       VALUES ($1, $2, $3, $4)
       RETURNING id, title, type, author, description`,
      [resource.title, resource.type, resource.author, resource.description]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

router.delete("/:id", async (req, res) => {
  if (!/^\d{1,9}$/.test(req.params.id)) {
    res.status(404).json({ error: "Resource not found" });
    return;
  }

  try {
    const result = await pool.query("DELETE FROM resources WHERE id = $1", [req.params.id]);

    if (result.rowCount === 0) {
      res.status(404).json({ error: "Resource not found" });
      return;
    }
    res.status(204).end();
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

module.exports = router;
