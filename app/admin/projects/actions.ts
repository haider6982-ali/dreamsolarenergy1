"use server";

import {
  createProject,
  removeProject,
} from "@/lib/server/services/projects.service";

export async function createProjectAction(formData: FormData) {
  return createProject(formData);
}

export async function deleteProjectAction(id: string) {
  return removeProject(id);
}
