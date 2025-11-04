export interface ResponseHttps {
    success: number;
    message: string;
    data:    any;
  }

export type Obj = { [key: string]: string };

export type RequestOption<T = {}> = {
  data?: T;
  params?: Obj[];
  query?: string[];
  headers?: Obj;
};