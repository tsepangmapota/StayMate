import axios from 'axios';
import Constants from 'expo-constants';

const configuredApiUrl = Constants.expoConfig?.extra?.apiUrl;

function getDevHost() {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    Constants.manifest?.debuggerHost;

  return hostUri?.split(':')[0];
}

function getApiUrl() {
  if (configuredApiUrl && !configuredApiUrl.includes('localhost')) return configuredApiUrl;

  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `http://${window.location.hostname}:5000`;
  }

  const devHost = getDevHost();
  return devHost ? `http://${devHost}:5000` : configuredApiUrl || 'http://localhost:5000';
}

const api = axios.create({ baseURL: getApiUrl(), timeout: 30000 });
export function setAuthToken(token) { if (token) api.defaults.headers.common.Authorization = 'Bearer ' + token; else delete api.defaults.headers.common.Authorization; }
export default api;
