import { collections } from '../db/collections.ts';

/** Releases expired 10-minute holds so other patients can book the slot. */
async function releaseExpiredHolds(): Promise<void> {
  try {
    await collections.slots().updateMany(
      { status: 'held', holdUntil: { $lt: new Date() } },
      { $set: { status: 'available' }, $unset: { holdUntil: '' } },
    );
  } catch (err) {
    console.error('holdCleaner failed:', err);
  }
}

export function startHoldCleaner(): NodeJS.Timeout {
  const timer = setInterval(() => void releaseExpiredHolds(), 60_000);
  timer.unref();
  return timer;
}
