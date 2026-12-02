"use strict";

// Offline activity replays the same game ticks as active play. Bound the replay
// so a changed device clock or a very old save cannot trigger an unbounded loop.
export const MAX_OFFLINE_PROGRESS_SECONDS = 8 * 60 * 60;
// A larger batch removes thousands of zero-delay timer turns during a long
// replay while still yielding often enough for Android to repaint the overlay.
export const OFFLINE_CATCHUP_BATCH_TICKS = 600;

export function getOfflineProgressSeconds(savedAtEpoch, now = Date.now()) {
    if (!Number.isSafeInteger(savedAtEpoch) || savedAtEpoch <= 0 || !Number.isFinite(now) || now <= savedAtEpoch) {
        return 0;
    }

    const elapsedSeconds = Math.floor((now - savedAtEpoch) / 1000);
    return Math.min(elapsedSeconds, MAX_OFFLINE_PROGRESS_SECONDS);
}

export function formatOfflineProgress(seconds) {
    const safeSeconds = Math.max(0, Math.floor(seconds));
    const hours = Math.floor(safeSeconds / 3600);
    const minutes = Math.floor((safeSeconds % 3600) / 60);

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }
    if (minutes > 0) {
        return `${minutes}m`;
    }
    return `${safeSeconds}s`;
}
