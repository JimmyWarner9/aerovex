import React, { useEffect, useState } from 'react';

export default function BodyVideoBackground() {
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    fetch('/video/body-bg.mp4', { method: 'HEAD' })
      .then((res) => {
        if (res.ok && !res.headers.get('content-type')?.includes('text/html')) setHasVideo(true);
      })
      .catch(() => {});
  }, []);

  if (!hasVideo) return null;

  return (
    <div className="body-video-wrap" aria-hidden="true">
      <video
        className="body-video-el"
        src="/video/body-bg.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
      />
      <div className="body-video-scrim" />
    </div>
  );
}
