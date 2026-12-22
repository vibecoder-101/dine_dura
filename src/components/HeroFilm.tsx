'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export function HeroFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const userPaused = useRef(false);
  const play = () => {
    const film = video.current;
    if (!film) return;
    if (!film.src)
      film.src = window.matchMedia('(max-width:740px)').matches
        ? '/videos/dine-dura-mobile.mp4'
        : '/videos/dine-dura.mp4';
    film.muted = true;
    film.play().catch(() => {
      /* A tap on the play control can override autoplay restrictions. */
    });
  };
  useEffect(() => {
    const film = video.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const connection = (
      navigator as Navigator & { connection?: { saveData?: boolean } }
    ).connection;
    let visible = false;
    function update() {
      if (
        !visible ||
        document.hidden ||
        reduced.matches ||
        connection?.saveData ||
        userPaused.current
      )
        film.pause();
      else play();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(film);
    document.addEventListener('visibilitychange', update);
    reduced.addEventListener('change', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      reduced.removeEventListener('change', update);
      film.pause();
    };
  }, []);
  return (
    <>
      <video
        ref={video}
        className="gardenFilm"
        muted
        playsInline
        loop
        preload="none"
        aria-hidden="true"
        onPlaying={(e) => {
          e.currentTarget.classList.add('filmReady');
          setPlaying(true);
        }}
        onPause={() => setPlaying(false)}
        onError={(e) => {
          e.currentTarget.classList.remove('filmReady');
          setFailed(true);
        }}
      />
      {!failed && (
        <button
          className="filmToggle"
          aria-label={
            playing ? 'Pause background video' : 'Play background video'
          }
          onClick={() => {
            userPaused.current = playing;
            if (playing) video.current?.pause();
            else play();
          }}
        >
          {playing ? <Pause size={17} /> : <Play size={17} />}
        </button>
      )}
    </>
  );
}
