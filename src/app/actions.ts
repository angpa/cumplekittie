'use server'

import { revalidatePath } from 'next/cache';
import { addGuest } from '@/lib/guestStore';
import { notifyGuestConfirmation } from '@/lib/notifyEmail';

export async function submitRSVP(formData: FormData) {
  const rawNombre = (formData.get('nombre') as string | null) ?? '';
  const nombre = rawNombre.trim().replace(/\banabella\b/gi, 'Anabella');
  const cancion = (formData.get('cancion') as string | null) ?? '';
  const bebida = (formData.get('bebida') as string | null) ?? '';

  if (!nombre || nombre.trim().length < 2) {
    return {
      success: false,
      emailSent: false,
      message: 'Ingresá tu nombre (mínimo 2 caracteres) para confirmar tu lugar.',
    };
  }

  try {
    await addGuest(nombre, cancion, bebida);
    const notifyResult = await notifyGuestConfirmation({
      name: nombre,
      song: cancion,
      drink: bebida,
      confirmedAt: new Date(),
    });
    revalidatePath('/lista');
    return {
      success: true,
      emailSent: notifyResult.sent,
      message: '¡Confirmado! Nos vemos en el cumple de Anabella.',
    };
  } catch (error) {
    console.error('Database Error:', error);
    return {
      success: false,
      emailSent: false,
      message: 'No pudimos guardar tu confirmación. Probá de nuevo en un instante.',
    };
  }
}
