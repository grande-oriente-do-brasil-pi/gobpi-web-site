import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import TrocarSenhaForm from "@/components/portal/TrocarSenhaForm";
import SignOutButton from "@/components/portal/SignOutButton";

export const metadata = {
  title: "Troca de senha obrigatória",
};

export default async function TrocarSenhaPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");
  if (!session.user.mustChangePassword) redirect("/portal");

  return (
    <div className="min-h-[70vh] bg-gradient-to-br from-primary to-primary-dark flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        <TrocarSenhaForm />
        <div className="flex justify-center mt-6">
          <SignOutButton className="flex items-center gap-2 text-sm text-gray-300 hover:text-white transition-colors" />
        </div>
      </div>
    </div>
  );
}
