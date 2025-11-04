import { ResponseHttps } from "@/src/utils/types";
import { client } from "../client";

type Props = {
    receiverId: number,
    message: string,
    file?:any
}

export default async function send(formData:any):Promise<ResponseHttps>{
    try {
        const res = await client.post<ResponseHttps>('/message/send', formData)
        return res.data
    } catch (error) {
        throw error
    }
}