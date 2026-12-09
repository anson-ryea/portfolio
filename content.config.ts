import { defineCollection, defineContentConfig, z } from "@nuxt/content";

export default defineContentConfig({
  collections: {
    experiences: defineCollection({
      type: "data",
      source: "experiences/*/*.json",
      schema: z.object({
        locale: z.enum(["en", "sv"]),
        startDate: z.date(),
        endDate: z.date(),
        location: z.string(),
        company: z.string(),
        title: z.string(),
        description: z.string(),
        highlights: z.array(z.string()),
        tags: z.array(z.string()),
        pathToLogo: z.string().editor({ input: "media" }),
      }),
    }),
    education: defineCollection({
      type: "data",
      source: "education/*/*.json",
      schema: z.object({
        locale: z.enum(["en", "sv"]),
        startDate: z.date(),
        endDate: z.date(),
        location: z.string(),
        school: z.string(),
        degree: z.string(),
        gpa: z.number(),
        maxGpa: z.number(),
        description: z.string(),
        highlights: z.array(z.string()),
        tags: z.array(z.string()),
        pathToLogo: z.string().editor({ input: "media" }),
        scholarships: z.array(
          z.object({
            name: z.string(),
            date: z.date(),
          }),
        ),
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
        kind: z.enum(["photo", "memo"]),
        pathToImage: z.string().editor({ input: "media" }).optional(),
        caption: z.string().optional(),
        alt: z.string().optional(),
        aspect: z.enum(["portrait", "landscape", "square"]).default("portrait"),
        variant: z.enum(["code", "quote", "note"]).optional(),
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
