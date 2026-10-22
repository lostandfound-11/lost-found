import Image from "next/image";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  sizes?: string;
  preload?: boolean;
  alt?: string;
};

export function Logo({ className, sizes = "120px", preload, alt = siteConfig.name }: LogoProps) {
  const { src, width, height } = siteConfig.logo;
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      sizes={sizes}
      preload={preload}
      className={cn("h-auto select-none", className)}
      draggable={false}
    />
  );
}
