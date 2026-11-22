import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const states = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/states" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    stateCode: z.string(),
    capital: z.string(),
    region: z.string(),
  }),
});

const encyclopedia = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/encyclopedia" }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    chineseName: z.string().optional(),
    category: z.string().optional(),
    region: z.string().optional(),
    capital: z.string().optional(),
    description: z.string().optional(),
  }),
});

export const collections = { states, encyclopedia };
