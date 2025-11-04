// src/components/ConversationList.tsx
import React from "react";
import { DocumentIcon, PhotoIcon, UserIcon, VideoCameraIcon } from "@heroicons/react/24/solid";
import { MessageTime } from "./MessageTime";

interface ConversationListProps {
    loading: boolean,
  users: any[];
  patner: any;
  onSelect: (id: string, status: number) => void;
}

export const ConversationList: React.FC<ConversationListProps> = ({
    loading,
  users,
  patner,
  onSelect,
}) => {
  if (!users.length) {
    return <span className="italic text-slate-400 text-center">Aucun utilisateur</span>;
  }
  if(loading){
    return <div  className={`w-6 h-6 border-b-2 text-center  rounded-full animate-spin text-white  border-white`} ></div>
  }

  return (
    <ul className='h-[460px] overflow-y-auto'>
        {users.map((item: any) => (
            <li
            key={item._id}
            className={`p-3 ${
                patner?.id === item._id && "bg-slate-300"
            } hover:bg-slate-300 rounded-lg cursor-pointer`}
            onClick={() => onSelect(item._id, Number(item.status))}
            >
            <div className="flex justify-between">
                <div className="flex justify-center items-center gap-2">
                {item.avatar ? (
                    <img
                    src={item.avatar}
                    alt="img_user"
                    className="rounded-full w-10 h-10"
                    />
                ) : (
                    <div className="flex justify-center items-center w-10 h-10 p-2 rounded-full bg-slate-500">
                    <UserIcon className="w-8 h-8 text-slate-400" />
                    </div>
                )}
                <div className="flex flex-col gap-1 text-slate-600">
                    <span className="font-bold">{item.username}</span>
                    {item.conv?.lastFileUrl ?
                      item.conv?.lastFileType.startsWith('image/') ?
                      <PhotoIcon className='w-6 h-6 text-slate-500'/>
                      :
                      item.conv?.lastFileType.startsWith('video/') ?
                      <VideoCameraIcon className="w-6 h-6 text-slate-500"/>
                      :
                      <DocumentIcon className="w-6 h-6 text-slate-500"/>
                    :
                    <span className="text-slate-400 text-sm truncate w-[180px]">
                        {item.conv?.lastMessage || "Aucun message"}
                    </span>
                    }
                </div>
                </div>

                <div className="flex flex-col gap-2 items-end">
                {item.conv && <MessageTime date={item?.conv?.lastCreatedAt} />}

                {item.conv?.unreadCount > 0 && (
                    <span className="mr-1 inline-block text-xs rounded-full px-2 py-1 bg-[#5ecbf7] text-white">
                    {item.conv.unreadCount}
                    </span>
                )}
                </div>
            </div>
            </li>
        ))}
        
    </ul>
  );
};