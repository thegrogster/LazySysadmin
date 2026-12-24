import { HtmlBasePlugin, IdAttributePlugin } from "@11ty/eleventy";
import { feedPlugin } from "@11ty/eleventy-plugin-rss";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import site from "./src/_data/site.js";

export default function (config) {
  config.addPlugin(HtmlBasePlugin);
  config.addPlugin(IdAttributePlugin);
  config.addPlugin(syntaxHighlight);
  config.addPlugin(feedPlugin, {
    type: "atom",
    outputPath: "/feed.xml",
    collection: { name: "posts", limit: 20 },
    metadata: {
      language: site.lang,
      title: site.title,
      subtitle: site.description,
      base: `${site.url}/`,
      author: { name: site.author },
    },
  });

  config.addPassthroughCopy({ "src/assets": "assets" });

  // Oldest first: the posts are a build order, so part 1 stays part 1.
  config.addCollection("posts", (api) =>
    api.getFilteredByGlob("src/posts/*.md").sort((a, b) => a.date - b.date)
  );

  config.addFilter("isoDate", (d) => new Date(d).toISOString().slice(0, 10));
  config.addFilter("readableDate", (d) =>
    new Intl.DateTimeFormat("en-CA", { dateStyle: "long", timeZone: "UTC" }).format(new Date(d))
  );
  config.addFilter("pad", (n) => String(n).padStart(2, "0"));
  config.addFilter("partOf", (posts, url) => posts.findIndex((p) => p.url === url) + 1);
  config.addFilter("absolute", (path) => new URL(path, site.url).href);
  config.addFilter("json", (value) => JSON.stringify(value).replace(/</g, "\\u003c"));

  return {
    dir: { input: "src", output: "_site" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
    // Set by the deploy workflow, so links work with or without the custom domain.
    pathPrefix: process.env.PATH_PREFIX || "/",
  };
}
