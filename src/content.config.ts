import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { menuSlugs, subcategoriesFor } from "./lib/menus";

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
      subcategory: optionalText,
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
      if (!data.subcategory) return;
      const allowed = subcategoriesFor(data.menu);
      if (!allowed.includes(data.subcategory)) {
        ctx.addIssue({
          code: "custom",
          path: ["subcategory"],
          message: allowed.length
            ? `${data.menu}의 갈래는 ${allowed.join(", ")} 중에서 골라요.`
            : `${data.menu}에는 갈래를 적지 않아요.`,
        });
      }
    }),
});

export const collections = { articles };
