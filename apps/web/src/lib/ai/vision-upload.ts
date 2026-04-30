import { createClient } from '@/utils/supabase/client';

/**
 * Perception Storage Utility
 * 
 * Handles uploading visual snapshots to Supabase Storage.
 * Snapshots are stored in a 'perceptions' bucket with a short TTL 
 * (to be configured in Supabase).
 */
export async function uploadPerceptualSnapshot(userId: string, dataUrl: string): Promise<string | null> {
  try {
    const supabase = createClient();
    
    // Convert base64 to Blob
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    
    const fileName = `${userId}/${Date.now()}.png`;
    
    // Upload to 'perceptions' bucket
    const { data, error } = await supabase.storage
      .from('perceptions')
      .upload(fileName, blob, {
        contentType: 'image/png',
        upsert: true
      });

    if (error) {
      // Fallback for demo: if bucket doesn't exist, use base64 (caution: large payloads)
      if (error.message.includes('bucket not found')) {
        console.warn('Perceptions bucket missing. Falling back to data URI.');
        return dataUrl;
      }
      throw error;
    }

    // Get public URL
    const { data: { publicUrl } } = supabase.storage
      .from('perceptions')
      .getPublicUrl(fileName);

    return publicUrl;
  } catch (err) {
    console.error('Snapshot upload failed:', err);
    return dataUrl; // Final fallback to base64
  }
}
