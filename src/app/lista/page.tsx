import Link from 'next/link';
import { listGuests } from '@/lib/guestStore';

export const dynamic = 'force-dynamic';

export default async function ListaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { pin } = await searchParams;

  if (pin !== 'kittie2026' && pin !== 'kittie2024') {
    return (
      <main className="min-h-screen bg-[#f3ede2] text-[#1e1b1b] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md border-2 border-[#1e1b1b] bg-[#fbf7ef] p-8 shadow-[8px_8px_0px_#990000]">
          <p className="font-typewriter text-xs uppercase tracking-[0.3em] text-[#990000] mb-3">
            SIDE B // PRIVATE LINER NOTES
          </p>
          <h1 className="font-steelfish text-5xl mb-3">ACCESO RESERVADO</h1>
          <p className="font-baskerville italic text-sm text-[#5a4e49]">
            Este libro de invitados de Cumple Kittie 2026 está protegido.
          </p>
        </div>
      </main>
    );
  }

  const { guests, storage } = await listGuests();

  return (
    <main className="min-h-screen bg-[#f3ede2] text-[#1e1b1b] px-5 py-12 selection:bg-[#990000] selection:text-white">
      <div className="max-w-4xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#1e1b1b] pb-6 mb-8">
          <div>
            <p className="font-typewriter text-xs uppercase tracking-[0.28em] text-[#990000] mb-2">
              KITTIE DEL REY // 2026 GUESTBOOK
            </p>
            <h1 className="font-steelfish text-5xl md:text-6xl leading-none">
              LISTA DE INVITADXS
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-typewriter text-[11px] uppercase tracking-wider px-3 py-1 border border-[#1e1b1b] bg-[#fbf7ef]">
              {storage === 'postgres' ? 'POSTGRES DB' : 'CLOUD RUN MEMORY'}
            </span>
            <Link
              href="/"
              className="font-typewriter text-xs uppercase tracking-widest text-[#990000] hover:underline underline-offset-4"
            >
              ← Volver a la Invitación
            </Link>
          </div>
        </header>

        <div className="border-2 border-[#1e1b1b] bg-[#fbf7ef] shadow-[10px_10px_0px_rgba(30,27,27,0.12)] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#1e1b1b] text-[#f3ede2] font-typewriter text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">#</th>
                <th className="p-4">Invitadx</th>
                <th className="p-4 hidden sm:table-cell">Track / Deseo</th>
                <th className="p-4 hidden md:table-cell">Brindis</th>
                <th className="p-4 text-right">Fecha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1e1b1b]/15 text-sm">
              {guests.map((guest, i) => (
                <tr key={guest.id} className="hover:bg-[#e6dccb]/50 transition-colors">
                  <td className="p-4 font-typewriter text-xs text-[#990000]">
                    {String(guests.length - i).padStart(2, '0')}
                  </td>
                  <td className="p-4 font-bold">
                    {guest.name}
                    {guest.song && (
                      <p className="sm:hidden font-baskerville italic font-normal text-xs text-[#5a4e49] mt-1">
                        ♪ {guest.song}
                      </p>
                    )}
                  </td>
                  <td className="p-4 hidden sm:table-cell font-baskerville italic text-[#5a4e49]">
                    {guest.song || '—'}
                  </td>
                  <td className="p-4 hidden md:table-cell font-typewriter text-xs text-[#5a4e49]">
                    {guest.drink || '—'}
                  </td>
                  <td className="p-4 text-right font-typewriter text-xs text-[#5a4e49]">
                    {new Date(guest.created_at).toLocaleString('es-AR', {
                      timeZone: 'America/Argentina/Buenos_Aires',
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                </tr>
              ))}
              {guests.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="p-12 text-center font-baskerville italic text-lg text-[#5a4e49]"
                  >
                    Todavía no hay invitadxs confirmadxs en esta sesión.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="mt-8 text-center font-typewriter text-xs uppercase tracking-[0.25em] text-[#5a4e49]">
          TOTAL CONFIRMADOS: {guests.length}
        </footer>
      </div>
    </main>
  );
}
