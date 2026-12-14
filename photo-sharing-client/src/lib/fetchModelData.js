import { useEffect, useState } from "react";
import { Box, CircularProgress, Alert } from "@mui/material";

export const SERVER_URL = "http://localhost:8081";

async function request(url, options = {}, { notifyOn401 = true } = {}) {
  const fullUrl = url.startsWith("http") ? url : `${SERVER_URL}${url.startsWith("/") ? "" : "/"}${url}`;
  const res = await fetch(fullUrl, { credentials: "include", ...options });

  if (res.status === 401 && notifyOn401) window.dispatchEvent(new CustomEvent("auth:unauthorized"));

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    let msg = text || `HTTP error! status: ${res.status}`;
    try {
      const json = JSON.parse(text);
      msg = json?.error || json?.message || msg;
    } catch (_) {}
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }

  const isJson = (res.headers.get("content-type") || "").includes("application/json");
  return { data: isJson ? await res.json() : await res.text() };
}

export const fetchModel = (url, config) => request(url, { method: "GET" }, config);

export function postModel(url, body, config) {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  return request(
    url,
    {
      method: "POST",
      ...(isForm
        ? { body }
        : body !== undefined && { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    },
    config
  );
}

export function useFetch(fn, deps, initial = null) {
  const [data, setData] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    fn()
      .then((res) => active && setData(res))
      .catch((err) => active && setError(err.message || "Failed to load data"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return { data, setData, loading, error };
}

export const renderStatus = (loading, error) =>
  loading ? (
    <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}><CircularProgress /></Box>
  ) : error ? (
    <Box sx={{ p: 3 }}><Alert severity="error">{error}</Alert></Box>
  ) : null;

export const fallbackImg = (name) => (e) => {
  e.target.onerror = null;
  e.target.src = `/images/${name}`;
};

export default fetchModel;
