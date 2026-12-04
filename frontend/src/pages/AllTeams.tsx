import { useEffect, useState } from "react";
import type { Team } from "../types/Team";
import { Link } from "react-router";
import "./AllTeams.css";

export default function AllTeams() {
  const [teams, setTeams] = useState<Team[]>([]);

  useEffect(() => {
    async function fetchData() {
      const rawData = await fetch("http://localhost:3000/teams");
      const cleanData = (await rawData.json()) as Team[];

      setTeams(cleanData);
    }
    fetchData();
  }, []);

  return (
    <main className="teams-page">
      <h1
        className="teams-title"
        data-tooltip="Cliquer sur une équipe pour voir ses meilleurs buteurs"
      >
        Toutes les équipes de la Ligue 1
      </h1>

      <div className="teams-list">
        {teams.map((team) => (
          <p key={team.id} className="team-item">
            <Link to={`/teams/${team.id}/scorers`} className="team-link">
              <span className="team-name">{team.name}</span>
              <span className="team-goals">
                {team.total_goals} {team.total_goals > 1 ? "buts" : "but"}
              </span>
            </Link>
          </p>
        ))}
      </div>
    </main>
  );
}
