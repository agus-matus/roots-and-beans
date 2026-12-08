import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 10000 });

api.interceptors.request.use(async config => {
  if (!['get', 'head', 'options'].includes(config.method)){
    const { data } = await api.get('/csrf');
    config.headers['X-CSRF-TOKEN'] = data.token;
  }
  return config;
});

export function getErrorMessage(error){
  return error.response?.data?.errors?.[0]?.defaultMessage || error.response?.data?.message || 'No se pudo completar la operación. Inténtalo de nuevo.';
}

export default api;
