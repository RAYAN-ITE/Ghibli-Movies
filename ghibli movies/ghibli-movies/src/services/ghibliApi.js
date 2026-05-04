/**
 * Studio Ghibli API service
 * Base URL: https://ghibliapi.vercel.app
 * No API key required — fully public REST API
 */

const BASE_URL = "https://ghibliapi.vercel.app";

/**
 * Fetch all films from the Ghibli API.
 * Returns an array of film objects.
 */
export async function fetchAllFilms() {
  const response = await fetch(`${BASE_URL}/films`);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch films: ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}

/**
 * Fetch a single film by its ID.
 * @param {string} id - The film's UUID
 */
export async function fetchFilmById(id) {
  const response = await fetch(`${BASE_URL}/films/${id}`);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch film: ${response.status} ${response.statusText}`,
    );
  }
  return response.json();
}
