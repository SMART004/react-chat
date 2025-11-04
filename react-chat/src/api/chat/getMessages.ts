import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client";

export default async function getChat(receiverId: number):Promise<ResponseHttps>{
    try {
        const res = await client.get<ResponseHttps>(`/message/get-chat/${receiverId}`)
        return res.data
    } catch (error) {
        throw error
    }
}