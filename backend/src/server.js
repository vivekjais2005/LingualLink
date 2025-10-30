//importing express for backend server and routing
import express from "express";

//to use env variables
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import path from "path";

//imorting cookie parser middleware
import cookieParser from "cookie-parser";

//importing routes
import authRoutes from "./routes/auth.route.js"
import userRoutes from "./routes/user.route.js"
import chatRoutes from "./routes/chat.route.js"

//importing database connection function
import {connectDB} from "./lib/db.js"

const app = express();
const PORT = process.env.PORT;

const __dirname = path.resolve();


//it pareses incoming requests with JSON payloads and is based on body-parser
app.use(cors({
    origin : "http://localhost:5173", //frontend url
    credentials : true, //allow cookies to be sent
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/auth" , authRoutes);
app.use("/api/users" ,userRoutes);
app.use("/api/chat", chatRoutes);

if(process.env.NODE_ENV === "production"){
    app.use(express.static(path.join(__dirname ,"../frontend/vite-project/dist")));

    app.get("*" ,(req, res) => {
        res.sendFile(path.join(__dirname, "../frontend/vite-project" ,"dist" , "index.html"));
    })
}
app.listen(PORT , ()=>{
    console.log(`Server is running on port ${PORT}`);
    //calling database connection function
    connectDB();
})
