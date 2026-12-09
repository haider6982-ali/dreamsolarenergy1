import {
  deleteProjectById,
  findAllProjects,
  insertProject,
  updateProjectById,
  type CreateProjectInput,
} from "@/lib/server/repositories/projects.repository";
import { DEFAULT_PROJECT_IMAGE } from "@/lib/server/repositories/constants";
import {
  getFormBoolean,
  getFormNullableString,
  getFormString,
  parseStringList,
} from "@/lib/server/utils/parsers";
import { fail, ok } from "@/lib/server/utils/responses";
import { revalidateProjects } from "@/lib/server/utils/revalidate";
import { resolveSlug } from "@/lib/server/utils/slug";
import { verifyAdminSession } from "./auth.service";

export const listProjects = findAllProjects;

function parseProjectFormData(formData: FormData): CreateProjectInput | string {
  const title = getFormString(formData, "title");
  if (!title) return "Project title is required.";

  const slug = resolveSlug(getFormString(formData, "slug"), title);

  return {
    title,
    slug,
    systemSize: getFormString(formData, "systemSize"),
    systemType: getFormString(formData, "systemType", "residential"),
    location: getFormString(formData, "location", "Vehari, Punjab"),
    clientName: getFormNullableString(formData, "clientName"),
    completionDate: getFormNullableString(formData, "completionDate"),
    coverImage: getFormString(formData, "coverImage", DEFAULT_PROJECT_IMAGE),
    videoUrl: getFormNullableString(formData, "videoUrl"),
    hardwareSpecs: parseStringList(formData.get("hardwareSpecs")),
    summary: getFormNullableString(formData, "summary"),
    description: getFormNullableString(formData, "description"),
    isFeatured: getFormBoolean(formData, "isFeatured"),
  };
}

export async function createProject(formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const parsed = parseProjectFormData(formData);
    if (typeof parsed === "string") return fail(parsed);

    const res = await insertProject(parsed);
    if (res.error || !res.data) {
      return fail(res.error, "Failed to create project");
    }

    revalidateProjects(parsed.slug);
    return ok(res.data);
  } catch (err) {
    return fail(err, "Failed to create project");
  }
}

export async function updateProject(id: string, formData: FormData) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const parsed = parseProjectFormData(formData);
    if (typeof parsed === "string") return fail(parsed);

    const res = await updateProjectById(id, parsed);
    if (res.error || !res.data) {
      return fail(res.error, "Failed to update project");
    }

    revalidateProjects(parsed.slug);
    return ok(res.data);
  } catch (err) {
    return fail(err, "Failed to update project");
  }
}

export async function removeProject(id: string) {
  const authError = await verifyAdminSession();
  if (authError) return fail(authError);

  try {
    const res = await deleteProjectById(id);
    if (res.error) return fail(res.error);

    revalidateProjects();
    return ok();
  } catch (err) {
    return fail(err, "Failed to delete project");
  }
}
