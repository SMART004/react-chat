import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client"
import { config } from "./login"

export type RegisterProps={
    username: string,
    email: string,
    password: string
}

export const register = async (body: RegisterProps): Promise<ResponseHttps> =>{
    try {
        const res = await client.post<ResponseHttps>('/users/register', body, config)
        return res.data
    } catch (error) {
        
        console.log(error)
        throw error
    }
}