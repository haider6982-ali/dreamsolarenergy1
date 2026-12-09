"use server";

import {
  createProject,
  removeProject,
  updateProject,
} from "@/lib/server/services/projects.service";

export async function createProjectAction(formData: FormData) {
  return createProject(formData);
}

export async function updateProjectAction(id: string, formData: FormData) {
  return updateProject(id, formData);
}

export async function deleteProjectAction(id: string) {
  return removeProject(id);
}
