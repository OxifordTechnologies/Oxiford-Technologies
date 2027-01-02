import Image from "next/image";
import Link from "next/link";

/** Horizontal lockup assembled from the original logo artwork (mark + wordmark). Not redrawn. */
export function Logo({
  href = "/",
  className = "",
  onClick,
}: {
  href?: string;
  className?: string;
  onClick?: React.MouseEventHandler<HTMLAnchorElement>;
}) {
  return (
    <Link href={href} onClick={onClick} aria-label="Oxiford Technologies — home" className={`inline-flex shrink-0 items-center gap-2 sm:gap-3 ${className}`}>
      <Image src="/logo/oxiford-mark.png" alt="" width={657} height={574} sizes="56px" className="h-8 w-auto shrink-0 sm:h-11" />
      <Image src="/logo/oxiford-wordmark.png" alt="Oxiford Technologies" width={1049} height={212} sizes="(min-width: 640px) 180px, 128px" className="h-6 w-auto shrink-0 sm:h-8" />
    </Link>
  );
}
