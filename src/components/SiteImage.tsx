import { needsDirectLoad } from "@/lib/image-hosts";
import Image, { type ImageProps } from "next/image";

/**
 * `next/image` sarmalayıcısı: yönetim panelinden girilen, izinli listede olmayan
 * adreslerdeki görselleri optimizasyona sokmadan doğrudan yükler.
 */
export default function SiteImage({ alt, ...props }: ImageProps) {
  return (
    <Image
      {...props}
      alt={alt}
      unoptimized={props.unoptimized || needsDirectLoad(props.src)}
    />
  );
}
