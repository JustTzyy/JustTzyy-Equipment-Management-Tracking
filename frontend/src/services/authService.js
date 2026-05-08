import api from './api';

export const googleLogin = (idToken) =>
  api.post('/auth/google', { idToken }).then((r) => r.data);
