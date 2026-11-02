"use client";

import { ResourcePage } from "@/components/admin/resource-page";
import { Badge } from "@/components/ui/badge";
import type { Faq } from "@/lib/types";

export default function FaqAdmin() {
  return (
    <ResourcePage<Faq>
      title="FAQ"
      singular="Question"
      endpoint="/admin/faqs"
      defaults={{ category: "Général", question: "", answer: "", position: 0, is_active: true }}
      columns={[
        { label: "Question", render: (f) => <span className="font-medium">{f.question}</span> },
        { label: "Rubrique", render: (f) => f.category },
        { label: "Statut", render: (f) => (f.is_active ? <Badge tone="success">Visible</Badge> : <Badge>Masquée</Badge>) },
      ]}
      fields={[
        { name: "category", label: "Rubrique", type: "text", required: true },
        { name: "position", label: "Ordre", type: "number" },
        { name: "question", label: "Question", type: "text", required: true, wide: true },
        { name: "answer", label: "Réponse", type: "textarea", required: true },
        { name: "is_active", label: "Visible", type: "checkbox" },
      ]}
    />
  );
}
