// Flatten and resize locally to avoid uploading camera metadata.
export async function prepare(file, portrait = false) {
  if (
    !file ||
    file.size > 20 * 1024 * 1024 ||
    !/^image\/(jpeg|png|heic|heif|webp|gif|avif)$/i.test(file.type)
  )
    throw Error("Choose a supported photo under 20 MB.");
  const img = new Image(),
    url = URL.createObjectURL(file);
  try {
    img.src = url;
    await img.decode();
    const w = img.naturalWidth,
      h = img.naturalHeight;
    const cw = portrait ? Math.min(w, h) : w,
      ch = portrait ? cw : h;
    const scale = Math.min(1, (portrait ? 640 : 1280) / Math.max(cw, ch));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(cw * scale));
    canvas.height = Math.max(1, Math.round(ch * scale));
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(
      img,
      (w - cw) / 2,
      (h - ch) / 2,
      cw,
      ch,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.84),
    );
    canvas.width = canvas.height = 1;
    if (!blob) throw Error();
    return blob;
  } catch {
    throw Error("Could not read this photo. Try a JPEG or PNG.");
  } finally {
    URL.revokeObjectURL(url);
  }
}
export const asFile = (blob) =>
  new File([blob], "photo.jpg", { type: "image/jpeg" });
