import axios from 'axios'

const api = axios.create({
    baseURL: ImportIcon.meta.env.VITE_BASEURL
})

export default api