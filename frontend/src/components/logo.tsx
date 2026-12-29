interface LogoProps {
  height?: number;
  className?: string;
}

export function Logo({ height = 38, className = "" }: LogoProps) {
  return (
    <span className="inline-flex items-center rounded-2xl dark:bg-[#FFFDFB]/92 dark:px-2.5 dark:py-1 dark:shadow-sm transition-colors">
      <img
        src="/logo-full.png"
        alt="Profilio"
        className={`select-none ${className}`}
        style={{ height, width: "auto", display: "block" }}
      />
    </span>
  );
}
