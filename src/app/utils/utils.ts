import { OPERATORS, WILDCARDS } from '@constants/filters.constants';
import { ApiSortModel } from '@interfaces/api.interface';
import { ApiFilterModel, Wildcard } from '@interfaces/filters.interface';
import { GridConfigModel } from '@interfaces/grid.interface';
import { FEATURES } from '../shared/constants/feature-toggle';

export const filterArrayFromArrayById = (array: any[], arrayOfFilterValues: any[]) => {
  return array.filter(item => !arrayOfFilterValues.some(filterItem => filterItem.id === item?.id));
};

export const getFilterModel = (field: string, model: any) => {
  const isWildcard: Wildcard | undefined = WILDCARDS.find(item => item.type === model.type);

  if (isWildcard) {
    return [
      {
        field,
        operator: OPERATORS.like,
        values: [isWildcard.value(model.filter)]
      }
    ];
  }

  if (model.type === 'inRange' && model.filterType !== 'date') {
    return [
      { field, operator: OPERATORS.greaterThanOrEqual, values: [model.filter] },
      { field, operator: OPERATORS.lessThanOrEqual, values: [model.filterTo] }
    ];
  } else if (model.type === 'inRange' && model.filterType === 'date') {
    return [
      { field, operator: OPERATORS.greaterThanOrEqual, values: [model.dateFrom] },
      { field, operator: OPERATORS.lessThanOrEqual, values: [model.dateTo] }
    ];
  }

  if (model.filterType === 'set') {
    return model.values.length
      ? [{ field, operator: OPERATORS.equals, values: model.values }]
      : [{ field, operator: OPERATORS.blank }];
  }

  return [{ field, operator: OPERATORS[model.type], values: [model.filter] }];
};

export const getGroupSearchReqBody = (searchModel: any) => {
  let externalFilterObj: ApiFilterModel;
  Object.entries(searchModel).forEach(([field, model]: [string, any], index) => {
    if (field !== 'condition') {
      let item: any = getFilterModel(field, model)[0];
      if (index > 1) {
        item[searchModel.condition] = externalFilterObj;
      }
      externalFilterObj = item;
    }
  });
  return externalFilterObj!;
};

export const getRequestBody = (config: any) => {
  const sort: ApiSortModel[] = config.sortModel.map(
    ({ sort: direction, colId: field }: { sort: string; colId: string }) => ({
      field,
      direction
    })
  );
  const filters: ApiFilterModel[] = [];

  Object.entries(config.filterModel).forEach(([field, model]: [string, any]) => {
    filters.push(...getFilterModel(field, model));
  });

  if (config.searchModel && Object.keys(config.searchModel).length > 0) {
    filters.push(getGroupSearchReqBody(config.searchModel));
  }

  return {
    filters,
    sort,
    page: config.startRow / config.limit,
    limit: config.limit
  };
};

export const displayFieldValue = (value?: number | string | boolean): string => {
  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  if (value || typeof value === 'number') {
    return String(value);
  }

  return '—';
};

export const saveBlob = (content: any, type: any, filename: string) => {
  if (typeof content === 'string') {
    content = '\ufeff' + content;
  }

  const blob = new Blob([content], { type: type });

  if (typeof (window.navigator as any).msSaveOrOpenBlob !== 'undefined') {
    (window.navigator as any).msSaveOrOpenBlob(blob, filename);
  } else {
    const URL = window.URL || window.webkitURL;
    const downloadUrl = URL.createObjectURL(blob);

    if (filename) {
      const a = document.createElement('a');

      if (typeof a.download === 'undefined') {
        window.location.href = downloadUrl;
      } else {
        a.href = downloadUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }
    } else {
      window.location.href = downloadUrl;
    }

    window.setTimeout(() => {
      URL.revokeObjectURL(downloadUrl);
    }, 100);
  }
};

export const isEqual = (x: any, y: any): boolean => {
  const ok = Object.keys,
    tx = typeof x,
    ty = typeof y;
  return x && y && tx === 'object' && tx === ty
    ? ok(x).length === ok(y).length && ok(x).every(key => isEqual(x[key], y[key]))
    : x === y;
};

export const formatBytes = (bytes: number, decimals = 2): string => {
  if (bytes === 0) {
    return '0 Bytes';
  }

  const k = 1024;
  const dm = decimals <= 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

export const uploadFile = (files: FileList): File[] => {
  let fileArray: File[] = [];
  for (let i = 0; i < files.length; i++) {
    fileArray.push(files[i]);
  }

  return fileArray;
};

export const booleanValueFormatter = (params: any): string => {
  if (params.value === 'true') return 'Yes';
  else if (params.value === 'false') return 'No';

  return '(Blank)';
};

//TODO: Need to update method: getConfigFilterModel and getConfigRequestBody to be generic. Currently these are specific to Configuration due to grid filter
export const getConfigFilterModel = (field: string, model: any) => {
  const isWildcard: Wildcard | undefined = WILDCARDS.find(item => item.type === model.type);

  if (isWildcard) {
    if (field === 'lastArtifactActivatedBy') {
      return [
        {
          field: 'activatedByEmail',
          operator: OPERATORS.like,
          values: [isWildcard.value(model.filter)],
          or: {
            field: 'activatedByFirstName',
            operator: OPERATORS.like,
            values: [isWildcard.value(model.filter)],
            or: {
              field: 'activatedByLastName',
              operator: OPERATORS.like,
              values: [isWildcard.value(model.filter)]
            }
          }
        }
      ];
    } else if (field === 'vins' || field === 'techTypes') {
      return [
        {
          field,
          operator: OPERATORS.equals,
          values: [model.filter]
        }
      ];
    } else {
      return [
        {
          field,
          operator: OPERATORS.like,
          values: [isWildcard.value(model.filter)]
        }
      ];
    }
  }

  if (model.type === 'inRange' && model.filterType !== 'date') {
    return [
      { field, operator: OPERATORS.greaterThanOrEqual, values: [model.filter] },
      { field, operator: OPERATORS.lessThanOrEqual, values: [model.filterTo] }
    ];
  } else if (model.type === 'inRange' && model.filterType === 'date') {
    return [
      { field, operator: OPERATORS.greaterThanOrEqual, values: [new Date(model.dateFrom).toISOString()] },
      { field, operator: OPERATORS.lessThanOrEqual, values: [new Date(model.dateTo).toISOString()] }
    ];
  }

  if (model.filterType === 'set' || model.type === 'blank') {
    return model.values?.length
      ? [{ field, operator: OPERATORS.equals, values: model.values }]
      : [{ field, operator: OPERATORS.blank }];
  }

  if (field === 'lastArtifactActivatedBy') {
    return [
      {
        field: 'activatedByEmail',
        operator: OPERATORS[model.type],
        values: [model.filter],
        or: {
          field: 'activatedByFirstName',
          operator: OPERATORS[model.type],
          values: [model.filter],
          or: {
            field: 'activatedByLastName',
            operator: OPERATORS[model.type],
            values: [model.filter]
          }
        }
      }
    ];
  }

  return [{ field, operator: OPERATORS[model.type.toLowerCase()], values: [model.filter] }];
};

export const getConfigRequestBody = (config: GridConfigModel) => {
  const sort: ApiSortModel[] = config.sortModel.map(
    ({ sort: direction, colId: field }: { sort: string; colId: string }) => ({
      field: field === 'lastArtifactActivatedBy' ? 'activatedByFirstName' : field,
      direction
    })
  );
  const filters: ApiFilterModel[] = [];

  Object.entries(config.filterModel).forEach(([field, model]: [string, any]) => {
    filters.push(...getConfigFilterModel(field, model));
  });

  return {
    filters,
    sort,
    page: config.startRow / config.limit,
    limit: config.limit
  };
};

export const clientGridBlankRowSorting = (valueA: string, valueB: string): number => {
  valueA = valueA || '';
  valueB = valueB || '';
  if ((valueA === '' && valueB === '') || (valueA === '' && valueB !== '')) {
    return 1;
  } else if (valueA !== '' && valueB === '') {
    return -1;
  } else if (valueA.toUpperCase() == valueB.toUpperCase()) {
    return 0;
  } else {
    return valueA.toUpperCase() > valueB.toUpperCase() ? 1 : -1;
  }
};

export const toKebabCase = (value: string): string => value.replace(/\s+/g, '-').toLowerCase();

export const getMessageDisplayTime = (text: string): number => (2 + Math.ceil(text.split(' ').length / 3)) * 1000;

export const toggleOff = (type: string, featureName: string) => {
  if (FEATURES[type].hasOwnProperty(featureName)) {
    return !FEATURES[type][featureName];
  }
  return true;
};

export const groupByWithCount = <T>(array: T[], getKey: (item: T) => string): Map<string, number> =>
  array.reduce((map, item) => {
    const key = getKey(item);
    const count = map.get(key) || 0;
    map.set(key, count + 1);
    return map;
  }, new Map<string, number>());
