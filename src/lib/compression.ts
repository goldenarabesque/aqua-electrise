/**
 * Réduit une photo (JPEG, PNG, WEBP) dans le navigateur avant l'envoi :
 * 2000 px de côté au maximum, JPEG qualité 0,82. Une photo de téléphone de 4 à 8 Mo
 * passe ainsi à environ 0,5 Mo, ce qui tient dans la limite d'envoi des hébergeurs (Netlify : 6 Mo par requête).
 * HEIC et PDF sont envoyés tels quels. En cas d'échec, le fichier d'origine est conservé.
 */
export async function compresserPhoto(f: File, cote = 2000, qualite = 0.82): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 600 * 1024 || typeof createImageBitmap !== 'function') return f;
  try {
    const image = await createImageBitmap(f, { imageOrientation: 'from-image' });
    const k = Math.min(1, cote / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(image.width * k);
    canvas.height = Math.round(image.height * k);
    const g = canvas.getContext('2d');
    if (!g) return f;
    g.fillStyle = '#ffffff'; // fond blanc pour les PNG transparents
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(image, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/jpeg', qualite));
    if (!blob || blob.size >= f.size) return f;
    return new File([blob], f.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg', lastModified: f.lastModified });
  } catch {
    return f;
  }
}
