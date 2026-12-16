export const MAX_MESSAGE_LENGTH = 100_000;
export const MAX_MESSAGE_LINES = 1000;
export const LINE_WARNING_THRESHOLD = 800;
export const CHARACTER_WARNING_THRESHOLD = 85_000;

export interface MessageValidationResult {
  valid: boolean;
  trimmed: string;
  lineCount: number;
  error?: string;
}

export function countLines(text: string): number {
  if (!text) return 0;
  return text.split(/\r\n|\r|\n/).length;
}

export function validateMessageContent(raw: string): MessageValidationResult {
  const trimmed = raw.trim();
  const lineCount = countLines(raw);

  if (!trimmed) {
    return {
      valid: false,
      trimmed,
      lineCount,
      error: 'Message cannot be empty.',
    };
  }

  if (lineCount > MAX_MESSAGE_LINES) {
    return {
      valid: false,
      trimmed,
      lineCount,
      error: `Message cannot exceed ${MAX_MESSAGE_LINES.toLocaleString()} lines.`,
    };
  }

  if (raw.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      trimmed,
      lineCount,
      error: `Message cannot exceed ${MAX_MESSAGE_LENGTH.toLocaleString()} characters.`,
    };
  }

  return {
    valid: true,
    trimmed: raw,
    lineCount,
  };
}
