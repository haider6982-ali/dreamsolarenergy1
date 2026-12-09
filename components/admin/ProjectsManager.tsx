"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  MapPin,
  Calendar,
  Layers,
  Loader2,
} from "lucide-react";
import { deleteProjectAction } from "@/app/admin/projects/actions";
import { ProjectItem } from "@/content/projects";

interface Props {
  initialProjects: ProjectItem[];
}

export default function ProjectsManager({ initialProjects }: Props) {
  const [projects, setProjects] = useState<ProjectItem[]>(initialProjects);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this solar project installation?")) return;
    setDeletingId(id);
    const res = await deleteProjectAction(id);
    setDeletingId(null);
    if (res.success) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
    } else {
      alert("Failed to delete project: " + res.error);
    }
  };

  return (
    <div className="space-y-6">
      {projects.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-solar-navy/20 p-16 text-center space-y-4">
          <Layers className="w-12 h-12 text-solar-muted mx-auto stroke-1" />
          <h3 className="font-display font-bold text-lg text-solar-navy">
            No projects added yet
          </h3>
          <p className="text-xs text-solar-muted max-w-sm mx-auto">
            Showcase your completed residential, commercial, and solar tube well installations to build trust with new customers.
          </p>
          <Link
            href="/admin/projects/new"
            className="inline-flex items-center gap-2 bg-solar-navy text-white text-xs font-bold px-5 py-2.5 rounded-xl shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 text-solar-amber" />
            <span>Add First Project</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-3xl border border-solar-navy/10 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="relative h-48 w-full bg-solar-navy/5">
                  <Image
                    src={proj.coverImage}
                    alt={proj.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="bg-solar-amber text-solar-deep text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                      {proj.systemSize}
                    </span>
                    {proj.videoUrl && (
                      <span className="bg-solar-deep/90 text-white text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">
                        Video
                      </span>
                    )}
                  </div>
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <Link
                      href={`/admin/projects/${proj.id}/edit`}
                      className="p-1.5 bg-white/90 hover:bg-white text-solar-navy rounded-lg shadow-sm"
                      title="Edit project"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/projects/${proj.slug}`}
                      target="_blank"
                      className="p-1.5 bg-white/90 hover:bg-white text-solar-navy rounded-lg shadow-sm"
                      title="View public page"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                    <button
                      disabled={deletingId === proj.id}
                      onClick={() => handleDelete(proj.id)}
                      className="p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-sm cursor-pointer disabled:opacity-70"
                      title="Delete project"
                    >
                      {deletingId === proj.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-solar-muted">
                    <span className="font-bold text-solar-amber uppercase">
                      {proj.systemType}
                    </span>
                    {proj.completionDate && (
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>{proj.completionDate}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display font-bold text-sm text-solar-navy line-clamp-2">
                    {proj.title}
                  </h3>

                  <div className="flex items-center gap-1 text-[11px] text-solar-muted pt-1">
                    <MapPin className="w-3 h-3 text-solar-amber shrink-0" />
                    <span className="truncate">{proj.location}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0">
                <div className="text-[10px] text-solar-muted border-t border-solar-navy/5 pt-3">
                  {proj.clientName ? `Client: ${proj.clientName}` : "Verified Field Deploy"}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
