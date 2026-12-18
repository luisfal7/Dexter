import * as Haptics from 'expo-haptics';

// English: Safely triggers a native impact haptic pulse, degrading to a no-op when unsupported
// Español: Dispara de forma segura un pulso háptico nativo, degradando a no-op cuando no está soportado
const triggerImpact = (style: Haptics.ImpactFeedbackStyle): void => {
  try {
    void Haptics.impactAsync(style).catch(() => {
      // English: Silently ignore rejections on simulators or devices without a haptics motor
      // Español: Ignora silenciosamente rechazos en simuladores o dispositivos sin motor háptico
    });
  } catch {
    // English: Safely absorb synchronous errors if the native haptics module is unavailable
    // Español: Absorbe de forma segura errores síncronos si el módulo háptico nativo no está disponible
  }
};

// English: Triggers a medium tactile impact suited for opening the Quick Preview Card on long press
// Español: Dispara un impacto táctil medio adecuado para abrir la Quick Preview Card al mantener presionado
export const triggerMediumImpact = (): void => {
  triggerImpact(Haptics.ImpactFeedbackStyle.Medium);
};

// English: Triggers a subtle light tactile impact for secondary interactions
// Español: Dispara un impacto táctil ligero sutil para interacciones secundarias
export const triggerLightImpact = (): void => {
  triggerImpact(Haptics.ImpactFeedbackStyle.Light);
};
