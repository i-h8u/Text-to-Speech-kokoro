import axios from "axios";

export const api = axios.create({
  baseURL: "http://127.0.0.1:8000",   // ton FastAPI local
  responseType: "blob",               // on récupère du binaire (WAV)
  timeout: 60000,
});
