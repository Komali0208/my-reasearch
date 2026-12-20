# Research finder

A single-page tool for finding research internships with professors at IITs, IISc, IIIT Hyderabad, top NITs and other government institutes.

- **Find professors**: filter about 215 listed professors by institute type, institute, department and research interest, with links to every institute's official faculty lists.
- **Tracker**: follow each application from shortlisted to mailed, replied, interview and offer, with follow-up reminders, reply rate and CSV export.
- **Mail drafter**: build a cold mail, follow-up or reply from your profile, copy it, open it in a mail app or save it as a Gmail draft.
- **Programmes**: formal summer programmes (SRFP, SURGE, SPARK, SRIP and others) with links to this year's notices.
- **Light, dark and automatic colour modes.**

## Sharing the tracker (Vercel)

On Vercel the tracker is saved in one online database, so it is the same on every browser and device:

- **You** sign in with your password (the bar under the title) and every change saves online.
- **Anyone you share the link with** sees the tracker, view only, and it updates by itself. They cannot change anything. Your profile (phone, email, CGPA and so on) is never sent to them.
- **To share just the tracker**, send `https://<your-site>.vercel.app/tracker` (the *Copy tracker link* button copies it). That page shows each professor's stage and dates only: no emails, notes or drafts.

One-time setup in the Vercel project:

1. **Add a database**: *Storage → Create Database → Upstash for Redis* (free plan) → *Connect* it to this project.
2. **Set your password**: *Settings → Environment Variables* → add `APP_PASSWORD` with a password of your choice.
3. **Redeploy**: *Deployments* → the latest one → *⋯ → Redeploy*.
4. Open the site on the browser where you added your professors and sign in. Everything that browser saved goes online.

Until steps 1 to 3 are done, the page says that online saving is not working and keeps changes in that browser only.

## Other ways to open it

- **As a file**: open `index.html` in a browser. Data is saved in that browser only.
- **On your computer with the online copy**: `npm install`, then `npm run dev` and open http://localhost:3000. The password is `dev`; data is kept in `.data/db.json`.
- **As a Claude artifact**: web search for professors, writing mails and Gmail drafts work there, and data is saved to your Claude account.

Professor details may be out of date: check each faculty page before writing.
