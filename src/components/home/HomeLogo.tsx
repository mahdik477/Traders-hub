import Image from "next/image";
import { firmInitials } from "@/components/FirmBadge";
import styles from "./home.module.css";

/** Square logo tile. Decorative: the name is always printed beside it. */
export default function HomeLogo({ src, dark = false, name, large = false }: { src: string | null; dark?: boolean; name: string; large?: boolean }) {
  const px = large ? 58 : 44;
  return (
    <span aria-hidden="true" className={styles.logo} data-dark={dark || undefined} data-large={large || undefined}>
      {src ? <Image src={src} alt="" width={px} height={px} /> : firmInitials(name)}
    </span>
  );
}
