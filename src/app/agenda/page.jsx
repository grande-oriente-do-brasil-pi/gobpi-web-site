import { CalendarDays } from "lucide-react";
import { eventsRepository } from "infra/repository";
import AgendaCalendar from "@/components/AgendaCalendar";

export const revalidate = 3600;

export const metadata = {
  title: "Agenda do Grão-Mestre",
  description: "Compromissos e eventos do Grande Oriente do Brasil - Piauí.",
};

export default async function AgendaPage() {
  const events = await eventsRepository.getAll({ limit: 500 }).catch(() => []);

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-20 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `repeating-linear-gradient(
              45deg, transparent, transparent 40px,
              rgba(197,151,58,0.5) 40px, rgba(197,151,58,0.5) 41px
            )`,
          }}
        />
        <div className="relative max-w-3xl mx-auto px-4">
          <p className="text-gold text-sm font-semibold uppercase tracking-[0.2em] mb-3">
            Compromissos
          </p>
          <h1 className="text-white font-serif text-4xl md:text-5xl font-bold mb-3">
            Agenda do Grão-Mestre
          </h1>
          <p className="text-gray-300">
            Eventos e visitas do Grande Oriente do Brasil — Piauí
          </p>
        </div>
      </div>

      <section className="py-16 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          {events.length === 0 ? (
            <div className="text-center py-20 text-gray-300">
              <CalendarDays size={48} className="mx-auto mb-4 opacity-30" />
              <p className="text-gray-400">Nenhum evento cadastrado ainda.</p>
            </div>
          ) : (
            <AgendaCalendar events={events} />
          )}
        </div>
      </section>
    </>
  );
}
