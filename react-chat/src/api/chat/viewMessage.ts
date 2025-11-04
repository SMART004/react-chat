import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client";

export default async function markMessagesAsSeen(receiverId: string):Promise<ResponseHttps>{
    try {
        const res = await client.put<ResponseHttps>(`/message/updateMessage/${receiverId}`)
        return res.data
    } catch (error) {
        throw error
    }
}