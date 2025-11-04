import { useEffect, useState } from "react";
import getConversation from "../api/chat/getConversation";

export default function useGetConversations(){
    const [data, setData] = useState<any[]>([])
    const [error, setError] = useState()
    const [loading, setLoading] = useState(false)
    async function getAllConversation(){
        return await getConversation().then((res)=>res.data)
    }

    useEffect(()=>{
        setLoading(true)
        getAllConversation().then(res=>{
            setData(res)
        }).catch(err=>setError(err.message))
        .finally(()=>setLoading(false))
    }, [])

    return {loading, data, setData, error}
}