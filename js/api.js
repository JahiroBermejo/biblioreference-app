/**
 * api.js
 * Módulo encargado de comunicarse con la Google Books API.
 * Documentación: https://developers.google.com/books/docs/v1/using
 */

const API_BASE = 'https://www.googleapis.com/books/v1/volumes';
const MAX_RESULTS = 10; // Máximo de resultados por búsqueda

// Reemplaza el valor de abajo con tu API Key de Google Cloud Console
// https://console.cloud.google.com/ → APIs & Services → Credentials
const API_KEY = 'AIzaSyBeUJdmCwl2x1kyNme3gLyx-TSiUSE8uvE'; // <-- pega tu key aquí

/**
 * Construye la query string para la API de Google Books
 * a partir de los filtros ingresados por el usuario.
 *
 * @param {Object} filters - { title, author, keyword, language, year }
 * @returns {string} Query string lista para usar en la URL
 */
function buildQuery(filters) {
  const parts = [];

  // Cada campo tiene su prefijo especial en la API de Google Books
  if (filters.keyword) parts.push(filters.keyword);
  if (filters.title)   parts.push(`intitle:${filters.title}`);
  if (filters.author)  parts.push(`inauthor:${filters.author}`);

  // Si no hay ningún filtro de texto, retornamos vacío
  return parts.join('+');
}

/**
 * Realiza la búsqueda de libros en la Google Books API.
 *
 * @param {Object} filters - Filtros del formulario
 * @returns {Promise<Array>} Lista de libros encontrados (máx. 10)
 * @throws {Error} Si la petición falla o no hay resultados
 */
async function searchBooks(filters) {
  const query = buildQuery(filters);

  if (!query) {
    throw new Error('Debes ingresar al menos un criterio de búsqueda.');
  }

  // Construimos los parámetros de la URL
  const params = new URLSearchParams({
    q: query,
    maxResults: MAX_RESULTS,
    printType: 'books',
  });

  // Filtro de idioma (langRestrict es el parámetro oficial de la API)
  if (filters.language) {
    params.append('langRestrict', filters.language);
  }

  // Agregamos la API Key si está configurada (evita el límite de 429)
  if (API_KEY) {
    params.append('key', API_KEY);
  }

  const url = `${API_BASE}?${params.toString()}`;

  const response = await fetch(url);

  // Verificamos que la respuesta HTTP sea exitosa
  if (!response.ok) {
    if (response.status === 429) {
      throw new Error('Límite de peticiones alcanzado (429). Agrega una API Key en js/api.js o espera unos minutos.');
    }
    throw new Error(`Error al conectar con la API (${response.status}). Intenta de nuevo.`);
  }

  const data = await response.json();

  // La API devuelve totalItems = 0 si no encontró nada
  if (!data.items || data.items.length === 0) {
    throw new Error('No se encontraron libros con esos criterios.');
  }

  // Normalizamos los datos para que sean fáciles de usar en la UI
  return data.items.map(item => normalizeBook(item, filters.year));
}

/**
 * Transforma un item crudo de la API en un objeto limpio y consistente.
 * También aplica el filtro de año si fue especificado.
 *
 * @param {Object} item - Item crudo de la API
 * @param {string} yearFilter - Año ingresado por el usuario (puede estar vacío)
 * @returns {Object|null} Libro normalizado o null si no pasa el filtro de año
 */
function normalizeBook(item, yearFilter) {
  const info = item.volumeInfo || {};

  // Extraemos el año de la fecha de publicación (formato: "YYYY-MM-DD" o "YYYY")
  const publishedDate = info.publishedDate || '';
  const year = publishedDate.substring(0, 4);

  // Si el usuario filtró por año y no coincide, descartamos el libro
  if (yearFilter && year !== String(yearFilter)) {
    return null;
  }

  return {
    id: item.id,
    title: info.title || 'Sin título',
    authors: info.authors ? info.authors.join(', ') : 'Autor desconocido',
    publishedDate,
    language: info.language || 'N/A',
    description: info.description || 'Sin descripción disponible.',
    // Preferimos la imagen de tamaño mediano, si no existe usamos la pequeña
    thumbnail: info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || null,
    infoLink: info.infoLink || '#',
  };
}
