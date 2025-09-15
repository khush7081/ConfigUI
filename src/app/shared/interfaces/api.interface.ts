import { ApiFilterModel } from '@interfaces/filters.interface';

export interface ApiSortModel {
  field: string;
  direction: string;
}

export interface RequestBody {
  type?: string;
  filters: ApiFilterModel[];
  sort: ApiSortModel[];
  page: number;
  limit: number;
}

export interface Grid<T> {
  items: Array<T>;
  limit: number;
  page: number;
  totalRecords: number;
}
