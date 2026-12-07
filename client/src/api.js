import axios from 'axios';
import { io } from 'socket.io-client';

export const api = axios.create({ baseURL: '/api' });
api.interceptors.request.use((c) => {
  const t = sessionStorage.getItem('tm_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
export const errMsg = (e) => e.response?.data?.message || 'Something went wrong. Please try again.';

let socket;
export const getSocket = () => {
  if (!socket) {
   
    const url = import.meta.env.PROD ? import.meta.env.VITE_API_URL : undefined;
    socket = io(url, { auth: { token: sessionStorage.getItem('tm_token') } });
  }
  return socket;
};
export const closeSocket = () => { socket?.disconnect(); socket = null; };
