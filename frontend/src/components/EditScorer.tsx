import { type FormEvent, useEffect, useState } from "react";
import { toast } from "react-toastify";
import type { Scorer } from "../types/Scorer";

type EditScorerProps = {
  scorer: Scorer | null;
  onCancel: () => void;
  onUpdated: (updated: Scorer) => void;
};

export default function EditScorer({
  scorer,
  onCancel,
  onUpdated,
}: EditScorerProps) {
  const [name, setName] = useState("");
  const [totalGoals, setTotalGoals] = useState<number>(0);
  const [photoUrl, setPhotoUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!scorer) return;
    setName(scorer.scorer_name ?? scorer.scorer_name ?? "");
    setTotalGoals(Number(scorer.total_goals ?? 0));
    setPhotoUrl(scorer.photo_url ?? "");
  }, [scorer]);

  if (!scorer) return null;

  const hSubmit = async (evt: FormEvent<HTMLFormElement>) => {
    evt.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      toast.error("Le nom du joueur est obligatoire.");
      return;
    }

    const parsedGoals = Number(totalGoals);
    const payload = {
      name: cleanName,
      total_goals:
        Number.isNaN(parsedGoals) || parsedGoals < 0 ? 0 : parsedGoals,
      photo_url: photoUrl.trim() || null,
    };

    try {
      setSubmitting(true);
      const res = await fetch(`http://localhost:3000/scorers/${scorer.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        toast.error("Impossible de modifier ce buteur.");
        return;
      }

      const data = await res.json();
      const updatedScorer: Scorer = {
        ...scorer,
        ...(data.scorer ?? data),
        name: (data.scorer ?? data).name ?? payload.name,
        scorer_name: (data.scorer ?? data).scorer_name ?? payload.name,
        total_goals: Number(
          (data.scorer ?? data).total_goals ?? payload.total_goals,
        ),
        photo_url:
          (data.scorer ?? data).photo_url !== undefined
            ? (data.scorer ?? data).photo_url
            : payload.photo_url,
      };

      onUpdated(updatedScorer);
      toast.success("Buteur modifié avec succès !");
    } catch {
      toast.error("Erreur réseau lors de la modification.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <article className="scorer-form-card edit-scorer-card">
      <h2 className="edit-scorer-title">Édition du buteur</h2>
      <form className="scorer-form edit-scorer-form" onSubmit={hSubmit}>
        <label className="edit-scorer-label">
          Id joueur
          <input
            className="edit-scorer-input"
            type="number"
            name="id"
            value={scorer.id}
            readOnly
          />
        </label>
        <label className="edit-scorer-label">
          Nom
          <input
            className="edit-scorer-input"
            type="text"
            name="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </label>
        <label className="edit-scorer-label">
          Buts
          <input
            className="edit-scorer-input"
            type="number"
            min="0"
            name="total_goals"
            value={totalGoals}
            onChange={(e) => setTotalGoals(Number(e.target.value))}
            required
          />
        </label>
        <label className="edit-scorer-label">
          Photo URL
          <input
            className="edit-scorer-input"
            type="text"
            name="photo_url"
            value={photoUrl}
            onChange={(e) => setPhotoUrl(e.target.value)}
          />
        </label>
        <button
          className="edit-scorer-submit"
          type="submit"
          disabled={submitting}
        >
          {submitting ? "Enregistrement..." : "Enregistrer"}
        </button>
        <button className="edit-scorer-cancel" type="button" onClick={onCancel}>
          Annuler
        </button>
      </form>
    </article>
  );
}
