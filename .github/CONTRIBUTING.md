# Contributing to EasyNote

Thank you for your interest in contributing! Here is how to get started.

---

## Code of Conduct

Be respectful and constructive. Harassment or discrimination of any kind will not be tolerated.

---

## How to Contribute

### Reporting Bugs

1. Search [existing issues](https://github.com/1ly4s0/easynote/issues) to avoid duplicates.
2. Open a new issue and include:
   - Steps to reproduce
   - Expected vs. actual behavior
   - Android version and device model
   - App version (found in Settings → About)

### Suggesting Features

Open an issue with the `enhancement` label. Describe the problem you are trying to solve, not just the solution.

### Submitting a Pull Request

1. Fork the repository.
2. Create a branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
3. Make your changes following the conventions below.
4. Commit using [Conventional Commits](https://www.conventionalcommits.org/):
   ```
   feat: add export to PDF
   fix: prevent crash when note title is empty
   docs: update README installation steps
   ```
5. Push your branch and open a PR against `main`.
6. Fill in the PR template and link any related issue.

---

## Development Setup

See the [README](../README.md#getting-started) for full setup instructions.

Quick start:

```bash
git clone https://github.com/1ly4s0/easynote.git
cd easynote
npm install
npm run android
```

---

## Code Conventions

- **Language:** TypeScript (strict mode enabled)
- **Formatting:** Follow the existing Prettier/ESLint config — run `npm run lint` before committing.
- **Components:** Functional components with hooks only; no class components.
- **State:** Use the existing Context API patterns; do not introduce new global state libraries.
- **Screens:** One file per screen in `src/screens/`. Keep business logic out of JSX.
- **Strings:** All user-facing strings must go through i18next (`t('key')`); no hardcoded UI text.

---

## Testing

There are currently no automated tests. If you add a feature, manual testing on both a physical device and the Android emulator is expected. Future contributions adding a test suite are very welcome.

---

## License

By contributing you agree that your changes will be licensed under the project's [MIT License](../LICENSE).
