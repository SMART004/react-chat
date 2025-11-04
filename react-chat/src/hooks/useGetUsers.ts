import { useEffect, useState } from "react";
import { getUsers } from "../api/users/getUsers";

export default function useGetUsers({username}:{username:string}){
    const [data, setData] = useState([])
    const [error, setError] = useState()
    const [loading, setLoading] = useState(false)
    async function getAllUsers(){
        return await getUsers({params:[{username}]}).then((res)=>res.data)
    }

    useEffect(()=>{
        setLoading(true)
        getAllUsers().then(res=>{
            setData(res)
        }).catch(err=>setError(err.message))
        .finally(()=>setLoading(false))
    }, [username])

    return {loading, data, error}
}