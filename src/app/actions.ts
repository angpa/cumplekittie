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
      message: 'Ingresá tu nombre (mínimo 2 caracteres) para emitir el Studio Pass.',
    };
  }

  try {
    await addGuest(nombre, cancion, bebida);
    revalidatePath('/lista');
    return {
      success: true,
      message: 'STUDIO PASS CONFIRMADO · NOS VEMOS EL 20 DE DICIEMBRE.',
    };
  } catch (error) {
    console.error('Database Error:', error);
    return {
      success: false,
      message: 'No pudimos guardar tu confirmación. Probá de nuevo en un instante.',
    };
  }
}
