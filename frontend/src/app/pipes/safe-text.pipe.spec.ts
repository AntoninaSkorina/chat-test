import { TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { SafeTextPipe } from './safe-text.pipe';

describe('SafeTextPipe', () => {
  let pipe: SafeTextPipe;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideZonelessChangeDetection(), SafeTextPipe],
    });
    pipe = TestBed.inject(SafeTextPipe);
  });

  it('escapes plain "<" and ">" without breaking the text', () => {
    expect(pipe.transform('if a<b then stop')).toContain('if a&lt;b then stop');
  });

  it('keeps whitelisted <b> and <i> tags', () => {
    const result = pipe.transform('Use <b>bold</b> and <i>italic</i>');
    expect(result).toContain('<b>bold</b>');
    expect(result).toContain('<i>italic</i>');
  });

  it('escapes ampersands', () => {
    expect(pipe.transform('A & B')).toContain('A &amp; B');
  });

  it('removes script tags and event handlers', () => {
    const result = pipe.transform('<script>alert(1)</script><b onclick="x">hi</b>');
    expect(result).not.toContain('<script>');
    expect(result).not.toContain('<b onclick');
  });

  it('returns empty string for null and undefined', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});
