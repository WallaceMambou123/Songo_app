import { useEffect, useRef, useCallback } from 'react';
import Sound from 'react-native-sound';

Sound.setCategory('Playback'); // Important : permet la lecture en arrière-plan

export type MusicTrack = 'menu' | 'game';

const TRACKS: Record<MusicTrack, string> = {
  menu: 'menu_music.m4a',
  game: 'game_music.m4a',
};

export const useMusic = () => {
  const soundRef = useRef<Sound | null>(null);
  const currentTrack = useRef<MusicTrack | null>(null);

  const play = useCallback((track: MusicTrack) => {
    // Ne recharge pas si c'est déjà la bonne musique
    if (currentTrack.current === track) return;

    // Stop et libère l'ancienne
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current.release();
      soundRef.current = null;
    }

    currentTrack.current = track;

    const sound = new Sound(TRACKS[track], Sound.MAIN_BUNDLE, (error) => {
      if (error) {
        console.log('Erreur chargement audio:', error);
        return;
      }
      sound.setNumberOfLoops(-1); // -1 = boucle infinie
      sound.setVolume(0.6);
      sound.play();
    });

    soundRef.current = sound;
  }, []);

  const stop = useCallback(() => {
    soundRef.current?.stop();
    soundRef.current?.release();
    soundRef.current = null;
    currentTrack.current = null;
  }, []);

  // Nettoyage quand le composant est démonté
  useEffect(() => {
    return () => { stop(); };
  }, []);

  return { play, stop };
};