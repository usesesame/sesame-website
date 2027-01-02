# Releasing the website

The live site is a link called `current` that points to one release folder. A new
release gets its own folder, and going live only moves the link.

## Put a release live

1. Refresh the commit counts. A release can't be prepared when they are more than
   14 days old.

   ```sh
   npm run activity:refresh
   ```

2. Build the site and prepare the release.

   ```sh
   npm run build
   npm run site:release:prepare dist /srv/website-releases
   ```

   The last line names the revision, which starts with `b`. Use it in place of
   `<revision>` below.

3. Check that the proxy sends the right headers.

   ```sh
   npm run site:release:deploy /srv/website-releases caddy-check <revision> /etc/caddy/Caddyfile
   ```

4. Go live.

   ```sh
   npm run site:release:deploy /srv/website-releases switch <revision>
   ```

`switch` checks every file and the headers before it moves the link. A page that
is loading at that moment can still ask for a file that the new release no longer
has.

To see what is live, use `status` in place of `switch <revision>`.

## Go back

The previous release stays on disk.

```sh
npm run site:release:deploy /srv/website-releases rollback
```

## Change the headers

Change them in `_headers`, never only in the proxy. `caddy-check` fails until the
proxy matches that file.

## Set up a new host

1. Create `/srv/website-releases` on the same file system as the old site.
2. Point the proxy at `/srv/website-releases/current`.

If the host has no Node.js, prepare the release on another computer. Then run
this on the host, in `/srv/website-releases`:

```sh
ln -s releases/<revision> current.tmp && mv -Tf current.tmp current
```

Afterwards, run `switch <revision>` from a computer that can reach the folder, so
that the history records it.
