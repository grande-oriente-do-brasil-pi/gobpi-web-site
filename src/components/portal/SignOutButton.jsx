"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton({
  className = "flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors",
}) {
  return (
    <button onClick={() => signOut({ callbackUrl: "/login" })} className={className}>
      <LogOut size={14} /> Sair
    </button>
  );
}
