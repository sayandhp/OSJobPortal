# Contributing to OpenHire

Thanks for helping out with OpenHire. It's a React, Django, and SQL job portal, and PRs for bug fixes, tests, docs, or small UI improvements are welcome.

## Workflow

1. Fork the repo and branch off `main`:
   ```bash
   git checkout -b feature/your-feature-name
   ```
2. Follow the local setup steps in [README.md](README.md).
3. Keep code matching the rest of the repo: PEP 8 for Python/Django, functional components for React, and responsive CSS that doesn't break on small viewports.
4. Run checks before opening a PR:
   - Backend tests: `python manage.py test`
   - Frontend build: `npm run build`
5. Write commit messages that explain what changed and why.
6. Open a Pull Request linking any related issue. Add screenshots if you changed the UI.

## Bug Reports

When opening an issue, include:
- A short summary of what broke
- Steps to reproduce it
- What you expected vs. what actually happened
- Your OS, browser, Python version, and Node version

## Bigger Changes

Open an issue to talk through larger features or schema changes before writing a lot of code so we don't duplicate work or head in different directions.
