import { defineCollection } from "astro:content";
// `z` re-exported from `astro:content` is deprecated; import it from
// `astro/zod` (the pattern nimbus-docs' own schema helpers document).
import { z } from "astro/zod";
import {
  docsCollection,
  partialsCollection,
} from "@cloudflare/nimbus-docs/content";

export const collections = {
  docs: defineCollection(
    docsCollection({
      schemaFields: {
        // Nimbus docs are agent-friendly by default. Set `audience: human`
        // to flag a page that's written primarily for human readers.
        audience: z.literal("human").optional(),
        // Overrides the TechArticle JSON-LD `datePublished`; without it the
        // date the file was first added in git is used.
        // A bare `datePublished:` is YAML null, which `z.coerce.date()` alone
        // would turn into 1970-01-01.
        datePublished: z.preprocess(
          value => value ?? undefined,
          z.coerce.date().optional()
        ),
      },
    })
  ),
  partials: defineCollection(partialsCollection()),
};
