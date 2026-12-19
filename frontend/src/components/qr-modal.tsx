import { useRef } from "react";
import { QRCodeCanvas } from "qrcode.react";
import { Check, Copy, Download, X } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/toast";

interface QrModalProps {
  open: boolean;
  onClose: () => void;
  url: string;
  username: string;
  displayName?: string;
}

export function QrModal({ open, onClose, url, username, displayName }: QrModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const qrWrapRef = useRef<HTMLDivElement>(null);

  if (!open) return null;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    toast({ title: "Page URL copied!", description: url });
    setTimeout(() => setCopied(false), 1600);
  };

  const handleDownload = () => {
    const canvas = qrWrapRef.current?.querySelector("canvas");
    if (!canvas) return;
    const dataUrl = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = dataUrl;
    a.download = `profilio-${username}-qr.png`;
    a.click();
    toast({ title: "QR Code downloaded! 📱", description: `Saved profilio-${username}-qr.png` });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-sm animate-soft-pop"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm rounded-[2rem] bg-white dark:bg-[#1a132c] border border-purple-200/80 dark:border-purple-700/50 p-7 text-center shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR modal"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-muted transition-colors cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="space-y-1">
          <p className="text-xs font-extrabold uppercase tracking-wider text-primary">
            Scan & Share ✨
          </p>
          <h3 className="text-2xl font-black">{displayName || `@${username}`}</h3>
          <p className="text-xs text-muted-foreground font-semibold truncate">{url}</p>
        </div>

        <div
          ref={qrWrapRef}
          className="inline-flex p-4 rounded-3xl bg-gradient-to-br from-purple-50 via-white to-pink-50 border-2 border-purple-200/70 shadow-inner"
        >
          <QRCodeCanvas
            value={url}
            size={188}
            bgColor="#ffffff"
            fgColor="#2d1b69"
            level="M"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border bg-secondary/80 hover:bg-secondary text-xs font-extrabold transition-colors cursor-pointer"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? "Copied!" : "Copy URL"}</span>
          </button>
          <button
            type="button"
            onClick={handleDownload}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white text-xs font-extrabold shadow-md hover:scale-[1.02] transition-all cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Save QR PNG</span>
          </button>
        </div>
      </div>
    </div>
  );
}
