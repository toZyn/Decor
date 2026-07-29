# Decor - Malicious Content Detector
 
Servicio Express.js mínimo para clasificar texto o imágenes con Groq.

## Instalación

```bash
npm install
```

## Variables de entorno

```bash
GROQ_API_KEY=tu_api_key
PORT=3000
```

## Arranque

```bash
npm run dev
```

## Endpoint

`POST /detect`

Acepta:

- `application/json`
- `multipart/form-data`

Campos soportados:

- `text` o `content`
- `imageUrl`, `image_url`, `imageURL`, `imageLink`, `link`, `url`
- `images`, `imageUrls`, `image_urls`
- archivos de imagen en multipart

Ejemplo JSON:

```json
{
  "text": "texto opcional",
  "images": [
    "https://example.com/image1.png"
  ]
}
```

Respuesta:

```json
{
  "category": ["safe"],
  "percentage": 100,
  "comment": "No harmful content detected."
}
```
