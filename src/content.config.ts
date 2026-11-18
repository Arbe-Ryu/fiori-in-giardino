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

function articleSchema(image: () => z.ZodTypeAny) {
  return z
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
      quote: z.array(z.string().trim().min(1)).min(2).max(3),
      semanticWrap: z.boolean().default(false),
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
    });
}

function brandSchema(image: () => z.ZodTypeAny) {
  return z
    .object({
      title: z.string().trim().min(1),
      summary: optionalText,
      hero: image(),
      heroAlt: z.string().trim().min(1),
      heroCaption: optionalText,
      sources: z.array(sourceSchema).default([]),
    })
    .strict();
}

const articles = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/articles",
  }),
  schema: ({ image }) => articleSchema(image),
});

const articlesEn = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/articles-en",
  }),
  schema: ({ image }) => articleSchema(image),
});

const brands = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/brands",
  }),
  schema: ({ image }) => brandSchema(image),
});

const brandsEn = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/brands-en",
  }),
  schema: ({ image }) => brandSchema(image),
});

export const collections = { articles, articlesEn, brands, brandsEn };
