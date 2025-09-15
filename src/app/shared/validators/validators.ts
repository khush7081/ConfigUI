import { AbstractControl, ValidationErrors } from '@angular/forms';

export class CPMValidators {
  static noWhitespace(control: AbstractControl): ValidationErrors | null {
    if (control.value && control.value.indexOf(' ') >= 0) {
      return { noWhitespace: true };
    }

    return null;
  }

  static upperCase(control: AbstractControl): ValidationErrors | null {
    const upperCaseValue = control.value?.toUpperCase();
    if (control.value && upperCaseValue !== control.value) {
      return { upperCase: true };
    }

    return null;
  }

  static lowerCase(control: AbstractControl): ValidationErrors | null {
    const lowerCaseValue = control.value?.toLowerCase();
    if (control.value && lowerCaseValue !== control.value) {
      return { lowerCase: true };
    }

    return null;
  }

  static hexadecimal(control: AbstractControl): ValidationErrors | null {
    const isHexadecimal: boolean = /^[a-fA-F0-9]+$/.test(control.value);
    if (control.value && !isHexadecimal) {
      return { hexadecimal: true };
    }

    return null;
  }

  static exactLength(requiredLength: number): (control: AbstractControl) => ValidationErrors | null {
    return (control: AbstractControl) => {
      if (control.value.length !== requiredLength) {
        return {
          exactLength: {
            actualLength: control.value.length,
            requiredLength
          }
        };
      }

      return null;
    };
  }

  static completedTree(control: any): ValidationErrors | null {
    if (control.type === undefined) {
      if (!control.value) {
        return null;
      }

      if (control.value.children?.some((child: any) => child.type === 'creation')) {
        return { completedTree: true };
      } else if (control.value.children) {
        return (
          CPMValidators.completedTree(control.value.children[0]) ||
          CPMValidators.completedTree(control.value.children[1])
        );
      } else {
        return null;
      }
    } else {
      if (control.children?.some((child: any) => child.type === 'creation')) {
        return { completedTree: true };
      } else if (control.children) {
        return CPMValidators.completedTree(control.children[0]) || CPMValidators.completedTree(control.children[1]);
      } else {
        return null;
      }
    }
  }

  static startWithWhiteSpace(control: AbstractControl): ValidationErrors | null {
    const isStartWithWhiteSpace: boolean = /^(?:[\r\n]|(?![\s\r\n]))/.test(control.value);
    if (control.value && !isStartWithWhiteSpace) {
      return { startWithWhiteSpace: true };
    }

    return null;
  }

  static minSoftwareVersionPattern(control: AbstractControl): ValidationErrors | null {
    const isMinSoftwareVersion: boolean = /^\d{1,2}\.\d{1,2}\.\d{1,2}\.\d{1,5}$/.test(control.value);
    if (control.value && !isMinSoftwareVersion) {
      return { minSoftwareVersionPattern: true };
    }

    return null;
  }

  static forbiddenWordsValidator(control: AbstractControl): ValidationErrors | null {
    const value: string = control.value?.toLowerCase().trim();
    return ['yes', 'no'].includes(value) ? { forbiddenWord: true } : null;
  }
}
