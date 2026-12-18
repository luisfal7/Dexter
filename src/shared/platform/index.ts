// English: Public barrel export for native Expo platform wrappers (audio playback and haptics)
// Español: Barrel público de exportación para wrappers nativos de plataforma Expo (reproducción de audio y háptica)
export { triggerLightImpact, triggerMediumImpact } from './haptics';
export {
  isUnsupportedAudioFormatOnPlatform,
  usePokemonCryPlayer,
  type CryPlaybackStatus,
  type UsePokemonCryPlayerReturn,
} from './audioPlayer';
