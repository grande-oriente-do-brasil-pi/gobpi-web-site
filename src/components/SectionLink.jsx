"use client";

import { useRouter, usePathname } from "next/navigation";

export default function SectionLink({ href, className, children }) {
  const router = useRouter();
  const pathname = usePathname();

  function handleClick(e) {
    e.preventDefault();
    const [path, hash] = href.split("#");
    if (!hash) { router.push(path); return; }

    if (pathname === path) {
      document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" });
    } else {
      sessionStorage.setItem("__scrollTo", hash);
      router.push(path);
    }
  }

  return (
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
