# Security Policy

## Supported Versions

| Version | Supported |
| ------- | --------- |
| 1.0.x   | ✅        |

---

## Reporting a Vulnerability

**Please do not open a public GitHub issue for security vulnerabilities.**

Report security issues privately by emailing:

> **security@tecnobros.dev** _(or open a [GitHub private security advisory](https://github.com/1ly4s0/easynote/security/advisories/new))_

Include as much detail as possible:

- Description of the vulnerability
- Steps to reproduce
- Potential impact
- If applicable: proof-of-concept code or screenshots

---

## Response Timeline

| Step                         | Target time    |
| ---------------------------- | -------------- |
| Acknowledgement of report    | Within 48 h    |
| Initial assessment           | Within 7 days  |
| Patch release (if confirmed) | Within 30 days |

We will keep you informed of progress and credit you in the release notes unless you prefer to remain anonymous.

---

## Scope

In scope:

- Data leakage from notes (unencrypted storage, logs)
- Authentication bypass (PIN / biometric lock)
- Insecure use of `AsyncStorage` or `react-native-keychain`
- Dependency vulnerabilities with a clear attack vector in this app

Out of scope:

- Issues in underlying React Native or Android platform already tracked upstream
- Denial-of-service against a single local device
- Issues requiring physical access to an unlocked device

---

## Dependencies

This app uses third-party packages. If you discover a vulnerability in a dependency, please also report it upstream to that project.
