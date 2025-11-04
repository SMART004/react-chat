import { SetStateAction, useEffect, useState } from "react";
import { useAppDispatch } from "../store/store";
import getChat from "../api/chat/getMessages";
import { setMessages } from "../store/features/messageSlice";

export default function useGetMessages({patner, setError}:{patner:any, setError:React.Dispatch<SetStateAction<string>>}){
    const dispatch = useAppDispatch()
    async function getMsg(){
        if(!patner) return
        return await getChat(patner?.id).then(res=>{
              dispatch(setMessages(res.data))
            })
    }

    useEffect(()=>{
        getMsg().catch(err=>setError('Erreur survenue lors de la recuperation des messages'))
    }, [patner, dispatch])
}