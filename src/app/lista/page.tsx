import Link from 'next/link';
import { listGuests } from '@/lib/guestStore';
import { getAvatarLabel } from '@/lib/avatars';
import { removeGuestAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function ListaPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { pin } = await searchParams;

  if (pin !== 'kittie2026' && pin !== 'kittie2024') {
    return (
      <main className="min-h-screen fabulab-sky text-[#fff3eb] flex flex-col items-center justify-center p-6 text-center">
        <div className="max-w-md rounded-3xl border border-[#ff9fc9]/30 bg-[#2b1b2e]/80 backdrop-blur-md p-8">
          <p className="text-xs uppercase tracking-[0.28em] text-[#ff9fc9] mb-3">
            CUMPLE DE ANABELLA 2026
          </p>
          <h1 className="text-3xl font-semibold mb-2">Acceso reservado</h1>
          <p className="text-sm text-[#e7d3dc]/80">
            Esta lista está protegida.
          </p>
        </div>
      </main>
    );
  }

  const { guests, storage } = await listGuests();

  return (
    <main className="min-h-screen fabulab-sky text-[#fff3eb] px-5 py-12 selection:bg-[#ff9fc9] selection:text-[#2b1b2e]">
      <div className="max-w-3xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/15 pb-6 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#ff9fc9] mb-2">
              19 DE DICIEMBRE · 22HS
            </p>
            <h1 className="text-4xl md:text-5xl font-light tracking-tight">
              Lista de <span className="font-semibold text-[#ff9fc9]">Anabella</span>
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-[11px] uppercase tracking-wider px-3 py-1 rounded-full border border-white/20 bg-white/10">
              {storage === 'postgres'
                ? 'DB'
                : storage === 'gcs'
                ? 'GCP Storage'
                : 'Local'}
            </span>
            <Link
              href="/"
              className="text-xs uppercase tracking-widest text-[#ff9fc9] hover:underline underline-offset-4"
            >
              ← Invitación
            </Link>
          </div>
        </header>

        <div className="rounded-3xl border border-white/15 bg-[#241627]/75 backdrop-blur-md overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead className="bg-white/10 text-[#ff9fc9] text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">#</th>
                <th className="p-4">Nombre</th>
                <th className="p-4 hidden sm:table-cell">Avatar</th>
                <th className="p-4 text-right">Confirmado</th>
                <th className="p-4 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {guests.map((guest, i) => (
                <tr key={guest.id} className="hover:bg-white/5 transition-colors">
                  <td className="p-4 text-[#ff9fc9]/70">
                    {String(guests.length - i).padStart(2, '0')}
                  </td>
                  <td className="p-4 font-medium">{guest.name}</td>
                  <td className="p-4 hidden sm:table-cell text-xs text-[#e7d3dc]/85">
                    {getAvatarLabel(guest.avatar)}
                  </td>
                  <td className="p-4 text-right text-xs text-[#e7d3dc]/70">
                    {new Date(guest.created_at).toLocaleString('es-AR', {
                      timeZone: 'America/Argentina/Buenos_Aires',
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                  <td className="p-4 text-right">
                    <form action={removeGuestAction}>
                      <input type="hidden" name="pin" value={String(pin)} />
                      <input type="hidden" name="id" value={String(guest.id)} />
                      <button
                        type="submit"
                        className="text-xs text-[#ffb4b4] hover:text-white hover:underline cursor-pointer"
                      >
                        Eliminar
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
              {guests.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-10 text-center text-[#e7d3dc]/60">
                    Todavía no hay confirmaciones registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <footer className="mt-6 text-center text-xs tracking-widest text-[#e7d3dc]/70">
          {`TOTAL: ${guests.length} · Av. Santa Fe 2982`}
        </footer>
      </div>
    </main>
  );
}
