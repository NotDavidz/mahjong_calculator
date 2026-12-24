export const shareUrl = (code: string) => `${window.location.origin}/share#${code}`;

/** Opens the browser's share menu, or copies the link where there is none. */
export const shareLink = async (code: string): Promise<'shared' | 'copied'> => {
  const url = shareUrl(code);
  if (navigator.share) {
    try {
      await navigator.share({ url });
      return 'shared';
    } catch (error) {
      // Closing the menu is not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return 'shared';
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return 'copied';
  } catch {
    // Without clipboard access, at least show the link so it can be copied.
    window.prompt('', url);
    return 'shared';
  }
};
