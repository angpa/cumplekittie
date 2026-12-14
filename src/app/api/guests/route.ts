import { NextResponse } from 'next/server';
import { listGuestNames } from '@/lib/guestStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const names = await listGuestNames();
    return NextResponse.json({ names });
  } catch {
    return NextResponse.json({ names: ['Pablo'] });
  }
}
