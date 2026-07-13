export function extractJsonObject(text) {
  if (!text || typeof text !== "string") {
    throw new Error("AI returned an empty response.");
  }

  const direct = tryParse(text);
  if (direct) return direct;

  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    const parsed = tryParse(fenced[1]);
    if (parsed) return parsed;
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    const parsed = tryParse(text.slice(firstBrace, lastBrace + 1));
    if (parsed) return parsed;
  }

  throw new Error("AI response was not valid JSON.");
}

function tryParse(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
