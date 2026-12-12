import React, { useCallback } from 'react';
import { Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { PrivacyPolicyView } from './PrivacyPolicyView';

// English: Official GitHub repository URL referenced in the contact section
// Español: URL oficial del repositorio de GitHub referenciada en la sección de contacto
const PROJECT_REPOSITORY_URL = 'https://github.com/luisfal7/Dexter';

// English: Container connecting Expo Router navigation and external link handling with PrivacyPolicyView
// Español: Contenedor que conecta la navegación de Expo Router y la apertura de enlaces externos con PrivacyPolicyView
export const PrivacyPolicyContainer: React.FC = () => {
  const router = useRouter();

  // English: Returns to the previous screen in the navigation stack
  // Español: Regresa a la pantalla anterior en la pila de navegación
  const handleBack = useCallback((): void => {
    router.back();
  }, [router]);

  // English: Opens the official Dexter GitHub repository in the system browser
  // Español: Abre el repositorio oficial de Dexter en GitHub en el navegador del sistema
  const handleOpenProjectRepository = useCallback((): void => {
    void Linking.openURL(PROJECT_REPOSITORY_URL);
  }, []);

  return (
    <PrivacyPolicyView
      onBack={handleBack}
      onOpenProjectRepository={handleOpenProjectRepository}
    />
  );
};
