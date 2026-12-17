"use client";

import { useState } from "react";
import Image from "next/image";
import clsx from "clsx";
import { getInitials } from "@/lib/initials";

const SIZES = {
  sm: { box: "size-8 text-xs", px: 32 },
  md: { box: "size-10 text-sm", px: 40 },
} as const;

type AvatarProps = {
  name: string;
  src?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
};

export function Avatar({ name, src, size = "sm", className }: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const { box, px } = SIZES[size];
  const showImage = Boolean(src) && failedSrc !== src;

  return (
    <span
      aria-hidden="true"
      className={clsx(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-ink font-semibold text-on-ink",
        box,
        className,
      )}
    >
      {showImage && src ? (
        <Image
          src={src}
          alt=""
          width={px}
          height={px}
          unoptimized
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          className="size-full object-cover"
        />
      ) : (
        getInitials(name)
      )}
    </span>
  );
}
