'use server'

import { revalidatePath } from 'next/cache';
import { addGuest } from '@/lib/guestStore';

export async function submitRSVP(formData: FormData) {
  const nombre = (formData.get('nombre') as string | null) ?? '';
  const cancion = (formData.get('cancion') as string | null) ?? '';
  const bebida = (formData.get('bebida') as string | null) ?? '';

  if (!nombre || nombre.trim().length < 2) {
    return {
      success: false,
      message: 'Por favor ingresá tu nombre (mínimo 2 caracteres).',
    };
  }

  try {
    await addGuest(nombre, cancion, bebida);
    revalidatePath('/lista');
    return {
      success: true,
      message: '¡Confirmado! Tu lugar está reservado para el 20 de diciembre.',
    };
  } catch (error) {
    console.error('Database Error:', error);
    return {
      success: false,
      message: 'No pudimos guardar tu confirmación. Probá de nuevo en un instante.',
    };
  }
}
