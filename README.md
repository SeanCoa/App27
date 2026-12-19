# Intern Desk

Intern Desk is a personal assistant for **AI / ML / data science internships**. It finds live roles, scores them against your profile, drafts an application packet, and helps you apply by opening the employer page and copying the answers.

It does **not** submit applications for you. You review every packet and hit submit on the company site.

## What it does

- Pulls active AI/ML/Data internships from the public [SimplifyJobs Summer 2027](https://github.com/SimplifyJobs/Summer2027-Internships) list
- Ranks roles for a Notre Dame undergrad, with Chicago / remote preference
- Drafts a cover letter, why-this-role answers, and short form responses
- Opens the apply URL and copies the packet to your clipboard
- Tracks saved, applying, applied, interviewing, offer, and rejected roles

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

1. Confirm the resume-backed **Profile**, then add phone and work authorization
2. Browse **Listings** and open a role
3. Click **Draft packet**, edit anything that sounds off
4. Click **Assist apply**, paste answers on the employer site, then **Mark applied**

## Scripts

- `npm run dev` — local app
- `npm test` — matching and packet tests
- `npm run lint` — ESLint
- `npm run build` — production build

Listing data is cached in `.cache/` for six hours. Application state is stored locally in `.pglite/`. Neither folder is committed.

## Data sources

Listings come from Simplify / Pitt CSC. Always confirm the role is still open on the employer page before you apply.
