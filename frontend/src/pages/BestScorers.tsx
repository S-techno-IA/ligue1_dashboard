import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Scorer } from "../types/Scorer";

import "./BestScorers.css";

type TeamInfo = { id: number; name: string; short_name: string };

export default function BestScorers() {
  const { id } = useParams();
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [scorers, setScorers] = useState<Scorer[]>([]);
  console.log("BestScorers rendu, id =", id);

  useEffect(() => {
    async function fetchData() {
      const rawData = await fetch(`http://localhost:3000/teams/${id}/scorers`);

      if (!rawData.ok) {
        console.error("Erreur API", rawData.status);
        return;
      }

      const cleanData = (await rawData.json()) as {
        team: TeamInfo;
        scorers: Scorer[];
      };

      setTeam(cleanData.team);
      setScorers(cleanData.scorers);
    }

    if (id) fetchData();
  }, [id]);

  return (
    <main className="scorers-page">
      <Link to="/teams">← Retour aux équipes</Link>
      <h1>Meilleurs buteurs de l'équipe</h1>

      {team && <h2 className="scorers-team">{team.name}</h2>}

      <div className="scorers-list">
        {scorers.map((scorer) => (
          <article key={scorer.id} className="scorer-card">
            {scorer.photo_url ? (
              <img
                className="scorer-photo"
                src={scorer.photo_url}
                alt={scorer.scorer_name}
              />
            ) : (
              <div className="scorer-photo scorer-photo--empty">⚽</div>
            )}

            <div className="scorer-info">
              <span className="scorer-name">{scorer.scorer_name}</span>
              <span className="scorer-goals">
                {scorer.total_goals} {scorer.total_goals > 1 ? "buts" : "but"}
              </span>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
