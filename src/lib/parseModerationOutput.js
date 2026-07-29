export function stripThinkBlocks(text = '') {
  return String(text).replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
}

function extractQuotedValues(input = '') {
  return [...String(input).matchAll(/"([^"]*)"/g)].map((match) => match[1]);
}

export function parseModerationOutput(raw = '') {
  const cleaned = stripThinkBlocks(raw);

  const lines = cleaned
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  const categoryLine = lines.find((line) => /^category\.\(/i.test(line)) || '';
  const percentageLine = lines.find((line) => /^percentage\.\(/i.test(line)) || '';
  const commentLine = lines.find((line) => /^comment\.\(/i.test(line)) || '';

  const categories = extractQuotedValues(categoryLine);
  const category =
    categories.length > 0
      ? categories
      : (() => {
          const fallback = categoryLine.match(/^category\.\((.*?)\)$/i)?.[1]?.trim();
          return fallback ? [fallback.replace(/^"|"$/g, '')] : ['safe'];
        })();

  const percentageMatch = percentageLine.match(/-?\d+(?:\.\d+)?/);
  const percentage = percentageMatch ? Number(percentageMatch[0]) : 100;

  const commentQuoted = commentLine.match(/^comment\.\("([\s\S]*?)"\)\s*$/i)?.[1];
  const commentFallback = commentLine
    .replace(/^comment\.\(/i, '')
    .replace(/\)\s*$/i, '')
    .replace(/^"|"$/g, '')
    .trim();

  const comment = (commentQuoted ?? commentFallback) ||
    (category.includes('safe') ? 'No harmful content detected.' : 'Content classified successfully.');

  return {
    category,
    percentage: Number.isFinite(percentage) ? percentage : 100,
    comment,
    cleaned,
  };
}

export function normalizeImageInputs(body = {}, files = []) {
  const raw = [
    body.image,
    body.imageUrl,
    body.image_url,
    body.imageURL,
    body.imageLink,
    body.image_link,
    body.url,
    body.link,
    body.images,
    body.imageUrls,
    body.image_urls,
  ].filter((value) => value !== undefined && value !== null && value !== '');

  const urls = [];
  for (const value of raw) {
    if (Array.isArray(value)) {
      for (const item of value) {
        if (typeof item === 'string' && item.trim()) urls.push(item.trim());
      }
      continue;
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) continue;

      if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
        try {
          const parsed = JSON.parse(trimmed);
          if (Array.isArray(parsed)) {
            for (const item of parsed) if (typeof item === 'string' && item.trim()) urls.push(item.trim());
            continue;
          }
          if (typeof parsed === 'string' && parsed.trim()) {
            urls.push(parsed.trim());
            continue;
          }
        } catch {}
      }

      urls.push(trimmed);
    }
  }

  for (const file of files) {
    if (!file?.buffer || !file?.mimetype) continue;
    const base64 = file.buffer.toString('base64');
    urls.push(`data:${file.mimetype};base64,${base64}`);
  }

  return urls.slice(0, 5);
}
