import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { fetchProjectBySlug } from "@/lib/data/projects";
import ProjectForm from "@/components/admin/ProjectForm";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await fetchProjectBySlug(id);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-solar-border">
        <Link
          href="/admin/projects"
          className="p-2 rounded-xl bg-white border border-solar-navy/10 text-solar-navy hover:bg-solar-navy/5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-solar-amber">
            Edit Project
          </span>
          <h1 className="font-display font-black text-xl sm:text-2xl text-solar-navy tracking-tight">
            {project.title}
          </h1>
        </div>
      </div>

      <ProjectForm initialProject={project} isEditing={true} />
    </div>
  );
}
