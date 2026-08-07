import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionCardProps {
  title?: string;
  description?: string;
  /** Right-aligned header actions */
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Use denser padding for compact panels */
  compact?: boolean;
}

/** Glassmorphic content section (SOT §5 primary card). */
export function SectionCard({ title, description, actions, children, className, compact }: SectionCardProps) {
  return (
    <section className={cn("glass-card", compact ? "px-5 py-4" : "px-6 py-5", className)}>
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {/* Card Title token (frontend_design.md SOT §3: 16px/600) --
                references .text-subheading explicitly rather than a raw
                text-base/font-semibold combo that happened to match the same
                values (Redesign Phase 5, 07-Aug-2026 typography audit). */}
            {title && <h2 className="text-subheading font-head text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-label">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      {children}
    </section>
  );
}
