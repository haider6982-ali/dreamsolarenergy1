import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import BlogForm from "@/components/admin/BlogForm";

export default function AdminNewBlogPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/admin/blogs"
          className="p-2 rounded-xl bg-white border border-solar-navy/10 text-solar-navy hover:bg-solar-navy/5 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="font-display font-black text-2xl text-solar-navy tracking-tight">
            Publish New Solar Guide / Blog
          </h1>
          <p className="text-xs text-solar-muted mt-0.5">
            Share technical solar expertise, MEPCO net metering guidelines, and customer insights.
          </p>
        </div>
      </div>

      <BlogForm />
    </div>
  );
}
