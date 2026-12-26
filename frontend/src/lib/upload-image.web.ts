/** Browser upload: expo-file-system has no web support, so send the blob with fetch. */
export const uploadImage = async (
  url: string,
  uri: string
): Promise<{ status: number; body: string }> => {
  const image = await (await fetch(uri)).blob();
  URL.revokeObjectURL(uri);
  const form = new FormData();
  form.append('file', image, 'hand.jpg');

  // No Content-Type header: the browser has to add the multipart boundary itself.
  const response = await fetch(url, { method: 'POST', body: form });
  return { status: response.status, body: await response.text() };
};
