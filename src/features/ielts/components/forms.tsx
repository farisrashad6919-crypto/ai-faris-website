import { Label } from "./ui";

export function StudentFields({ defaults }: { defaults?: { name?: string; track?: string; targetBand?: number | null; examDate?: string | null; notes?: string } }) {
  return (
    <>
      <div>
        <Label htmlFor="name">Name</Label>
        <input className="premium-input" defaultValue={defaults?.name} id="name" maxLength={80} name="name" required />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="track">Track</Label>
          <select className="premium-input" defaultValue={defaults?.track ?? "academic"} id="track" name="track">
            <option value="academic">Academic</option>
            <option value="general">General Training</option>
          </select>
        </div>
        <div>
          <Label htmlFor="targetBand">Target band</Label>
          <input className="premium-input" defaultValue={defaults?.targetBand ?? ""} id="targetBand" inputMode="decimal" max={9} min={1} name="targetBand" placeholder="7.0" step={0.5} type="number" />
        </div>
        <div>
          <Label htmlFor="examDate">Exam date</Label>
          <input className="premium-input" defaultValue={defaults?.examDate ?? ""} id="examDate" name="examDate" type="date" />
        </div>
      </div>
      <div>
        <Label htmlFor="notes">Private notes (students never see these)</Label>
        <textarea className="premium-input min-h-20" defaultValue={defaults?.notes} id="notes" maxLength={2000} name="notes" />
      </div>
    </>
  );
}
