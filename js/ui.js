/**
 * ui.js
 * Módulo encargado de renderizar elementos en el DOM.
 * Separa la lógica de presentación del resto de la app.
 */

/**
 * Muestra un spinner de carga en el contenedor de resultados.
 */
function showLoading() {
  const container = document.getElementById('results-container');
  container.innerHTML = '<span class="spinner" aria-label="Cargando...">⏳</span>';
  document.getElementById('results-count').textContent = '';
}

/**
 * Muestra un mensaje de error en el contenedor de resultados.
 * @param {string} message
 */
function showResultsError(message) {
  const container = document.getElementById('results-container');
  container.innerHTML = `<p class="empty-state">⚠️ ${message}</p>`;
  document.getElementById('results-count').textContent = '';
}

/**
 * Renderiza la lista de resultados de búsqueda.
 * @param {Array} books - Lista de libros normalizados
 */
function renderResults(books) {
  const container = document.getElementById('results-container');
  const countEl = document.getElementById('results-count');

  // Filtramos los nulls que pueden venir del filtro de año en api.js
  const validBooks = books.filter(Boolean);

  if (validBooks.length === 0) {
    container.innerHTML = '<p class="empty-state">No se encontraron libros con esos criterios.</p>';
    countEl.textContent = '';
    return;
  }

  countEl.textContent = `(${validBooks.length})`;
  container.innerHTML = validBooks.map(book => createResultCardHTML(book)).join('');
}

/**
 * Genera el HTML de una tarjeta de resultado de búsqueda.
 * @param {Object} book
 * @returns {string} HTML de la tarjeta
 */
function createResultCardHTML(book) {
  const saved = isBookSaved(book.id);

  // Imagen de portada o placeholder
  const coverHTML = book.thumbnail
    ? `<img class="book-cover" src="${book.thumbnail}" alt="Portada de ${escapeHTML(book.title)}" loading="lazy" />`
    : `<div class="book-cover-placeholder" aria-hidden="true">📖</div>`;

  return `
    <article class="book-card" data-id="${book.id}">
      ${coverHTML}
      <p class="book-title">${escapeHTML(book.title)}</p>
      <p class="book-meta">✍️ ${escapeHTML(book.authors)}</p>
      <p class="book-meta">📅 ${escapeHTML(book.publishedDate || 'Fecha desconocida')}</p>
      <p class="book-meta">🌐 ${escapeHTML(book.language.toUpperCase())}</p>
      <p class="book-description">${escapeHTML(book.description)}</p>

      <!-- Input para asignar etiqueta antes de guardar -->
      <input
        class="tag-input"
        type="text"
        placeholder="Etiqueta (ej: IA, Backend...)"
        aria-label="Etiqueta para guardar"
        id="tag-${book.id}"
        ${saved ? 'disabled' : ''}
      />

      <div class="card-actions">
        <button
          class="btn-save"
          data-id="${book.id}"
          ${saved ? 'disabled' : ''}
          aria-label="Guardar ${escapeHTML(book.title)}"
        >
          ${saved ? '✅ Guardado' : '💾 Guardar'}
        </button>
      </div>
    </article>
  `;
}

/**
 * Renderiza la lista de libros guardados.
 * @param {Array} books - Libros guardados (con campo 'tag')
 */
function renderSaved(books) {
  const container = document.getElementById('saved-container');

  if (books.length === 0) {
    container.innerHTML = '<p class="empty-state">No tienes referencias guardadas aún.</p>';
    return;
  }

  container.innerHTML = books.map(book => createSavedCardHTML(book)).join('');
}

/**
 * Genera el HTML de una tarjeta de libro guardado.
 * @param {Object} book - Libro guardado (incluye campo 'tag')
 * @returns {string}
 */
function createSavedCardHTML(book) {
  const coverHTML = book.thumbnail
    ? `<img class="book-cover" src="${book.thumbnail}" alt="Portada de ${escapeHTML(book.title)}" loading="lazy" />`
    : `<div class="book-cover-placeholder" aria-hidden="true">📖</div>`;

  return `
    <article class="book-card" data-id="${book.id}">
      ${coverHTML}
      <p class="book-title">${escapeHTML(book.title)}</p>
      <p class="book-meta">✍️ ${escapeHTML(book.authors)}</p>
      <p class="book-meta">📅 ${escapeHTML(book.publishedDate || 'Fecha desconocida')}</p>
      <p class="book-meta">🌐 ${escapeHTML(book.language.toUpperCase())}</p>
      <p class="book-description">${escapeHTML(book.description)}</p>
      <span class="book-tag">🏷️ ${escapeHTML(book.tag)}</span>
      <div class="card-actions">
        <button
          class="btn-delete"
          data-id="${book.id}"
          aria-label="Eliminar ${escapeHTML(book.title)}"
        >
          🗑️ Eliminar
        </button>
      </div>
    </article>
  `;
}

/**
 * Escapa caracteres HTML para prevenir XSS.
 * Siempre sanitizar datos externos antes de insertarlos en el DOM.
 * @param {string} str
 * @returns {string}
 */
function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = String(str);
  return div.innerHTML;
}
