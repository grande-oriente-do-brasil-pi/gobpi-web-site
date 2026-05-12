"use client";

import { signOut } from "next-auth/react";
import { LogOut } from "lucide-react";

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="flex items-center gap-2 text-sm text-gray-400 hover:text-primary transition-colors"
    >
      <LogOut size={14} /> Sair
    </button>
  );
}
