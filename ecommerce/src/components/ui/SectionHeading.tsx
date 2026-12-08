import Link from "next/link";

interface SectionHeadingProps {
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  align?: "left" | "center";
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  href,
  linkLabel,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const centered = align === "center";

  return (
    <div
      className={`mb-10 flex flex-col gap-4 sm:flex-row sm:items-end ${
        centered ? "sm:flex-col sm:items-center sm:text-center" : "justify-between"
      } ${className}`}
    >
      <div className={centered ? "max-w-2xl" : ""}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-3 font-display text-3xl font-medium tracking-tight text-ink md:text-[2.5rem]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-sm leading-7 text-muted">{description}</p>
        )}
      </div>

      {href && linkLabel && (
        <Link
          href={href}
          className="group inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink"
        >
          <span className="border-b border-ink/30 pb-0.5 transition group-hover:border-gold">
            {linkLabel}
          </span>
          <span aria-hidden className="transition group-hover:translate-x-0.5">
            →
          </span>
        </Link>
      )}
    </div>
  );
}
