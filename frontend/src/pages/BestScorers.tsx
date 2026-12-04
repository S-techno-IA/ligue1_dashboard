import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Scorer } from "../types/Scorer";

type TeamInfo = { id: number; name: string; short_name: string };

export default function BestScorers() {
  const { id } = useParams();
  const [team, setTeam] = useState<TeamInfo | null>(null);
  const [scorers, setScorers] = useState<Scorer[]>([]);

  useEffect(() => {
    async function fetchData() {
      const rawData = await fetch(`http://localhost:3000/teams/${id}/scorers`);
      const cleanData = (await rawData.json()) as {
        team: TeamInfo;
        scorers: Scorer[];
      };

      setTeam(cleanData.team);
      setScorers(cleanData.scorers);
    }
    fetchData();
  }, [id]);

  return (
    <>
      <h1>Les best de LIGUE 1</h1>
      <Link to="/teams">← Retour aux équipes</Link>

      {team && <h2>{team.name}</h2>}

      {scorers.map((scorer) => (
        <p key={scorer.id}>
          {scorer.scorer_name} {scorer.total_goals}{" "}
          {scorer.total_goals > 1 ? "buts" : "but"}
        </p>
      ))}
    </>
  );
}
