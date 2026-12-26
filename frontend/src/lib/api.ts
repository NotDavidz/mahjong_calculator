import type { ScanResult, ScoreResult } from '@/types';
import type { buildScoreRequest } from './scoring';
import { uploadImage } from './upload-image';

export const API_URL = (
  process.env.EXPO_PUBLIC_API_URL ?? 'https://pavos-riichi-calculator.onrender.com'
).replace(/\/$/, '');

/** A sleeping server needs up to a minute to answer. */
const TIMEOUT_MS = 90_000;

const withTimeout = <T>(request: Promise<T>): Promise<T> => {
  let timer: ReturnType<typeof setTimeout>;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error('The server did not answer')), TIMEOUT_MS);
  });
  return Promise.race([request, timeout]).finally(() => clearTimeout(timer));
};

/** The backend understood the request but could not score the hand. */
export class InvalidHandError extends Error {}

/** The photo was processed but contained no tiles. */
export class NoTilesError extends Error {}

/** Start waking a sleeping server while the player is still taking a photo. */
export const wakeServer = () => {
  fetch(`${API_URL}/health`).catch(() => {});
};

export const scanImage = async (uri: string, isSanma: boolean): Promise<ScanResult> => {
  const url = `${API_URL}/analyze-image${isSanma ? '?sanma=true' : ''}`;
  const { status, body } = await withTimeout(uploadImage(url, uri));
  if (status === 400 && body.includes('No tiles detected')) throw new NoTilesError();
  if (status !== 200) throw new Error(`Scan failed with status ${status}: ${body}`);
  return JSON.parse(body);
};

export const calculateScore = async (
  request: ReturnType<typeof buildScoreRequest>
): Promise<ScoreResult> => {
  const response = await withTimeout(
    fetch(`${API_URL}/calculate`, {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
  );
  if (!response.ok) throw new Error(`Calculation failed with status ${response.status}`);

  const data = await response.json();
  if (data.status === 'error') throw new InvalidHandError(data.message);
  return data;
};
