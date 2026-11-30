import type { Faq as FaqItem } from "@/lib/text";

export default function Faq({ items, title = "자주 묻는 질문" }: { items: FaqItem[]; title?: string }) {
  return (
    <section aria-labelledby="faq-heading">
      <h2 id="faq-heading" className="text-[20px] font-extrabold text-deep-900">
        {title}
      </h2>
      <div className="mt-3 divide-y divide-ink-100 overflow-hidden rounded-2xl border border-ink-100 bg-white">
        {items.map((item) => (
          <details key={item.q} className="group">
            <summary className="flex cursor-pointer list-none items-start gap-3 px-4 py-4 text-[15px] font-semibold text-deep-900 marker:hidden">
              <span className="mt-0.5 shrink-0 text-[13px] font-extrabold text-mint-600">Q</span>
              <span className="flex-1">{item.q}</span>
              <span className="mt-0.5 shrink-0 text-ink-300 transition group-open:rotate-180" aria-hidden="true">
                ▾
              </span>
            </summary>
            <div className="px-4 pb-4 pl-11">
              <p className="text-[14.5px] leading-relaxed text-ink-700">{item.a}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}

export function faqJsonLd(items: FaqItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}
