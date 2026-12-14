'use server'

import { revalidatePath } from 'next/cache';
import { addGuest } from '@/lib/guestStore';

export async function submitRSVP(formData: FormData) {
  const rawNombre = (formData.get('nombre') as string | null) ?? '';
  const nombre = rawNombre.trim().replace(/\banabella\b/gi, 'Anabella');
  const cancion = (formData.get('cancion') as string | null) ?? '';
  const bebida = (formData.get('bebida') as string | null) ?? '';

  if (!nombre || nombre.trim().length < 2) {
    return {
      success: false,
      message: 'Ingresá tu nombre (mínimo 2 caracteres) para confirmar tu lugar.',
    };
  }

  try {
    await addGuest(nombre, cancion, bebida);
    revalidatePath('/lista');
    return {
      success: true,
      message: '¡Confirmado! Nos vemos en el cumple de Anabella.',
    };
  } catch (error) {
    console.error('Database Error:', error);
    return {
      success: false,
      message: 'No pudimos guardar tu confirmación. Probá de nuevo en un instante.',
    };
  }
}
