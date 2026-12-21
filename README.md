# Qadam — Student Portal

Final project for **CSS 2001 · Fundamentals of Web Technologies**.
Qadam is a student portal similar to Platonus. A student sees the weekly schedule and deadlines, finds materials in the e-library and sends requests to the dean's office. The library and the requests are stored in a PostgreSQL database. The staff works with them on the admin page.

Technologies: HTML5, CSS3, vanilla JavaScript, Node.js, Express, PostgreSQL. No frameworks for the website and no templates.

## Team and who did what

| Member | Website | Server and database |
|---|---|---|
| **1. Alikhan Orazkanov** | Home page, burger menu, modal window | Admin page: submissions, add, delete |
| **2. Alikhan Madiev** | Schedule page, dark theme, scroll-to-top, days left | `server.js`, `db.js`, both tables, seed data |
| **3. Yernar Satybaldiev** | Requests page, form validation, character counter | `POST` and `GET /api/requests`, sending the form |
| **4. Bexultan Yessenkabyl** | Library page, search and filter, favorites, FAQ | `GET`, `POST` and `DELETE /api/resources`, cards from the server |

Every block of code is marked with a comment, for example `// MEMBER 3: FEATURE — FORM VALIDATION`.

## What is new after Midterm 2

The design and the features of Midterm 2 stay the same. We added a server and a database and connected them to the website.

| New feature | Where | File(s) |
|---|---|---|
| Express server with 5 routes that answer with JSON | server | `server.js`, `routes/` |
| PostgreSQL database with 2 tables and 14 resources | database | `db.js`, `database/` |
| Library cards load from the database, with "Loading…" and an error message | Library | `public/js/page4.js` |
| Search and filter by type for the library | Library | `public/js/page4.js` |
| The request form is saved in the database | Requests | `public/js/page3.js`, `routes/requests.js` |
| The server checks the data again and answers 400 with a message | server | `routes/` |
| Admin page: read requests, add and delete resources | Admin | `public/admin.html`, `public/js/admin.js` |
| Days left are counted for every deadline | Schedule | `public/js/page2.js` |

The team has 4 members now, so the Courses page of the former fifth member was removed.

## Fixes

Mistakes from the Midterm 1 and Midterm 2 feedback:

| Feedback (what was wrong) | What we changed | File(s) |
|---|---|---|
| No mistakes in the Midterm feedback | — | — |

Small mistakes we found ourselves:

| What was wrong | What we changed | File(s) |
|---|---|---|
| HTML validator: wrong format of `<time>` on the Schedule page | Added `datetime` with the start time of the class | `public/page2.html` |
| HTML validator: empty `<time>` in the modal window | Replaced with `<p>` | `public/index.html` |
| Heading level skipped from `h1` to `h3` | Days and resource titles are now `h2` | `public/page2.html`, `public/js/page4.js` |
| Deadlines always showed the same "In 2 days" | The number of days is counted from today's date | `public/js/page2.js` |

## How to run on a new computer

You need [Node.js](https://nodejs.org) (LTS, version 20 or newer) and [PostgreSQL](https://www.postgresql.org/download/).

1. Clone the repository and open its folder in the terminal.
2. Install the packages:
   ```
   npm install
   ```
3. Create an empty database with the name `qadam` (in pgAdmin: right click on *Databases* → *Create* → *Database*), or run:
   ```
   psql -U postgres -c "CREATE DATABASE qadam"
   ```
4. Copy `.env.example`, name the copy `.env` and write your PostgreSQL password in `DB_PASSWORD`.
5. Create the tables and add the 14 resources. This runs `database/schema.sql` and `database/seed.sql` and deletes old data:
   ```
   npm run db
   ```
6. Start the server:
   ```
   npm start
   ```
7. Open <http://localhost:3000>. The admin page is <http://localhost:3000/admin.html>.

## API

| Method | Route | What it does | Answer |
|---|---|---|---|
| GET | `/api/resources` | returns all library resources | 200 + array |
| POST | `/api/resources` | adds a resource (admin page) | 201 / 400 |
| DELETE | `/api/resources/:id` | deletes a resource (admin page) | 204 / 404 |
| POST | `/api/requests` | saves the form of a student | 201 / 400 |
| GET | `/api/requests` | returns all requests (admin page) | 200 + array |

If the database does not work, every route answers 500 with `{ "error": "Server error. Please try again later." }`.

## Database

**resources** — cards of the Library page

| Field | Type | Rules |
|---|---|---|
| id | SERIAL | primary key |
| title | VARCHAR(120) | NOT NULL |
| type | VARCHAR(30) | NOT NULL, CHECK: one of 6 types |
| author | VARCHAR(100) | NOT NULL |
| description | VARCHAR(300) | NOT NULL |

**requests** — what students send with the form

| Field | Type | Rules |
|---|---|---|
| id | SERIAL | primary key |
| full_name | VARCHAR(100) | NOT NULL |
| student_id | CHAR(9) | NOT NULL, CHECK: exactly 9 digits |
| email | VARCHAR(120) | NOT NULL |
| request_type | VARCHAR(20) | NOT NULL, CHECK: one of 5 types |
| preferred_date | DATE | NOT NULL |
| message | TEXT | NOT NULL, CHECK: 20 to 300 characters |
| created_at | TIMESTAMP | NOT NULL, DEFAULT NOW() |

## Project structure

```text
├── server.js            starts Express, sends the website
├── db.js                connection to PostgreSQL
├── routes/
│   ├── resources.js     3 routes of the library
│   └── requests.js      2 routes of the requests
├── database/
│   ├── schema.sql       creates 2 tables
│   ├── seed.sql         adds 14 resources
│   └── setup.js         runs both files (npm run db)
├── public/              the website
│   ├── index.html       Home
│   ├── page2.html       Schedule
│   ├── page3.html       Requests
│   ├── page4.html       Library & Help
│   ├── admin.html       Admin page (not in the menu)
│   ├── css/  js/  images/
├── docs/presentation.pdf
└── .env.example
```
