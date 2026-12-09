"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  UploadCloud,
  CheckCircle2,
  Loader2,
  X,
  Video,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { ProjectItem } from "@/content/projects";
import {
  createProjectAction,
  updateProjectAction,
} from "@/app/admin/projects/actions";

interface ProjectFormProps {
  initialProject?: ProjectItem;
  isEditing?: boolean;
}

export default function ProjectForm({
  initialProject,
  isEditing = false,
}: ProjectFormProps) {
  const router = useRouter();

  const [title, setTitle] = useState(initialProject?.title || "");
  const [slug, setSlug] = useState(initialProject?.slug || "");
  const [systemSize, setSystemSize] = useState(initialProject?.systemSize || "");
  const [systemType, setSystemType] = useState<string>(
    initialProject?.systemType || "residential"
  );
  const [location, setLocation] = useState(
    initialProject?.location || "Vehari, Punjab"
  );
  const [clientName, setClientName] = useState(initialProject?.clientName || "");
  const [completionDate, setCompletionDate] = useState(
    initialProject?.completionDate || ""
  );
  const [imageUrl, setImageUrl] = useState(initialProject?.coverImage || "");
  const [videoUrl, setVideoUrl] = useState(initialProject?.videoUrl || "");
  const [summary, setSummary] = useState(initialProject?.summary || "");
  const [description, setDescription] = useState(
    initialProject?.description || ""
  );
  const [specsText, setSpecsText] = useState(
    initialProject?.hardwareSpecs?.join("\n") || ""
  );
  const [isFeatured, setIsFeatured] = useState(
    initialProject?.isFeatured ?? false
  );

  const [uploading, setUploading] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isEditing) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "")
      );
    }
  };

  const handleFileUpload = async (file: File) => {
    setUploading(true);
    setErrorMessage("");

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "projects");

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to upload image");
      }

      setImageUrl(data.url);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload image");
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUpload = async (file: File) => {
    setUploadingVideo(true);
    setErrorMessage("");

    try {
      const ticketRes = await fetch("/api/upload/video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          fileSize: file.size,
          contentType: file.type || "video/mp4",
        }),
      });

      const ticket = await ticketRes.json();
      if (!ticketRes.ok) {
        throw new Error(ticket.error || "Failed to initialize video upload");
      }

      if (ticket.mode === "signed" && ticket.bucket && ticket.path && ticket.token) {
        const supabase = createClient();
        const { error: upErr } = await supabase.storage
          .from(ticket.bucket)
          .uploadToSignedUrl(ticket.path, ticket.token, file, {
            contentType: file.type || "video/mp4",
          });

        if (upErr) {
          throw new Error(upErr.message || "Failed uploading video to storage");
        }

        setVideoUrl(ticket.publicUrl);
      } else {
        const formData = new FormData();
        formData.append("file", file);
        const res = await fetch("/api/upload/video", {
          method: "PUT",
          body: formData,
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to save video locally");
        }
        setVideoUrl(data.url);
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to upload video");
    } finally {
      setUploadingVideo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!title || !systemSize || !imageUrl) {
      setErrorMessage("Please provide project title, system capacity, and cover image.");
      return;
    }

    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("slug", slug);
      formData.append("systemSize", systemSize);
      formData.append("systemType", systemType);
      formData.append("location", location);
      formData.append("clientName", clientName);
      formData.append("completionDate", completionDate);
      formData.append("coverImage", imageUrl);
      if (videoUrl.trim()) {
        formData.append("videoUrl", videoUrl.trim());
      }
      formData.append("summary", summary);
      formData.append("description", description);
      formData.append("hardwareSpecs", specsText);
      formData.append("isFeatured", isFeatured ? "true" : "false");

      const res =
        isEditing && initialProject
          ? await updateProjectAction(initialProject.id, formData)
          : await createProjectAction(formData);

      if (res.success) {
        window.dispatchEvent(new Event("solar:nav-start"));
        router.push("/admin/projects");
        router.refresh();
      } else {
        setErrorMessage(res.error || "Failed to save project.");
      }
    } catch (err: any) {
      setErrorMessage(err.message || "An unexpected error occurred.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="max-w-4xl space-y-8 pb-12">
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700">
          {errorMessage}
        </div>
      )}

      {/* Basic Info */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-solar-navy/10 shadow-xs space-y-6">
        <h3 className="font-display font-bold text-base text-solar-navy pb-3 border-b border-solar-navy/10">
          Installation Overview
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Project Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="e.g. 15 kW Three-Phase Hybrid Installation"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              System Capacity / Size *
            </label>
            <input
              type="text"
              required
              value={systemSize}
              onChange={(e) => setSystemSize(e.target.value)}
              placeholder="e.g. 15 kW Hybrid (Net-Metered) or 25 HP Tubewell"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Sector / Type
            </label>
            <select
              value={systemType}
              onChange={(e) => setSystemType(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy cursor-pointer"
            >
              <option value="residential">Residential Rooftop</option>
              <option value="commercial">Commercial & Retail</option>
              <option value="agricultural">Agricultural Tubewell</option>
              <option value="industrial">Industrial Facility</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Location / City
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Officers Colony, Vehari"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Client / Property Owner
            </label>
            <input
              type="text"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g. Chaudhry Nadeem Akhtar"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              Completion Date
            </label>
            <input
              type="text"
              value={completionDate}
              onChange={(e) => setCompletionDate(e.target.value)}
              placeholder="e.g. January 2026"
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
              URL Slug
            </label>
            <input
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs text-solar-muted font-mono"
            />
          </div>
        </div>
      </div>

      {/* Image Upload */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-solar-navy/10 shadow-xs space-y-4">
        <h3 className="font-display font-bold text-base text-solar-navy pb-3 border-b border-solar-navy/10">
          Project Photo
        </h3>

        {imageUrl ? (
          <div className="relative aspect-16/9 max-w-md rounded-2xl overflow-hidden border border-solar-navy/10 group">
            <Image
              src={imageUrl}
              alt="Project preview"
              fill
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => setImageUrl("")}
              className="absolute top-3 right-3 p-1.5 bg-red-600 text-white rounded-xl shadow-sm hover:bg-red-700 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <label className="block border-2 border-dashed border-solar-navy/20 hover:border-solar-amber rounded-3xl p-8 text-center cursor-pointer transition-colors">
            {uploading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="w-8 h-8 text-solar-amber animate-spin" />
                <span className="text-xs font-bold text-solar-navy">
                  Uploading to Supabase CDN...
                </span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <UploadCloud className="w-10 h-10 text-solar-muted" />
                <span className="text-xs font-bold text-solar-navy">
                  Click or drag photo to upload
                </span>
                <span className="text-[10px] text-solar-muted">
                  PNG, JPG, or WebP (Auto-saved to Supabase Storage)
                </span>
              </div>
            )}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              disabled={uploading}
              onChange={(e) => {
                if (e.target.files?.[0]) handleFileUpload(e.target.files[0]);
              }}
            />
          </label>
        )}

        {/* Optional Project Video Upload + URL Fallback */}
        <div className="pt-4 border-t border-solar-navy/10 space-y-3">
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-solar-navy">
              <Video className="w-3.5 h-3.5 text-solar-amber" />
              <span>Installation Video (Optional)</span>
            </label>
            <span className="text-[10px] text-solar-muted font-medium">
              MP4 / WebM / MOV • Max 50 MB
            </span>
          </div>

          {videoUrl ? (
            <div className="relative aspect-16/9 max-w-md rounded-2xl overflow-hidden border border-solar-navy/10 bg-black">
              <video
                src={videoUrl}
                poster={imageUrl || undefined}
                controls
                playsInline
                preload="metadata"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => setVideoUrl("")}
                className="absolute top-3 right-3 p-1.5 bg-red-600 text-white rounded-xl shadow-sm hover:bg-red-700 cursor-pointer"
                title="Remove video"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <label className="block border-2 border-dashed border-solar-navy/20 hover:border-solar-amber rounded-3xl p-6 text-center cursor-pointer transition-colors">
              {uploadingVideo ? (
                <div className="flex flex-col items-center gap-2">
                  <Loader2 className="w-8 h-8 text-solar-amber animate-spin" />
                  <span className="text-xs font-bold text-solar-navy">
                    Uploading video to Supabase Storage...
                  </span>
                  <span className="text-[10px] text-solar-muted">
                    Large videos may take a few seconds
                  </span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <Video className="w-9 h-9 text-solar-muted" />
                  <span className="text-xs font-bold text-solar-navy">
                    Click to upload installation video
                  </span>
                  <span className="text-[10px] text-solar-muted">
                    MP4, WebM, or MOV up to 50 MB (Direct upload to project-videos bucket)
                  </span>
                </div>
              )}
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v"
                className="hidden"
                disabled={uploadingVideo}
                onChange={(e) => {
                  if (e.target.files?.[0]) handleVideoUpload(e.target.files[0]);
                }}
              />
            </label>
          )}

          <div>
            <label className="block text-[11px] font-semibold text-solar-muted mb-1">
              Or paste Video URL (e.g. /videos/projects/...mp4)
            </label>
            <input
              type="text"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="/videos/projects/...mp4 or https://..."
              className="w-full px-4 py-2 rounded-xl border border-solar-navy/15 text-xs text-solar-navy focus:outline-hidden focus:border-solar-navy font-mono"
            />
          </div>
        </div>
      </div>

      {/* Technical Specs & Narrative */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-solar-navy/10 shadow-xs space-y-5">
        <h3 className="font-display font-bold text-base text-solar-navy pb-3 border-b border-solar-navy/10">
          Technical Specifications & Details
        </h3>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
            Hardware Specs (One per line)
          </label>
          <textarea
            rows={4}
            value={specsText}
            onChange={(e) => setSpecsText(e.target.value)}
            placeholder="26x Tier-1 585W N-Type Bifacial Panels&#10;Knox 15kW Three-Phase Inverter&#10;14-Gauge Galvanized L2 Frame&#10;MEPCO Green Meter Approval"
            className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
            Summary / Short Outcome
          </label>
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="e.g. Slashed monthly summer bills from Rs. 145,000 to zero with MEPCO Green Meter."
            className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-solar-navy mb-1.5">
            Full Engineering Narrative
          </label>
          <textarea
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the client's initial energy challenge, the engineering solution chosen, and the final generation outcomes..."
            className="w-full px-4 py-2.5 rounded-xl border border-solar-navy/15 text-xs sm:text-sm text-solar-navy focus:outline-hidden focus:border-solar-navy"
          />
        </div>

        <div className="flex items-center gap-2 pt-2">
          <input
            type="checkbox"
            id="isFeatured"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
            className="rounded border-solar-navy/20 text-solar-navy cursor-pointer"
          />
          <label htmlFor="isFeatured" className="text-xs font-bold text-solar-navy cursor-pointer">
            Feature this installation on Homepage
          </label>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-end gap-3">
        <Link
          href="/admin/projects"
          className="px-5 py-2.5 rounded-xl border border-solar-navy/20 text-xs font-bold text-solar-navy hover:bg-solar-navy/5"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving || uploading || uploadingVideo}
          className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-solar-amber" />
              <span>{isEditing ? "Saving Changes..." : "Publishing..."}</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4 text-solar-amber" />
              <span>{isEditing ? "Save Project Changes" : "Save & Publish Installation"}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
