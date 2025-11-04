import { useEffect } from "react";
import { useAppDispatch } from "../store/store";
import { markMessagesSeenLocally, receiveMessage } from "../store/features/messageSlice";
import markMessagesAsSeen from "../api/chat/viewMessage";
import { downloadByChunks } from "../utils/utils";
import { fetchUser, setUserStatus } from "../store/features/accountSlice";
import { Socket } from "socket.io-client";

export const useChatSocket = (
    {user, patner, setConversations, setDownloading, socket}
    :{
        user: string, 
        patner:any, 
        setConversations: React.Dispatch<React.SetStateAction<any[]>>, 
        setDownloading:React.Dispatch<React.SetStateAction<{[key: string]: number;}>>, 
        socket: Socket}
) => {
  const dispatch = useAppDispatch();

  useEffect(() => {
  
    // register socket
    socket.emit("register", user);
    dispatch(fetchUser(user));
  
    socket.on("user:status", ({ userId, status }) => {
        dispatch(setUserStatus(status === "online" ? 0 : 1)); //met à jour status receiver dans Redux
    });
  
    // 2) receiveMessage
    socket.on("receiveMessage", async (message: any) => {
  
      dispatch(receiveMessage(message)); // ajouter au store global
  
       // si message contient un fichier, on lance le download par chunks automatiquement
      if (message.fileUrl) {
        try {
          // afficher un loader/progress pour le message id
          setDownloading((prev:any) => ({ ...prev, [message._id]: 0 }));
  
          const blob = await downloadByChunks(message.fileUrl, (p) => {
            setDownloading((prev:any) => ({ ...prev, [message._id]: p }));
          }, 1024*256); // ex: 256KB chunks
  
          // create URL and open or show preview depending on type
          const url = URL.createObjectURL(blob);
          // si image: show preview img src={url}, si pdf: open in new tab
          window.open(url); // ou stocke url dans Redux / state pour UI
          // cleanup when not needed: URL.revokeObjectURL(url)
  
          setDownloading((prev:any) => ({ ...prev, [message._id]: 1 }));
        } catch (err) {
          console.error("Chunked download failed:", err);
          setDownloading((prev:any) => ({ ...prev, [message._id]: -1 }));
        }
      }
  
      const sender = message.senderId;
      const receiver = message.receiverId;
      // convId = the partner id for this conversation relative to current user
      const convId = sender === user ? receiver : sender;
  
      // Update conversations list
      setConversations((prev: any[]) => {
        const existing = prev.find((c: any) => c._id === convId);
        if (existing) {
          return prev.map((c: any) =>
            c._id === convId
              ? {
                  ...c,
                  lastFileType: message.fileType,
                  lastFileUrl: message.fileUrl,
                  lastMessage: message.message,
                  lastCreatedAt: message.createdAt,
                  unreadCount:
                    sender === user
                      ? c.unreadCount // if I sent it, unreadCount unchanged
                      : (c.unreadCount || 0) + 1,
                }
              : c
          );
        } else {
          return [
            {
              _id: convId,
              lastFileType: message.fileType,
              lastFileUrl: message.fileUrl,
              lastMessage: message.message,
              lastCreatedAt: message.createdAt,
              unreadCount: sender === user ? 0 : 1,
            },
            ...prev,
          ];
        }
      });
  
      // 3) Si je suis RECEIVER (message.receiverId === myId) ET j'ai cette conversation ouverte,
      //    on doit automatiquement marquer ce message comme vu (Seen) si la conversation est ouverte.
      //    => cela gère le cas "les deux users sont en ligne dans la même conversation".
      if (message.receiverId === user && patner?.id === sender) {
        try {
          // appeler l'API qui marque les messages envoyés PAR sender vers moi
          await markMessagesAsSeen(sender);
          dispatch(markMessagesSeenLocally(message.senderId, user));
  
          // prévenir sender via socket que ses messages ont été vus
          socket.emit("viewMessages", {
            senderId: sender,       // celui qui a envoyé
            receiverId: user,   // qui a vu
          });
  
          // maj locale : unreadCount à 0 pour cette conversation
          setConversations((prev: any[]) =>
            prev.map((c: any) =>
              c._id === sender ? { ...c, unreadCount: 0, lastStatus: "Seen" } : c
            )
          );
        } catch (err) {
          console.error("auto mark as seen error:", err);
        }
      }
    });
  
    // 4) messagesSeen event (venu du gateway pour notifier que mes messages ont été lus)
    socket.on("messagesSeen", ({ senderId, receiverId }: { senderId: string, receiverId:string }) => {
      // senderId = celui dont les messages ont été vus (par l'autre)
      // Si je suis l’expéditeur → marquer mes messages envoyés à ce receiver comme vus
      dispatch(markMessagesSeenLocally(user, receiverId));
      // si j'étais l'expéditeur, et conversation est with senderId, on met unreadCount=0 et status->Seen
      setConversations((prev: any[]) =>
        prev.map((c: any) =>
          c._id === senderId ? { ...c, unreadCount: 0, lastStatus: "Seen" } : c
        )
      );
    });
  
    // cleanup
    return () => {
      socket.off("user:status");
      socket.off("receiveMessage");
      socket.off("messagesSeen");
    };
  }, [dispatch, setConversations, user, patner?.id]);
};
