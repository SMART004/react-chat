import { useEffect, useState } from "react";
import { formatMessageTime } from "../utils/utils";

interface MessageTimeProps {
  date: string;
}

export const MessageTime: React.FC<MessageTimeProps> = ({ date }) => {
  const [displayTime, setDisplayTime] = useState(() => formatMessageTime(date));

  // Met à jour immédiatement si la prop `date` change
  useEffect(() => {
    setDisplayTime(formatMessageTime(date));
  }, [date]);

  // Met à jour toutes les 60 secondes pour rester "vivant"
  useEffect(() => {
    const interval = setInterval(() => {
      setDisplayTime(formatMessageTime(date));
    }, 60000);

    return () => clearInterval(interval);
  }, [date]);

  return (
    <span className="text-slate-500 text-xs">{displayTime}</span>
  );
};
