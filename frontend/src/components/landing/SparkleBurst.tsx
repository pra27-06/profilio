import { useEffect, useState } from "react";

interface SparkleBurstProps {
  triggerKey: number;
  label?: string;
}

const SPARKS = [
  { tx: "-28px", ty: "-34px", color: "bg-[#E9C77B]" },
  { tx: "26px", ty: "-30px", color: "bg-[#F5BFD4]" },
  { tx: "-36px", ty: "-8px", color: "bg-[#BBA8FF]" },
  { tx: "34px", ty: "-6px", color: "bg-[#E9C77B]" },
  { tx: "0px", ty: "-40px", color: "bg-[#D8EDFF]" },
];

export function SparkleBurst({ triggerKey, label = "Copied ✨" }: SparkleBurstProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!triggerKey) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 1350);
    return () => clearTimeout(t);
  }, [triggerKey]);

  if (!triggerKey || !visible) return null;

  return (
    <span
      key={triggerKey}
      aria-hidden="true"
      className="pointer-events-none fixed bottom-7 right-7 z-50 flex items-center justify-center"
    >
      {SPARKS.map((s, idx) => (
        <span
          key={idx}
          style={
            {
              "--tx": s.tx,
              "--ty": s.ty,
              animation: "sparkleBurst 0.75s cubic-bezier(0.22, 1, 0.36, 1) forwards",
            } as React.CSSProperties
          }
          className={`absolute w-2.5 h-2.5 rounded-full ${s.color} shadow-sm`}
        />
      ))}
      <span className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#533c80] via-[#7c4d99] to-[#b57c16] text-white text-xs font-black shadow-lg animate-soft-pop">
        {label}
      </span>
    </span>
  );
}
