import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { menuSlugs } from "./lib/menus";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const articles = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "./src/content/articles",
  }),
  schema: z
    .object({
      title: z.string().trim().min(1),
      menu: z.enum(menuSlugs),
      date: z.coerce.date(),
      summary: z.string().trim().min(1),
      author: z.string().trim().min(1),
      authorRole: optionalText,
      hero: optionalText,
      heroAlt: optionalText,
      heroCaption: optionalText,
      blogUrl: z
        .string()
        .trim()
        .optional()
        .transform((value) => (value ? value : undefined))
        .pipe(z.url().optional()),
      sources: z
        .array(
          z.object({
            title: z.string().trim().min(1),
            url: z.url().optional(),
            note: z.string().trim().optional(),
          }),
        )
        .default([]),
      topics: z.array(z.string().trim().min(1)).default([]),
      points: z.array(z.string().trim().min(1)).default([]),
      draft: z.boolean().default(false),
    })
    .superRefine((data, ctx) => {
      if (data.hero && !data.hero.startsWith("/") && !data.hero.startsWith("https://")) {
        ctx.addIssue({
          code: "custom",
          path: ["hero"],
          message: "hero는 /로 시작하는 공개 경로이거나 https 주소여야 해요.",
        });
      }
      if (data.hero && !data.heroAlt) {
        ctx.addIssue({
          code: "custom",
          path: ["heroAlt"],
          message: "hero가 있으면 heroAlt도 적어요.",
        });
      }
    }),
});

export const collections = { articles };
