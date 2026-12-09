import express from "express";
import { config } from "dotenv";
import cors from "cors";
import { Pool } from "pg";

config();
const PORT = process.env.API_PORT;
const app = express();
app.use(cors());
app.use(express.json());

const db = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.get("/", (req, res) => {
  res.json({ message: "the best scorers in ligue 1" });
});

app.get("/scorers", async (req, res) => {
  const { rows } = await db.query("SELECT * FROM scorers");
  res.json({ rows });
});

app.get("/teams", async (req, res) => {
  const { rows } = await db.query(`
    SELECT t.id, t.name, t.short_name, COALESCE(SUM(gc.total_goals), 0)::INT AS total_goals
    FROM teams t
    LEFT JOIN scorers s ON s.team_id = t.id
    LEFT JOIN goals_count gc ON gc.scorer_id = s.id
    GROUP BY t.id, t.name, t.short_name
    ORDER BY total_goals DESC, t.name ASC
  `);
  res.json(rows);
});

app.get("/teams/:id/scorers", async (req, res) => {
  try {
    const teamResult = await db.query(
      "SELECT id, name, short_name FROM teams WHERE id = $1",
      [req.params.id],
    );

    if (teamResult.rows.length === 0) {
      return res.status(404).json({ error: "Team not found" });
    }

    const scorersResult = await db.query(
      `
      SELECT
        s.id,
        s.name AS scorer_name,
        s.photo_url,
        t.short_name,
        COALESCE(SUM(gc.total_goals), 0)::INT AS total_goals
      FROM scorers s
      LEFT JOIN goals_count gc ON gc.scorer_id = s.id
      JOIN teams t ON s.team_id = t.id
      WHERE s.team_id = $1
      GROUP BY s.id, s.name, s.photo_url, t.short_name
      ORDER BY total_goals DESC, s.name ASC
      `,
      [req.params.id],
    );

    res.json({
      team: teamResult.rows[0],
      scorers: scorersResult.rows,
    });
  } catch (err) {
    const code =
      typeof err === "object" && err !== null && "code" in err
        ? err.code
        : undefined;

    if (code === "22P02" || code === "22003") {
      return res.status(400).json({ error: "Invalid team ID" });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/teams/:id", async (req, res) => {
  const { rows } = await db.query(
    "DELETE FROM teams WHERE id = $1 RETURNING *",
    [Number(req.params.id)],
  );
  res.json(rows[0] ?? null);
});

app.post("/teams/:id/scorers", async (req, res) => {
  const teamId = Number(req.params.id);
  const { name, total_goals, photo_url } = req.body;

  const { rows } = await db.query(
    `INSERT INTO scorers (name, team_id, total_goals, photo_url)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name AS scorer_name, team_id, total_goals, photo_url`,
    [name, teamId, Number(total_goals ?? 0), photo_url ?? null],
  );

  res.status(201).json(rows[0]);
});
app.put("/scorers", async (req, res) => {
  const { name, team_name, photo_url, total_goals } = req.body;
  const { rows } = await db.query(
    `UPDATE scorers SET name = $1, team_name = $2, photo_url = $3, total_goals = $4 WHERE id=$5`,
    [
      name,
      team_name ?? null,
      photo_url ?? null,
      Number(total_goals ?? 0),
      req.body.id,
    ],
  );
  res.json(rows[0]);
});

app.listen(PORT, () => {
  console.log(`API available on http://localhost:${PORT} !`);
});
