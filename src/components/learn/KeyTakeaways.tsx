import blocks from "@/components/blocks/blocks.module.css";
import styles from "./learn.module.css";

// The "if you remember nothing else" list near the top of every lesson.
export default function KeyTakeaways({ id, items }: { id?: string; items: string[] }) {
  return (
    <div id={id} className={`${blocks.sheet} ${styles.takeaways} scroll-mt-24`}>
      <p>Key takeaways</p>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
