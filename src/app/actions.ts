'use server'

import { revalidatePath } from 'next/cache';
import { addGuest, deleteGuest } from '@/lib/guestStore';
import { normalizeAvatarStyle } from '@/lib/avatars';
import { notifyGuestConfirmation } from '@/lib/notifyEmail';

export async function submitRSVP(formData: FormData) {
  const rawNombre = (formData.get('nombre') as string | null) ?? '';
  const nombre = rawNombre.trim().replace(/\banabella\b/gi, 'Anabella');
  const cancion = (formData.get('cancion') as string | null) ?? '';
  const bebida = (formData.get('bebida') as string | null) ?? '';
  const avatar = normalizeAvatarStyle(
    (formData.get('avatar') as string | null) ?? null
  );

  if (!nombre || nombre.trim().length < 2) {
    return {
      success: false,
      emailSent: false,
      message: 'Ingresá tu nombre (mínimo 2 caracteres) para confirmar tu lugar.',
    };
  }

  try {
    await addGuest(nombre, cancion, bebida, avatar);
    const notifyResult = await notifyGuestConfirmation({
      name: nombre,
      song: cancion,
      drink: bebida,
      avatar,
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

export async function removeGuestAction(formData: FormData) {
  const pin = (formData.get('pin') as string | null) ?? '';
  const idRaw = (formData.get('id') as string | null) ?? '';

  if (pin !== 'kittie2026' && pin !== 'kittie2024') {
    return;
  }

  const id = Number(idRaw);
  if (!Number.isFinite(id)) return;

  await deleteGuest(id);
  revalidatePath('/lista');
}
