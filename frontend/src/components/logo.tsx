interface LogoProps {
  height?: number;
  className?: string;
}

export function Logo({ height = 38, className = "" }: LogoProps) {
  return (
    <span className="inline-flex items-center shrink-0">
      <img
        src="/logo-full.png"
        alt="Profilio"
        className={`select-none block dark:hidden ${className}`}
        style={{ height, width: "auto" }}
      />
      <img
        src="/logo-full-dark.png"
        alt="Profilio"
        className={`select-none hidden dark:block ${className}`}
        style={{ height, width: "auto" }}
      />
    </span>
  );
}
