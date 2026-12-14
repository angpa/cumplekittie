import { NextResponse } from 'next/server';
import { listIslandGuests } from '@/lib/guestStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const guests = await listIslandGuests();
    return NextResponse.json({
      guests,
      names: guests.map((g) => g.name),
    });
  } catch {
    return NextResponse.json({
      guests: [{ name: 'Pablo', avatar: 'bob' }],
      names: ['Pablo'],
    });
  }
}
