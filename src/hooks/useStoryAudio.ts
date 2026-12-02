import { useCallback, useEffect, useRef, useState } from 'react';
import { AUDIO_MANIFEST, type AudioCue, type AudioTrack } from '../data/audioManifest';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';

export interface StoryAudioState {
  status: PlaybackStatus;
  activeCueId: string | null;
  activeSpeaker: string | null;
  activeSongId: string | null;
  currentTime: number;
  duration: number;
  playbackRate: number;
  errorMessage: string | null;
  playPage: () => void;
  togglePlayPause: () => void;
  toggleSong: (songId: string) => void;
  seekToCue: (cueId: string) => void;
  seekToTime: (seconds: number) => void;
  stop: () => void;
  setPlaybackRate: (rate: number) => void;
}

function findActiveCue(cues: AudioCue[], time: number): AudioCue | null {
  for (let i = 0; i < cues.length; i += 1) {
    const cue = cues[i];
    if (time >= cue.start - 0.08 && time <= cue.end + 0.12) {
      return cue;
    }
  }
  return null;
}

export function useStoryAudio(pageId: number): StoryAudioState {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const trackRef = useRef<AudioTrack | null>(AUDIO_MANIFEST.pages[pageId] ?? null);
  const rafRef = useRef<number | null>(null);

  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [activeCueId, setActiveCueId] = useState<string | null>(null);
  const [activeSpeaker, setActiveSpeaker] = useState<string | null>(null);
  const [activeSongId, setActiveSongId] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(AUDIO_MANIFEST.pages[pageId]?.duration ?? 0);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const syncProgress = useCallback(() => {
    const audio = audioRef.current;
    const track = trackRef.current;
    if (!audio || !track) return;

    const now = audio.currentTime;
    setCurrentTime(now);
    const cue = findActiveCue(track.cues, now);
    setActiveCueId(cue ? cue.id : null);
    setActiveSpeaker(cue ? cue.speaker : null);

    if (!audio.paused && !audio.ended) {
      rafRef.current = requestAnimationFrame(syncProgress);
    }
  }, []);

  const stop = useCallback(() => {
    stopLoop();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    const pageTrack = AUDIO_MANIFEST.pages[pageId] ?? null;
    trackRef.current = pageTrack;
    setStatus('idle');
    setActiveCueId(null);
    setActiveSpeaker(null);
    setActiveSongId(null);
    setCurrentTime(0);
    setDuration(pageTrack?.duration ?? 0);
    setErrorMessage(null);
  }, [pageId, stopLoop]);

  // Stop playback and load duration metadata when turning to a new page
  useEffect(() => {
    stop();
  }, [pageId, stop]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      stopLoop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, [stopLoop]);

  const startTrack = useCallback(
    (track: AudioTrack, songId: string | null, startAt = 0) => {
      stopLoop();
      setErrorMessage(null);

      let audio = audioRef.current;
      if (!audio) {
        audio = new Audio();
        audio.preload = 'auto';
        audioRef.current = audio;
      }

      const resolvedUrl = new URL(track.src, window.location.href).href;
      const needsLoad = audio.src !== resolvedUrl;

      trackRef.current = track;
      setActiveSongId(songId);
      setDuration(track.duration);

      const beginPlay = () => {
        if (!audio) return;
        audio.playbackRate = playbackRate;
        if (startAt > 0 && Number.isFinite(startAt)) {
          audio.currentTime = Math.min(startAt, Math.max(0, (audio.duration || track.duration) - 0.05));
        } else if (needsLoad) {
          audio.currentTime = 0;
        }
        audio
          .play()
          .then(() => {
            setStatus('playing');
            rafRef.current = requestAnimationFrame(syncProgress);
          })
          .catch(() => {
            setStatus('error');
            setErrorMessage('Браузер заблокировал воспроизведение. Нажмите кнопку воспроизведения ещё раз.');
          });
      };

      audio.onended = () => {
        stopLoop();
        setStatus('idle');
        setActiveCueId(null);
        setActiveSpeaker(null);
        setActiveSongId(null);
        setCurrentTime(0);
      };

      audio.onerror = () => {
        stopLoop();
        setStatus('error');
        setErrorMessage('Не удалось загрузить файл озвучки. Проверьте папку audio и попробуйте снова.');
      };

      audio.onloadedmetadata = () => {
        if (audio && Number.isFinite(audio.duration) && audio.duration > 0) {
          setDuration(audio.duration);
        }
      };

      if (needsLoad) {
        setStatus('loading');
        audio.src = resolvedUrl;
        audio.load();
        const onReady = () => {
          audio?.removeEventListener('canplay', onReady);
          beginPlay();
        };
        audio.addEventListener('canplay', onReady, { once: true });
      } else {
        beginPlay();
      }
    },
    [playbackRate, stopLoop, syncProgress]
  );

  const playPage = useCallback(() => {
    const track = AUDIO_MANIFEST.pages[pageId];
    if (!track) return;
    startTrack(track, null, 0);
  }, [pageId, startTrack]);

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (status === 'playing' && audio) {
      stopLoop();
      audio.pause();
      setStatus('paused');
      return;
    }
    if (status === 'paused' && audio && trackRef.current) {
      audio.playbackRate = playbackRate;
      audio
        .play()
        .then(() => {
          setStatus('playing');
          rafRef.current = requestAnimationFrame(syncProgress);
        })
        .catch(() => {
          setStatus('error');
          setErrorMessage('Не удалось возобновить воспроизведение.');
        });
      return;
    }
    playPage();
  }, [playPage, playbackRate, status, stopLoop, syncProgress]);

  const toggleSong = useCallback(
    (songId: string) => {
      if (activeSongId === songId && status === 'playing') {
        stop();
        return;
      }
      const songTrack = AUDIO_MANIFEST.songs[songId];
      if (!songTrack) return;
      startTrack(songTrack, songId, 0);
    },
    [activeSongId, startTrack, status, stop]
  );

  const seekToCue = useCallback(
    (cueId: string) => {
      const pageTrack = AUDIO_MANIFEST.pages[pageId];
      if (!pageTrack) return;
      const cue = pageTrack.cues.find((c) => c.id === cueId);
      if (!cue) return;
      startTrack(pageTrack, null, cue.start);
    },
    [pageId, startTrack]
  );

  const seekToTime = useCallback(
    (seconds: number) => {
      const audio = audioRef.current;
      const track = trackRef.current ?? AUDIO_MANIFEST.pages[pageId];
      if (!track) return;
      const clamped = Math.max(0, Math.min(track.duration, seconds));
      setCurrentTime(clamped);

      if (audio && audio.src && (status === 'playing' || status === 'paused')) {
        audio.currentTime = clamped;
        const cue = findActiveCue(track.cues, clamped);
        setActiveCueId(cue ? cue.id : null);
        setActiveSpeaker(cue ? cue.speaker : null);
      } else {
        startTrack(track, activeSongId, clamped);
      }
    },
    [activeSongId, pageId, startTrack, status]
  );

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, []);

  return {
    status,
    activeCueId,
    activeSpeaker,
    activeSongId,
    currentTime,
    duration,
    playbackRate,
    errorMessage,
    playPage,
    togglePlayPause,
    toggleSong,
    seekToCue,
    seekToTime,
    stop,
    setPlaybackRate,
  };
}
