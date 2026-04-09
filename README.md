# BiblioReference App

Aplicación web para buscar y guardar referencias bibliográficas usando la Google Books API.

## Cómo ejecutar

No requiere instalación ni backend. Solo necesitas un servidor local para evitar restricciones CORS del navegador.

### Opción 1 — VS Code + Live Server (recomendado)
1. Instala la extensión **Live Server** en VS Code
2. Abre la carpeta `biblioreference-app/`
3. Clic derecho en `index.html` → **Open with Live Server**

### Opción 2 — Python (si tienes Python instalado)
```bash
cd biblioreference-app
python -m http.server 8080
```
Luego abre: http://localhost:8080

### Opción 3 — Node.js
```bash
npx serve biblioreference-app
```

## Estructura del proyecto

```
biblioreference-app/
├── index.html          # Estructura HTML de la app
├── css/
│   └── styles.css      # Estilos visuales
└── js/
    ├── api.js          # Comunicación con Google Books API
    ├── storage.js      # Persistencia con LocalStorage
    ├── ui.js           # Renderizado de tarjetas y mensajes
    └── app.js          # Eventos y lógica principal
```

## Funcionalidades

- Búsqueda por título, autor, palabras clave, idioma y año
- Máximo 10 resultados por búsqueda
- Guardar libros con etiqueta personalizada
- Filtrar referencias guardadas por etiqueta
- Eliminar referencias guardadas
- Persistencia con LocalStorage (los datos sobreviven al recargar)
- Manejo de errores si la API falla

## Notas

- No se requiere API Key para la Google Books API en modo básico (límite de ~1000 req/día por IP)
- Los datos se guardan localmente en el navegador (LocalStorage)
