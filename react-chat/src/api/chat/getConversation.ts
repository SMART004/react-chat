import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client";

export default async function getConversation():Promise<ResponseHttps>{
    try {
        const res = await client.get<ResponseHttps>(`/message/conversation`)
        return res.data
    } catch (error) {
        throw error
    }
}