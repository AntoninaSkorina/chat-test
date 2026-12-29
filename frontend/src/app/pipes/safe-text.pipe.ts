import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'safeText',
  standalone: true,
})
export class SafeTextPipe implements PipeTransform {
  // Only these tags are restored after escaping (no attributes allowed).
  private readonly allowedTags = ['b', 'i', 'strong', 'em', 'u', 'br', 'p'];

  /**
   * Escapes all characters that can break HTML rendering or introduce XSS,
   * then restores only whitelisted tags without attributes.
   *
   * The result is a plain string. Angular's built-in sanitizer still runs
   * when the value is bound via [innerHTML], providing a second safety layer.
   */
  transform(value: string | null | undefined): string {
    if (!value) {
      return '';
    }

    // 1. Escape all special characters.
    let escaped = value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

    // 2. Restore only whitelisted tags (opening, closing, self-closing).
    const tagPattern = new RegExp(`&lt;(\\/?)(${this.allowedTags.join('|')})(\\s*\\/?)&gt;`, 'gi');
    escaped = escaped.replace(tagPattern, '<$1$2$3>');

    return escaped;
  }
}
