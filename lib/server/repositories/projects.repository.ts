import {
  ProjectItem,
  initialProjects as fallbackProjects,
} from "@/content/projects";
import { createAdminClient, getReadClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/types";
import { safeJsonParse } from "@/lib/server/utils/parsers";
import { CMS_FALLBACK_SOURCES, DEFAULT_PROJECT_IMAGE } from "./constants";

type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type InquiryRow = Database["public"]["Tables"]["inquiries"]["Row"];

interface ProjectFallbackMetadata {
  clientName?: string | null;
  completionDate?: string | null;
  coverImage?: string;
  hardwareSpecs?: string[];
  summary?: string | null;
  description?: string | null;
  isFeatured?: boolean;
}

export interface CreateProjectInput {
  title: string;
  slug: string;
  systemSize: string;
  systemType: string;
  location: string;
  clientName: string | null;
  completionDate: string | null;
  coverImage: string;
  videoUrl?: string | null;
  hardwareSpecs: string[];
  summary: string | null;
  description: string | null;
  isFeatured: boolean;
}

const VIDEO_URL_RE = /\.(mp4|webm|mov|m4v)(\?.*)?$/i;

function splitGalleryMedia(rawGallery: unknown): { gallery: string[]; videoUrl?: string } {
  if (!Array.isArray(rawGallery)) return { gallery: [] };
  const items = rawGallery.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
  const videoUrl = items.find((item) => VIDEO_URL_RE.test(item.trim()));
  const gallery = items.filter((item) => !VIDEO_URL_RE.test(item.trim()));
  return { gallery, videoUrl };
}

function mapProjectRow(row: ProjectRow): ProjectItem {
  const media = splitGalleryMedia(row.gallery);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    systemSize: row.system_size,
    systemType: row.system_type as ProjectItem["systemType"],
    location: row.location,
    clientName: row.client_name || undefined,
    completionDate: row.completion_date || undefined,
    coverImage: row.cover_image,
    videoUrl: media.videoUrl,
    gallery: media.gallery,
    hardwareSpecs: Array.isArray(row.hardware_specs)
      ? (row.hardware_specs as string[])
      : [],
    summary: row.summary || "",
    description: row.description || "",
    isFeatured: Boolean(row.is_featured),
    displayOrder: row.display_order || 0,
  };
}

function mapInquiryToProject(row: InquiryRow): ProjectItem | null {
  const meta = safeJsonParse<ProjectFallbackMetadata>(row.message);
  if (!meta) return null;
  const media = splitGalleryMedia(row.cart_items);

  return {
    id: row.id,
    slug: row.system_size || row.id,
    title: row.customer_name || "Solar Installation Project",
    systemSize: row.monthly_bill || "Custom System",
    systemType: (row.property_type || "residential") as ProjectItem["systemType"],
    location: row.area || "Vehari, Punjab",
    clientName: meta.clientName || undefined,
    completionDate: meta.completionDate || undefined,
    coverImage: meta.coverImage || DEFAULT_PROJECT_IMAGE,
    videoUrl: media.videoUrl,
    gallery: media.gallery,
    hardwareSpecs: Array.isArray(meta.hardwareSpecs) ? meta.hardwareSpecs : [],
    summary: meta.summary || "",
    description: meta.description || "",
    isFeatured: Boolean(meta.isFeatured),
    displayOrder: 0,
  };
}

export async function findAllProjects(): Promise<ProjectItem[]> {
  try {
    const supabase = getReadClient(true);
    if (!supabase) return fallbackProjects;

    const merged: ProjectItem[] = [];
    const seenSlugs = new Set<string>();

    // 1. Primary `projects` table
    const { data, error } = await (supabase.from("projects") as any)
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      for (const p of data as ProjectRow[]) {
        const item = mapProjectRow(p);
        seenSlugs.add(item.slug);
        merged.push(item);
      }
    }

    // 2. Fallback CMS records from `inquiries` (`source = 'cms_project'`)
    const { data: cmsData, error: cmsError } = await (
      supabase.from("inquiries") as any
    )
      .select("*")
      .eq("source", CMS_FALLBACK_SOURCES.PROJECT)
      .order("created_at", { ascending: false });

    if (!cmsError && Array.isArray(cmsData)) {
      for (const row of cmsData as InquiryRow[]) {
        const mapped = mapInquiryToProject(row);
        if (mapped && !seenSlugs.has(mapped.slug)) {
          seenSlugs.add(mapped.slug);
          merged.push(mapped);
        }
      }
    }

    // 3. Fallback showcase projects only when primary query fails
    if (error && cmsError) {
      for (const fb of fallbackProjects) {
        if (!seenSlugs.has(fb.slug)) {
          seenSlugs.add(fb.slug);
          merged.push(fb);
        }
      }
    }

    return merged;
  } catch (err) {
    console.warn("Falling back to local projects:", err);
    return fallbackProjects;
  }
}

export async function insertProject(
  input: CreateProjectInput
): Promise<{ data?: { id: string; slug: string }; error?: string }> {
  const supabase = createAdminClient();

  const galleryMedia = [
    input.coverImage,
    ...(input.videoUrl ? [input.videoUrl] : []),
  ];

  // 1. Primary `projects` table
  const { data, error } = await (supabase.from("projects") as any)
    .insert({
      title: input.title,
      slug: input.slug,
      system_size: input.systemSize,
      system_type: input.systemType,
      location: input.location,
      client_name: input.clientName,
      completion_date: input.completionDate,
      cover_image: input.coverImage,
      gallery: galleryMedia,
      hardware_specs: input.hardwareSpecs,
      summary: input.summary,
      description: input.description,
      is_featured: input.isFeatured,
      display_order: 0,
    })
    .select("id, slug")
    .single();

  if (!error && data) {
    return { data: data as { id: string; slug: string } };
  }

  // 2. Fallback to `inquiries` (`source = 'cms_project'`)
  const payload = JSON.stringify({
    clientName: input.clientName,
    completionDate: input.completionDate,
    coverImage: input.coverImage,
    hardwareSpecs: input.hardwareSpecs,
    summary: input.summary,
    description: input.description,
    isFeatured: input.isFeatured,
  });

  const { data: cmsData, error: cmsError } = await (
    supabase.from("inquiries") as any
  )
    .insert({
      source: CMS_FALLBACK_SOURCES.PROJECT,
      customer_name: input.title,
      phone: "N/A",
      area: input.location,
      property_type: input.systemType,
      system_size: input.slug,
      monthly_bill: input.systemSize,
      cart_items: galleryMedia,
      message: payload,
      status: "published",
    })
    .select("id")
    .single();

  if (cmsError) {
    return { error: cmsError.message };
  }

  return { data: { id: cmsData?.id, slug: input.slug } };
}

export async function updateProjectById(
  id: string,
  input: CreateProjectInput
): Promise<{ data?: { id: string; slug: string }; error?: string }> {
  const supabase = createAdminClient();

  const galleryMedia = [
    input.coverImage,
    ...(input.videoUrl ? [input.videoUrl] : []),
  ];

  // 1. Primary `projects` table
  const { data, error } = await (supabase.from("projects") as any)
    .update({
      title: input.title,
      slug: input.slug,
      system_size: input.systemSize,
      system_type: input.systemType,
      location: input.location,
      client_name: input.clientName,
      completion_date: input.completionDate,
      cover_image: input.coverImage,
      gallery: galleryMedia,
      hardware_specs: input.hardwareSpecs,
      summary: input.summary,
      description: input.description,
      is_featured: input.isFeatured,
    })
    .eq("id", id)
    .select("id, slug");

  if (!error && Array.isArray(data) && data.length > 0) {
    return { data: data[0] as { id: string; slug: string } };
  }

  // 2. Fallback to `inquiries` (`source = 'cms_project'`)
  const payload = JSON.stringify({
    clientName: input.clientName,
    completionDate: input.completionDate,
    coverImage: input.coverImage,
    hardwareSpecs: input.hardwareSpecs,
    summary: input.summary,
    description: input.description,
    isFeatured: input.isFeatured,
  });

  const { data: cmsData, error: cmsError } = await (
    supabase.from("inquiries") as any
  )
    .update({
      customer_name: input.title,
      area: input.location,
      property_type: input.systemType,
      system_size: input.slug,
      monthly_bill: input.systemSize,
      cart_items: galleryMedia,
      message: payload,
    })
    .eq("id", id)
    .eq("source", CMS_FALLBACK_SOURCES.PROJECT)
    .select("id")
    .single();

  if (cmsError) {
    return { error: cmsError.message };
  }

  return { data: { id: cmsData?.id || id, slug: input.slug } };
}

export async function deleteProjectById(id: string): Promise<{ error?: string }> {
  const supabase = createAdminClient();

  const { data: deleted, error } = await (supabase.from("projects") as any)
    .delete()
    .eq("id", id)
    .select("id");

  if (!error && Array.isArray(deleted) && deleted.length > 0) {
    return {};
  }

  const { error: cmsError } = await (supabase.from("inquiries") as any)
    .delete()
    .eq("id", id);

  return cmsError ? { error: cmsError.message } : {};
}
