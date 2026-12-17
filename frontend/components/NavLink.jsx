"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export default function NavLink({ href, children, className }) {
  const path = usePathname();
  const [inSection, setInSection] = useState(false);

  useEffect(() => {
    if (path !== "/" || href !== "/#how") return;
    function checkSection() {
      const section = document.getElementById("how");
      if (!section) return;
      const bounds = section.getBoundingClientRect();
      const marker = document.querySelector("header").getBoundingClientRect().bottom + 32;
      setInSection(bounds.top <= marker && bounds.bottom > marker);
    }
    checkSection();
    window.addEventListener("scroll", checkSection);
    window.addEventListener("resize", checkSection);
    return () => {
      window.removeEventListener("scroll", checkSection);
      window.removeEventListener("resize", checkSection);
    };
  }, [path, href]);

  const active = path === "/" && inSection ? "location" : path === href ? "page" : undefined;
  return <Link href={href} className={className} aria-current={active}>{children}</Link>;
}
