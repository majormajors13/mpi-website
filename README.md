# Major Problem Industries

This repository contains the public website for
[MajorProblemIndustries.com](https://majorproblemindustries.com), the umbrella
home for projects built by Nathanyel Majors.

![Major Problem Industries — software, AI, and systems](public/social-preview.png)

## Status

The single-page homepage and its production validation are complete. It
introduces Major Problem Industries, presents the LUNA flagship teaser, outlines
current workshop directions, and includes About and Build Log sections. Hosting
configuration, domain attachment, and product source code are intentionally
outside this repository.

## Technical approach

- Astro generates a static site with no client-side application runtime.
- TypeScript uses strict mode.
- Plain, component-scoped CSS keeps the visual system close to its markup.
- ESLint and Prettier provide source-quality checks.
- Playwright and axe cover responsive, keyboard, motion, forced-color, and
  automated accessibility behavior.

The small stack is deliberate: this site does not need a UI framework, backend,
CMS, analytics SDK, or runtime state layer.

## Local development

Use Node.js 24 LTS and npm. The expected Node major is recorded in
`.node-version`.

```sh
git clone https://github.com/majormajors13/mpi-website.git
cd mpi-website
npm install
npm run dev
```

Available checks:

```sh
npm run format:check
npm run lint
npm run check
npm run build
npm run test:e2e
```

Use `npm run preview` to inspect a production build locally. The browser suite
builds the site and runs against that output using an installed Google Chrome
browser. `npm run check` performs Astro and TypeScript diagnostics; the
Playwright suite includes axe accessibility checks alongside keyboard,
responsive-layout, metadata, and production-output coverage.

## Repository map

```text
src/
  assets/logos/        Approved brand artwork processed by Astro
  components/          Shared shell components
  components/sections/ Homepage sections
  layouts/             Document metadata and global page structure
  pages/               Route entry points
  styles/              Tokens, reset, and global accessibility styles
tests/e2e/              Production-build browser checks
```

Astro writes the deployable static output to `dist/`. Production uses Cloudflare Workers Static Assets.

## Project inquiry delivery

The Work with MPI page uses its existing email-draft flow unless the
same-origin inquiry Worker reports that direct sending is enabled. Visitors
can always email MPI directly. The Worker has no submission database and
does not log inquiry contents; the fixed owner mailbox receives the project
details and can reply to the visitor. There are no automatic replies to
visitors.

Run the handler tests with `node --test tests/worker/project-inquiry.test.mjs`.
Run the built page browser tests with the existing Playwright command. Use
a simulated binding with fictional data for local development.

Before activating:

1. In the existing Cloudflare account, onboard **only** the approved outbound
   subdomain (proposed: `notify.majorproblemindustries.com`) for Email Sending,
   not Email Routing. Leave the apex MX, SPF, DKIM, and DMARC unchanged.
2. Verify the existing MPI business mailbox as the Cloudflare destination.
   Bind `MPI_EMAIL` with both the destination and sender restricted, and set
   `MPI_INQUIRY_FROM` and `MPI_INQUIRY_TO` to those exact verified addresses.
   Never enable a remote email binding in a general-purpose local preview.
3. In a private environment, verify a fictional submission reaches that
   mailbox and the Reply-To is correct. Check that a failed send preserves
   the form and shows the email fallback. Then enable direct submission in
   production with `MPI_INQUIRY_ENABLED=true`. Leave
   `MPI_INQUIRY_ORIGIN` unset in production; the Worker defaults to the
   canonical HTTPS origin. An isolated preview explicitly sets its own
   origin when exercising direct submission.
4. Verify the Work page and existing product pages publicly. To turn off
   direct submission, remove the enable flag and redeploy. No mail or DNS
   change is required to restore the email-draft flow.

## Analytics

No tracking code or cookies are currently included. If analytics are enabled
after deployment, the intended approach is Cloudflare Web Analytics or an
equivalent cookieless, privacy-conscious service configured at the hosting
layer. Google Analytics and preemptive cookie banners are intentionally absent.

## Project boundaries

Keep the site small, readable, accessible, and static by default. Dependencies
and abstractions should earn their place. Do not commit secrets, private data,
generated build output, or proprietary implementation material.

The MPI and LUNA artwork in this repository is proprietary brand material. LUNA
— Luminary Unit of Nuisance Abatement — is closed-source; its product source
code is not included here.

## Rights

All rights reserved unless explicitly stated otherwise. See
[RIGHTS.md](RIGHTS.md).
