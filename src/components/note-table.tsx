import Link from "next/link";
import { longDay } from "@/lib/format";
import { SHARE_SENTENCE } from "@/lib/sentence";

export type NoteRow = {
  id: string;
  medicineName: string;
  symptomWord: string;
  notedOn: string;
  shareLine: string;
  blank: boolean;
  user?: { name: string; email: string };
};

export function NoteTable({ notes, base }: { notes: NoteRow[]; base: string }) {
  if (notes.length === 0) {
    return <p className="quiet">No notes in this list yet.</p>;
  }
  return (
    <table className="ledger">
      <caption>Notes</caption>
      <thead>
        <tr>
          <th>Day</th>
          <th>Bottle name</th>
          <th>Word</th>
          <th>Share line</th>
          {notes.some((note) => note.user) ? <th>Person</th> : null}
        </tr>
      </thead>
      <tbody>
        {notes.map((note) => (
          <tr key={note.id}>
            <td>
              <Link href={`${base}/${note.id}`}>{longDay(note.notedOn)}</Link>
            </td>
            <td>{note.blank ? "Blank note" : note.medicineName}</td>
            <td>{note.blank ? "—" : note.symptomWord}</td>
            <td>{note.shareLine === SHARE_SENTENCE ? SHARE_SENTENCE : "No share line"}</td>
            {notes.some((item) => item.user) ? <td>{note.user ? note.user.name : ""}</td> : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
