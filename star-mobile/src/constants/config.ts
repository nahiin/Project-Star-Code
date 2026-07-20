import Constants from 'expo-constants';
import { Platform } from 'react-native';

/**
 * Points at the Laravel backend (star-backend-master), which serves its API
 * under /api/v1 (see routes/api.php). Override per environment via
 * EXPO_PUBLIC_API_BASE_URL so nobody has to edit this file to run the app:
 *
 *   iOS Simulator / web   -> http://localhost:8000/api/v1  (Laravel default `php artisan serve` port)
 *   Android Emulator      -> http://10.0.2.2:8000/api/v1   (emulator's alias for the host machine)
 *   Physical device        -> http://<your-machine-LAN-IP>:8000/api/v1
 */
const FALLBACK_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ??
  (Constants.expoConfig?.extra?.apiBaseUrl as string | undefined) ??
  `http://${FALLBACK_HOST}:8000/api/v1`;
