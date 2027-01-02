# Sesame website

This is the public website of [Sesame](https://github.com/usesesame/sesame-desktop),
at [usesesame.app](https://usesesame.app). It has the product pages, pricing,
roadmap, release notes, legal pages and help.

The site is static. It has no accounts and no vault data, because signing in
happens on a separate site.

## Run it

You need Node.js 24.20.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Then open the address it prints.

## Build it

```sh
npm run build
```

`.env.local` holds the settings. The build stops without the first three.

| Setting | What it is |
| --- | --- |
| `VITE_SESAME_SITE_ORIGIN` | Address of this website |
| `VITE_SESAME_PRIVACY_EMAIL` | Email shown in the terms and privacy policy |
| `VITE_SESAME_OPERATOR_ADDRESS` | Postal address shown in the same places |
| `VITE_SESAME_API_URL` | Optional. Loads current product, plan and release details |
| `VITE_SESAME_ACCOUNT_URL` | Optional. Adds links to the account site |
| `VITE_SESAME_MAIL_URL` | Optional. Adds a link to Sesame Mail |

## Check your change

```sh
npm run ci
```

GitHub runs one more job, which builds the site without the optional settings and
checks that it only names hosts it uses.

## Update the changelog

Add the newest desktop release at the top of
[release-history.json](src/lib/release-history.json), with:

- the published version and date
- a short title about the main change
- one or two sentences for each change
- any steps people need to take after they update

The homepage, the changelog and the Atom feed all read this file.

## Read more

- [Releasing](RELEASING.md): how to put a new version live or go back.
- [Security](SECURITY.md): how to report a problem.

## Licence

The website is free software under the [AGPL 3.0 or later](LICENSE).
