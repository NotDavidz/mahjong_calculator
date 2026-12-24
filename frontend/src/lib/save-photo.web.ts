/**
 * Browsers have no photo gallery to save to. This file also keeps
 * expo-media-library out of the web bundle, where importing it crashes the app.
 */
export const savePhoto = async (_uri: string): Promise<void> => {};
