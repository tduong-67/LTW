/**
 * fetchModel - Fetch a model from the web server.
 *
 * @param {string} url      The URL to issue the GET request.
 * @returns {Promise<{ data: any }>} Promise resolving to an object with data property
 */
const BASE_URL = "http://localhost:8081";

function fetchModel(url) {
  const targetUrl = url.startsWith("http")
    ? url
    : `${BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;

  return new Promise((resolve, reject) => {
    fetch(targetUrl)
      .then((response) => {
        if (!response.ok) {
          return response.text().then((text) => {
            reject(new Error(text || `HTTP error! status: ${response.status}`));
          });
        }
        return response.json();
      })
      .then((data) => {
        resolve({ data });
      })
      .catch((error) => {
        reject(error);
      });
  });
}

export default fetchModel;
