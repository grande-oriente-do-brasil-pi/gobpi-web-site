import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { isCommunicationSecretary } from "@/lib/authz";
import { lodgesRepository } from "infra/repository";
import SignOutButton from "@/components/portal/SignOutButton";
import PortalContent from "@/components/portal/PortalContent";

export const metadata = {
  title: "Portal do Irmão",
  description: "Área restrita - Boletins do Grande Oriente do Brasil - Piauí.",
};

// A geração de notícia com o Claude (server action chamada desta página)
// pode levar mais que o tempo padrão da função.
export const maxDuration = 120;

export default async function PortalPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const { name, lodges = [], gobPosition } = session.user;
  const PUBLISH_POSITIONS = ["Venerável Mestre", "Secretário", "Tesoureiro"];
  const hasPublishPermission =
    gobPosition || lodges.some((l) => PUBLISH_POSITIONS.includes(l.position));

  // Quem possui cargo na GOB pode publicar notícias em nome de qualquer loja.
  const newsLodges = gobPosition
    ? (await lodgesRepository.getAll().catch(() => [])).sort((a, b) =>
        a.name.localeCompare(b.name, "pt-BR"),
      )
    : lodges.filter((l) => PUBLISH_POSITIONS.includes(l.position));

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-16 text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-5">
          <div
            className="w-full h-full"
            style={{
              backgroundImage: `repeating-linear-gradient(
                45deg, transparent, transparent 40px,
                rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
              )`,
            }}
          />
        </div>
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-2">
            Área restrita
          </p>
          <h1 className="text-white font-serif text-4xl font-bold mb-2">
            Portal do Irmão
          </h1>
          <p className="text-gray-300 text-base">
            Bem-vindo, {name?.split(" ")[0]}.
          </p>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-end mb-8">
            <SignOutButton />
          </div>
          <PortalContent
            memberLodges={hasPublishPermission ? newsLodges : []}
            hasGobPosition={!!gobPosition}
            isCommunicationSecretary={isCommunicationSecretary(session)}
            memberDegree={session.user.degree}
          />
        </div>
      </section>
    </>
  );
}
