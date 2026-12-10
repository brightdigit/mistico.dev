import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string().max(80),
    description: z.string().max(170),
    published: z.coerce.date(),
    updated: z.coerce.date().optional(),
    cluster: z.enum(['queries', 'environments', 'core-data', 'credentials', 'conflicts', 'limits']),
    targetQueries: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const releases = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/releases' }),
  schema: z.object({
    version: z.string(),
    tag: z.string(),
    build: z.number().int().optional(),
    date: z.coerce.date(),
    channel: z.enum(['stable', 'beta']),
    notes: z
      .array(
        z.object({
          label: z.enum(['New', 'Improved', 'Fixed', 'Changed']),
          text: z.string(),
        }),
      )
      .default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { guides, releases };
