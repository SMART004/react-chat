import React from 'react'
import { AnimatePresence, motion } from "motion/react"
import { useState } from "react"
import loginImg from '../assets/login.png'
import signup from '../assets/signup.png'
import { Formik } from "formik";
import * as Yup from "yup";
import { register, RegisterProps } from '../api/users/register'
import { LoginProps } from '../api/users/login'
import { useNavigate } from 'react-router-dom'
import { RootState, useAppDispatch, useAppSelector } from '../store/store'
import { loginUser } from '../store/features/accountSlice'
import ToastError from '../components/ToastError'

// Creating schema
const schemaLogin = Yup.object().shape({
  email: Yup.string()
    .required("Email is a required field")
    .email("Invalid email format"),
  password: Yup.string()
    .required("Password is a required field"),
});

const schemaRegister = Yup.object().shape({
    username: Yup.string()
            .required('Username is required field'),
    email2: Yup.string()
      .required("Email is a required field")
      .email("Invalid email format"),
    password2: Yup.string()
      .required("Password is a required field")
      .min(8, "Password must be at least 8 characters")
  });

function Login() {
    const [loading, setLoading] = useState(false)
    const [errors, setError] = useState('')
    const [selectedItem, setSelectedItem] = useState(1)
    const [direction, setDirection] = useState(1)
    const navigation = useNavigate()

    const dispatch = useAppDispatch()
    const {loading: isLoading, error} = useAppSelector((state: RootState)=>state.account)

    function setSlide(newDirection: number) {
        setDirection(newDirection)
        setSelectedItem((prev) => (prev === 1 ? 2 : 1))
    }
    const SubmitRegister = async(body: RegisterProps)=>{
        setLoading(true)
        await register(body).then((res)=>{
            // alert(res.message)
            setDirection(1)
            setSelectedItem(1)
        }).catch((err)=>console.log(err))
        .finally(()=>setLoading(false))
    }

    const SubmitLogin = async(body: LoginProps)=>{
        dispatch(loginUser(body)).then((res: any) => {
            if (res.type === "account/loginUser/fulfilled") {
                navigation('/chat');
            }else if(res.type === "account/loginUser/rejected"){
                setError(error??'')
            }
        });
    }
  return (
    <div className='flex justify-center items-center bg-slate-800 w-full min-h-screen'>
        <ToastError errors={errors}/>
        <div className="overflow-hidden gap-4 p-3 flex justify-between items-center bg-slate-500 w-[800px] h-[400px] shadow-lg rounded-md">
            <AnimatePresence
                mode="wait"
            >
                {selectedItem === 1 && (
                    <Formik
                    validationSchema={schemaLogin}
                    initialValues={{ email: "", password: "" }}
                    onSubmit={(values) => {
                      SubmitLogin(values)
                    }}
                  >
                    {({
                      values,
                      errors,
                      touched,
                      handleChange,
                      handleBlur,
                      handleSubmit,
                    }) => (
                        <motion.div 
                            key={1}
                            initial={{ x: direction === 1 ? 100 : -100, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: direction === 1 ? -100 : 100, opacity: 0 }}
                            transition={{ duration: 0.4 }}
                            className='w-full h-full gap-4 flex justify-center items-center flex-shrink-0'
                        >
                        <div className='inputBox h-full justify-center flex flex-col gap-2'>
                                <h1 className='text-2xl text-black font-bold'>Welcome back 👋</h1>
                                <form noValidate onSubmit={handleSubmit}>
                                    <div className='relative mb-4 w-[300px]'> 
                                        <input 
                                            type='email' 
                                            name='email' 
                                            onChange={handleChange}
                                            onBlur={handleBlur}
                                            value={values.email}
                                            className='text-slate-500 z-50 text-[1em] w-full relative bg-transparent pr-5 pl-5 pt-8' 
                                            required
                                        />
                                        <span className='absolute left-0 text-slate-400 pr-5 pl-5 pt-8 text-[1em] pointer-events-none'>Email</span>
                                        <i className='bg-[#5ecbf7] z-10 absolute left-0 bottom-0 w-full h-[2px] rounded-md pointer-events-none'></i>
                                        <p className="text-red-400 text-sm italic z-10 absolute left-0 pointer-events-none">
                                            {errors.email && touched.email && errors.email}
                                        </p>
                                    </div>
                                    <div className='relative mb-[30px] w-[300px]'>
                                        <input 
                                            type='password'
                                            name='password' 
                                            value={values.password}
                                            onChange={handleChange}
                                            onBlur={handleBlur} 
                                            className='text-slate-500 z-50 text-[1em] w-full relative bg-transparent pr-5 pl-5 pt-8'
                                            required 
                                        />
                                        <span className='absolute left-0 text-slate-400 pr-5 pl-5 pt-8 text-[1em] pointer-events-none'>Password</span>
                                        <i className='bg-[#5ecbf7] z-10 absolute left-0 bottom-0 w-full h-[2px] rounded-md pointer-events-none'></i>
                                        <p className="text-red-400 text-sm italic z-10 absolute left-0 pointer-events-none">
                                            {errors.password && touched.password && errors.password}
                                        </p>
                                    </div>
                                    <button type='submit' className='w-full bg-[#5ecbf7] px-3 py-1 text-white font-semibold rounded-md transition duration-500 flex items-center justify-center gap-2'>
                                        {isLoading && <div  className={`w-6 h-6 border-b-2  rounded-full animate-spin text-white  border-white`} ></div>}
                                        <span>Login</span>
                                    </button>
                                </form>
                                <div className='text-center text-slate-400 mt-3'>I don't have an account. 
                                    <motion.button
                                        initial={false}
                                        onClick={() => setSlide(1)}
                                        className='text-[#5ecbf7] font-semibold'
                                        whileTap={{ scale: 0.9 }}
                                    >
                                        Register
                                    </motion.button>
                                </div>
                            </div>
                            <div className='p-2 w-full h-full flex justify-center items-center'>
                                <img alt='login' src={loginImg}className='w-[400px] h-[200px]'/>
                            </div>
                        </motion.div>
                    )}
                    </Formik>
                )}

                        {selectedItem === 2 && (
                             <Formik
                             validationSchema={schemaRegister}
                             initialValues={{ username: "", email2: "", password2: "" }}
                             onSubmit={(values) => {
                               SubmitRegister({email: values.email2, username: values.username, password: values.password2})
                             }}
                           >
                             {({
                               values,
                               errors,
                               touched,
                               handleChange,
                               handleBlur,
                               handleSubmit,
                             }) => (
                            <motion.div 
                                key={2}
                                initial={{ x: direction === 1 ? 100 : -100, opacity: 0 }}
                                animate={{ x: 0, opacity: 1 }}
                                exit={{ x: direction === 1 ? -100 : 100, opacity: 0 }}
                                transition={{ duration: 0.4 }}
                                className='w-full h-full gap-4 flex justify-center items-center flex-shrink-0'
                            >
                                <div className='inputBox h-full justify-center flex flex-col gap-2'>
                                        <h1 className='text-2xl text-black font-bold'>How new user 😃</h1>
                                        <form onSubmit={handleSubmit}>
                                            <div className='relative mb-4 w-[300px]'> 
                                                <input 
                                                    type='text' 
                                                    name="username" 
                                                    value={values.username}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className='text-slate-500 z-50 text-[1em] w-full relative bg-transparent pr-5 pl-5 pt-8' 
                                                    required
                                                />
                                                <span className='absolute left-0 text-slate-400 pr-5 pl-5 pt-8 text-[1em] pointer-events-none'>Username</span>
                                                <i className='bg-[#5ecbf7] z-10 absolute left-0 bottom-0 w-full h-[2px] rounded-md pointer-events-none'></i>
                                                <p className="text-red-400 text-sm italic z-10 absolute left-0 pointer-events-none">
                                                    {errors.username && touched.username && errors.username}
                                                </p>
                                            </div>
                                            <div className='relative mb-4 w-[300px]'> 
                                                <input 
                                                    type='email' 
                                                    name='email2'
                                                    value={values.email2}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className='text-slate-500 z-50 text-[1em] w-full relative bg-transparent pr-5 pl-5 pt-8' 
                                                    required/>
                                                <span className='absolute left-0 text-slate-400 pr-5 pl-5 pt-8 text-[1em] pointer-events-none'>Email</span>
                                                <i className='bg-[#5ecbf7] z-10 absolute left-0 bottom-0 w-full h-[2px] rounded-md pointer-events-none'></i>
                                                <p className="text-red-400 text-sm italic z-10 absolute left-0 pointer-events-none">
                                                    {errors.email2 && touched.email2 && errors.email2}
                                                </p>
                                            </div>
                                            <div className='relative mb-[30px] w-[300px]'>
                                                <input 
                                                    type='password' 
                                                    name='password2'
                                                    value={values.password2}
                                                    onChange={handleChange}
                                                    onBlur={handleBlur}
                                                    className='text-slate-500 z-50 text-[1em] w-full relative bg-transparent pr-5 pl-5 pt-8' 
                                                    required
                                                />
                                                <span className='absolute left-0 text-slate-400 pr-5 pl-5 pt-8 text-[1em] pointer-events-none'>Password</span>
                                                <i className='bg-[#5ecbf7] z-10 absolute left-0 bottom-0 w-full h-[2px] rounded-md pointer-events-none'></i>
                                                <p className="text-red-400 text-sm italic z-10 absolute left-0 pointer-events-none">
                                                    {errors.password2 && touched.password2 && errors.password2}
                                                </p>
                                            </div>
                                            <button type='submit' className='w-full bg-[#5ecbf7] px-3 py-1 text-white font-semibold rounded-md transition duration-500 flex items-center justify-center gap-2'>
                                                {loading && <div  className={`w-6 h-6 border-b-2  rounded-full animate-spin text-white  border-white`} ></div>}
                                                <span>Register</span>
                                            </button>
                                        </form>
                                        <div className='text-center text-slate-400 mt-3'>I have an account. 
                                            <motion.button
                                                initial={false}
                                                onClick={() => setSlide(-1)}
                                                className='text-[#5ecbf7] font-semibold'
                                            >
                                                Login
                                            </motion.button>
                                        </div>
                                    </div>
                                    <div className='p-2 w-full h-full flex justify-center items-center'>
                                        <img alt='login' src={signup} className='w-[200px] h-[300px]'/>
                                    </div>
                            </motion.div>
                            )}
                            </Formik>
                        )}
            </AnimatePresence>
        </div>
    </div>
  )
}

export default Login