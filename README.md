# LearnBridge – Learning Gap Finder

**Find the Gap. Bridge the Gap.**

LearnBridge is a full-stack web application that helps students identify their strong, average, and weak programming topics through topic-wise quizzes. It provides personalised revision recommendations, tracks historical performance, and visualises learning gaps through dashboards and charts.

Built as a college academic project aligned with **SDG 4: Quality Education**.

---

## Features

### Student
- Register / log in with JWT authentication.
- Personal dashboard with overall average, topic counts, and recent attempts.
- Topic-wise quizzes (one question at a time, timer, progress bar, review before submit).
- Automatic backend scoring with Weak / Average / Strong classification.
- Detailed result page with per-question explanations and comparison to previous attempt.
- Learning Gap Analysis: colour-coded breakdown of every topic, prioritised revision order.
- Personalised recommendations with curated learning resources.
- Progress tracking with three Chart.js charts (line, bar, doughnut) and full quiz history.
- Profile management: update name, change password.

### Admin
- Secure admin-only login.
- Platform statistics (students, subjects, topics, questions, attempts).
- Most difficult topics (aggregated across all students).
- Full CRUD for Subjects, Topics, Questions, and Learning Resources.
- Referential integrity guards (cannot delete a topic with questions/resources/attempts).

### Core business rules
- Topic score: `correct / total × 100`.
- Classification thresholds (configurable in `AppSettings`): **Weak** `< 40%`, **Average** `40–70%` (inclusive), **Strong** `> 70%`.
- Overall average: computed from **all attempts** — never averages unattempted topics as zero.
- Each quiz attempt is stored independently — historical results are never overwritten.
- Unattempted topics show as **"Not Attempted"**, not `0%`.
- Quiz correct answers are **never sent to the frontend before submission**; the backend re-evaluates all answers.

---

## Technology Stack

| Layer | Tech |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JS (ES6), Fetch API, Chart.js (CDN) |
| Backend | Node.js, Express.js, JWT, bcryptjs, express-validator, helmet, cors, express-rate-limit |
| Database | MongoDB Atlas (cloud) via Mongoose |
| Dev tooling | VS Code, Nodemon, dotenv, npm, Live Server |

---

## Folder Structure
