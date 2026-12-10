import { type FormEvent, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { toast } from "react-toastify";
import type { Scorer } from "../types/Scorer";
import EditScorer from "../components/EditScorer";

import "./BestScorers.css";

type TeamInfo = { id: number; name: string; short_name: string };

const getScorerName = (s: Scorer) => s.scorer_name ?? s.scorer_name ?? "Joueur";

const sortByGoals = (list: Scorer[]) =>
  [...list].sort(
    (a, b) => Number(b.total_goals ?? 0) - Number(a.total_goals ?? 0),
  );

export default function BestScorers() {
  const { id } = useParams();
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [scorers, setScorers] = useState<Scorer[]>([]);
  const [editingScorer, setEditingScorer] = useState<Scorer | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (!id) return;

    async function fetchData() {
      const rawData = await fetch(`http://localhost:3000/teams/${id}/scorers`);

      if (!rawData.ok) {
        toast.error("Impossible de charger les meilleurs buteurs.");
        return;
      }

      const cleanData = (await rawData.json()) as {
        team: TeamInfo;
        scorers: Scorer[];
      };

      setTeam(cleanData.team);
      setScorers(sortByGoals(cleanData.scorers ?? []));
    }

    fetchData();
  }, [id]);

  async function hDeleteScorer(scorerId: number) {
    const choice = window.confirm("Tu veux vraiment enlever ce joueur ?");
    if (!choice) return;

    const res = await fetch(`http://localhost:3000/scorers/${scorerId}`, {
      method: "DELETE",
    });

    if (!res.ok) {
      toast.error("Impossible de supprimer ce buteur.");
      return;
    }

    setScorers((prev) => prev.filter((scorer) => scorer.id !== scorerId));
    if (editingScorer?.id === scorerId) {
      setEditingScorer(null);
    }
    toast.success("Buteur supprimé.");
  }

  function handleScorerUpdated(updated: Scorer) {
    setScorers((prev) =>
      sortByGoals(
        prev.map((item) =>
          item.id === updated.id ? { ...item, ...updated } : item,
        ),
      ),
    );
    setEditingScorer(null);
  }

  async function hSubmit(evt: FormEvent<HTMLFormElement>) {
    evt.preventDefault();
    if (!id) return;

    const form = evt.currentTarget;
    const formData = new FormData(form);
    const [photoUrl, totalGoals] = formData.getAll("content");

    const data = {
      name: String(formData.get("title") ?? "").trim(),
      photo_url: String(photoUrl ?? "").trim() || null,
      total_goals: Number(totalGoals || 0),
    };

    if (!data.name) return;

    const res = await fetch(`http://localhost:3000/teams/${id}/scorers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      toast.error("Impossible d'ajouter ce buteur.");
      return;
    }

    const created = (await res.json()) as Scorer;
    setScorers((prev) => sortByGoals([...prev, created]));
    formRef.current?.reset();
    toast.success("Joueur ajouté avec succès !");
  }

  return (
    <main className="scorers-page">
      <Link to="/teams" className="scorers-back-link">
        ← Retour aux équipes
      </Link>
      <h1 className="scorers-title">Meilleurs buteurs de l'équipe</h1>

      {team && <h2 className="scorers-team">{team.name}</h2>}

      <div className="scorers-list">
        {scorers.map((scorer) => {
          const label = getScorerName(scorer);

          return (
            <article key={scorer.id} className="scorer-card">
              {scorer.id} -
              {scorer.photo_url ? (
                <img
                  className="scorer-photo"
                  src={scorer.photo_url}
                  alt={label}
                />
              ) : (
                <div className="scorer-photo scorer-photo--empty">⚽</div>
              )}
              <div className="scorer-info">
                <span className="scorer-name">{label}</span>
                <span className="scorer-goals">
                  {scorer.total_goals} {scorer.total_goals > 1 ? "buts" : "but"}
                </span>
              </div>
              <button
                type="button"
                className="scorer-edit-btn"
                onClick={() => setEditingScorer(scorer)}
              >
                Modifier
              </button>
              <button
                type="button"
                className="scorer-delete-btn"
                onClick={() => hDeleteScorer(scorer.id)}
                aria-label={`Supprimer ${label}`}
              >
                X
              </button>
            </article>
          );
        })}
      </div>

      <EditScorer
        scorer={editingScorer}
        onCancel={() => setEditingScorer(null)}
        onUpdated={handleScorerUpdated}
      />

      <article className="scorer-form-card">
        <h2>Ajouter un nouveau buteur</h2>
        <form ref={formRef} className="scorer-form" onSubmit={hSubmit}>
          <label>
            Nom
            <input type="text" name="title" required />
          </label>
          <label>
            photo_url
            <input name="content" />
          </label>
          <label>
            Nombre de buts
            <input type="number" min="0" name="content" defaultValue="0" />
          </label>
          <button type="submit">Enregistrer</button>
        </form>
      </article>
    </main>
  );
}
