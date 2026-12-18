import axios, { AxiosError, AxiosInstance, AxiosResponse } from 'axios';

// English: Base endpoint for the official PokeAPI GraphQL v1beta2 API
// Español: Endpoint base para la API oficial GraphQL v1beta2 de PokéAPI
const POKEAPI_GRAPHQL_BASE_URL = 'https://graphql.pokeapi.co/v1beta2';

// English: Maximum request timeout in milliseconds for GraphQL bulk catalog queries
// Español: Tiempo máximo de espera en milisegundos para consultas masivas del catálogo GraphQL
const GRAPHQL_TIMEOUT_MS = 15_000;

// English: Attaches internal response interceptors for centralized GraphQL error logging in development
// Español: Adjunta interceptores internos de respuesta para registrar errores GraphQL de forma centralizada en desarrollo
const configureGraphQlInterceptors = (client: AxiosInstance): void => {
    client.interceptors.response.use(
        (response: AxiosResponse): AxiosResponse => response,
        (error: AxiosError): Promise<never> => {
            if (typeof __DEV__ !== 'undefined' && __DEV__) {
                const statusCode = error.response?.status ?? 'NETWORK_ERROR';
                console.error(
                    `[PokeAPI GraphQL] Request failed (${statusCode}): ${error.message}`
                );
            }
            return Promise.reject(error);
        }
    );
};

// English: Dedicated Singleton HTTP client preconfigured for PokeAPI GraphQL v1beta2 POST queries
// Español: Cliente HTTP Singleton dedicado preconfigurado para consultas POST de PokéAPI GraphQL v1beta2
export const pokeApiGraphQlClient: AxiosInstance = axios.create({
    baseURL: POKEAPI_GRAPHQL_BASE_URL,
    timeout: GRAPHQL_TIMEOUT_MS,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

configureGraphQlInterceptors(pokeApiGraphQlClient);
