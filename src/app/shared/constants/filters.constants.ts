import { Wildcard } from '@interfaces/filters.interface';

export const OPERATORS: { [name: string]: string } = {
  equals: '=',
  notEqual: '!=',
  lessThan: '<',
  lessThanOrEqual: '<=',
  greaterThan: '>',
  greaterThanOrEqual: '>=',
  like: 'like',
  blank: 'isnull',
  notBlank: 'notnull'
};

export const WILDCARDS: Wildcard[] = [
  { type: 'contains', value: (value: string): string => `%${value}%` },
  { type: 'startsWith', value: (value: string): string => `${value}%` },
  { type: 'endsWith', value: (value: string): string => `%${value}` }
];

export const NUMERIC_COLUMN_FILTER_OPTIONS = ['equals', 'notEqual', 'lessThan', 'greaterThan', 'inRange'];
