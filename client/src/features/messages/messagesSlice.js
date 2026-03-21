import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";

const initialState = {
    messages: []
};

export const fetchMessages = createAsyncThunk(
    'messages/fetchMessages',
    async ({ token, userId }) => {
        const { data } = await api.post(
            '/api/message/get',
            { id: userId },
            { headers: { Authorization: `Bearer ${token}` } }
        );
        return data.success ? data.messages : [];
    }
);

const messagesSlice = createSlice({
    name: 'messages',
    initialState,
    reducers: {
        setMessages: (state, action) => {
            state.messages = action.payload;
        },
        addMessage: (state, action) => {
            state.messages.push(action.payload);
        },
        resetMessages: (state) => {
            state.messages = [];
        },
    },
    extraReducers: (builder) => {
        builder.addCase(fetchMessages.fulfilled, (state, action) => {
            state.messages = action.payload || [];
        });
    },
});

export const { setMessages, addMessage, resetMessages } = messagesSlice.actions;
export default messagesSlice.reducer;