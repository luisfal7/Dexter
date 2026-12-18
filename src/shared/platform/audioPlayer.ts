import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioStatus,
} from 'expo-audio';

// English: Playback status lifecycle exposed to UI components consuming the Pokémon cry player
// Español: Ciclo de vida del estado de reproducción expuesto a los componentes UI que consumen el sonido Pokémon
export type CryPlaybackStatus = 'idle' | 'playing' | 'unavailable';

// English: Public return contract for the usePokemonCryPlayer hook
// Español: Contrato público de retorno para el hook usePokemonCryPlayer
export interface UsePokemonCryPlayerReturn {
  readonly status: CryPlaybackStatus;
  readonly replay: () => void;
}

// English: Platform and playback timing constants avoiding magic literals
// Español: Constantes de plataforma y tiempos de reproducción para evitar literales mágicos
const IOS_PLATFORM_OS = 'ios';
const OGG_FILE_EXTENSION = '.ogg';
const FAILED_PLAYBACK_STATE = 'failed';
const PLAYBACK_START_SECONDS = 0;
const STATUS_UPDATE_INTERVAL_MS = 200;
const AUDIO_LOAD_TIMEOUT_MS = 6000;

// English: Event name emitted by expo-audio players when playback state changes
// Español: Nombre del evento emitido por los reproductores de expo-audio cuando cambia el estado de reproducción
const PLAYBACK_STATUS_EVENT = 'playbackStatusUpdate';

// English: Subscription handle shape returned by expo-audio player listeners
// Español: Forma del manejador de suscripción devuelto por los listeners de expo-audio
interface ListenerSubscription {
  remove: () => void;
}

// English: Detects audio container formats unsupported natively on the current platform (e.g. .ogg on iOS AVFoundation)
// Español: Detecta formatos de contenedor de audio no soportados nativamente en la plataforma actual (ej. .ogg en iOS AVFoundation)
export const isUnsupportedAudioFormatOnPlatform = (
  audioUrl: string,
  platformOs: string = Platform.OS,
): boolean => {
  const pathWithoutQuery = audioUrl.trim().split(/[?#]/)[0]?.toLowerCase() ?? '';
  return platformOs === IOS_PLATFORM_OS && pathWithoutQuery.endsWith(OGG_FILE_EXTENSION);
};

// English: Configures the global Expo audio session for short sound effects without interrupting external apps
// Español: Configura la sesión global de audio de Expo para efectos cortos sin interrumpir aplicaciones externas
const configureAudioModeSafely = async (): Promise<void> => {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: 'mixWithOthers',
    });
  } catch {
    // English: Continue gracefully even if audio mode configuration is unavailable on the current runtime
    // Español: Continúa de forma segura incluso si la configuración del modo de audio no está disponible en el entorno
  }
};

// English: Stops and releases a native AudioPlayer instance and its listener without throwing
// Español: Detiene y libera una instancia nativa de AudioPlayer y su listener sin lanzar excepciones
const releasePlayerSafely = (
  player: AudioPlayer | null,
  subscription: ListenerSubscription | null,
): void => {
  try {
    subscription?.remove();
  } catch {
    // English: Ignore listener cleanup errors if already disposed
    // Español: Ignora errores de limpieza del listener si ya fue liberado
  }

  if (!player) {
    return;
  }

  try {
    player.pause();
  } catch {
    // English: Ignore pause errors when player is already stopped or released
    // Español: Ignora errores al pausar si el reproductor ya estaba detenido o liberado
  }

  try {
    player.remove();
  } catch {
    // English: Ignore native release errors if the shared object was already disposed
    // Español: Ignora errores de liberación nativa si el objeto compartido ya fue destruido
  }
};

// English: Hook encapsulating expo-audio lifecycle for Pokémon cries with autoplay once per open, manual replay, and safe cleanup
// Español: Hook que encapsula el ciclo de vida de expo-audio para sonidos Pokémon con reproducción automática única por apertura, repetición manual y limpieza segura
export const usePokemonCryPlayer = (
  cryUrl: string | null,
  isActive: boolean,
): UsePokemonCryPlayerReturn => {
  const [status, setStatus] = useState<CryPlaybackStatus>('idle');
  const playerRef = useRef<AudioPlayer | null>(null);
  const subscriptionRef = useRef<ListenerSubscription | null>(null);
  const loadTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasAutoPlayedRef = useRef<boolean>(false);
  const sessionTokenRef = useRef<number>(0);

  // English: Clears any pending audio load watchdog timer
  // Español: Limpia cualquier temporizador pendiente de vigilancia de carga de audio
  const clearLoadTimeout = useCallback((): void => {
    if (loadTimeoutRef.current !== null) {
      clearTimeout(loadTimeoutRef.current);
      loadTimeoutRef.current = null;
    }
  }, []);

  // English: Tears down the active player instance, listener, and watchdog timer, invalidating in-flight operations
  // Español: Destruye la instancia activa del reproductor, su listener y el temporizador, invalidando operaciones en curso
  const cleanupActivePlayer = useCallback((): void => {
    sessionTokenRef.current += 1;
    clearLoadTimeout();
    releasePlayerSafely(playerRef.current, subscriptionRef.current);
    playerRef.current = null;
    subscriptionRef.current = null;
  }, [clearLoadTimeout]);

  // English: Creates a managed expo-audio player and begins playback with defensive error handling
  // Español: Crea un reproductor gestionado de expo-audio e inicia la reproducción con manejo defensivo de errores
  const startPlayback = useCallback(
    async (normalizedUrl: string): Promise<void> => {
      cleanupActivePlayer();
      const activeToken = sessionTokenRef.current;
      const isStale = (): boolean => sessionTokenRef.current !== activeToken;

      await configureAudioModeSafely();

      if (isStale()) {
        return;
      }

      let player: AudioPlayer;
      try {
        player = createAudioPlayer(
          { uri: normalizedUrl },
          { updateInterval: STATUS_UPDATE_INTERVAL_MS },
        );
      } catch {
        if (!isStale()) {
          setStatus('unavailable');
        }
        return;
      }

      if (isStale()) {
        releasePlayerSafely(player, null);
        return;
      }

      playerRef.current = player;

      // English: Guard against hanging remote streams or unsupported codecs that never finish loading
      // Español: Protege contra flujos remotos colgados o códecs no soportados que nunca terminan de cargar
      loadTimeoutRef.current = setTimeout(() => {
        if (isStale() || playerRef.current !== player) {
          return;
        }
        if (!player.isLoaded && !player.playing) {
          cleanupActivePlayer();
          setStatus('unavailable');
        }
      }, AUDIO_LOAD_TIMEOUT_MS);

      const subscription = player.addListener(
        PLAYBACK_STATUS_EVENT,
        (audioStatus: AudioStatus) => {
          if (isStale() || playerRef.current !== player) {
            return;
          }

          if (audioStatus.playbackState.toLowerCase() === FAILED_PLAYBACK_STATE) {
            cleanupActivePlayer();
            setStatus('unavailable');
            return;
          }

          if (audioStatus.isLoaded || audioStatus.playing || audioStatus.didJustFinish) {
            clearLoadTimeout();
          }

          if (audioStatus.didJustFinish) {
            setStatus('idle');
            return;
          }

          if (audioStatus.playing) {
            setStatus('playing');
          }
        },
      );

      subscriptionRef.current = subscription;

      try {
        setStatus('playing');
        player.play();
      } catch {
        cleanupActivePlayer();
        if (!isStale()) {
          setStatus('unavailable');
        }
      }
    },
    [cleanupActivePlayer, clearLoadTimeout],
  );

  // English: Automatically plays the Pokémon cry once per modal open and releases resources on close or unmount
  // Español: Reproduce automáticamente el sonido del Pokémon una vez por apertura del modal y libera recursos al cerrar o desmontar
  useEffect(() => {
    const normalizedUrl = cryUrl?.trim() ?? '';

    if (!isActive) {
      hasAutoPlayedRef.current = false;
      cleanupActivePlayer();
      setStatus('idle');
      return;
    }

    if (normalizedUrl.length === 0 || isUnsupportedAudioFormatOnPlatform(normalizedUrl)) {
      hasAutoPlayedRef.current = false;
      cleanupActivePlayer();
      setStatus('unavailable');
      return;
    }

    if (!hasAutoPlayedRef.current) {
      hasAutoPlayedRef.current = true;
      void startPlayback(normalizedUrl);
    }

    return () => {
      hasAutoPlayedRef.current = false;
      cleanupActivePlayer();
    };
  }, [cleanupActivePlayer, cryUrl, isActive, startPlayback]);

  // English: Replays the active Pokémon cry from the beginning when triggered manually by the user
  // Español: Reproduce de nuevo el sonido del Pokémon desde el inicio cuando el usuario lo solicita manualmente
  const replay = useCallback((): void => {
    const normalizedUrl = cryUrl?.trim() ?? '';
    if (!isActive || normalizedUrl.length === 0 || isUnsupportedAudioFormatOnPlatform(normalizedUrl)) {
      setStatus('unavailable');
      return;
    }

    const existingPlayer = playerRef.current;
    if (!existingPlayer) {
      void startPlayback(normalizedUrl);
      return;
    }

    const activeToken = sessionTokenRef.current;
    const restartPlayer = async (): Promise<void> => {
      try {
        await configureAudioModeSafely();
        if (sessionTokenRef.current !== activeToken || playerRef.current !== existingPlayer) {
          return;
        }
        await existingPlayer.seekTo(PLAYBACK_START_SECONDS);
        if (sessionTokenRef.current !== activeToken || playerRef.current !== existingPlayer) {
          return;
        }
        setStatus('playing');
        existingPlayer.play();
      } catch {
        if (sessionTokenRef.current === activeToken) {
          cleanupActivePlayer();
          setStatus('unavailable');
        }
      }
    };

    void restartPlayer();
  }, [cleanupActivePlayer, cryUrl, isActive, startPlayback]);

  return {
    status,
    replay,
  };
};
