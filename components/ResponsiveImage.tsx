import Image from "next/image";
import { canOptimize } from "@/lib/image-src";

type Props = {
  src: string; alt: string; width: number; height: number; sizes?: string; priority?: boolean; className?: string;
  // Point de cadrage (« 50% 30% ») : zone gardée visible quand l'image est rognée.
  position?: string | null;
};

// Redimensionne et convertit les images (comme le faisait le CDN Sanity) quand c'est possible.
export default function ResponsiveImage({ src, alt, width, height, sizes, priority, className, position }: Props) {
  const style = position ? { objectPosition: position } : undefined;
  if (!canOptimize(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} width={width} height={height} className={className} style={style} loading={priority ? "eager" : "lazy"} />;
  }
  // `priority` est déprécié en Next 16 : chargement immédiat + priorité réseau haute pour l'image principale.
  return (
    <Image
      src={src} alt={alt} width={width} height={height} sizes={sizes} className={className} style={style}
      loading={priority ? "eager" : undefined} fetchPriority={priority ? "high" : undefined}
    />
  );
}
