import {
  displayFieldValue,
  filterArrayFromArrayById,
  getRequestBody,
  isEqual,
  saveBlob,
  formatBytes,
  booleanValueFormatter,
  clientGridBlankRowSorting
} from './utils';
import { OPERATORS } from '@constants/filters.constants';

describe('utils.ts', () => {
  describe('filterArrayFromArrayById method', () => {
    it('should filter array from array by id', () => {
      expect(filterArrayFromArrayById([{ id: 1 }], [{ id: 1 }])).toEqual([]);
    });
  });

  describe('getQueryParamsFromGridConfig method', () => {
    it('should return query params', () => {
      const gridConfig = {
        startRow: 0,
        limit: 25,
        filterModel: {
          displayName: {
            filter: 'df',
            filterType: 'text',
            type: 'equals'
          },
          line: {
            values: [1, 2],
            filterType: 'set'
          },
          offset: {
            values: [],
            filterType: 'set'
          },
          name: {
            filter: 'df',
            filterType: 'text',
            type: 'endsWith'
          },
          resolution: {
            filter: 1,
            filterTo: 3,
            type: 'inRange',
            values: [1, 3]
          }
        },
        sortModel: [{ colId: 'displayName', sort: 'asc' }]
      };
      const body = {
        filters: [
          {
            field: 'displayName',
            operator: OPERATORS.equals,
            values: ['df']
          },
          {
            field: 'line',
            operator: OPERATORS.equals,
            values: [1, 2]
          },
          {
            field: 'offset',
            operator: OPERATORS.blank
          },
          {
            field: 'name',
            operator: OPERATORS.like,
            values: ['%df']
          },
          {
            field: 'resolution',
            operator: OPERATORS.greaterThanOrEqual,
            values: [1]
          },
          {
            field: 'resolution',
            operator: OPERATORS.lessThanOrEqual,
            values: [3]
          }
        ],
        sort: [{ field: 'displayName', direction: 'asc' }],
        page: 0,
        limit: 25
      };
      expect(getRequestBody(gridConfig)).toEqual(body);
    });
  });

  describe('displayFieldValue method', () => {
    it('should return field value for number', () => {
      expect(displayFieldValue(1)).toBe('1');
    });
    it('should return field value for boolean', () => {
      expect(displayFieldValue(true)).toBe('Yes');
      expect(displayFieldValue(false)).toBe('No');
    });
    it('should return field value for undefined', () => {
      expect(displayFieldValue()).toBe('—');
    });
  });

  it('saveBlob method if msSaveOrOpenBlob doesnt exist', () => {
    const spy = spyOn(window.URL, 'createObjectURL');
    saveBlob('test', 'application/json', 'test');
    expect(spy).toHaveBeenCalled();
  });

  it('isEqual method', () => {
    expect(isEqual({ id: 1 }, { id: 1 })).toBeTruthy();
  });

  describe('formatBytes method', () => {
    it('should return zero byte', () => {
      let byteResponse = formatBytes(0);
      expect(byteResponse).toBe('0 Bytes');
    });

    it('should return 3 descimal byte', () => {
      let byteResponse = formatBytes(100.987, 3);
      expect(byteResponse).toBe('100.987 Bytes');
    });

    it('should return in byte', () => {
      let byteResponse = formatBytes(100);
      expect(byteResponse).toBe('100 Bytes');
    });

    it('should return in KB', () => {
      let byteResponse = formatBytes(1024);
      expect(byteResponse).toBe('1 KB');
    });

    it('should return in KB with decimal', () => {
      let byteResponse = formatBytes(1000000);
      expect(byteResponse).toBe('976.56 KB');
    });

    it('should return in MB', () => {
      let byteResponse = formatBytes(1048576);
      expect(byteResponse).toBe('1 MB');
    });
  });

  describe('booleanValueFormatter method', () => {
    it('should return yes', () => {
      expect(booleanValueFormatter({ value: 'true' })).toBe('Yes');
    });

    it('should return no', () => {
      expect(booleanValueFormatter({ value: 'false' })).toBe('No');
    });

    it('should return blank', () => {
      expect(booleanValueFormatter({ value: null })).toBe('(Blank)');
    });
  });

  it('clientGridBlankRowSorting method', () => {
    expect(clientGridBlankRowSorting('Abc', 'Aaa')).toBe(1);
  });

  it('clientGridBlankRowSorting method for first empty', () => {
    expect(clientGridBlankRowSorting('', 'Aaa')).toBe(1);
  });

  it('clientGridBlankRowSorting method for second empty', () => {
    expect(clientGridBlankRowSorting('Abc', '')).toBe(-1);
  });

  it('clientGridBlankRowSorting method for zero', () => {
    expect(clientGridBlankRowSorting('Abc', 'Abc')).toBe(0);
  });
});
