/**
 * app.js
 * Punto de entrada de la aplicación.
 * Conecta los eventos del DOM con los módulos api.js, storage.js y ui.js.
 */

// ─── Inicialización ───────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Cargamos los libros guardados al iniciar la app
  refreshSavedSection();

  // ─── Evento: Formulario de búsqueda ────────────────────────────────────────
  document.getElementById('search-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    await handleSearch();
  });

  // ─── Evento: Clic en botón "Guardar" (delegación de eventos) ───────────────
  // Usamos delegación para manejar botones generados dinámicamente
  document.getElementById('results-container').addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-save')) {
      handleSave(e.target.dataset.id);
    }
  });

  // ─── Evento: Clic en botón "Eliminar" (delegación de eventos) ──────────────
  document.getElementById('saved-container').addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-delete')) {
      handleDelete(e.target.dataset.id);
    }
  });

  // ─── Evento: Filtro de etiqueta en tiempo real ─────────────────────────────
  document.getElementById('filter-tag').addEventListener('input', (e) => {
    const tag = e.target.value;
    const filtered = getBooksByTag(tag);
    renderSaved(filtered);
  });
});

// ─── Handlers ─────────────────────────────────────────────────────────────────

/**
 * Maneja la búsqueda de libros.
 * Lee los filtros del formulario, llama a la API y renderiza resultados.
 */
async function handleSearch() {
  const errorEl = document.getElementById('search-error');
  errorEl.textContent = ''; // Limpiamos errores previos

  // Leemos los valores del formulario
  const filters = {
    title:    document.getElementById('filter-title').value.trim(),
    author:   document.getElementById('filter-author').value.trim(),
    keyword:  document.getElementById('filter-keyword').value.trim(),
    language: document.getElementById('filter-language').value,
    year:     document.getElementById('filter-year').value.trim(),
  };

  // Validación: al menos un campo de texto debe estar lleno
  if (!filters.title && !filters.author && !filters.keyword) {
    errorEl.textContent = 'Por favor ingresa al menos un criterio: título, autor o palabras clave.';
    return;
  }

  // Validación del año
  if (filters.year) {
    const yearNum = parseInt(filters.year, 10);
    if (isNaN(yearNum) || yearNum < 1000 || yearNum > 2099) {
      errorEl.textContent = 'El año debe ser un número válido entre 1000 y 2099.';
      return;
    }
  }

  // Mostramos spinner mientras cargamos
  showLoading();

  try {
    const books = await searchBooks(filters);
    renderResults(books);
  } catch (error) {
    // Mostramos el mensaje de error amigable al usuario
    showResultsError(error.message);
  }
}

/**
 * Maneja el guardado de un libro desde los resultados.
 * @param {string} bookId - ID del libro a guardar
 */
function handleSave(bookId) {
  // Buscamos el libro en el DOM para reconstruir su objeto
  // (los datos están en los atributos y contenido de la tarjeta)
  const card = document.querySelector(`.book-card[data-id="${bookId}"]`);
  if (!card) return;

  // Leemos la etiqueta ingresada por el usuario
  const tagInput = document.getElementById(`tag-${bookId}`);
  const tag = tagInput ? tagInput.value.trim() : '';

  // Reconstruimos el objeto libro desde el DOM
  // (en una app más grande, guardaríamos los datos en memoria)
  const book = extractBookFromCard(card, bookId);

  const saved = addBook(book, tag);

  if (saved) {
    // Actualizamos el botón para indicar que ya fue guardado
    const btn = card.querySelector('.btn-save');
    btn.textContent = '✅ Guardado';
    btn.disabled = true;
    if (tagInput) tagInput.disabled = true;

    // Refrescamos la sección de guardados
    refreshSavedSection();
  } else {
    alert('Este libro ya está en tu lista de referencias.');
  }
}

/**
 * Maneja la eliminación de un libro guardado.
 * @param {string} bookId
 */
function handleDelete(bookId) {
  if (!confirm('¿Eliminar esta referencia de tu lista?')) return;

  removeBook(bookId);
  refreshSavedSection();

  // Si el libro aparece en resultados, habilitamos su botón de guardar nuevamente
  const resultCard = document.querySelector(`#results-container .book-card[data-id="${bookId}"]`);
  if (resultCard) {
    const btn = resultCard.querySelector('.btn-save');
    const tagInput = document.getElementById(`tag-${bookId}`);
    if (btn) { btn.textContent = '💾 Guardar'; btn.disabled = false; }
    if (tagInput) tagInput.disabled = false;
  }
}

/**
 * Refresca la sección de libros guardados aplicando el filtro actual.
 */
function refreshSavedSection() {
  const currentTag = document.getElementById('filter-tag').value;
  const books = getBooksByTag(currentTag);
  renderSaved(books);
}

/**
 * Extrae los datos de un libro desde su tarjeta en el DOM.
 * Esto evita tener que mantener un estado en memoria separado.
 *
 * @param {HTMLElement} card
 * @param {string} bookId
 * @returns {Object}
 */
function extractBookFromCard(card, bookId) {
  const metas = card.querySelectorAll('.book-meta');
  const imgEl = card.querySelector('.book-cover');

  return {
    id: bookId,
    title:         card.querySelector('.book-title')?.textContent || '',
    authors:       metas[0]?.textContent.replace('✍️ ', '') || '',
    publishedDate: metas[1]?.textContent.replace('📅 ', '') || '',
    language:      metas[2]?.textContent.replace('🌐 ', '').toLowerCase() || '',
    description:   card.querySelector('.book-description')?.textContent || '',
    thumbnail:     imgEl ? imgEl.src : null,
  };
}
