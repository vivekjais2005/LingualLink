import {StreamChat} from "stream-chat";
import dotenv from "dotenv";
dotenv.config();


const apiKey = process.env.STREAM_API_KEY;
const apiSecret = process.env.STREAM_API_SECRET;

if(!apiKey || !apiSecret){
    console.error("STREAM_API_KEY and STREAM_API_SECRET is missing in .env file");
}

const streamClient = StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser = async (userData) => {
    try{
        //upsert means create the user if not exists, else update the user
        await streamClient.upsertUsers([userData]);
        return userData;
    }catch(err){
        console.error("Error in upserting user to stream", err);
    }   
}


// todo : dp it later
export const generateStreamToken = (userId) => {
    try {
        //ensure userId is string
        const userIdStr = String(userId);
        return streamClient.createToken(userIdStr);
    } catch (error) {
        console.error("Error generating stream token:", error);
        res.status(500).json({message: "Internal server error"});
    }
};
 
