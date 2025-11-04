import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client"

export type LoginProps={
    email: string,
    password: string
}

export const config = {
    headers:{
      "Content-Type": "application/json"
    }
  }

/**
 * @param data: {password, email}
 * @return {ResponseHttps}
 * @description Permet a un utilisateur inscrit de se connecter
 * @example login.execute({data: { 123456789, dylanemempouza@gmail.com }})*/
export async function login(body: LoginProps): Promise<ResponseHttps> {
    try {
        const res = await client.post<ResponseHttps>('/users/login', body, config);
        const data = res.data;

        if (!data.success) {
            throw new Error(data.message || "Erreur de connexion");
        }

        return data;
    } catch (error) {
        throw error;
    }
}

export const logout = async (): Promise<ResponseHttps>=>{
    try {
        const res = await client.post<ResponseHttps>('/users/logout', config)
        return res.data
    } catch (error) {
        throw error
        
    }
}