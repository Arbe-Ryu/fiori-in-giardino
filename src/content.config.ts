import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { menuSlugs } from "./lib/menus";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const sourceSchema = z.object({
  title: z.string().trim().min(1),
  url: z.url().optional(),
  note: z.string().trim().optional(),
});

const articles = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/articles",
  }),
  schema: ({ image }) =>
    z
    .object({
      title: z.string().trim().min(1),
      menu: z.enum(menuSlugs),
      date: z.coerce.date(),
      summary: z.string().trim().min(1),
      author: z.string().trim().min(1),
      authorRole: optionalText,
      hero: image().optional(),
      heroAlt: optionalText,
      heroCaption: optionalText,
      blogUrl: z
        .string()
        .trim()
        .optional()
        .transform((value) => (value ? value : undefined))
        .pipe(z.url().optional()),
      sources: z.array(sourceSchema).default([]),
      brand: z
        .object({
          id: z.string().trim().min(1),
          label: z.string().trim().min(1),
          ref: z.string().trim().min(1),
        })
        .optional(),
      topics: z.array(z.string().trim().min(1)).default([]),
      points: z.array(z.string().trim().min(1)).default([]),
      draft: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      if (data.hero && !data.heroAlt) {
        ctx.addIssue({
          code: "custom",
          path: ["heroAlt"],
          message: "hero가 있으면 heroAlt도 적어요.",
        });
      }
    }),
});

const brands = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/brands",
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().trim().min(1),
        summary: optionalText,
        hero: image(),
        heroAlt: z.string().trim().min(1),
        heroCaption: optionalText,
        sources: z.array(sourceSchema).default([]),
      })
      .strict(),
});

export const collections = { articles, brands };
