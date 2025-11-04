// src/components/FilePicker.tsx
import React, { useRef } from "react";
import { motion } from "framer-motion";
import { PaperClipIcon } from "@heroicons/react/24/solid";
import { PickerFile, typeInput } from "../utils/constants";

interface FilePickerProps {
  open: boolean;
  onToggle: () => void;
  pickerRef: React.RefObject<HTMLDivElement | null>;
  handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void
}


export const FilePicker: React.FC<FilePickerProps> = ({ open, pickerRef, onToggle, handleChange }) => {
  const fileInputs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  const handleSelect = (type: string) => {
    fileInputs.current[type]?.click();
  };

  return (
    <div className="relative">
      <PaperClipIcon
        className="w-7 h-7 text-white hover:text-[#5ecbf7] cursor-pointer"
        onClick={onToggle}
      />
      {open && (
        <motion.div
            ref={pickerRef}
            initial={{ opacity: 0, y: 100 }} // Départ : caché et en bas
            animate={{ opacity: 1, y: 0 }} // Animation : apparaît et monte
            exit={{ opacity: 0, y: 100 }} // Fin : retourne en bas
            transition={{ duration: 0.4 }}
            className="absolute z-50 bottom-4 left-0 mb-4 bg-white rounded-lg shadow-lg"
        >
          {PickerFile.map((item) => (
            <div
              key={item.name}
              onClick={() => handleSelect(item.name)}
              className="flex items-center gap-2 p-2 hover:bg-slate-100 cursor-pointer"
            >
                {item.icon && item.icon}
              <span className="text-black">{item.name}</span>
              <input
                type="file"
                name={item.name}
                accept={typeInput[item.name]}
                ref={(ref) => {fileInputs.current[item.name] = ref||null}}
                onChange={handleChange}
                style={{ display: "none" }}
              />
            </div>
          ))}
        </motion.div>
      )}
    </div>
  );
};
