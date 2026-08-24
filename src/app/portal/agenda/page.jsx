import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { authOptions } from "@/lib/auth";
import { eventsRepository } from "infra/repository";
import { ArrowLeft, CalendarDays, PlusCircle, Pencil } from "lucide-react";

export const metadata = { title: "Agenda do Grão-Mestre" };

const STATUS_LABEL = { upcoming: "Futuro", done: "Concluído" };
const STATUS_CLASS = {
  upcoming: "bg-green-100 text-green-700",
  done: "bg-gray-100 text-gray-500",
};
const TYPE_LABEL = { institutional: "Institucional", visit: "Visita" };

export default async function AgendaPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.gobPosition) redirect("/portal");

  const events = (await eventsRepository.getAll({ limit: 100 }).catch(() => [])).sort(
    (a, b) => new Date(a.event_date) - new Date(b.event_date),
  );

  return (
    <>
      <div className="bg-gradient-to-br from-primary to-primary-dark py-12">
        <div className="max-w-5xl mx-auto px-4">
          <p className="text-gold text-xs font-semibold uppercase tracking-[0.2em] mb-2">
            Gestão
          </p>
          <h1 className="text-white font-serif text-3xl font-bold">
            Agenda do Grão-Mestre
          </h1>
        </div>
      </div>

      <section className="py-10 bg-white min-h-[60vh]">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex items-center justify-between mb-8">
            <Link
              href="/portal"
              className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary transition-colors"
            >
              <ArrowLeft size={14} /> Voltar ao portal
            </Link>
            <Link
              href="/portal/agenda/novo"
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-xl text-sm font-semibold hover:bg-primary-dark transition-colors"
            >
              <PlusCircle size={15} /> Novo evento
            </Link>
          </div>

          {events.length === 0 ? (
            <div className="text-center py-20 text-gray-300">
              <CalendarDays size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm text-gray-400">Nenhum evento cadastrado.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {events.map((ev) => {
                const date = new Date(ev.event_date);
                return (
                  <div
                    key={ev.id}
                    className="flex items-center gap-4 bg-white border border-gray-100 rounded-xl px-5 py-4 shadow-sm hover:shadow-md hover:border-gold/40 transition-all"
                  >
                    <div className="w-14 h-14 bg-primary/5 rounded-xl flex flex-col items-center justify-center flex-shrink-0">
                      <span className="font-bold text-primary text-lg leading-none">
                        {date.toLocaleString("pt-BR", { day: "2-digit" })}
                      </span>
                      <span className="text-gold text-xs font-semibold uppercase">
                        {date.toLocaleString("pt-BR", { month: "short" }).replace(".", "")}
                      </span>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-primary text-sm leading-tight truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {TYPE_LABEL[ev.type] ?? ev.type}
                        {ev.location && ` · ${ev.location}`}
                        {ev.event_time && ` · ${String(ev.event_time).slice(0, 5)}`}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-full flex-shrink-0 ${STATUS_CLASS[ev.status] ?? "bg-gray-100 text-gray-500"}`}
                    >
                      {STATUS_LABEL[ev.status] ?? ev.status}
                    </span>

                    <Link
                      href={`/portal/agenda/${ev.id}`}
                      prefetch={false}
                      className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-500 hover:border-gold hover:text-gold transition-colors flex-shrink-0"
                    >
                      <Pencil size={12} /> Editar
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
