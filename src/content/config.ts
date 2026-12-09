import { defineCollection, z } from "astro:content";

const projects = defineCollection({
  type: "content",
  schema: z
    .object({
      title: z.string().optional(),
      judul: z.string().optional(),
      desc: z.string().default("isi satu kalimat tentang proyek ini"),
      category: z.enum(["web", "data"]).default("web"),
      order: z.number().default(99),
      tags: z.array(z.string()).optional(),
      tag: z.array(z.string()).optional(),
      demo: z.string().default("#"),
      repo: z.string().default("#"),
      image: z.string().default(""),
      gallery: z.array(z.string()).optional(),
      deskripsi: z.string().default("—"),
      hasil: z.string().default("—"),
      peran: z.string().default("—"),
    })
    .transform((data) => ({
      ...data,
      title: data.title ?? data.judul ?? "Tanpa Judul",
      tags: data.tags ?? data.tag ?? [],
    })),
});

const blog = defineCollection({
  type: "content",
  schema: z
    .object({
      title: z.string().optional(),
      judul: z.string().optional(),
      summary: z.string().default(""),
      lead: z.string().default(""),
      date: z.string().optional(),
      tanggal: z.string().optional(),
      category: z.string().optional(),
      kategori: z.string().optional(),
      time: z.string().default("3 min read"),
      cover: z.string().optional(),
      tags: z.array(z.string()).optional(),
      tag: z.array(z.string()).optional(),
    })
    .transform((data) => ({
      ...data,
      title: data.title ?? data.judul ?? "Untitled Article",
      date: data.date ?? data.tanggal ?? "Dec 01, 2026",
      category: data.category ?? data.kategori ?? "Web",
      tags: data.tags ?? data.tag ?? [data.category ?? data.kategori ?? "Web"],
    })),
});


export const collections = { projects, blog };
