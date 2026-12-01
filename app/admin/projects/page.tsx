import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { fetchProjects } from "@/lib/data/projects";
import ProjectsManager from "@/components/admin/ProjectsManager";

export const revalidate = 0;

export default async function AdminProjectsPage() {
  const projects = await fetchProjects();

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-solar-amber">
            Portfolio & Track Record
          </span>
          <h1 className="font-display font-black text-2xl sm:text-3xl text-solar-navy tracking-tight mt-0.5">
            Real Solar Installations
          </h1>
          <p className="text-xs text-solar-muted mt-1">
            Manage your completed residential rooftop, commercial plaza, and agricultural tube well installations.
          </p>
        </div>

        <Link
          href="/admin/projects/new"
          className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-solar-amber" />
          <span>Add New Installation</span>
        </Link>
      </div>

      <ProjectsManager initialProjects={projects} />
    </div>
  );
}
