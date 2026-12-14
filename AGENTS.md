# Repository Instructions

This repository contains the Astro site for the S.P. Timoshenko Institute of
Mechanics. GitHub is the source of truth for source code, review, CI, and
deployment state.

## Git And Deployment

- Never edit files directly on the production server; deployed files are
  generated from `dist/` by GitHub Actions.
- Never work directly on `main`. Use one branch per logical change and open one
  Pull Request per branch.
- Do not commit, push, merge, pull, or deploy unless the user explicitly asks.
- Keep changes scoped and review the final diff for unrelated edits before
  finishing.

## Workspace Governance

- Keep one primary local working copy of this repository. Do not create new
  clones, worktrees (including isolated agent worktrees), or repositories
  without the owner's explicit approval.
- Claude and Codex must never write to the same working tree at the same time.
- Before each work session, check the Git root, remote, branch, HEAD, and
  status. Stop and report unexpected changes or divergence.
- Before handing work over to the other assistant, record its state: branch,
  HEAD, uncommitted changes, validation results, and what remains.
- Keep auxiliary local material in `.local/`. Never commit it and never store
  secrets there.
- Publish to `docs/` only material that has been approved and cleared for
  public release; this repository is public.
- `.local/archive/` is not an independent backup.
- Do not clean or delete anything in `.local/` without separate approval.
- General archiving and consolidation of old working copies are governed by
  the RPA-WAM programme (this site is the WAM-PILOT-01 pilot). Do not create
  parallel general archive registers here.

## Site Conventions

- Preserve the existing Astro architecture: pages in `src/pages/`, shared
  layouts in `src/layouts/`, reusable components in `src/components/`, content
  collections in `src/content/`, site data in `src/data/`, and shared styles in
  `src/styles/`.
- Keep Ukrainian and English versions synchronized where bilingual fields or
  pages exist, including titles, descriptions, tags, image alt text, navigation,
  and visible content.
- Preserve accessibility, semantic landmarks, keyboard behavior, and responsive
  design. Generated pages must keep exactly one complete `<main>` landmark.
- Do not modify `package-lock.json` unless dependencies genuinely change.
- Do not run `npm audit fix --force`.

## AI-Assisted Content Publication

- For content tasks prepared in subject-specific ChatGPT conversations and handed off
  to the website project, follow [the publication workflow](docs/workflows/AI-assisted-publication-workflow.md)
  and [the handoff template](docs/workflows/publication-task-template.md).
- These documents complement the existing repository rules; they do not grant
  additional permissions or authorize merges or deployments.

## Security

- Do not expose credentials, SSH keys, GitHub secrets, deployment secrets, server
  usernames, server paths, or other access details in code, docs, logs, or
  responses.
- Treat any production access information found locally as sensitive.

## Validation

- Before finishing, run the same validation used by
  `.github/workflows/deploy-to-inmech.yml`:
  `npm ci` and `npm run validate`. The validation command builds the site,
  verifies sitemap output, checks generated page landmarks, and checks
  generated internal links and vacancy archive consistency.
- For changes that will be committed or merged, also run
  `npm audit --audit-level=low` and `git diff --check`.
- Report changed files, validation results, and anything that still needs manual
  review.

## Deployment Verification

- Pushes to `main` deploy the generated `dist/` directory through GitHub
  Actions. The deployment workflow writes `dist/deploy-version.txt` with the
  current commit SHA before upload, then verifies that the public site returns
  the same SHA after `rsync`.
- The workflow also performs simple public HTTP smoke checks for the Ukrainian
  and English home pages, the Ukrainian and English vacancies pages, and the
  sitemap index.
