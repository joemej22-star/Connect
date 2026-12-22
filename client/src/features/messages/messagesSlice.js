import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios.js';

const initialState = { messages: [], userId: null };

export const fetchMessages = createAsyncThunk(
    'messages/fetchMessages',
    async ({ token, userId }) => {
        const { data } = await api.post('/api/message/get', {
            to_user_id: userId
        }, { headers: { Authorization: 'Bearer ' + token } });
        if (!data.success) throw new Error(data.message || 'Messages unavailable');
        return data.messages || [];
    }
);

const senderId = message => typeof message?.from_user_id === 'object'
    ? message.from_user_id?._id : message?.from_user_id;

const mergeMessages = (first, second) => {
    const all = new Map();
    for (const message of [...first, ...second]) {
        if (message?._id) all.set(message._id, message);
    }
    return [...all.values()];
};

const messagesSlice = createSlice({
    name: 'messages',
    initialState,
    reducers: {
        setMessages: (state, action) => {
            state.messages = action.payload || [];
        },
        addMessage: (state, action) => {
            const message = action.payload;
            if (!message?._id) return;
            if (state.userId && state.userId !== message.to_user_id &&
                state.userId !== senderId(message)) return;
            state.messages = mergeMessages(state.messages, [message]);
        },
        resetMessages: state => {
            state.messages = [];
            state.userId = null;
            state.requestId = null;
        }
    },
    extraReducers: builder => {
        builder.addCase(fetchMessages.pending, (state, action) => {
            if (state.userId !== action.meta.arg.userId) state.messages = [];
            state.userId = action.meta.arg.userId;
            state.requestId = action.meta.requestId;
        });
        builder.addCase(fetchMessages.fulfilled, (state, action) => {
            if (state.requestId !== action.meta.requestId ||
                state.userId !== action.meta.arg.userId) return;
            state.messages = mergeMessages(action.payload, state.messages);
        });
    }
});

export const { setMessages, addMessage, resetMessages } = messagesSlice.actions;
export default messagesSlice.reducer;
