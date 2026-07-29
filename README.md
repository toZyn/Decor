# Decor - Malicious Content Detector

Minimal Express.js service for classifying text or images with Groq.

## Installation

```bash
npm install
```

## Environment Variables

```bash
GROQ_API_KEY=your_api_key
PORT=3000
```

## Start

```bash
npm run dev
```

## Endpoint

`POST /detect`

Accepts:

- `application/json`
- `multipart/form-data`

Supported fields:

- `text` or `content`
- `imageUrl`, `image_url`, `imageURL`, `imageLink`, `link`, `url`
- `images`, `imageUrls`, `image_urls`
- image files in multipart

JSON example:

```json
{
  "text": "optional text",
  "images": [
    "https://example.com/image1.png"
  ]
}
```

Response:

```json
{
  "category": ["safe"],
  "percentage": 100,
  "comment": "No harmful content detected."
}
```
