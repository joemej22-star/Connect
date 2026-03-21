import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";


const initialState = {
    value: null
}

export const fetchUser = createAsyncThunk('user/fetchUser', async (token) => {
    await api.get('/api/user/data', {
        headers: {Authorization: `Bearer ${token}`}
    })
    return data.success ? data.user : null
})

export const updateUser = createAsyncThunk('user/updater', async ({userdata, token}) => {
    const { data } = await api.post('/api/user/data', userData, {
        headers: {Authorization: `Bearer ${token}`}
    })
    if(data.success){
        toast.success(data.message)
        return data.user
    }else{
        toast.error(data.message)
        return null
    }
})

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducer: {

    },
    extraReducers: (builder) => {
        builder.addCase(fetchUser.fulfilled, (state, action)=>{
            state.value = action.payload
        }).addCase(updateUser.fulfilled, (state, action)=>{
            state.value = action.payloadS
        })
    }
})

export default userSlice.reducer