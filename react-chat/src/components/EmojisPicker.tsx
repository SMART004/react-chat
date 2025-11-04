import { FaceSmileIcon } from '@heroicons/react/24/solid';
import EmojiPicker, { EmojiClickData } from 'emoji-picker-react';
import { motion } from "framer-motion";
import React from 'react'

interface EmojiPickerProps {
  open: boolean;
  onToggle: () => void;
  pickerRef: React.RefObject<HTMLDivElement | null>;
  handleChange: (emojiObject: EmojiClickData) => void
}

function EmojisPicker({ open, pickerRef, onToggle, handleChange }:EmojiPickerProps) {
  return (
    <>
      <FaceSmileIcon onClick={onToggle} className='w-7 h-7 text-white hover:text-[#5ecbf7]'/>
        {open && (
        <motion.div
            ref={pickerRef}
            initial={{ opacity: 0, y: 100 }} // Départ : caché et en bas
            animate={{ opacity: 1, y: 0 }} // Animation : apparaît et monte
            exit={{ opacity: 0, y: 100 }} // Fin : retourne en bas
            transition={{ duration: 0.4 }}
            className="absolute z-50 bottom-4 left-0 mb-4 bg-white rounded-lg shadow-lg p-4"
        >
            <EmojiPicker onEmojiClick={handleChange} />
        </motion.div>
        )}
    </>
  )
}

export default EmojisPicker
