"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

export function MenuToggle() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.getElementById("mainNav")?.classList.toggle("open", open); }, [open]);
  return <button type="button" className="menu-t" aria-expanded={open} aria-controls="mainNav" onClick={() => setOpen((o) => !o)}>Menü</button>;
}
