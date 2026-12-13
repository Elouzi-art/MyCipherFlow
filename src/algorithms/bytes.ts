/**
 * Byte helpers shared by the byte-oriented algorithms (XOR, Base64).
 *
 * JavaScript strings are UTF-16, so `charCodeAt` returns 16-bit code units,
 * not bytes. Text is converted to real bytes with UTF-8, and a "binary string"
 * (one char per byte, code points 0–255) is used whenever raw bytes have to
 * travel through the pipeline as a string.
 */

const encoder = new TextEncoder();

export function utf8Encode(text: string): Uint8Array {
  return encoder.encode(text);
}

/** Decodes UTF-8; returns null if the bytes are not valid UTF-8. */
export function utf8DecodeStrict(bytes: Uint8Array): string | null {
  try {
    return new TextDecoder('utf-8', {fatal: true}).decode(bytes);
  } catch {
    return null;
  }
}

/** One char per byte (Latin-1). Lossless for any byte sequence. */
export function bytesToBinaryString(bytes: ArrayLike<number>): string {
  let out = '';
  for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
  return out;
}

/** True when every char of the string fits in one byte (0–255). */
export function isBinaryString(str: string): boolean {
  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) > 0xff) return false;
  }
  return true;
}

export function binaryStringToBytes(str: string): Uint8Array {
  const bytes = new Uint8Array(str.length);
  for (let i = 0; i < str.length; i++) bytes[i] = str.charCodeAt(i) & 0xff;
  return bytes;
}

export function toHex2(byte: number): string {
  return byte.toString(16).toUpperCase().padStart(2, '0');
}

export function bytesToHex(bytes: ArrayLike<number>): string {
  return Array.from(bytes, toHex2).join(' ');
}

/**
 * Parses hex such as "A2 0F 3c" or "A20F3C". Returns null if the text is not hex.
 */
export function parseHex(text: string): Uint8Array | null {
  const trimmed = text.trim();
  if (!trimmed) return null;

  const tokens = trimmed.split(/\s+/);
  if (tokens.every((t) => /^[0-9a-fA-F]{1,2}$/.test(t))) {
    return Uint8Array.from(tokens, (t) => parseInt(t, 16));
  }

  const compact = tokens.join('');
  if (/^(?:[0-9a-fA-F]{2})+$/.test(compact)) {
    const bytes = new Uint8Array(compact.length / 2);
    for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(compact.slice(i * 2, i * 2 + 2), 16);
    return bytes;
  }

  return null;
}

/** Printable ASCII byte (space to ~). */
export function isPrintableByte(byte: number): boolean {
  return byte >= 0x20 && byte <= 0x7e;
}

/** Short label for a byte in the visualizers: the char if printable ASCII, else its hex. */
export function byteLabel(byte: number): string {
  if (byte === 0x20) return '␣';
  return isPrintableByte(byte) ? String.fromCharCode(byte) : `0x${toHex2(byte)}`;
}
