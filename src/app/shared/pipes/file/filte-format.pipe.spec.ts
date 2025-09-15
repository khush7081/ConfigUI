import { FileFormatPipe } from './file-format.pipe';

describe('FileFormatPipe', () => {
  let pipe: FileFormatPipe;

  beforeEach(() => {
    pipe = new FileFormatPipe();
  });

  it('should transform a string with commas into a formatted string', () => {
    const value = 'xlsx, csv';
    expect(pipe.transform(value)).toBe('XLSX or  CSV');
  });

  it('should transform a string without commas into an uppercase string', () => {
    const value = 'pdf';
    expect(pipe.transform(value)).toBe('PDF');
  });

  it('should return undefined if the value is undefined', () => {
    const value = undefined;
    expect(pipe.transform(value)).toBeUndefined();
  });
});
