export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";

const requestApi = (path, { method = "GET", body, headers, auth = false } = {}) => {
  const options = { method };
  if (auth) options.credentials = "include";
  if (headers) options.headers = headers;
  if (body !== undefined) options.body = body;
  return fetch(`${API_URL}${path}`, options);
};

export const apiJson = (path, { method = "GET", body, auth = false } = {}) =>
  requestApi(path, {
    method,
    auth,
    ...(body !== undefined && {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  });

export const apiFormData = (path, { method = "POST", formData, auth = true } = {}) =>
  requestApi(path, {
    method,
    auth,
    body: formData,
  });
