import { File, UploadType } from 'expo-file-system';

/** Native upload, streamed from disk. The browser version is in upload-image.web.ts. */
export const uploadImage = async (
  url: string,
  uri: string
): Promise<{ status: number; body: string }> => {
  const { status, body } = await new File(uri).upload(url, {
    httpMethod: 'POST',
    uploadType: UploadType.MULTIPART,
    fieldName: 'file',
    mimeType: 'image/jpeg',
    headers: { Accept: 'application/json' },
  });
  return { status, body };
};
