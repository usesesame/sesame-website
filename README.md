<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/hero-dark.png">
    <img src="docs/hero-light.png" alt="The Sesame logo and the words The front door. Below them the Sesame homepage with a brass padlock">
  </picture>
</h1>

<p align="center">
  <b>This is where people meet Sesame for the first time.</b><br>
  The source of <a href="https://usesesame.app">usesesame.app</a>: the padlock you can play with, the help pages,<br>
  the changelog and the small print.
</p>

<p align="center">
  <a href="https://usesesame.app"><b>Visit it</b></a>
  &nbsp;·&nbsp;
  <a href="#run-it">Run it</a>
  &nbsp;·&nbsp;
  <a href="https://github.com/usesesame/sesame-desktop">The app itself</a>
</p>

There is no account and no vault in here. The site is a set of plain files, and
signing in happens somewhere else.

## Run it

You need Node.js 24.20.

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open the address it prints, and try the padlock.

## Tell people about a new version

Add the newest desktop release at the top of
[release-history.json](src/lib/release-history.json):

- its version and date
- a short title about the main change
- one or two sentences for each change
- anything people need to do after they update

The homepage, the changelog and the news feed all pick it up from there. Then fetch
the full notes and the current product status:

```sh
npm run notes:refresh
VITE_SESAME_API_URL=https://api.usesesame.app npm run status:refresh
```

The notes come from the changelog on the desktop's main branch. The status comes from
the live API, so publish the release there first. Commit the files they change.

## Build it

```sh
npm run build
```

The settings are in `.env.local`. The build stops if one of the first three is
missing.

| Setting | What it is |
| --- | --- |
| `VITE_SESAME_SITE_ORIGIN` | Address of this website |
| `VITE_SESAME_PRIVACY_EMAIL` | Email shown in the terms and privacy policy |
| `VITE_SESAME_OPERATOR_ADDRESS` | Postal address shown in the same places |
| `VITE_SESAME_API_URL` | Optional. Loads current product, plan and release details |
| `VITE_SESAME_ACCOUNT_URL` | Optional. Adds links to the account site |
| `VITE_SESAME_MAIL_URL` | Optional. Adds a link to Sesame Mail |

Before you send a change, run `npm run ci`. GitHub also builds the site without
the optional settings and checks that it only names hosts it uses. There is no
browser test suite yet, so open the pages you changed.

## Find your way

| You want to | Go to |
| --- | --- |
| Put a new version live, or go back | [Releasing](RELEASING.md) |
| Report a security problem | [Security](SECURITY.md) |

The website is free software under the [AGPL 3.0 or later](LICENSE).
