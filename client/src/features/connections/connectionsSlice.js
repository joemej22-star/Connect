import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../api/axios";
import { useAuth } from "@clerk/react";

const { getToken } = useAuth()

const initialState = {
    connections: [],
    pendingConnections: [],
    followers: [],
    following: [],
}

export const fetchConnections = createAsyncThunk(
    'connections/fetchConnections', 
    async (token) => {
        const { data } = await api.get('/api/user/connections', {
            headers: { Authorization: `Bearer ${await getToken()}` }
        });
        return data.success ? data : null;
    }
);

const connectionsSlice = createSlice({
    name: 'connections',
    initialState,
    reducers: {}, // fixed spelling
    extraReducers: (builder) => {
        builder.addCase(fetchConnections.fulfilled, (state, action) => {
            if(action.payload){
                state.connections = action.payload.connections
                state.pendingConnections = action.payload.pendingConnections
                state.followers = action.payload.followers
                state.following = action.payload.following
            }
        });
    }
});

export default connectionsSlice.reducer;