# Code signing policy

Free code signing provided by [SignPath.io](https://about.signpath.io), certificate by [SignPath Foundation](https://signpath.org).

> **Status:** the application to SignPath Foundation has not been approved yet. Until then the Windows installer is not signed and Windows may show "Windows protected your PC".

## What is signed

Only the Windows installer `Learngu-Setup-x.y.z.exe` published on the [releases page](https://github.com/berke-turk/learngu/releases). It is built by [GitHub Actions](../.github/workflows/release.yml) on GitHub-hosted runners from a version tag in this repository. Files from other open source projects inside the installer (Node.js, Electron, onnxruntime...) keep their own signatures.

## Team roles

- **Committers and reviewers:** [berke-turk](https://github.com/berke-turk). Pull requests from other contributors are reviewed before they are merged.
- **Approvers:** [berke-turk](https://github.com/berke-turk). Every signing request is approved by hand.

All team members use multi-factor authentication for GitHub and SignPath.

## Privacy

See the [privacy policy](PRIVACY.md). With the local AI model this program will not transfer any information to other networked systems unless specifically requested by the user or the person installing or operating it.

## Uninstall

Windows: Settings → Apps → Installed apps → Learngu → Uninstall. Your words, lessons and downloaded models stay in `%APPDATA%\Learngu`; delete that folder to remove them too.
