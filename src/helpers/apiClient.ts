export const API_URL: string =
  import.meta.env.VITE_API_URL || "http://localhost:3001/api";

export interface OpcionesApiJson {
  method?: string;
  body?: unknown;
  auth?: boolean;
  signal?: AbortSignal;
}

export const apiJson = (
  path: string,
  { method = "GET", body, auth = false, signal }: OpcionesApiJson = {}
): Promise<Response> => {
  const options: RequestInit = { method, signal };
  if (auth) options.credentials = "include";
  if (body !== undefined) {
    options.headers = { "Content-Type": "application/json" };
    options.body = JSON.stringify(body);
  }
  return fetch(`${API_URL}${path}`, options);
};
