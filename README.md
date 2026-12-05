# Afterword

Afterword is a daybook for a medicine name copied from the bottle and one symptom word noticed that day. A queued job named `SIDE_NOTE` looks at that medicine for that person. If the same symptom word appears on two different days, the job files this sentence on each matching note:

Share this note with your clinician.

That sentence is a reminder to show the note to a clinician. It does not mean the medicine caused the word. Afterword never changes a dose, never says to stop a medicine, and never diagnoses.

The setting `noteEnabled` gates the job. When the flag is off, the job status becomes `skipped`, the result says the sentence was not written, and no note is changed. When the flag is on, one day leaves the share line empty and two different days file the sentence. A person may keep one blank note (no bottle name and no symptom word). A second blank note is refused, and a blank note is not reviewed by the job.

Names are matched exactly, including capitals. `vitamin D` and `Vitamin D` are different bottles because the label you copied is the identity.

Roles `ADMIN`, `STAFF`, and `USER` are stored in the database. Staff cannot edit roles or delete users. Those refusals happen in the server actions, even if the controls are visible, and the refusal is written to the audit log.

Prices on the public labels page are stored in cents. They are labels. There is no checkout.

Website: https://imrandev.bd

## Features

- **Exact bottle names.** The string you type is the string that is stored. Afterword does not translate a brand into a generic, and it does not fill in a strength.
- **One symptom word.** A word is letters, with a hyphen or apostrophe if you need one. The job compares that word, not a story.
- **The share line.** Only the sentence Share this note with your clinician. can be filed, and only after two different days.
- **One blank note.** A day with no name and no word can sit in the daybook once. A second blank note is refused.
- **Calendar and export.** The month grid shows the words you wrote. CSV download contains your notes, including an empty share line when none was filed.
- **The noteEnabled flag.** Settings hold the flag. Off means the worker records a skip and leaves every share line untouched.
- **Roles with a hard stop.** Admin, staff, and member live in the database. Staff cannot edit roles or delete users. The refusal happens in the server action.
- **An audit you can read.** Sign-ins, note edits, skips, and refused role changes are written to the audit log.

## Seed facts

The member daybook for `user@afterword.test` (Priya Sen) contains:

- `ibuprofen` with `headache` on 2026-10-02 and 2026-10-09. The share sentence is filed on both notes.
- `vitamin D` with `nausea` on 2026-10-05 only. No share sentence.
- One blank note on 2026-10-11. No share sentence.

The seed also leaves a skipped `SIDE_NOTE` job from a pass that ran while `noteEnabled` was off. After that proof, the flag is turned on and the worker runs again so the two-day sentence is true. `noteEnabled` is on when the seed finishes.

## Logins

- Admin: `admin@afterword.test` / `Admin12345!` (Nadia Rahman)
- Staff: `staff@afterword.test` / `Staff12345!` (Owen Blake)
- Member: `user@afterword.test` / `User12345!` (Priya Sen)

## Run

From this folder:

```bash
npm install
npx prisma migrate dev
npm run db:seed
npm run dev
```

`npm run jobs` processes pending jobs in the queue. The same worker is the button on the office jobs page.

```bash
npm run jobs
npm run build
```

The database file is `prisma/dev.db` (SQLite). Copy `.env.example` to `.env` if you need a fresh secret. `JWT_SECRET` must be at least 32 characters.

## Contact
Imran Ahmed
Email: me@imrandev.bd
GitHub: https://github.com/imranbru99
