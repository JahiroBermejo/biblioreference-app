/**
 * storage.js
 * Módulo para manejar la persistencia de referencias guardadas
 * usando LocalStorage del navegador.
 *
 * Los datos se guardan como un array JSON bajo la clave 'biblioReferences'.
 */

const STORAGE_KEY = 'biblioReferences';

/**
 * Obtiene todos los libros guardados desde LocalStorage.
 * @returns {Array} Lista de libros guardados
 */
function getSavedBooks() {
  const raw = localStorage.getItem(STORAGE_KEY);
  // Si no hay nada guardado, retornamos array vacío
  return raw ? JSON.parse(raw) : [];
}

/**
 * Guarda la lista completa de libros en LocalStorage.
 * @param {Array} books - Lista de libros a persistir
 */
function saveAllBooks(books) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

/**
 * Agrega un libro a la lista de guardados.
 * Si el libro ya existe (mismo id), no lo duplica.
 *
 * @param {Object} book - Libro a guardar (debe tener campo 'id')
 * @param {string} tag  - Etiqueta/temática asignada por el usuario
 * @returns {boolean} true si se guardó, false si ya existía
 */
function addBook(book, tag) {
  const books = getSavedBooks();

  // Verificamos si ya está guardado
  const exists = books.some(b => b.id === book.id);
  if (exists) return false;

  // Agregamos el libro con su etiqueta
  books.push({ ...book, tag: tag.trim() || 'Sin etiqueta' });
  saveAllBooks(books);
  return true;
}

/**
 * Elimina un libro guardado por su id.
 * @param {string} bookId - ID del libro a eliminar
 */
function removeBook(bookId) {
  const books = getSavedBooks().filter(b => b.id !== bookId);
  saveAllBooks(books);
}

/**
 * Verifica si un libro ya está guardado.
 * @param {string} bookId
 * @returns {boolean}
 */
function isBookSaved(bookId) {
  return getSavedBooks().some(b => b.id === bookId);
}

/**
 * Retorna los libros guardados filtrados por etiqueta.
 * La búsqueda es insensible a mayúsculas/minúsculas.
 *
 * @param {string} tag - Etiqueta a filtrar (vacío = todos)
 * @returns {Array}
 */
function getBooksByTag(tag) {
  const books = getSavedBooks();
  if (!tag.trim()) return books;
  const lower = tag.toLowerCase();
  return books.filter(b => b.tag.toLowerCase().includes(lower));
}
