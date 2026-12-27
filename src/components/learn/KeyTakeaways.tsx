// The "if you remember nothing else" list near the top of every lesson.
// Plain type and lines on purpose: no ticks or icons.
export default function KeyTakeaways({ id, items }: { id?: string; items: string[] }) {
  return (
    <div id={id} className="lesson-slab scroll-mt-24 p-5 sm:p-7">
      <p className="text-xl font-bold tracking-tight" style={{ fontFamily: "var(--font-heading)" }}>
        Key takeaways
      </p>
      <ul className="mt-3">
        {items.map((item) => (
          <li key={item} className="border-t border-black/20 py-3 text-base leading-relaxed last:pb-0">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
