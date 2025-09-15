export interface Templates {
  name: string;
  description?: string;
  type: string;
}

export interface ParameterTemplate extends Templates {
  id: number;
}

export interface ParameterTemplateMappingRequest {
  params: Array<number>;
}
