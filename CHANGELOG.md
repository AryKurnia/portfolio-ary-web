# Changelog

## [2.0.3](https://github.com/AryKurnia/portfolio-ary-web/compare/v2.0.2...v2.0.3) (2026-12-27)


### Bug Fixes

* **admin:** eliminate post-drop falling animation in sortable lists a… ([3395011](https://github.com/AryKurnia/portfolio-ary-web/commit/3395011cf597635d903826c4047cf21d17f11b29))
* **admin:** eliminate post-drop falling animation in sortable lists and gallery ([75cab04](https://github.com/AryKurnia/portfolio-ary-web/commit/75cab04e7e9320feaba213889343d788b366815c))

## [2.0.2](https://github.com/AryKurnia/portfolio-ary-web/compare/v2.0.1...v2.0.2) (2026-12-27)


### Bug Fixes

* **ui:** fix mobile back freeze, auto-scroll admin section tabs, and … ([047d940](https://github.com/AryKurnia/portfolio-ary-web/commit/047d9401ea3f682c0e51d4d2cecd1f939da336cf))
* **ui:** fix mobile back freeze, auto-scroll admin section tabs, and add press-and-hold drag ([c214043](https://github.com/AryKurnia/portfolio-ary-web/commit/c214043e1cc1b6f1c0498c8ff65a1c79d8e2611c))

## [2.0.1](https://github.com/AryKurnia/portfolio-ary-web/compare/v2.0.0...v2.0.1) (2026-12-26)


### Bug Fixes

* **certificates:** render PDF inline via pdf.js canvas on mobile inst… ([37fbaa9](https://github.com/AryKurnia/portfolio-ary-web/commit/37fbaa96625ea03423bb47ace18d95c16e6cb291))
* **certificates:** render PDF inline via pdf.js canvas on mobile instead of redirecting to MinIO ([6344948](https://github.com/AryKurnia/portfolio-ary-web/commit/63449488c4e626208f202e6a52d7050341bb60df))

## [2.0.0](https://github.com/AryKurnia/portfolio-ary-web/compare/v1.0.0...v2.0.0) (2026-12-26)


### ⚠ BREAKING CHANGES

* **api:** skills endpoint is now flat (no category grouping) and reorder accepts { ids } without category_id; projects now include gallery, role, team, tech_stack, and open-source repo metadata.

### Features

* **admin:** add cookieless Analytics Dashboard and view switcher ([34a67c9](https://github.com/AryKurnia/portfolio-ary-web/commit/34a67c947d5a1da6dd3902535db93c2625f042d8))
* **admin:** upgrade terminal login, home status bar, internal skill labels, and project gallery/stack panel ([42e89d5](https://github.com/AryKurnia/portfolio-ary-web/commit/42e89d5b3673775115dd6916a871a5648326090d))
* **api:** update OpenAPI types and API client for v2 schema ([65bd9e7](https://github.com/AryKurnia/portfolio-ary-web/commit/65bd9e7fee76c4b125bb29887cb657128b29ab33))
* **portfolio:** redesign hero, header drawer, flat skills, timeline, contact card, footer, and 404 page ([a5743fd](https://github.com/AryKurnia/portfolio-ary-web/commit/a5743fde166cf4527de0e5e7779da8ab0ea60398))
* **portfolio:** redesign hero, header drawer, flat skills, timeline, contact card, footer, and 404 page ([7ca6549](https://github.com/AryKurnia/portfolio-ary-web/commit/7ca6549a3559e17858142f0da84b7393709353d2))
* **projects:** add archive open-source filter, Project Viewer wiring, and analytics events ([152a9b4](https://github.com/AryKurnia/portfolio-ary-web/commit/152a9b4e228029cdc096721525225220d8fae144))
* **ui:** enhance hero PlayStation accent animations and hover parallax ([f794f56](https://github.com/AryKurnia/portfolio-ary-web/commit/f794f56a51b04f78bd288df75d39fcfd7c26b561))
* **ui:** raise hero portrait framing and add entrance, floating, and hover animations ([eb06af9](https://github.com/AryKurnia/portfolio-ary-web/commit/eb06af9e7f4e7d4172f2b5075782c957db12aaa2))
* **ui:** sync monochrome Light Mode Option A tokens and arrow icons ([0373219](https://github.com/AryKurnia/portfolio-ary-web/commit/0373219cc23a774eb6d6da3d4e8467e44acb94f1))


### Bug Fixes

* **portfolio:** align Hero terminal card framing and PS accents with design ([14320c1](https://github.com/AryKurnia/portfolio-ary-web/commit/14320c1f8b3a67b43683a0ecf568f902ac3c7331))
* **seo:** harden edge cases, add technical SEO metadata, JSON-LD, sitemap, and security headers ([ce715d1](https://github.com/AryKurnia/portfolio-ary-web/commit/ce715d1742cd52ea6de17510644beba6fc6b5ea2))
* **ui:** add smooth slide and fade transitions to mobile nav drawer ([abf2012](https://github.com/AryKurnia/portfolio-ary-web/commit/abf2012ab588e6af77b05320c2c4f2527d2758fa))
* **ui:** polish Light Mode nav states, card interactions, tactile buttons, and viewer transitions ([9d98967](https://github.com/AryKurnia/portfolio-ary-web/commit/9d98967061389d05209353d3ebd663cbd749d89b))
* **ui:** remove duplicate mobile logo and fix responsive hidden button conflicts ([399e80e](https://github.com/AryKurnia/portfolio-ary-web/commit/399e80e55784338150f38c2a380f6029cf68eb58))

## [1.0.0](https://github.com/AryKurnia/portfolio-ary-web/compare/v0.1.0...v1.0.0) (2026-12-26)


### Features

* initial portfolio frontend and admin CMS (API v1) ([e38b195](https://github.com/AryKurnia/portfolio-ary-web/commit/e38b195f28c4e0be35bf25e338c12155a6495664))


### Bug Fixes

* **ci:** run next typegen before tsc in typecheck script ([a2434f3](https://github.com/AryKurnia/portfolio-ary-web/commit/a2434f31f61ee8451488bd9a8435d4c3aedac706))


### Miscellaneous Chores

* release 1.0.0 ([b55cc50](https://github.com/AryKurnia/portfolio-ary-web/commit/b55cc50fd6b2a58a7d752803a6f22202686b5303))
