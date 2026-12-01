import type { ProjectItem } from "@/content/projects";
import { listProjects } from "@/lib/server/services/projects.service";

export async function fetchProjects(): Promise<ProjectItem[]> {
  return listProjects();
}

export async function fetchProjectBySlug(
  slug: string
): Promise<ProjectItem | undefined> {
  const all = await listProjects();
  return all.find((p) => p.slug === slug || p.id === slug);
}

export async function fetchFeaturedProjects(): Promise<ProjectItem[]> {
  const all = await listProjects();
  return all.filter((p) => p.isFeatured).slice(0, 3);
}
