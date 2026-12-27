import Image from "next/image";
import { firmInitials } from "@/components/FirmBadge";
import styles from "./home.module.css";

/** Square logo tile. Decorative: the name is always printed beside it. */
export default function HomeLogo({ src, dark = false, name }: { src: string | null; dark?: boolean; name: string }) {
  return (
    <span aria-hidden="true" className={styles.logo} data-dark={dark || undefined}>
      {src ? <Image src={src} alt="" width={44} height={44} /> : firmInitials(name)}
    </span>
  );
}
