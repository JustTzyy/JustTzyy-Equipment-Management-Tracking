import api from './api';

export const googleLogin   = (idToken)       => api.post('/auth/google', { idToken }).then((r) => r.data);
export const updateAvatar  = (profilePicture) => api.put('/users/me/avatar', { profilePicture }).then((r) => r.data);
