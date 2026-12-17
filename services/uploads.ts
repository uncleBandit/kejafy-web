import { api, ApiError } from "./api";
import type { UploadPurpose, UploadResponse } from "@/types";

/**
 * Two-step upload used by the API: ask for a short-lived signed URL, PUT the
 * file straight to storage (R2/S3), then hand `fileUrl` back to the API in
 * whatever request needs it (listing video, avatar, KYC document...).
 * Returns 503 while storage isn't configured on the server.
 */
export async function uploadFile(file: File, purpose: UploadPurpose): Promise<string> {
  const target = await api<UploadResponse>("/api/v1/uploads", {
    method: "POST",
    body: { purpose, contentType: file.type, sizeBytes: file.size },
  });

  const response = await fetch(target.uploadUrl, {
    method: target.method || "PUT",
    headers: target.headers,
    body: file,
  });
  if (!response.ok) {
    throw new ApiError(response.status, "Upload failed. Please try again.");
  }
  return target.fileUrl;
}
