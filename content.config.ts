import { defineCollection, defineContentConfig, z } from "@nuxt/content";

const cvPeriodSchema = z.object({
  start: z.string().nullable(),
  end: z.string().nullable(),
  expected: z.boolean().optional(),
});

export default defineContentConfig({
  collections: {
    cv: defineCollection({
      type: "data",
      source: "cv/*.yaml",
      schema: z.object({
        profile: z.object({
          name: z.string(),
          email: z.string(),
          website: z.string(),
          section_order: z.array(z.string()),
        }),
        education: z.array(
          z.object({
            institution: z.string(),
            location: z.string().optional(),
            degree: z.string(),
            period: cvPeriodSchema,
            grade: z.string(),
            highlights: z.array(z.string()).optional(),
            tags: z.array(z.string()).optional(),
          }),
        ),
        thesis: z
          .array(
            z.object({
              title: z.string(),
              supervisor: z.string(),
              period: cvPeriodSchema,
              summary: z.string().optional(),
              bullets: z.array(z.string()),
            }),
          )
          .optional(),
        experience: z.array(
          z.object({
            title: z.string(),
            organization: z.string(),
            location: z.string().optional(),
            period: cvPeriodSchema,
            project: z.string().optional(),
            supervisors: z.string().optional(),
            summary: z.string().optional(),
            bullets: z.array(z.string()),
            tags: z.array(z.string()).optional(),
          }),
        ),
        projects: z
          .array(
            z.object({
              name: z.string(),
              subtitle: z.string().optional(),
              tags: z.array(z.string()),
              period: cvPeriodSchema,
              bullets: z.array(z.string()),
            }),
          )
          .optional(),
        skills: z.array(
          z.object({
            category: z.string(),
            items: z.array(z.string()),
          }),
        ),
        awards: z
          .array(
            z.object({
              title: z.string(),
              issuer: z.string(),
              years: z.array(z.number()),
              status: z.string().optional(),
            }),
          )
          .optional(),
      }),
    }),
    biography: defineCollection({
      type: "page",
      source: "biography/*/*/*.md",
      schema: z.object({}),
    }),
    board: defineCollection({
      type: "data",
      source: "board/*/*/*.json",
      schema: z.object({
        locale: z.enum(["en", "sv"]),
        persona: z.enum(["anson", "audrye"]).default("anson"),
        order: z.number(),
        kind: z.enum(["photo", "code", "quote", "note"]),
        pathToImage: z.string().editor({ input: "media" }).optional(),
        caption: z.string().optional(),
        alt: z.string().optional(),
        aspect: z.enum(["portrait", "landscape", "square"]).default("portrait"),
        eyebrow: z.string().optional(),
        title: z.string().optional(),
        body: z.string().optional(),
        tag: z.string().optional(),
        x: z.number(),
        y: z.number(),
        w: z.number(),
        z: z.number().default(1),
      }),
    }),
  },
});
