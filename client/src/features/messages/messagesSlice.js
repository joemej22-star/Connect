import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from '../../api/axios.js';

const initialState = {
    message: []
}

export const fetchMessages = createAsyncThunk('messages/fetchMessages', async ({token, userId}) => {
    const { data } = await api.post('/api/message/get', {id: userId}, {headers: {Authorization: `Bearer ${await getToken()}`}
    })
    return data.success ? data : null
})

const messagesSlice = createSlice({
    name: 'messages',
    initialState,
    reducer: {
        setMessages: (state, action)=>{
            state.messages = action.payload;
        },
        addMessage: (state, action)=>{
            state.messages = [...state.messages, action.payload]
        },
        resetMessages: (state)=>{
            state.messages = [];
        },
    },
    extraReducers: (builder)=>{
        builder.addCase(fetchMessages.fulfilled, (state, action)=>{
            if(action.payload){
                state.messages = action.payload.messages
            }
        })
    }
})

export const {setMessages, addMessage, resetMessages} = messagesSlice.actions;

export default messagesSlice.reducer