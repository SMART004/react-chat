import { DocumentIcon, PhotoIcon } from "@heroicons/react/24/solid"

export const typeInput = {
  Picture : ".jpg, .jpeg, .png, .gif, .mp4",
  Document : ".pdf, .doc, .docx",
}

export const PickerFile = [
  {
    name:'Picture' as "Picture" | "Document",
    icon: <PhotoIcon className='w-6 h-6 text-slate-500'/>
  },
  {
    name: 'Document' as "Picture" | "Document",
    icon: <DocumentIcon className='w-6 h-6 text-slate-500'/>
  }
]