import { configureStore } from "@reduxjs/toolkit";
import accountReducer from './features/accountSlice'
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import messageReducer from "./features/messageSlice";

export const store = configureStore({
    reducer:{
        account: accountReducer,
        message: messageReducer
    }
})

export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch: () => typeof store.dispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;