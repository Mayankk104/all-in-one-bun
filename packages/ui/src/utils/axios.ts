import Axios from 'axios';

const axios = Axios.create({ baseURL: `${import.meta.env.VITE_BASE_URL}/api/v1`, withCredentials: true });

// axios.interceptors.request.use((config) => {
// 	const token = localStorage.getItem('token');
// 	if (token) {
// 		config.headers.Authorization = `Bearer ${token}`;
// 	}
// 	return config;
// });

export default axios;