import { client } from "../client";
import { Obj, RequestOption, ResponseHttps } from "@/src/utils/types";

export type User = {
    username: string,
    email: string,
}

export const getUrlParams = (params?: Obj[]): string => {
  if (params) {
    const paramsUrl: string[] = [];
    params.forEach((param) => {
      paramsUrl.push(
        `${Object.keys(param)[0]}=${param[Object.keys(param)[0]]}`
      );
    });
    return "?" + paramsUrl.join("&");
  }
  return "";
};


export const getUsers = async (
    options: RequestOption
): Promise<ResponseHttps>=>{
    try {
        const res = await client.get<ResponseHttps>(`/users/users${getUrlParams(
          options?.params
        )}`)
        return res.data
    } catch (error) {
        throw error
    }
}

export const getOneUser = async (id:string): Promise<ResponseHttps>=>{
    try {
        const res = await client.get<ResponseHttps>(`/users/${id}`)
        return res.data
    } catch (error) {
        throw error
    }
}

export const UpdateUser = async (id:number, data: User): Promise<ResponseHttps>=>{
    try {
        const res = await client.put<ResponseHttps>(`/users/${id}`, data)
        return res.data
    } catch (error) {
        throw error
    }
}