import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client";

export default async function count(receiverId: number):Promise<ResponseHttps>{
    try {
        const res = await client.get<ResponseHttps>(`/message/count/${receiverId}`)
        return res.data
    } catch (error) {
        throw error
    }
}