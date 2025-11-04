import React from 'react';
import Hls from 'hls.js';
import { api } from '../utils/api.js';
import { usePlaybackHistory } from '../hooks/usePlaybackHistory.js';

export default function VideoPlayer({ source, subtitles = [], title, contentId, type = 'movie', onEnded, viewTarget, posterImage }) {
  const videoRef = React.useRef(null);
  const hlsRef = React.useRef(null);
  const { updateHistory } = usePlaybackHistory();

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (hlsRef.current) {
      hlsRef.current.destroy();
      hlsRef.current = null;
    }

    if (video.canPlayType('application/vnd.apple.mpegurl') || !source.endsWith('.m3u8')) {
      video.src = source;
    } else if (Hls.isSupported()) {
      const hls = new Hls();
      hls.loadSource(source);
      hls.attachMedia(video);
      hlsRef.current = hls;
    } else {
      video.src = source;
    }

    video.currentTime = 0;
    video.play().catch(() => {});

    return () => {
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
    };
  }, [source]);

  React.useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => {
      updateHistory({ id: contentId, title, position: video.currentTime, duration: video.duration, source, poster: posterImage, type });
    };
    const handleEnded = () => {
      updateHistory({ id: contentId, title, position: video.duration, duration: video.duration, source, poster: posterImage, type });
      if (onEnded) onEnded();
    };

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('ended', handleEnded);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('ended', handleEnded);
    };
  }, [contentId, onEnded, source, title, updateHistory]);

  React.useEffect(() => {
    async function increment() {
      try {
        const target = viewTarget || { id: contentId };
        await api.post('/catalog/views', { contentType: type, id: target.id, episodeId: target.episodeId });
      } catch (err) {
        console.warn('View increment failed', err);
      }
    }
    increment();
  }, [contentId, type, viewTarget?.id, viewTarget?.episodeId]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-3xl bg-black">
      <video
        ref={videoRef}
        controls
        playsInline
        className="h-full w-full"
        poster={posterImage}
      >
        {subtitles.map((track) => (
          <track key={track.lang} kind="subtitles" srcLang={track.lang} src={track.url} label={track.label} />
        ))}
      </video>
    </div>
  );
}
