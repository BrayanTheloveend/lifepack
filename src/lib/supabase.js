import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client = null;

export function getSupabaseClient() {
  if (!client && supabaseUrl && supabaseKey) {
    client = createClient(supabaseUrl, supabaseKey);
  }
  return client;
}

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabaseKey);
}

/**
 * Téléverse une image ou une vidéo vers Supabase Storage (Bucket "products")
 * @param {File} file - Fichier sélectionné par l'utilisateur
 * @param {string} folder - Dossier de destination dans le bucket (ex: "products")
 * @param {function} onProgress - Callback de progression (0 à 100)
 * @returns {Promise<{ url: string, type: "image" | "video", name: string, size: number, storagePath: string }>}
 */
export async function uploadMediaToSupabase(file, folder = "products", onProgress = null) {
  const isVideo = file.type.startsWith("video/");
  const type = isVideo ? "video" : "image";

  if (!isSupabaseConfigured()) {
    console.warn("⚠️ [Supabase Storage] Supabase non configuré dans .env. Création d'une URL de prévisualisation locale.");
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += 25;
        if (onProgress) onProgress(progress);
        if (progress >= 100) {
          clearInterval(interval);
          resolve({
            url: URL.createObjectURL(file),
            type,
            name: file.name,
            size: file.size,
            simulated: true,
          });
        }
      }, 100);
    });
  }

  const supabase = getSupabaseClient();
  const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, "_");
  const fileName = `${Date.now()}_${cleanName}`;
  const filePath = folder ? `${folder}/${fileName}` : fileName;

  if (onProgress) onProgress(20);

  const { data, error } = await supabase.storage
    .from("products")
    .upload(filePath, file, {
      cacheControl: "3600",
      upsert: true,
      contentType: file.type,
    });

  if (error) {
    console.error("❌ Erreur upload Supabase Storage :", error);
    throw new Error(error.message || "Impossible de téléverser le fichier sur Supabase Storage");
  }

  if (onProgress) onProgress(80);

  const { data: urlData } = supabase.storage
    .from("products")
    .getPublicUrl(filePath);

  if (onProgress) onProgress(100);

  return {
    url: urlData.publicUrl,
    type,
    name: file.name,
    size: file.size,
    storagePath: data?.path || filePath,
  };
}
