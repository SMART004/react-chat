import { useEffect, useState } from 'react'
import { ExclamationTriangleIcon } from '@heroicons/react/24/solid'
import { AnimatePresence, motion } from 'motion/react'

const ToastError = ({errors}:{errors:string}) =>{
    const [error, setError] = useState(errors)
    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError('');
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [errors]);

  return (
    <AnimatePresence>
        {error && (
            <motion.div
                initial={{ y: -100, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -100, opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="absolute top-2 bg-red-400 text-white text-center px-4 py-2 rounded-md"
            >
                <span className='inline-flex justify-center items-center gap-3'>
                    <ExclamationTriangleIcon className='w-5 h-5'/>
                    {error}
                </span>
            </motion.div>
        )}
    </AnimatePresence>
  )
}

export default ToastError
