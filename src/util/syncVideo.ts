// keep this file identical to music-gallery/src/lib/syncVideo.ts

// how far (seconds) a frame may drift from the wall clock before we seek
const TOLERANCE = 0.06;
// seeking takes a moment, so aim slightly ahead of the clock
const SEEK_LEAD = 0.03;

/**
 * Locks a looping, muted video to the wall clock, so any page running this on the same file shows the same frame at
 * the same instant. Resolves once an in-sync frame is actually on screen.
 */
export function syncVideo(video: HTMLVideoElement): Promise<void> {
  return new Promise(resolve => {
    let synced = false;

    // where the loop should be at `wallMs`, in seconds
    const target = (wallMs: number) => (wallMs / 1000) % video.duration;

    function check(mediaTime: number, wallMs: number) {
      const expected = target(wallMs);
      const diff = Math.abs(mediaTime - expected);
      const drift = Math.min(diff, video.duration - diff); // the loop wraps

      if (drift > TOLERANCE) {
        synced = false;
        video.currentTime = target(wallMs + SEEK_LEAD * 1000);
      } else if (!synced) {
        synced = true;
        resolve();
      }
    }

    function start() {
      video.currentTime = target(Date.now() + SEEK_LEAD * 1000);
      video.play().catch(() => {});

      if (typeof video.requestVideoFrameCallback === "function") {
        const onFrame: VideoFrameRequestCallback =(_now, { mediaTime, expectedDisplayTime }) => {
          check(mediaTime, performance.timeOrigin + expectedDisplayTime);
          video.requestVideoFrameCallback(onFrame);
        };
        video.requestVideoFrameCallback(onFrame);
      } else setInterval(() => check(video.currentTime, Date.now()), 250);
    }

    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) start();
    else video.addEventListener("loadedmetadata", start, { once: true });
  });
}
