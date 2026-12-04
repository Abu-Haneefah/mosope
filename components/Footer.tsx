import Link from "next/link";
import { WEDDING } from "@/lib/constants";

export function Footer() {
  return (
    <footer
      style={{ background: "var(--grad-dark)" }}
      className="relative z-20 px-5 py-14 text-center text-mist"
    >
      <div className="mx-auto max-w-3xl">
        <p className="font-display text-[26px] tracking-wider text-mist md:text-[32px]">
          {WEDDING.hashtag}
        </p>
        <p className="mt-2 font-display text-[17px] tracking-wide text-petal">
          Mustopha &amp; Īmān
        </p>
        <p className="mt-1 font-sans text-[12px] tracking-[0.2em] text-mist/80 uppercase">
          {WEDDING.dateFull}
        </p>

        <div className="mx-auto my-6 h-px w-32 bg-petal/25" />

        <div className="flex flex-wrap items-center justify-center gap-6 font-sans text-[11px] tracking-[0.16em] text-mist/75 uppercase">
          <a href="#countdown" className="hover:text-porcelain">
            Countdown
          </a>
          <a href="#details" className="hover:text-porcelain">
            Details
          </a>
          <a href="#program" className="hover:text-porcelain">
            Program
          </a>
          <Link href="/invite/gift" className="hover:text-porcelain">
            Gifts
          </Link>
        </div>
      </div>
    </footer>
  );
}
