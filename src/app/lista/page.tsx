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
      <main className="min-h-screen bg-[#050507] text-[#edf1ee] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md border-2 border-[#3f6eb8] bg-[#0e1014] p-8">
          <p className="font-bh-mono text-xs uppercase tracking-[0.3em] text-[#d91e2e] mb-3">
            C.A.V.E. // RESTRICTED CLEARANCE
          </p>
          <h1 className="font-bh-sans text-5xl text-[#3f6eb8] mb-3">
            ACCESS DENIED
          </h1>
          <p className="font-bh-mono text-xs text-[#939da3]">
            Esta lista de producción de Cumple Kittie 2026 está protegida.
          </p>
        </div>
      </main>
    );
  }

  const { guests, storage } = await listGuests();

  return (
    <main className="min-h-screen bg-[#dde3df] text-[#090a0c] px-5 py-12 selection:bg-[#3f6eb8] selection:text-white">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b-2 border-[#090a0c] pb-6 mb-8">
          <div>
            <p className="font-bh-mono text-xs uppercase tracking-[0.28em] text-[#b81623] mb-2">
              NUDE CLUB // CALL SHEET &amp; CAST LOG
            </p>
            <h1 className="font-bh-sans text-5xl md:text-6xl leading-none text-[#090a0c]">
              STUDIO CLEARANCE LIST
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-bh-mono text-[11px] uppercase tracking-wider px-3 py-1 border border-[#090a0c] bg-[#eef2ef]">
              {storage === 'postgres' ? 'POSTGRES ONLINE' : 'CLOUD RUN MEMORY'}
            </span>
            <Link
              href="/"
              className="font-bh-mono text-xs uppercase tracking-widest text-[#3f6eb8] font-bold hover:underline underline-offset-4"
            >
              ← Volver al Estudio
            </Link>
          </div>
        </header>

        <div className="border-2 border-[#090a0c] bg-[#eef2ef] shadow-[10px_10px_0px_#090a0c] overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-[#090a0c] text-[#edf1ee] font-bh-mono text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">UNIT</th>
                <th className="p-4">INVITADX</th>
                <th className="p-4 hidden sm:table-cell">TRACK / PEDIDO</th>
                <th className="p-4 hidden md:table-cell">LOOK / BRINDIS</th>
                <th className="p-4 text-right">TIMESTAMP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#090a0c]/15 text-sm">
              {guests.map((guest, i) => (
                <tr key={guest.id} className="hover:bg-[#cfd7d2]/60 transition-colors">
                  <td className="p-4 font-bh-mono text-xs font-bold text-[#b81623]">
                    #{String(guests.length - i).padStart(2, '0')}
                  </td>
                  <td className="p-4 font-bold">
                    {guest.name}
                    {guest.song && (
                      <p className="sm:hidden font-bh-mono text-xs text-[#424b47] mt-1">
                        ♪ {guest.song}
                      </p>
                    )}
                  </td>
                  <td className="p-4 hidden sm:table-cell font-bh-mono text-xs text-[#424b47]">
                    {guest.song || '—'}
                  </td>
                  <td className="p-4 hidden md:table-cell font-bh-mono text-xs text-[#424b47]">
                    {guest.drink || '—'}
                  </td>
                  <td className="p-4 text-right font-bh-mono text-xs text-[#424b47]">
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
                    className="p-12 text-center font-bh-mono text-sm text-[#424b47]"
                  >
                    -- NO STUDIO CLEARANCES RECORDED YET --
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="mt-8 text-center font-bh-mono text-xs uppercase tracking-[0.25em] text-[#424b47]">
          {`TOTAL CLEARED: ${guests.length} // AV. SANTA FE 2982`}
        </footer>
      </div>
    </main>
  );
}
