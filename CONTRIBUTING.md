# Contributing

## Setup

```bash
nvm use            # Node 22, from .nvmrc
npm install        # also installs the pre-commit hook
cp .env.example .env.local
npm run dev
```

## Workflow

1. Branch from `main`: `feat/…`, `fix/…`, `chore/…` or `docs/…`.
2. Commit with [Conventional Commits](https://www.conventionalcommits.org/): `feat: add estate filter`,
   `fix: keep return date after pickup`.
3. Add an entry under `[Unreleased]` in [CHANGELOG.md](CHANGELOG.md) for anything a user or the
   client would notice.
4. Open a pull request. CI must pass before merging.

The pre-commit hook formats and lints the files you changed. Before pushing, run:

```bash
npm run check                          # lint, types, formatting, unit tests
npm run build && npm run test:e2e      # browser tests
```

## Code conventions

- Domain logic goes in `src/lib`, free of React, with a test file next to it. Write the test first.
- Pages read data only through `src/lib/fleet/repository.ts`.
- Money is integer cents; format it with `formatMoney` and nowhere else.
- Business details and rules belong in `src/config/site.ts`, never inline.
- Anything the server receives from the browser is validated with Zod on the server, even if the
  browser checked it too.
- Interactive pieces are client components; keep them small and leave the rest as server components.
- Every form field has a visible label; errors are linked with `aria-describedby`. The end-to-end
  tests fail on accessibility violations.

## Releasing

1. Move the `[Unreleased]` entries into a new version section in `CHANGELOG.md`.
2. Bump `version` in `package.json`.
3. Merge to `main`, then tag: `git tag -a v1.2.0 -m "v1.2.0" && git push origin v1.2.0`.
