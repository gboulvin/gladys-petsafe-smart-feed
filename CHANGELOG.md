# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- An error of Gladys right after the connection (restart, too many requests) no longer stops the integration.
- A PetSafe server that never answers no longer blocks the integration for up to five minutes: every request now gives up after 15 seconds.

## [1.1.0] - 2026-12-06

### Added

- First version of the Petsafe Smart Feed integration: one device per feeder (feed button, slow feed switch, food level), through the PetSafe cloud with a Cognito client id and refresh token.
- Scene trigger `food_low`, scene actions `feed_now` and `refresh_feeders`, and the `feeders_status` dashboard widget.
- Connection test action, documentation and manifest texts in English, French, German and Spanish.
- SDK `@gladysassistant/integration-sdk` checked: already at the latest version (0.16.1).

### Removed

- The demonstration devices and weather example of the template.

[Unreleased]: https://github.com/gboulvin/gladys-petsafe-smart-feed/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-petsafe-smart-feed/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-petsafe-smart-feed/releases/tag/v1.1.0
