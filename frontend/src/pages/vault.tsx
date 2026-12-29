import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  Award,
  Check,
  Copy,
  CreditCard,
  Download,
  Edit3,
  Eye,
  FileText,
  FolderLock,
  IdCard,
  Image as ImageIcon,
  Loader2,
  Lock,
  PenTool,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { AppLayout } from "@/components/layout";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/toast";

export type VaultCategory =
  | "signature"
  | "pan"
  | "id_card"
  | "document"
  | "certificate"
  | "other";

interface VaultFileMeta {
  id: string;
  label: string;
  category: VaultCategory;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  notes: string;
  createdAt: string;
}

const CATEGORIES: {
  key: VaultCategory;
  label: string;
  presetName: string;
  badgeClass: string;
  icon: typeof PenTool;
}[] = [
  {
    key: "signature",
    label: "Signature",
    presetName: "My Signature",
    badgeClass: "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300",
    icon: PenTool,
  },
  {
    key: "pan",
    label: "PAN Card",
    presetName: "PAN Card",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
    icon: CreditCard,
  },
  {
    key: "id_card",
    label: "ID Card",
    presetName: "Government ID Card",
    badgeClass: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300",
    icon: IdCard,
  },
  {
    key: "document",
    label: "Resume / PDF",
    presetName: "Resume / Document",
    badgeClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
    icon: FileText,
  },
  {
    key: "certificate",
    label: "Certificate",
    presetName: "Certificate",
    badgeClass: "bg-pink-100 text-pink-700 dark:bg-pink-950/60 dark:text-pink-300",
    icon: Award,
  },
  {
    key: "other",
    label: "Other Material",
    presetName: "Personal Material",
    badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
    icon: FolderLock,
  },
];

function formatBytes(bytes: number) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

async function blobToPngBlob(blob: Blob): Promise<Blob> {
  if (blob.type === "image/png") return blob;
  const imgUrl = URL.createObjectURL(blob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error("Image decode failed"));
      el.src = imgUrl;
    });
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth || img.width;
    canvas.height = img.naturalHeight || img.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas unavailable");
    ctx.drawImage(img, 0, 0);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((out) => {
        if (out) resolve(out);
        else reject(new Error("PNG conversion failed"));
      }, "image/png");
    });
  } finally {
    URL.revokeObjectURL(imgUrl);
  }
}

export default function PersonalVault() {
  const { token, username } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewUrlsRef = useRef<Record<string, string>>({});

  const [files, setFiles] = useState<VaultFileMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  // Upload form state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [category, setCategory] = useState<VaultCategory>("signature");
  const [notes, setNotes] = useState("");
  const [dragOver, setDragOver] = useState(false);

  // Filter & actions state
  const [filterCat, setFilterCat] = useState<"all" | VaultCategory>("all");
  const [search, setSearch] = useState("");
  const [thumbUrls, setThumbUrls] = useState<Record<string, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<{
    meta: VaultFileMeta;
    blobUrl: string;
  } | null>(null);
  const [editingItem, setEditingItem] = useState<VaultFileMeta | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const fetchBlob = useCallback(
    async (id: string) => {
      if (!token) throw new Error("Not authenticated");
      const res = await fetch(`/api/vault/files/${encodeURIComponent(id)}/content`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to fetch vault content");
      return res.blob();
    },
    [token]
  );

  const loadFiles = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch("/api/vault/files", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success && Array.isArray(data.files)) {
        setFiles(data.files);
      }
    } catch {
      toast({
        title: "Could not load Personal Vault",
        description: "Please refresh and try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [token, toast]);

  useEffect(() => {
    loadFiles();
  }, [loadFiles]);

  // Load secure Blob thumbnails for image files so private files never have public URLs
  useEffect(() => {
    let active = true;
    const imageFiles = files.filter(
      (f) => f.mimeType.startsWith("image/") && !previewUrlsRef.current[f.id]
    );
    if (imageFiles.length === 0 || !token) return;

    (async () => {
      for (const f of imageFiles) {
        try {
          const blob = await fetchBlob(f.id);
          if (!active) return;
          const url = URL.createObjectURL(blob);
          previewUrlsRef.current[f.id] = url;
          setThumbUrls((prev) => ({ ...prev, [f.id]: url }));
        } catch {
          // Skip failed thumbnail fetch
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [files, token, fetchBlob]);

  useEffect(() => {
    return () => {
      Object.values(previewUrlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const handlePresetClick = (cat: (typeof CATEGORIES)[number]) => {
    setCategory(cat.key);
    if (!label.trim() || CATEGORIES.some((c) => c.presetName === label.trim())) {
      setLabel(cat.presetName);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedFile) {
      toast({
        title: "Select a file first",
        description: "Choose a signature, PAN card, ID card, or PDF up to 5 MB.",
        variant: "destructive",
      });
      return;
    }

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("label", label.trim() || selectedFile.name);
      fd.append("category", category);
      fd.append("notes", notes.trim());

      const res = await fetch("/api/vault/files", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.file) {
        toast({
          title: "Upload failed",
          description: data.message || "Could not save file to vault.",
          variant: "destructive",
        });
        return;
      }

      setFiles((prev) => [data.file, ...prev]);
      setSelectedFile(null);
      setLabel("");
      setNotes("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      toast({
        title: "Saved privately to your Vault",
        description: `${data.file.label} is ready whenever you need it.`,
      });
    } catch {
      toast({
        title: "Upload error",
        description: "Network error while uploading.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  };

  const handleOpenPreview = async (item: VaultFileMeta) => {
    try {
      const cached = previewUrlsRef.current[item.id];
      if (cached) {
        setPreviewItem({ meta: item, blobUrl: cached });
        return;
      }
      const blob = await fetchBlob(item.id);
      const url = URL.createObjectURL(blob);
      previewUrlsRef.current[item.id] = url;
      setThumbUrls((prev) => ({ ...prev, [item.id]: url }));
      setPreviewItem({ meta: item, blobUrl: url });
    } catch {
      toast({
        title: "Preview failed",
        description: "Could not load this private file.",
        variant: "destructive",
      });
    }
  };

  const handleDownload = async (item: VaultFileMeta) => {
    try {
      const blob = await fetchBlob(item.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = item.fileName || item.label;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast({ title: "Downloaded", description: item.fileName });
    } catch {
      toast({
        title: "Download failed",
        variant: "destructive",
      });
    }
  };

  const handleCopyImage = async (item: VaultFileMeta) => {
    if (!item.mimeType.startsWith("image/")) return;
    try {
      if (typeof ClipboardItem === "undefined" || !navigator.clipboard?.write) {
        toast({
          title: "Clipboard image copy unavailable",
          description: "Your browser doesn't support copying image blobs directly—use Download instead.",
          variant: "destructive",
        });
        return;
      }
      const blob = await fetchBlob(item.id);
      const pngBlob = await blobToPngBlob(blob);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
      setCopiedId(item.id);
      toast({
        title: "Image copied!",
        description: `${item.label} copied to clipboard as PNG.`,
      });
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      toast({
        title: "Could not copy image",
        description: "Try clicking Download instead.",
        variant: "destructive",
      });
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !editingItem) return;
    setEditSaving(true);
    try {
      const res = await fetch(`/api/vault/files/${encodeURIComponent(editingItem.id)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          label: editingItem.label,
          category: editingItem.category,
          notes: editingItem.notes,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.file) {
        toast({
          title: "Could not update item",
          description: data.message || "Update failed.",
          variant: "destructive",
        });
        return;
      }
      setFiles((prev) => prev.map((f) => (f.id === data.file.id ? data.file : f)));
      setEditingItem(null);
      toast({ title: "Updated!" });
    } catch {
      toast({ title: "Update failed", variant: "destructive" });
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/vault/files/${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast({ title: "Delete failed", variant: "destructive" });
        return;
      }
      if (previewUrlsRef.current[id]) {
        URL.revokeObjectURL(previewUrlsRef.current[id]);
        delete previewUrlsRef.current[id];
      }
      setFiles((prev) => prev.filter((f) => f.id !== id));
      setConfirmDeleteId(null);
      toast({ title: "Removed from Personal Vault" });
    } catch {
      toast({ title: "Delete failed", variant: "destructive" });
    }
  };

  const filteredFiles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return files.filter((f) => {
      if (filterCat !== "all" && f.category !== filterCat) return false;
      if (!q) return true;
      return (
        f.label.toLowerCase().includes(q) ||
        f.fileName.toLowerCase().includes(q) ||
        (f.notes || "").toLowerCase().includes(q)
      );
    });
  }, [files, filterCat, search]);

  return (
    <AppLayout>
      <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/90 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold mb-2">
              <Lock className="h-3.5 w-3.5" />
              <span>Owner-Only Private Document Locker</span>
            </div>
            <h1 className="text-3xl font-black tracking-tight flex items-center gap-2.5">
              <FolderLock className="h-7 w-7 text-primary" />
              <span>Personal Vault</span>
            </h1>
            <p className="text-sm text-muted-foreground font-medium mt-1">
              Keep your Signature, PAN Card, ID Card, Resume, and personal materials handy to copy or download anytime—strictly private to @{username}.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border bg-card hover:bg-secondary text-xs font-extrabold shrink-0"
          >
            <span>Text Copy Snippets in Studio →</span>
          </Link>
        </div>

        {/* Security Assurance Strip */}
        <div className="rounded-2xl border border-purple-200/80 dark:border-purple-800/50 bg-purple-50/60 dark:bg-purple-950/25 p-4 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-purple-600 dark:text-purple-300 shrink-0 mt-0.5" />
          <div className="text-xs text-muted-foreground leading-relaxed">
            <strong className="text-foreground">Never published on public links:</strong> Files uploaded here require your signed-in session to preview or download. They are never shown on your <code className="px-1 py-0.5 rounded bg-background">/p/{username}</code> page, friend links, or public search.
          </div>
        </div>

        {/* Upload Form */}
        <form
          onSubmit={handleUpload}
          className="bg-card border rounded-3xl p-6 shadow-xs space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-black">Upload Material to Vault</h2>
              <p className="text-xs text-muted-foreground font-medium">
                Pick a quick preset or upload any PNG, JPG, WebP, PDF, or DOC file (max 5 MB, up to 30 items).
              </p>
            </div>
            <span className="text-xs font-extrabold text-muted-foreground">
              {files.length} / 30 used
            </span>
          </div>

          {/* Preset Chips */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handlePresetClick(cat)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                    active
                      ? "border-primary bg-primary/10 text-primary shadow-xs"
                      : "bg-background hover:bg-secondary text-muted-foreground"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          {/* Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const f = e.dataTransfer.files?.[0];
              if (f) {
                setSelectedFile(f);
                if (!label.trim()) setLabel(f.name.replace(/\.[^/.]+$/, ""));
              }
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-6 text-center cursor-pointer transition ${
              dragOver
                ? "border-primary bg-primary/5"
                : "border-border hover:border-purple-400 hover:bg-secondary/40"
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".png,.jpg,.jpeg,.webp,.gif,.pdf,.txt,.doc,.docx"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] || null;
                setSelectedFile(f);
                if (f && !label.trim()) {
                  setLabel(f.name.replace(/\.[^/.]+$/, ""));
                }
              }}
            />
            <div className="flex flex-col items-center gap-2">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-600/15 to-pink-500/15 text-primary flex items-center justify-center">
                <Upload className="h-5 w-5" />
              </div>
              {selectedFile ? (
                <div className="space-y-0.5">
                  <p className="text-sm font-black text-foreground">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground font-semibold">
                    {formatBytes(selectedFile.size)} · Click to change file
                  </p>
                </div>
              ) : (
                <div className="space-y-0.5">
                  <p className="text-sm font-extrabold">
                    Click to choose a file or drag &amp; drop here
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Signature PNG, PAN Card photo, ID Card, Resume PDF, Certificates (max 5 MB)
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-extrabold">Document Label</label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="e.g. My Transparent Signature, PAN Card"
                className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold">Quick Note (Optional)</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="e.g. Masked copy / for job portal forms"
                className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={uploading || !selectedFile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-md hover:opacity-95 transition cursor-pointer disabled:opacity-50"
            >
              {uploading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>{uploading ? "Uploading..." : "Save to Personal Vault"}</span>
            </button>
          </div>
        </form>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              type="button"
              onClick={() => setFilterCat("all")}
              className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition ${
                filterCat === "all"
                  ? "bg-foreground text-background border-foreground"
                  : "bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              All ({files.length})
            </button>
            {CATEGORIES.map((cat) => {
              const count = files.filter((f) => f.category === cat.key).length;
              if (count === 0) return null;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setFilterCat(cat.key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-extrabold border cursor-pointer transition ${
                    filterCat === cat.key
                      ? "bg-foreground text-background border-foreground"
                      : "bg-card text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {cat.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="h-4 w-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search signature, PAN, ID..."
              className="w-full h-9 pl-9 pr-3 rounded-xl border bg-card text-xs font-semibold"
            />
          </div>
        </div>

        {/* Vault Items Grid */}
        {loading ? (
          <div className="py-16 flex items-center justify-center text-muted-foreground text-sm font-semibold gap-2">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Unlocking your Personal Vault...</span>
          </div>
        ) : filteredFiles.length === 0 ? (
          <div className="rounded-3xl border bg-card p-12 text-center space-y-2">
            <FolderLock className="h-10 w-10 text-muted-foreground/60 mx-auto" />
            <h3 className="text-base font-black">
              {files.length === 0 ? "Your Personal Vault is empty" : "No matching materials"}
            </h3>
            <p className="text-xs text-muted-foreground max-w-md mx-auto">
              Upload your Signature PNG, PAN Card, ID Card, or Resume PDF above so you never have to dig through folders when filling forms.
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredFiles.map((item) => {
              const catMeta = CATEGORIES.find((c) => c.key === item.category) || CATEGORIES[5];
              const CatIcon = catMeta.icon;
              const isImg = item.mimeType.startsWith("image/");
              const isPdf = item.mimeType === "application/pdf";
              const thumb = thumbUrls[item.id];
              const isCopied = copiedId === item.id;

              return (
                <div
                  key={item.id}
                  className="bg-card border rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div>
                    {/* Visual Thumbnail */}
                    <div
                      onClick={() => handleOpenPreview(item)}
                      className="h-40 bg-secondary/45 border-b flex items-center justify-center overflow-hidden cursor-pointer relative group"
                    >
                      {isImg && thumb ? (
                        <img
                          src={thumb}
                          alt={item.label}
                          className="w-full h-full object-contain p-2 transition-transform group-hover:scale-105"
                        />
                      ) : isImg ? (
                        <ImageIcon className="h-8 w-8 text-muted-foreground animate-pulse" />
                      ) : (
                        <div className="flex flex-col items-center gap-1.5 text-muted-foreground">
                          <FileText className="h-10 w-10 text-primary/70" />
                          <span className="text-[11px] font-extrabold uppercase tracking-wider">
                            {isPdf ? "PDF Document" : "Document"}
                          </span>
                        </div>
                      )}
                      <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-full bg-black/65 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        Preview
                      </span>
                    </div>

                    {/* Metadata */}
                    <div className="p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${catMeta.badgeClass}`}
                        >
                          <CatIcon className="h-3 w-3" />
                          {catMeta.label}
                        </span>
                        <span className="text-[11px] font-semibold text-muted-foreground">
                          {formatBytes(item.sizeBytes)}
                        </span>
                      </div>
                      <h3 className="font-black text-sm truncate" title={item.label}>
                        {item.label}
                      </h3>
                      <p className="text-[11px] text-muted-foreground truncate" title={item.fileName}>
                        {item.fileName}
                      </p>
                      {item.notes ? (
                        <p className="text-xs text-foreground/80 bg-secondary/45 rounded-xl px-2.5 py-1.5 line-clamp-2">
                          {item.notes}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="px-4 pb-4 pt-1 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleOpenPreview(item)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border bg-background hover:bg-secondary text-xs font-extrabold cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>View</span>
                      </button>

                      {isImg && (
                        <button
                          type="button"
                          onClick={() => handleCopyImage(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-2 rounded-xl border bg-background hover:bg-secondary text-xs font-extrabold cursor-pointer"
                          title="Copy image to clipboard"
                        >
                          {isCopied ? (
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                          <span>{isCopied ? "Copied" : "Copy"}</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => handleDownload(item)}
                        className="p-2 rounded-xl border bg-background hover:bg-secondary cursor-pointer"
                        title="Download file"
                      >
                        <Download className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingItem({ ...item })}
                        className="p-2 rounded-xl border bg-background hover:bg-secondary cursor-pointer"
                        title="Edit label & note"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(item.id)}
                        className="p-2 rounded-xl border bg-background hover:bg-destructive/10 text-destructive cursor-pointer"
                        title="Delete from vault"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {confirmDeleteId === item.id && (
                      <div className="flex items-center justify-between gap-2 p-2 rounded-xl border border-destructive/40 bg-destructive/5 text-[11px]">
                        <span className="font-bold text-destructive">Delete forever?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="px-2.5 py-1 rounded-lg bg-destructive text-destructive-foreground font-extrabold cursor-pointer"
                          >
                            Yes
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2.5 py-1 rounded-lg border bg-background font-bold cursor-pointer"
                          >
                            No
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Secure File Preview Lightbox */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.meta.label}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs"
        >
          <div className="w-full max-w-3xl rounded-3xl border bg-card shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="px-5 py-3.5 border-b flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-black text-base truncate">{previewItem.meta.label}</h3>
                <p className="text-xs text-muted-foreground truncate">
                  {previewItem.meta.fileName} · {formatBytes(previewItem.meta.sizeBytes)}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {previewItem.meta.mimeType.startsWith("image/") && (
                  <button
                    type="button"
                    onClick={() => handleCopyImage(previewItem.meta)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-extrabold hover:bg-secondary cursor-pointer"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy Image</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleDownload(previewItem.meta)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  aria-label="Close preview"
                  className="p-1.5 rounded-xl hover:bg-secondary text-muted-foreground cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-secondary/30 p-4 flex items-center justify-center min-h-[320px]">
              {previewItem.meta.mimeType.startsWith("image/") ? (
                <img
                  src={previewItem.blobUrl}
                  alt={previewItem.meta.label}
                  className="max-w-full max-h-[70vh] object-contain rounded-xl shadow-sm bg-white"
                />
              ) : previewItem.meta.mimeType === "application/pdf" ? (
                <iframe
                  title={previewItem.meta.label}
                  src={previewItem.blobUrl}
                  className="w-full h-[68vh] rounded-xl border bg-white"
                />
              ) : (
                <div className="text-center space-y-3 py-10">
                  <FileText className="h-12 w-12 text-primary mx-auto" />
                  <p className="text-sm font-bold">
                    Inline preview isn&apos;t supported for this document type.
                  </p>
                  <button
                    type="button"
                    onClick={() => handleDownload(previewItem.meta)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download {previewItem.meta.fileName}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Edit Vault Item Modal */}
      {editingItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Edit Vault Item"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
        >
          <form
            onSubmit={handleSaveEdit}
            className="w-full max-w-md rounded-3xl border bg-card shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black">Edit Vault Material</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="p-1.5 rounded-xl hover:bg-secondary text-muted-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold">Label</label>
              <input
                type="text"
                required
                value={editingItem.label}
                onChange={(e) => setEditingItem({ ...editingItem, label: e.target.value })}
                className="w-full h-10 px-3.5 rounded-xl border bg-background text-sm font-semibold"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold">Category</label>
              <select
                value={editingItem.category}
                onChange={(e) =>
                  setEditingItem({
                    ...editingItem,
                    category: e.target.value as VaultCategory,
                  })
                }
                className="w-full h-10 px-3 rounded-xl border bg-background text-sm font-semibold"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-extrabold">Notes</label>
              <textarea
                rows={3}
                value={editingItem.notes}
                onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                className="w-full p-3 rounded-xl border bg-background text-xs font-medium resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl border text-xs font-bold hover:bg-secondary cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={editSaving}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                {editSaving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                <span>Save Changes</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </AppLayout>
  );
}
