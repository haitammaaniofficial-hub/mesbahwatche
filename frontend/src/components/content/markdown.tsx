import ReactMarkdown from "react-markdown";
import { cn } from "@/lib/cn";

/** Renders CMS markdown. Raw HTML is not rendered (XSS-safe by default). */
export function Markdown({ children, className }: { children: string; className?: string }) {
  return (
    <div className={cn("prose-luxe", className)}>
      <ReactMarkdown
        components={{
          a: ({ href, children: c }) => {
            const safe = href && /^(https?:|mailto:|tel:|\/)/.test(href) ? href : undefined;
            const external = safe?.startsWith("http");
            return (
              <a href={safe} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {c}
              </a>
            );
          },
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}
