"use client";

import React, { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  MessageSquare,
  Edit,
  Trash2,
  Plus,
  X,
  Upload,
  AlertCircle,
  Cpu,
} from "lucide-react";
import { SolarPackage } from "@/content/packages";
import {
  deletePackageAction,
  savePackageAction,
} from "@/app/admin/packages/actions";

interface PackageFormState {
  packageKey: string;
  name: string;
  type: string;
  idealFor: string;
  unitsMonthly: string;
  billSavings: string;
  priceEstimate: string;
  warranty: string;
  badge: string;
  imageUrl: string;
  loadsText: string;
  hardwareText: string;
  whatsappMessage: string;
}

const EMPTY_FORM: PackageFormState = {
  packageKey: "",
  name: "",
  type: "Hybrid / On-Grid",
  idealFor: "",
  unitsMonthly: "",
  billSavings: "",
  priceEstimate: "",
  warranty: "25-Yr Panel Warranty • 5-Yr Inverter Warranty",
  badge: "Popular Package",
  imageUrl: "/images/pkg-6kw-rooftop.jpg",
  loadsText: "",
  hardwareText: "",
  whatsappMessage: "",
};

function toFormState(pkg: SolarPackage): PackageFormState {
  return {
    packageKey: pkg.id,
    name: pkg.name,
    type: pkg.type,
    idealFor: pkg.idealFor || "",
    unitsMonthly: pkg.unitsMonthly || "",
    billSavings: pkg.billSavings || "",
    priceEstimate: pkg.priceEstimate || "",
    warranty: pkg.warranty || "",
    badge: pkg.badge || "",
    imageUrl: pkg.image || "/images/pkg-6kw-rooftop.jpg",
    loadsText: (pkg.loads || []).join("\n"),
    hardwareText: (pkg.hardware || []).join("\n"),
    whatsappMessage: pkg.whatsappMessage || "",
  };
}

export default function PackagesManager({
  initialPackages,
}: {
  initialPackages: SolarPackage[];
}) {
  const router = useRouter();
  const [packages, setPackages] = useState<SolarPackage[]>(initialPackages);
  const [editingForm, setEditingForm] = useState<PackageFormState | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const openCreateModal = () => {
    setIsCreating(true);
    setErrorMsg("");
    setEditingForm({ ...EMPTY_FORM });
  };

  const openEditModal = (pkg: SolarPackage) => {
    setIsCreating(false);
    setErrorMsg("");
    setEditingForm(toFormState(pkg));
  };

  const closeModal = () => {
    setEditingForm(null);
    setErrorMsg("");
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingForm) return;

    setUploading(true);
    setErrorMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      setEditingForm({ ...editingForm, imageUrl: data.url });
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingForm) return;

    setSaving(true);
    setErrorMsg("");

    try {
      const fd = new FormData();
      if (editingForm.packageKey) {
        fd.append("packageKey", editingForm.packageKey);
      }
      fd.append("name", editingForm.name);
      fd.append("type", editingForm.type);
      fd.append("idealFor", editingForm.idealFor);
      fd.append("unitsMonthly", editingForm.unitsMonthly);
      fd.append("billSavings", editingForm.billSavings);
      fd.append("priceEstimate", editingForm.priceEstimate);
      fd.append("warranty", editingForm.warranty);
      fd.append("badge", editingForm.badge);
      fd.append("imageUrl", editingForm.imageUrl);
      fd.append("loads", editingForm.loadsText);
      fd.append("hardware", editingForm.hardwareText);
      fd.append("whatsappMessage", editingForm.whatsappMessage);

      const res = await savePackageAction(fd);
      if (!res.success) {
        throw new Error(res.error);
      }

      const savedKey = res.data?.packageKey || editingForm.packageKey;
      const updatedPkg: SolarPackage = {
        id: savedKey,
        name: editingForm.name.trim(),
        type: editingForm.type.trim(),
        idealFor: editingForm.idealFor.trim(),
        unitsMonthly: editingForm.unitsMonthly.trim(),
        billSavings: editingForm.billSavings.trim(),
        priceEstimate: editingForm.priceEstimate.trim() || undefined,
        loads: editingForm.loadsText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        hardware: editingForm.hardwareText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        warranty: editingForm.warranty.trim(),
        badge: editingForm.badge.trim(),
        image: editingForm.imageUrl.trim() || "/images/pkg-6kw-rooftop.jpg",
        whatsappMessage: editingForm.whatsappMessage.trim(),
      };

      setPackages((prev) => {
        const exists = prev.some((p) => p.id === savedKey);
        return exists
          ? prev.map((p) => (p.id === savedKey ? updatedPkg : p))
          : [...prev, updatedPkg];
      });

      closeModal();
      router.refresh();
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to save package");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (pkg: SolarPackage) => {
    if (!confirm(`Delete "${pkg.name}"? This cannot be undone.`)) return;
    setDeletingKey(pkg.id);
    const res = await deletePackageAction(pkg.id);
    setDeletingKey(null);
    if (res.success) {
      setPackages((prev) => prev.filter((p) => p.id !== pkg.id));
      router.refresh();
    } else {
      alert("Failed to delete package: " + res.error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-solar-border p-4 rounded-2xl shadow-2xs">
        <p className="text-xs text-solar-muted">
          Showing <strong className="text-solar-navy">{packages.length}</strong>{" "}
          turnkey packages. Changes update the live Services page immediately.
        </p>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4 text-solar-amber" />
          <span>Add New Package</span>
        </button>
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="bg-white border border-solar-border rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="relative h-44 w-full bg-solar-deep">
                <Image
                  src={pkg.image}
                  alt={pkg.name}
                  fill
                  className="object-cover opacity-90"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                {pkg.badge && (
                  <div className="absolute top-3 left-3">
                    <span className="bg-solar-amber text-solar-deep text-[10px] font-black uppercase px-2.5 py-1 rounded-md shadow-xs">
                      {pkg.badge}
                    </span>
                  </div>
                )}
                <div className="absolute top-3 right-3">
                  <span className="bg-solar-navy/90 text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {pkg.type}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-3">
                <h3 className="font-display font-bold text-base text-solar-navy">
                  {pkg.name}
                </h3>
                <p className="text-xs text-solar-muted">{pkg.idealFor}</p>

                <div className="p-3 bg-solar-alabaster border border-solar-border rounded-xl space-y-1 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-solar-muted">Monthly Units:</span>
                    <span className="font-bold text-solar-navy text-right">
                      {pkg.unitsMonthly}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-solar-muted">Est. Turnkey Price:</span>
                    <span className="font-bold text-solar-navy text-right">
                      {pkg.priceEstimate || "Inquire"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-solar-muted">Bill Savings:</span>
                    <span className="font-bold text-emerald-600 text-right">
                      {pkg.billSavings}
                    </span>
                  </div>
                </div>

                {pkg.loads?.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <p className="text-[10px] uppercase font-bold text-solar-navy">
                      Loads Handled:
                    </p>
                    {pkg.loads.slice(0, 3).map((l, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 text-xs text-solar-muted"
                      >
                        <CheckCircle2 className="w-3 h-3 text-solar-emerald shrink-0" />
                        <span className="truncate">{l}</span>
                      </div>
                    ))}
                  </div>
                )}

                {pkg.hardware?.length > 0 && (
                  <div className="space-y-1 pt-1">
                    <p className="text-[10px] uppercase font-bold text-solar-navy">
                      Hardware:
                    </p>
                    {pkg.hardware.slice(0, 2).map((h, i) => (
                      <div
                        key={i}
                        className="flex items-center gap-1.5 text-xs text-solar-muted"
                      >
                        <Cpu className="w-3 h-3 text-solar-amber shrink-0" />
                        <span className="truncate">{h}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="p-5 pt-0 space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openEditModal(pkg)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 bg-solar-navy hover:bg-solar-deep text-white font-display font-bold text-xs py-2.5 px-3 rounded-xl transition-all cursor-pointer"
                >
                  <Edit className="w-3.5 h-3.5 text-solar-amber" />
                  <span>Edit Package</span>
                </button>
                <button
                  type="button"
                  disabled={deletingKey === pkg.id}
                  onClick={() => handleDelete(pkg)}
                  title="Delete Package"
                  className="p-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <a
                href={`https://wa.me/923202200884?text=${encodeURIComponent(
                  pkg.whatsappMessage || `Hello Dream Solar, please share details for ${pkg.name}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-display font-bold text-xs py-2 px-4 rounded-xl transition-all"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Test WhatsApp Inquiry</span>
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Package Modal */}
      {editingForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-solar-deep/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-7 shadow-2xl border border-solar-border my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-solar-border mb-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-solar-amber">
                  {isCreating ? "New Turnkey System" : "Edit Solar Package"}
                </span>
                <h3 className="font-display font-black text-xl text-solar-navy">
                  {isCreating ? "Add Solar Package" : editingForm.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="p-2 rounded-xl text-solar-muted hover:text-solar-navy hover:bg-solar-subtle cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Package Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingForm.name}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, name: e.target.value })
                    }
                    placeholder="e.g. 6 kW Family Solar System"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    System Type *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingForm.type}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, type: e.target.value })
                    }
                    placeholder="e.g. Hybrid with Battery Backup"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Est. Turnkey Price
                  </label>
                  <input
                    type="text"
                    value={editingForm.priceEstimate}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        priceEstimate: e.target.value,
                      })
                    }
                    placeholder="e.g. Rs. 980,000 (Turnkey)"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={editingForm.badge}
                    onChange={(e) =>
                      setEditingForm({ ...editingForm, badge: e.target.value })
                    }
                    placeholder="e.g. Most Popular"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Monthly Generation
                  </label>
                  <input
                    type="text"
                    value={editingForm.unitsMonthly}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        unitsMonthly: e.target.value,
                      })
                    }
                    placeholder="e.g. 720 – 850 Units / Month"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Estimated Bill Savings
                  </label>
                  <input
                    type="text"
                    value={editingForm.billSavings}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        billSavings: e.target.value,
                      })
                    }
                    placeholder="e.g. Rs. 42,000 – 50,000 / mo"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Ideal For
                  </label>
                  <input
                    type="text"
                    value={editingForm.idealFor}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        idealFor: e.target.value,
                      })
                    }
                    placeholder="e.g. 5 to 10 Marla Homes"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Warranty Statement
                  </label>
                  <input
                    type="text"
                    value={editingForm.warranty}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        warranty: e.target.value,
                      })
                    }
                    placeholder="e.g. 25-Yr Panel Warranty • 5-Yr Inverter Warranty"
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>
              </div>

              {/* Image URL & Upload */}
              <div>
                <label className="block text-xs font-bold text-solar-navy mb-1">
                  Package Cover Image
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={editingForm.imageUrl}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        imageUrl: e.target.value,
                      })
                    }
                    className="flex-1 px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                  <label className="inline-flex items-center justify-center gap-1.5 bg-solar-subtle hover:bg-solar-border text-solar-navy font-bold text-xs px-3.5 py-2 rounded-xl border border-solar-border cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploading ? "Uploading..." : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                      disabled={uploading}
                    />
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Appliances Supported (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editingForm.loadsText}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        loadsText: e.target.value,
                      })
                    }
                    placeholder={"2 Inverter ACs (Day time)\n1 Refrigerator\nFans & LED Lights"}
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-solar-navy mb-1">
                    Hardware Included (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={editingForm.hardwareText}
                    onChange={(e) =>
                      setEditingForm({
                        ...editingForm,
                        hardwareText: e.target.value,
                      })
                    }
                    placeholder={"10x Tier-1 585W Panels\nKnox 6kW Hybrid Inverter\nElevated L2 Structure"}
                    className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-solar-navy mb-1">
                  WhatsApp Prefilled Quote Message
                </label>
                <textarea
                  rows={2}
                  value={editingForm.whatsappMessage}
                  onChange={(e) =>
                    setEditingForm({
                      ...editingForm,
                      whatsappMessage: e.target.value,
                    })
                  }
                  placeholder="Hello Dream Solar Energy, I want details and pricing for..."
                  className="w-full px-3.5 py-2 bg-solar-alabaster border border-solar-border rounded-xl text-xs text-solar-navy focus:outline-none focus:border-solar-navy"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-solar-border">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-solar-muted hover:text-solar-navy bg-solar-subtle cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="px-5 py-2.5 rounded-xl text-xs font-display font-bold bg-solar-navy hover:bg-solar-deep text-white shadow-sm cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : isCreating ? "Create Package" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
