"use client";

/**
 * Reads a video's duration and grabs a poster frame (about 1s in) in the
 * browser, so a listing gets a thumbnail without server-side processing.
 * Resolves with nulls if the browser can't decode the file.
 */
export async function inspectVideo(file: File): Promise<{ durationSeconds: number | null; thumbnail: File | null }> {
  const url = URL.createObjectURL(file);
  try {
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.src = url;

    await new Promise<void>((resolve, reject) => {
      video.onloadedmetadata = () => resolve();
      video.onerror = () => reject(new Error("unreadable video"));
    });
    const duration = Number.isFinite(video.duration) ? Math.max(1, Math.round(video.duration)) : null;

    video.currentTime = Math.min(1, (video.duration || 2) / 2);
    await new Promise<void>((resolve, reject) => {
      video.onseeked = () => resolve();
      video.onerror = () => reject(new Error("seek failed"));
    });

    const canvas = document.createElement("canvas");
    const scale = Math.min(1, 1280 / (video.videoWidth || 1280));
    canvas.width = Math.round((video.videoWidth || 1280) * scale);
    canvas.height = Math.round((video.videoHeight || 720) * scale);
    canvas.getContext("2d")?.drawImage(video, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82));

    return {
      durationSeconds: duration,
      thumbnail: blob ? new File([blob], "thumbnail.jpg", { type: "image/jpeg" }) : null,
    };
  } catch {
    return { durationSeconds: null, thumbnail: null };
  } finally {
    URL.revokeObjectURL(url);
  }
}
