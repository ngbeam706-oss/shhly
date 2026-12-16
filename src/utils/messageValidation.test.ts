import { describe, expect, it } from 'vitest';
import {
  MAX_MESSAGE_LENGTH,
  MAX_MESSAGE_LINES,
  validateMessageContent,
} from '@/utils/messageValidation';

describe('messageValidation', () => {
  it('rejects empty and whitespace-only messages', () => {
    expect(validateMessageContent('').valid).toBe(false);
    expect(validateMessageContent('   \n\t  ').valid).toBe(false);
  });

  it('accepts up to 1,000 lines and 100,000 characters', () => {
    const thousandLines = Array.from({ length: MAX_MESSAGE_LINES }, (_, i) => `line ${i + 1}`).join('\n');
    expect(validateMessageContent(thousandLines).valid).toBe(true);
    expect(validateMessageContent('a'.repeat(MAX_MESSAGE_LENGTH)).valid).toBe(true);
  });

  it('rejects messages exceeding 1,000 lines or 100,000 characters', () => {
    const tooManyLines = Array.from({ length: MAX_MESSAGE_LINES + 1 }, () => 'x').join('\n');
    expect(validateMessageContent(tooManyLines).valid).toBe(false);

    const tooLong = 'a'.repeat(MAX_MESSAGE_LENGTH + 1);
    expect(validateMessageContent(tooLong).valid).toBe(false);
  });
});
