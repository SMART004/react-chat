// src/hooks/useMessageHandler.ts

import { Socket } from "socket.io-client";
import send from "../api/chat/send";
import { useAppDispatch } from "../store/store";
import { SetStateAction } from "react";
import { markMessagesSeenLocally } from "../store/features/messageSlice";
import markMessagesAsSeen from "../api/chat/viewMessage";
import { getOneUser } from "../api/users/getUsers";

export const useMessageHandler = (
    {user, patner, message, setConversations, setPatner, setError, setMessage, socket}
    :
    {
        user: string, 
        patner: any, 
        message: string, 
        setPatner: React.Dispatch<React.SetStateAction<any>>,
        setConversations: React.Dispatch<React.SetStateAction<any[]>>, 
        setMessage: React.Dispatch<SetStateAction<string>>,
        setError:React.Dispatch<SetStateAction<string>>,
        socket:Socket
    }) => {

  const dispatch = useAppDispatch();

  // Envoyer un message
  const handleSendMessage = async (file?:any) => {
      if (!patner) return;
  
      try {
        const formData = new FormData();
        formData.append("receiverId", patner.id.toString());
        if(message) formData.append("message", message);
        if(file) formData.append("fileMessage", file);
  
        const res = await send(formData);
        const savedMessage = res.data;
  
        socket.emit("message", savedMessage);
  
        setMessage("");
      } catch (err) {
        setError(`Erreur lors de l'envoi du message : ${err}`)
        console.error("Erreur lors de l'envoi du message :", err);
      }
    };

    const handleSetConversation = async (id: string, status: number) => {
        try {
          console.log({status, id, user})
          //charger les infos du partenaire
          const res = await getOneUser(id);
          setPatner(res.data);
    
          // if (status === 1) return;
    
          await markMessagesAsSeen(id);
          
          dispatch(markMessagesSeenLocally(id, user));
    
          // Prévenir via socket l'expéditeur que ses messages ont été vus
          //    IMPORTANT: on envoie senderId = partnerId (celui qui a envoyé), receiverId = myId (celui qui a lu)
          socket.emit("viewMessages", {
            senderId: id,             // messages envoyés PAR id ont été vus
            receiverId: user,     // par moi (le user connecté)
          });
    
          // Mettre à jour localement le compteur : si le partner est en ligne OU hors-ligne,
          //    si tu veux 0 uniquement quand partner online, tu peux conditionner ci-dessous.
          //    Je mets à 0 (car l'API a marqué en DB), mais si tu veux respecter la règle
          //    "si receiver offline alors garder unread", change la condition.
          setConversations((prev: any[]) =>
            prev.map((c: any) =>
              c._id === id ? { ...c, unreadCount: 0 } : c
            )
          );
    
        } catch (err) {
          console.error("handleSetConversation error:", err);
        }
      };

  return { handleSendMessage, handleSetConversation};
};
