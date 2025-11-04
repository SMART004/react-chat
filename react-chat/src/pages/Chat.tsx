import React, { MouseEventHandler, useEffect, useMemo, useRef, useState} from 'react'
import { useNavigate } from 'react-router-dom';
import {ArrowDownTrayIcon, DocumentIcon, PaperAirplaneIcon, UserIcon} from '@heroicons/react/24/solid'
import useGetUsers from '../hooks/useGetUsers';
import { EmojiClickData } from 'emoji-picker-react';
import { motion } from "motion/react"
import { logout } from '../api/users/login';
import { RootState, useAppDispatch, useAppSelector } from '../store/store';
import { logoutUser, UserModel } from '../store/features/accountSlice';
import { io } from 'socket.io-client';
import moment from 'moment';
import useGetConversations from '../hooks/useGetConversation';
import ToastError from '../components/ToastError';
import { useAuth } from '../hooks/useAuth';
import { useChatSocket } from '../hooks/useChatSocket';
import useGetMessages from '../hooks/useGetMessage';
import { useMessageHandler } from '../hooks/useMessageHandler';
import { ConversationList } from '../components/ConversationsList';
import NotMessageYet from '../components/NotMessageYet';
import { FilePicker } from '../components/FilesPicker';
import EmojisPicker from '../components/EmojisPicker';
import { useGetOneUser } from '../hooks/useGetOneUser';


const socket = io('http://localhost:8084')

function Chat() {
  const {user, loading: isLoading} = useAppSelector((state:RootState) => state.account)
  const dispatch = useAppDispatch()
  const [emoji, setEmoji] = useState(false)
  const [file, setFile] = useState(false)
  const [patner, setPatner] = useState<UserModel>()
  const [downloading, setDownloading] = useState<{ [key: string]: number }>({});
  const [message, setMessage] = useState('')
  const [searchValue, setSearchValue] = useState('')
  const [error, setError] = useState('')
  const [previewImage, setPreviewImage] = useState<string|null>(null);

  
  const userId = localStorage.getItem("USER");
  const decodedUserId = window.atob(userId??'')

  // Récupérer les messages depuis le store Redux
  const messages = useAppSelector((state) => state.message.messages);

  const {data, loading, error:errorUser} = useGetUsers({username: searchValue})
  const users = (!loading && data)||[]
  
  const pickerRef = useRef<HTMLDivElement>(null);

  if(errorUser) setError('Erreur lors de la recuperation des utilisateurs')
   
  const {data:conversations, setData: setConversations} = useGetConversations()

  const navigate = useNavigate()

  const handleLogout = async ()=>{
    await logout().then(res=>{
      socket.disconnect();
      dispatch(logoutUser());
      navigate('/')
    }).catch(err=>console.log(err))
  }

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if(selectedFile)  {
      setFile(!file)
      handleSendMessage(selectedFile)
    }
    else setFile(!file)
  };

  useChatSocket({user:decodedUserId, patner, setConversations, setDownloading, socket})

  useAuth({navigate, handleLogout})

  useGetMessages({patner, setError})

  useGetOneUser(decodedUserId)

  const {handleSendMessage, handleSetConversation} = useMessageHandler({
    user:decodedUserId, 
    patner, 
    message,
    setConversations,
    setError,
    setMessage,
    setPatner,
    socket
  })

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target as Node)) {
        setEmoji(false); // Ferme le picker si on clique ailleurs
        setFile(false)
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleEmojiSelect = (emojiObject: EmojiClickData) => {
    setEmoji(false)
  };

  // Fusionner les données des users avec leur conversation
  // Trier par date décroissante
  const sortedUsers = useMemo(() => {
    return [...users]
      .map((u:any) => {
        const conv = conversations.find((c) => c._id === u._id);
        const lastDate = conv?.lastCreatedAt
          ? new Date(conv.lastCreatedAt)
          : new Date(0);
        return { ...u, conv:conv||null, lastCreatedAt: lastDate };
      })
      .sort((a, b) => b.lastCreatedAt - a.lastCreatedAt);
  }, [users, conversations]);

  console.log(sortedUsers)

  const openImage = (url:string) => setPreviewImage(url);

  const renderFileMessage = (item:any, progress:any, onImageClick:MouseEventHandler<HTMLImageElement> | undefined, isSender?:boolean) => {
    if (!item.fileType) return null;

    if (item.fileType.startsWith("image/")) {
      return (
        <img
          src={"http://localhost:8084/api/message"+item.fileUrl}
          onClick={onImageClick}
          className="mt-2 max-h-[250px] w-full object-cover cursor-pointer rounded"
        />
      );
    }

    if (item.fileType.startsWith("video/")) {
      return (
        <video
          controls
          className="mt-2 max-h-[250px] w-full rounded"
          src={"http://localhost:8084/api/message"+item.fileUrl}
        />
      );
    }

    return (
      <div className="p-2 bg-slate-300 rounded flex flex-col gap-2">
        <DocumentIcon className='w-4 h-4 text-slate-500'/>
        <div className='flex flex-col gap-2'>
          <span className="text-sm truncate w-[70%]">{item.fileName}</span>
          <span className="text-sm truncate w-[30%]">{item.fileSize} octets</span>

          {!isSender &&
          <a href={"http://localhost:8084/api/message"+item.fileUrl}>
            <ArrowDownTrayIcon className='cursor-pointer w-4 h-4 text-slate-500'/>
          </a>}
        </div>
      </div>
    );
  };

  const groupedByDateMsg = ():any[]=>{
    const dateMsg = new Map<number, {msgs:any[], date:string}>()
  
    messages.forEach((msg:any, index:number)=>{
      if(!dateMsg.has(new Date(messages[index]?.createdAt).getDate())){
        dateMsg.set(new Date(messages[index]?.createdAt).getDate(), {msgs: [messages[index]], date:messages[index]?.createdAt})
      }else{
        dateMsg.get(new Date(messages[index]?.createdAt).getDate())?.msgs.push(messages[index])
      }
    })
    
    return Array.from(dateMsg.values())
  }
  const grouped = groupedByDateMsg()

  return (
    <div className='flex w-full min-h-screen justify-center'>
      <ToastError errors={error}/>
      <div className='w-1/2 p-4 border-r-2 border-slate-900 shadow-lg overflow-y-auto relative'>
        <div className='header mb-3 text-white flex flex-col gap-2'>
          <div className='flex justify-between items-center'>
            <h1 className='font-bold text-xl'>Discussions</h1>
            <span>Filter</span>
          </div>
          <div className='flex justify-between'>
            <div className='flex justify-center items-center gap-2'>
                <div className='flex justify-center items-center w-10 h-10 p-2 rounded-full bg-slate-500'>
                  <UserIcon className='w-8 h-8 text-slate-400'/>
                </div>
                <span className='font-bold'>{isLoading ? "chargement..." : user?.username}</span>
            </div>
            <button onClick={handleLogout} className='bg-black text-white p-3 rounded-md hover:bg-slate-500'>Logout</button>
          </div>
          <div>
            <input 
                type='search' 
                name='search'
                placeholder='Search'
                value={searchValue}
                onChange={(e)=>setSearchValue(e.target.value)}
                className='text-slate-500 rounded-md border-b-2 border-slate-500 px-3 z-50 text-[1em] w-full relative bg-transparent' 
                required
            /> 
            <i className='bg-[#5ecbf7] w-full h-[2px]'></i>
          </div>
        </div>
        <ConversationList
          users={sortedUsers}
          patner={patner}
          loading={loading}
          onSelect={handleSetConversation}
        />
                                        
      </div>

      <div className='w-full bg-slate-500 flex flex-col justify-between overflow-y-auto relative'>
        {
          patner ?
          <>
            <div className='heade flex gap-2 p-3 bg-slate-500 border-b-2 border-slate-800'>
            <div className='flex justify-center items-center w-10 h-10 p-2 rounded-full bg-slate-700'>
              <UserIcon className='w-8 h-8 text-slate-400'/>
            </div>
            <div className='flex flex-col gap-2 text-slate-600'>
              <span className='text-white text-2xl font-semibold'>{patner.username}</span>
              <span className='text-slate-400 text-sm'>{Number(patner.status)===0 ? 'En ligne' : 'Hors ligne'}</span>
            </div>
            
            </div>

            <div className='container px-3 h-[500px] flex flex-col gap-4 overflow-y-auto'>
              {grouped.map((msg: any, index: number) => {

                return (
                  <>
                   <div className='p-3 text-center'>
                    <span className='bg-white rounded p-3'>{moment(msg?.date).format("DD/MM/YYYY")}</span>
                  </div>
                  {
                    msg.msgs.map((item: any, index: number) => {
                    const isSender = item?.senderId === user?.id;
                    const downloadingProgress = downloading[item._id]; // 0 -> 1
                    return(
                      <motion.div
                        key={item?._id}
                        initial={{ opacity: 0, x: isSender ? 100 : -100 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.4 }}
                        className={`${isSender ? "incoming ml-auto flex flex-col items-end" : "outcoming mr-auto flex flex-col"}`}
                      >
                        <div
                          className={`details p-2 max-w-[300px] max-h-[600px] rounded-md ${
                            isSender ? "bg-slate-700 text-white rounded-s-md rounded-tr-md relative" : "bg-white text-left rounded-e-md rounded-tl-md"
                          }`}
                        >
                          {item.message && <p className="px-4">{item.message}</p>}

                          {item.fileUrl && renderFileMessage(item, downloadingProgress, () => openImage("http://localhost:8084/api/message"+item.fileUrl), isSender)}
                          
                          {downloadingProgress >= 0 && downloadingProgress < 1 && (
                            <div className="w-full bg-gray-300 h-1 mt-2 rounded">
                              <div className="bg-blue-500 h-1 rounded" style={{ width: `${downloadingProgress * 100}%` }}></div>
                            </div>
                          )}

                          {/* statut */}
                          {isSender && 
                            <span className={ `absolute bottom-1 right-2 w-2 h-2 rounded-full ${ item.status === "Seen" ? "bg-blue-500" : "bg-gray-400" } `} 
                            title={`Statut : ${item.status}`} 
                            ></span>}
                        </div>

                        <span className="text-gray-800">{moment(item?.createdAt).format("HH:mm")}</span>
                      </motion.div>
                    )
                  })
                  }
                  </>
                );
              })}

            {previewImage && (
              <div
                className="fixed inset-0 bg-black bg-opacity-80 flex justify-center items-center z-50"
                onClick={() => setPreviewImage(null)}
              >
                <img src={previewImage} className="max-w-[90%] max-h-[90%]" />
              </div>
            )}
            </div>

            <div className='sender p-3 border-t-2 border-slate-800 flex items-center gap-2 bg-slate-500 relative'>
              <EmojisPicker
                open={emoji}
                onToggle={()=>setEmoji(!emoji)}
                handleChange={handleEmojiSelect}
                pickerRef={pickerRef}
              />
              <FilePicker
                open={file}
                onToggle={()=>setFile(!file)}
                handleChange={handleFileChange}
                pickerRef={pickerRef}
              />
              <input 
                type='text' 
                name='sender' 
                value={message}
                onChange={(e)=>setMessage(e.target.value)}
                placeholder='Taper un message' 
                className='w-full rounded-md border-b-2 border-slate-500 px-3 z-10 text-[1em]'/>
              <PaperAirplaneIcon onClick={()=>{
                if(message.trim())
                  handleSendMessage()
              }} className="w-7 h-7 text-white hover:text-[#5ecbf7]" />
            </div>
          </>
          :
          <NotMessageYet/>
        }
      </div>
    </div>
  );
}

export default Chat;