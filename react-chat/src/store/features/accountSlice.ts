import { login } from "../../api/users/login";
import { getOneUser, UpdateUser, User } from "../../api/users/getUsers";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

export const loginUser = createAsyncThunk(
    "account/loginUser",
    async (loginData: { email: string; password: string }) => {
        return await login(loginData)
    }
);

export const fetchUser = createAsyncThunk(
    'account/user',
    async(id:string, {rejectWithValue})=>{
        try {
            const res = await getOneUser(id)
            return res.data
        } catch (error: any) {
            return rejectWithValue(error.response.success)
        }
    }
)

export const updateUser = createAsyncThunk(
    'account/updateUser',
    async (updates: User, {rejectWithValue})=>{
        try {
            const res = await UpdateUser(2, updates)
            return res.data   
        } catch (error: any) {
            return rejectWithValue(error.response.data);
        }
    }
)

export type UserModel = {
  username: string,
  email: string,
  token: string,
  avatar: string,
  status: 0|1,
  id: number
}
interface UserState {
    user: UserModel | null;
    loading: boolean;
    error: string | null;
  }
  
const initialState: UserState = {
    user: null,
    loading: false,
    error: null,
};

export const accountSlice = createSlice({
    name: 'account',
    initialState:initialState,
    reducers: {
    //Mettre à jour manuellement le statut online/offline
    setUserStatus: (state, action: PayloadAction<0 | 1>) => {
      if (state.user) {
        state.user.status = action.payload;
      }
    },

    //Déconnexion
    logoutUser: (state) => {
      state.user = null;
      state.error = null;
      state.loading = false;
      localStorage.clear();
    },
  },
    extraReducers: (builder) => {
        //login
        builder
        .addCase(loginUser.pending, (state: any) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(loginUser.fulfilled, (state: any, action) => {
            state.loading = false;
            state.user = action.payload.data; // Stocke les informations utilisateur
            const encodedToken = window.btoa(action.payload.data.token)
            localStorage.setItem("TOKEN", encodedToken);
            const encodedUser = window.btoa(action.payload.data.id)
            localStorage.setItem("USER", encodedUser); 
        })
        .addCase(loginUser.rejected, (state: any, action) => {
            state.loading = false;
            state.error = action.error.message || "Erreur de connexion";
        });

        //fetchUser
        builder
        .addCase(fetchUser.pending, (state: any) => {
            state.loading = true;
            state.error = null;
        })
        .addCase(fetchUser.fulfilled, (state: any, action) => {
            state.loading = false;
            state.user = action.payload; // Stocke les informations utilisateur 
        })
        .addCase(fetchUser.rejected, (state: any, action) => {
            state.loading = false;
            state.error = action.payload;
        });

        //updateUser
        builder
        .addCase(updateUser.pending, (state:any) => {
        state.loading = true; // Déclenche l’état de chargement
        state.error = null;
        })
        .addCase(updateUser.fulfilled, (state:any, action) => {
        state.loading = false; // Fin du chargement
        state.error = null;
        state.user = action.payload; // Met à jour les informations de l'utilisateur
        })
        .addCase(updateUser.rejected, (state:any, action) => {
        state.loading = false; // Fin du chargement
        state.error = action.payload; // Capture l’erreur
        });
    },
})

export const { setUserStatus, logoutUser } = accountSlice.actions;
export default accountSlice.reducer;