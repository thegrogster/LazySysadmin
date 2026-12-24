# The Lazy Sysadmin's Home Lab

The source for [blog.thegrogster.com](https://blog.thegrogster.com).

## Publish a post

1. Add a Markdown file to `src/posts/`, named `YYYY-MM-DD-short-title.md`.
2. Start it with a title and a one-sentence description:

   ```yaml
   ---
   title: Your title
   description: One sentence that would make you click it in search results.
   ---
   ```

3. Open a pull request. GitHub checks the post for unfinished notes, private addresses, internal hostnames and keys.
4. Merge it. The post is live a minute or two later.

Write `[[FILL IN: ...]]` for anything you still need to add. The check fails until every one is gone.

## Preview on your own computer

Needs Node.js 22 or newer.

```sh
npm install
npm start
```

## Settings

`src/_data/site.js` holds the site title, the tip button address and the list of planned posts.

## Licences

The mug logo belongs to thegrogster. The heading font is [Space Grotesk](https://github.com/floriankarsten/space-grotesk), under the SIL Open Font License (`src/assets/space-grotesk-OFL.txt`).
