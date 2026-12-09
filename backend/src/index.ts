import express from "express";
import { config } from "dotenv";
import cors from "cors";
import { Pool } from "pg";

config();
const PORT = process.env.API_PORT || 3000;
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

app.get("/", (_req, res) => {
  res.json({ message: "the best scorers in ligue 1" });
});

app.get("/scorers", async (_req, res) => {
  try {
    const { rows } = await db.query(
      "SELECT id, name, name AS scorer_name, team_id, team_name, total_goals, photo_url FROM scorers ORDER BY total_goals DESC, name ASC",
    );
    res.json({ rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Route manquante pour EditScorer.tsx
app.get("/scorers/:id", async (req, res) => {
  const scorerId = Number(req.params.id);
  if (Number.isNaN(scorerId)) {
    return res.status(400).json({ error: "ID invalide" });
  }

  try {
    const { rows } = await db.query(
      `SELECT id, name, name AS scorer_name, team_id, team_name, total_goals, photo_url
       FROM scorers
       WHERE id = $1`,
      [scorerId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Buteur introuvable" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/teams", async (_req, res) => {
  try {
    const { rows } = await db.query(`
      SELECT
        t.id,
        t.name,
        t.short_name,
        COALESCE(SUM(s.total_goals), 0)::INT AS total_goals
      FROM teams t
      LEFT JOIN scorers s ON s.team_id = t.id
      GROUP BY t.id, t.name, t.short_name
      ORDER BY total_goals DESC, t.name ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.get("/teams/:id/scorers", async (req, res) => {
  const teamId = Number(req.params.id);
  if (Number.isNaN(teamId)) {
    return res.status(400).json({ error: "Invalid team ID" });
  }

  try {
    const teamResult = await db.query(
      "SELECT id, name, short_name FROM teams WHERE id = $1",
      [teamId],
    );

    if (teamResult.rows.length === 0) {
      return res.status(404).json({ error: "Team not found" });
    }

    const scorersResult = await db.query(
      `
      SELECT
        s.id,
        s.name AS scorer_name,
        s.team_id,
        COALESCE(s.team_name, t.name) AS team_name,
        s.photo_url,
        t.short_name,
        COALESCE(s.total_goals, 0)::INT AS total_goals
      FROM scorers s
      JOIN teams t ON s.team_id = t.id
      WHERE s.team_id = $1
      ORDER BY total_goals DESC, s.name ASC
      `,
      [teamId],
    );

    res.json({
      team: teamResult.rows[0],
      scorers: scorersResult.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.post("/teams/:id/scorers", async (req, res) => {
  const teamId = Number(req.params.id);
  if (Number.isNaN(teamId)) {
    return res.status(400).json({ error: "Invalid team ID" });
  }

  const { name, total_goals, photo_url } = req.body;
  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: "Le nom du buteur est requis" });
  }

  try {
    const teamRes = await db.query("SELECT name FROM teams WHERE id = $1", [
      teamId,
    ]);
    if (teamRes.rows.length === 0) {
      return res.status(404).json({ error: "Team not found" });
    }

    const teamName = teamRes.rows[0].name;
    const { rows } = await db.query(
      `INSERT INTO scorers (name, team_id, team_name, total_goals, photo_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, name AS scorer_name, team_id, team_name, total_goals, photo_url`,
      [
        String(name).trim(),
        teamId,
        teamName,
        Number(total_goals ?? 0),
        photo_url ?? null,
      ],
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.put("/scorers/:id", async (req, res) => {
  const scorerId = Number(req.params.id);
  if (Number.isNaN(scorerId)) {
    return res.status(400).json({ error: "ID invalide" });
  }

  const { name, team_name, photo_url, total_goals } = req.body;

  try {
    const { rows, rowCount } = await db.query(
      `UPDATE scorers
       SET name = COALESCE($1, name),
           team_name = COALESCE($2, team_name),
           photo_url = $3,
           total_goals = $4
       WHERE id = $5
       RETURNING id, name, name AS scorer_name, team_id, team_name, total_goals, photo_url`,
      [
        name !== undefined ? String(name).trim() : null,
        team_name ?? null,
        photo_url ?? null,
        Number(total_goals ?? 0),
        scorerId,
      ],
    );

    if (rowCount === 0) {
      return res.status(404).json({ error: "Buteur introuvable" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.delete("/scorers/:id", async (req, res) => {
  const scorerId = Number(req.params.id);

  if (Number.isNaN(scorerId)) {
    return res.status(400).json({ error: "ID invalide" });
  }

  try {
    const { rows, rowCount } = await db.query(
      "DELETE FROM scorers WHERE id = $1 RETURNING *",
      [scorerId],
    );

    if (rowCount === 0) {
      return res.status(404).json({ error: "Buteur introuvable" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log(`API available on http://localhost:${PORT} !`);
});
