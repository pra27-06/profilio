interface LogoProps {
  height?: number;
  className?: string;
}

export function Logo({ height = 38, className = "" }: LogoProps) {
  return (
    <img
      src="/logo-full.png"
      alt="Profilio"
      className={`select-none dark:drop-shadow-[0_0_8px_rgba(255,255,255,0.65)] ${className}`}
      style={{ height, width: "auto", display: "block" }}
    />
  );
}
