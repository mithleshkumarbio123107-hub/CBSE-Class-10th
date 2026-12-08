import type { Question } from '../types/quiz';

// Matches the byte-wise XOR + Base64 obfuscation pattern from the Python generator:
// obfuscated_bytes = bytes([b ^ key for b in json_str.encode('utf-8')])
// encoded_payload = base64.b64encode(obfuscated_bytes).decode('ascii')
export const CIPHER_KEY = 0x5a;

export function encodeQuestionsPayload(questions: Question[], key: number = CIPHER_KEY): string {
  const jsonStr = JSON.stringify(questions);
  const utf8Bytes = new TextEncoder().encode(jsonStr);
  const obfuscated = new Uint8Array(utf8Bytes.length);
  for (let i = 0; i < utf8Bytes.length; i++) {
    obfuscated[i] = utf8Bytes[i] ^ key;
  }
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < obfuscated.length; i += chunkSize) {
    const chunk = obfuscated.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export function decodeQuestionsPayload(encodedPayload: string, key: number = CIPHER_KEY): Question[] {
  const binary = atob(encodedPayload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i) ^ key;
  }
  const jsonStr = new TextDecoder('utf-8').decode(bytes);
  return JSON.parse(jsonStr) as Question[];
}
