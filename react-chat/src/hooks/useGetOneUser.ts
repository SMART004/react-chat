import { useEffect } from "react"
import { useAppDispatch } from "../store/store"
import { fetchUser } from "../store/features/accountSlice"

export const useGetOneUser = (id:string)=>{
    const dispatch = useAppDispatch()

    useEffect(()=>{
        dispatch(fetchUser(id))
    },[id])
}