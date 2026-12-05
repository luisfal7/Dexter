import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';

// English: Base URL for all PokeAPI v2 REST endpoints
// Español: URL base para todos los endpoints REST de PokéAPI v2
const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2';

// English: Maximum request timeout in milliseconds before aborting a PokeAPI request
// Español: Tiempo máximo de espera en milisegundos antes de abortar una petición a PokéAPI
const API_TIMEOUT_MS = 10_000;

// English: Attaches internal response interceptors for centralized error logging without exposing internals
// Español: Adjunta interceptores internos de respuesta para registrar errores de forma centralizada sin exponer detalles internos
const configureInterceptors = (client: AxiosInstance): void => {
    client.interceptors.response.use(
        (response: AxiosResponse): AxiosResponse => response,
        (error: AxiosError): Promise<never> => {
            if (typeof __DEV__ !== 'undefined' && __DEV__) {
                const statusCode = error.response?.status ?? 'NETWORK_ERROR';
                const endpoint = error.config?.url ?? 'unknown-endpoint';
                console.error(
                    `[PokeAPI] Request failed (${statusCode}) at ${endpoint}: ${error.message}`
                );
            }
            return Promise.reject(error);
        }
    );
};

// English: Singleton HTTP client preconfigured for PokeAPI v2
// Español: Cliente HTTP Singleton preconfigurado para PokéAPI v2
export const pokeApiClient: AxiosInstance = axios.create({
    baseURL: POKEAPI_BASE_URL,
    timeout: API_TIMEOUT_MS,
    headers: {
        Accept: 'application/json',
    },
});

configureInterceptors(pokeApiClient);
