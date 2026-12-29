import { IsBase64ImagePipe } from './is-base64-image.pipe';

describe('IsBase64ImagePipe', () => {
  let pipe: IsBase64ImagePipe;

  beforeEach(() => {
    pipe = new IsBase64ImagePipe();
  });

  it('returns true for a valid PNG data URL', () => {
    const validPng =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    expect(pipe.transform(validPng)).toBeTrue();
  });

  it('returns false for corrupted Base64 that is not a PNG', () => {
    const broken =
      'data:image/png;base64,KXK7BE2W3yhxugNMld4ncLkCS5TdJm+4AUqT3CVutwBJktskbbb/SJHaI2y1/keQ2SJrtP1Gj9gharP8RY7XIGmy+0SN1h9osfpDjNUeZ7D5QovUHWav+EGK0xxlrvdA';
    expect(pipe.transform(broken)).toBeFalse();
  });

  it('returns false for a plain string without data URL prefix', () => {
    expect(pipe.transform('not-an-image')).toBeFalse();
  });

  it('returns false for null and undefined', () => {
    expect(pipe.transform(null)).toBeFalse();
    expect(pipe.transform(undefined)).toBeFalse();
  });

  it('returns false for an empty string', () => {
    expect(pipe.transform('')).toBeFalse();
  });
});
