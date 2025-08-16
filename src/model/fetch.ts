/**
 * Package containg wrappers for fetch.
 */
import { slog } from "./../slog";
/**
 * Wrapper around fetch to return a Promise that resolves to the desired
 * type. This function does not validate whether the response actually
 * conforms to that type.
 *
 * @param url      url to fetch from
 * @param options  fetch options
 * @returns        a Promise that resolves to the unmarshaled JSON response
 * @throws         an error if the fetch fails, there is no response body,
 *                 or the response is not valid JSON
 */
export function typedFetch<T>(url: string, options?: RequestInit): Promise<T> {
  return fetch(url, options).then((response: Response) => {
    slog.info("response", ["response", response]);
    if (!response.ok) {
      throw new Error(response.url);
    }

    return response.json() as Promise<T>;
  });
}
/**
 * Wrapper around fetch to return a Promise that resolves when an empty
 * response is received.
 *
 * @param url      url to fetch from
 * @param options  fetch options
 * @returns        a Promise that resolves when an empty response is received
 * @throws         an error if the fetch fails or there is a response body,
 */
export function emptyFetch(url: string, options?: RequestInit): Promise<void> {
  return fetch(url, options).then((response: Response) => {
    if (!response.ok) {
      throw new Error(response.statusText);
    }

    // Return decoded JSON if there is a response body or null otherwise
    const contentLength = response.headers.get("Content-Length");
    if (contentLength && contentLength !== "0") {
      // Should not be a response body
      throw new Error(`expected empty response`);
    } else {
      // No content
      return;
    }
  });
}
