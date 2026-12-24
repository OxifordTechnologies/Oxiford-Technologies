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
    <Link href={href} onClick={onClick} aria-label="Oxiford Technologies — home" className={`inline-flex items-center gap-3 ${className}`}>
      <Image src="/logo/oxiford-mark.png" alt="" width={657} height={574} sizes="56px" className="h-10 w-auto sm:h-12" />
      <Image src="/logo/oxiford-wordmark.png" alt="Oxiford Technologies" width={1049} height={212} sizes="(min-width: 640px) 180px, 140px" className="h-7 w-auto sm:h-9" />
    </Link>
  );
}
