import Link from "next/link";

export type Crumb = { name: string; href?: string };

export default function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="현재 위치" className="text-[12.5px] text-ink-500">
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((c, i) => (
          <li key={c.name} className="flex items-center gap-1">
            {c.href ? (
              <Link href={c.href} className="hover:text-deep-900 hover:underline">
                {c.name}
              </Link>
            ) : (
              <span className="font-semibold text-ink-700">{c.name}</span>
            )}
            {i < items.length - 1 && <span aria-hidden="true">›</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.href ? { item: c.href } : {}),
    })),
  };
}
