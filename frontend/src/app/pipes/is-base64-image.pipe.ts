import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'isBase64Image',
  standalone: true,
})
export class IsBase64ImagePipe implements PipeTransform {
  /**
   * Validates that the value is a Base64 data URL of a supported image type.
   *
   * Checks performed:
   *  1. The string starts with `data:image/<type>;base64,`.
   *  2. The Base64 payload length is a multiple of 4.
   *  3. The payload can be decoded with `atob()`.
   *  4. The decoded bytes start with a known image signature (magic bytes).
   */
  transform(value: string | null | undefined): boolean {
    if (!value || typeof value !== 'string') {
      return false;
    }

    const trimmed = value.trim();

    // 1. Match the data URL prefix and capture the Base64 payload.
    const match = trimmed.match(/^data:image\/(png|jpeg|jpg|gif|webp);base64,(.+)$/i);
    if (!match) {
      return false;
    }

    const base64 = match[2];

    // 2. Base64 length must be a multiple of 4.
    if (base64.length % 4 !== 0) {
      return false;
    }

    // 3. Decode the Base64 payload and verify the image signature.
    try {
      const binary = atob(base64);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      return this.hasValidSignature(bytes);
    } catch {
      // atob() throws if the string is not valid Base64.
      return false;
    }
  }

  /**
   * Checks the decoded bytes against common image file signatures.
   */
  private hasValidSignature(bytes: Uint8Array): boolean {
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    ) {
      return true;
    }

    // JPEG: FF D8 FF
    if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
      return true;
    }

    // GIF: 47 49 46 38 ("GIF8")
    if (
      bytes.length >= 4 &&
      bytes[0] === 0x47 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x38
    ) {
      return true;
    }

    // WebP: RIFF....WEBP
    if (
      bytes.length >= 12 &&
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    ) {
      return true;
    }

    return false;
  }
}
