
import axios from "axios";

const api = axios.create({
  baseURL: "https://thiranex-fashion-store.onrender.com/api",
  headers: {
    "Content-Type": "application/json",
  },
});

export default api;
