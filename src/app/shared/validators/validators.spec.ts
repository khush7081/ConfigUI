import { CPMValidators } from './validators';
import { AbstractControl } from '@angular/forms';

describe('validators.ts', () => {
  describe('upperCase', () => {
    it('should return error', () => {
      expect(CPMValidators.upperCase({ value: 'test' } as AbstractControl)!).toEqual({ upperCase: true });
    });
  });

  describe('lowerCase', () => {
    it('should return error', () => {
      expect(CPMValidators.lowerCase({ value: 'TEST' } as AbstractControl)!).toEqual({ lowerCase: true });
    });
  });

  it('should return null', () => {
    expect(CPMValidators.upperCase({ value: 'TEST' } as AbstractControl)!).toBeNull();
  });

  describe('noWhitespace', () => {
    it('should return error', () => {
      expect(CPMValidators.noWhitespace({ value: 'tes t' } as AbstractControl)!).toEqual({ noWhitespace: true });
    });

    it('should return null', () => {
      expect(CPMValidators.noWhitespace({ value: 'test' } as AbstractControl)!).toBeNull();
    });
  });

  describe('hexadecimal', () => {
    it('should return error', () => {
      expect(CPMValidators.hexadecimal({ value: 'test' } as AbstractControl)!).toEqual({ hexadecimal: true });
    });

    it('should return null', () => {
      expect(CPMValidators.hexadecimal({ value: '0000FFFF' } as AbstractControl)!).toBeNull();
    });
  });

  describe('exactLength', () => {
    it('should return error', () => {
      expect(CPMValidators.exactLength(8)({ value: 'test' } as AbstractControl)!).toEqual({
        exactLength: {
          actualLength: 4,
          requiredLength: 8
        }
      });
    });

    it('should return null', () => {
      expect(CPMValidators.exactLength(8)({ value: '12345678' } as AbstractControl)!).toBeNull();
    });
  });

  describe('completedTree', () => {
    it('should return null if tree has only root node', () => {
      expect(
        CPMValidators.completedTree({
          value: {
            letter: 'N',
            action: 'status',
            data: 'FIELD',
            label: 'Field',
            parent: {},
            children: [
              {
                letter: 'T',
                action: 'status',
                data: 'FIELD',
                label: 'Field',
                parent: {}
              },
              {
                letter: 'F',
                action: 'status',
                data: 'FIELD',
                label: 'Field',
                parent: {}
              }
            ]
          }
        } as AbstractControl)!
      ).toBeNull();
    });

    it('should return null', () => {
      expect(
        CPMValidators.completedTree({
          value: {
            letter: 'N',
            action: 'status',
            data: 'FIELD',
            label: 'Field'
          }
        } as AbstractControl)!
      ).toBeNull();
    });

    it('should return error', () => {
      expect(
        CPMValidators.completedTree({
          value: {
            letter: 'N',
            action: 'status',
            data: 'FIELD',
            label: 'Field',
            children: [
              {
                letter: 'T',
                action: 'status',
                data: 'FIELD',
                label: 'Field',
                type: 'creation'
              },
              {
                letter: 'F',
                action: 'status',
                data: 'FIELD',
                label: 'Field',
                parent: {}
              }
            ]
          }
        } as AbstractControl)!
      ).toEqual({ completedTree: true });
    });

    it('should return error for defined type', () => {
      expect(
        CPMValidators.completedTree({
          type: 'edgex',
          letter: 'N',
          action: 'status',
          data: 'FIELD',
          label: 'Field',
          children: [
            {
              letter: 'T',
              action: 'status',
              data: 'FIELD',
              label: 'Field',
              type: 'creation'
            },
            {
              letter: 'F',
              action: 'status',
              data: 'FIELD',
              label: 'Field',
              parent: {}
            }
          ]
        } as any)!
      ).toEqual({ completedTree: true });
    });

    it('should return error for defined type with edit', () => {
      expect(
        CPMValidators.completedTree({
          type: 'edgex',
          letter: 'N',
          action: 'status',
          data: 'FIELD',
          label: 'Field',
          children: [
            {
              letter: 'T',
              action: 'status',
              data: 'FIELD',
              label: 'Field',
              type: 'edit'
            },
            {
              letter: 'F',
              action: 'status',
              data: 'FIELD',
              label: 'Field',
              parent: {}
            }
          ]
        } as any)!
      ).toBeNull();
    });
  });
  describe('minSoftwareVersionPattern', () => {
    it('should return error for invalid version format', () => {
      expect(CPMValidators.minSoftwareVersionPattern({ value: '1.0.0' } as AbstractControl)).toEqual({
        minSoftwareVersionPattern: true
      });
    });

    it('should return null for valid version format', () => {
      expect(CPMValidators.minSoftwareVersionPattern({ value: '1.2.3.1234' } as AbstractControl)).toBeNull();
    });

    it('should return null for empty value', () => {
      expect(CPMValidators.minSoftwareVersionPattern({ value: '' } as AbstractControl)).toBeNull();
    });

    it('should return null for undefined value', () => {
      expect(CPMValidators.minSoftwareVersionPattern({ value: undefined } as AbstractControl)).toBeNull();
    });
  });
  describe('startWithWhiteSpace', () => {
    it('should return error for value starting with whitespace', () => {
      expect(CPMValidators.startWithWhiteSpace({ value: ' test' } as AbstractControl)).toEqual({
        startWithWhiteSpace: true
      });
    });

    it('should return null for value not starting with whitespace', () => {
      expect(CPMValidators.startWithWhiteSpace({ value: 'test' } as AbstractControl)).toBeNull();
    });

    it('should return null for empty value', () => {
      expect(CPMValidators.startWithWhiteSpace({ value: '' } as AbstractControl)).toBeNull();
    });

    it('should return null for undefined value', () => {
      expect(CPMValidators.startWithWhiteSpace({ value: undefined } as AbstractControl)).toBeNull();
    });
  });
  describe('forbiddenWordsValidator', () => {
    it('should return an error if the value is "yes"', () => {
      const control = { value: 'yes' } as AbstractControl;
      const result = CPMValidators.forbiddenWordsValidator(control);
      expect(result).toEqual({ forbiddenWord: true });
    });

    it('should return an error if the value is "no"', () => {
      const control = { value: 'no' } as AbstractControl;
      const result = CPMValidators.forbiddenWordsValidator(control);
      expect(result).toEqual({ forbiddenWord: true });
    });
  });
});
