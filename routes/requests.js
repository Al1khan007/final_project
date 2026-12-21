// ==========================================================
// routes/requests.js — requests to the dean's office (Member 3)
// POST /api/requests   save a request        201 / 400
// GET  /api/requests   all requests (admin)  200
// ==========================================================
const express = require("express");
const pool = require("../db");

const router = express.Router();

const REQUEST_TYPES = ["certificate", "transcript", "retake", "leave", "meeting"];
const namePattern = /^[\p{L}\s'-]+$/u;
const studentIdPattern = /^\d{9}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const datePattern = /^\d{4}-\d{2}-\d{2}$/;

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

// today's date as "YYYY-MM-DD" in local time
function getTodayString() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");
  return `${today.getFullYear()}-${month}-${day}`;
}

function isRealDate(dateString) {
  const date = new Date(`${dateString}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(dateString);
}

function isWeekend(dateString) {
  const day = new Date(`${dateString}T00:00:00Z`).getUTCDay();
  return day === 0 || day === 6;
}

function getRequestError(request) {
  if (request.fullName === "") return "Name is required";
  if (request.fullName.length < 3 || request.fullName.length > 100 || !namePattern.test(request.fullName)) {
    return "Name must have 3 to 100 letters, without numbers";
  }
  if (!studentIdPattern.test(request.studentId)) return "Student ID must contain exactly 9 digits";
  if (request.email.length > 120 || !emailPattern.test(request.email)) return "Email is not correct";
  if (!REQUEST_TYPES.includes(request.requestType)) return "Choose a request type from the list";
  if (!datePattern.test(request.preferredDate) || !isRealDate(request.preferredDate)) {
    return "Date is required";
  }
  if (request.preferredDate < getTodayString()) return "Choose a date from today on";
  if (isWeekend(request.preferredDate)) return "The dean's office is closed on weekends";
  if (request.message.length < 20 || request.message.length > 300) {
    return "Message must have 20 to 300 characters";
  }
  return "";
}

router.post("/", async (req, res) => {
  const body = req.body || {};
  const request = {
    fullName: cleanText(body.fullName),
    studentId: cleanText(body.studentId),
    email: cleanText(body.email),
    requestType: cleanText(body.requestType),
    preferredDate: cleanText(body.preferredDate),
    message: cleanText(body.message)
  };

  const errorText = getRequestError(request);
  if (errorText !== "") {
    res.status(400).json({ error: errorText });
    return;
  }

  try {
    const result = await pool.query(
      `INSERT INTO requests (full_name, student_id, email, request_type, preferred_date, message)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        request.fullName,
        request.studentId,
        request.email,
        request.requestType,
        request.preferredDate,
        request.message
      ]
    );
    res.status(201).json({ id: result.rows[0].id, message: "Request saved" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, student_id, email, request_type,
              TO_CHAR(preferred_date, 'YYYY-MM-DD') AS preferred_date,
              message, created_at
       FROM requests
       ORDER BY created_at DESC`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error. Please try again later." });
  }
});

module.exports = router;
