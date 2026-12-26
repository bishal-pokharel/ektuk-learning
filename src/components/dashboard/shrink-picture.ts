// Makes a picture small in the browser, BEFORE it is sent. A 5 MB phone photo becomes about
// 100 KB, so uploading works on slow internet too.
export async function shrinkPicture(file: File, maxSize: number): Promise<Blob | null> {
  try {
    const picture = await createImageBitmap(file); // fails if the file is not a picture
    const scale = Math.min(1, maxSize / Math.max(picture.width, picture.height)); // never bigger

    const canvas = document.createElement("canvas"); // an invisible piece of paper to draw on
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    canvas.getContext("2d")?.drawImage(picture, 0, 0, canvas.width, canvas.height);

    // WebP is small and keeps a see-through background. A browser that can't make it gives PNG.
    return await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.9));
  } catch {
    return null;
  }
}