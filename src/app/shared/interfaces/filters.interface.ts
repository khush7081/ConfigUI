export interface Wildcard {
  type: string;
  value: (val: string) => string;
}

export interface ApiFilterModel {
  field: string;
  operator: string;
  values?: string[] | number[];
  or?: ApiFilterModel;
  and?: ApiFilterModel;
}

export interface AdvancedFiltersModels {
  [key: string]: (values: any, field?: string) => ApiFilterModel[];
}

export interface AdvancedFiltersDateTypeModel {
  dateFrom: Date | null;
  dateTo: Date | null;
}
