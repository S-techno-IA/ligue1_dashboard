import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import type { Scorer } from "../types/Scorer";

export default function BestScorers() {
  const { id } = useParams();
  const [scorers, setScorers] = useState<Scorer[]>([]);

  useEffect(() => {
    async function fetchData() {
      const rawData = await fetch(`http://localhost:3000/teams/${id}/scorers`);
      const cleanData = (await rawData.json()) as Scorer[];

      console.log(cleanData);
      setScorers(cleanData);
    }
    fetchData();
  }, []);

  return (
    <>
      <h1>Les best de LIGUE 1</h1>

      <Link to="/teams">← Retour aux équipes</Link>

      {scorers.length > 0 && <h2>{scorers[0].short_name}</h2>}

      {scorers.map((scorer) => (
        <p key={scorer.id}>
          {scorer.id}--{scorer.name} {scorer.total_goals}{" "}
          {scorer.total_goals > 1 ? "buts" : "but"}
        </p>
      ))}
    </>
  );
}
