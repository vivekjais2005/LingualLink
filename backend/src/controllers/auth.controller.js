import User from "../models/User.js";
import jwt from "jsonwebtoken";
import { upsertStreamUser } from "../lib/stream.js";



export async function signup(req, res) {
 const { fullname, email, password } = req.body;


 try{
    
   if(! fullname || !email || !password){
    return res.status(400).json({message: "All fields are required"});
   }

   if(password.length < 6){
    return res.status(400).json({message: "Password must be at least 6 characters"});
   }

   //correct email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if(!emailRegex.test(email)){
        return res.status(400).json({message: "Invalid email format"});
    }

    const existingUser = await User.findOne({email});
    if(existingUser){
        return res.status(400).json({message: "Email already in use , please use another email"});
    }

    //ABove we have checked all validations
    //Now we will create a random profile picture for user
    //we will use avatar api to generate random profile picture

    //for the profile picture we use api
    const idx = Math.floor(Math.random() * 100);//generates random number between 0 to 99
    const randomAvatar  = `https://avatar.iran.liara.run/public/${idx}.png`;

    const newUser = await User.create({
  email,
  fullname,
  password,
  profilePic: randomAvatar
});


    //TODO : create the user at stream 

    try {
       await upsertStreamUser({
        id: newUser._id.toString(),
        name: newUser.fullname,
        image: newUser.profilePic || "",
    });
    console.log(`Stream user created for ${newUser.fullname}`);
    } catch (error) {
      console.log("Error in creating stream user", error);
    }
   

    

   const token = jwt.sign(
    { userId : newUser._id },
    process.env.JWT_SECRET_KEY,
    {expiresIn: "7d"}
   );

   res.cookie("jwt", token, {
    maxAge: 7*24*60*60*1000, //7 days in milliseconds
    httpOnly: true,//prevent client side js to access the cookie
    sameSite : "strict", //to prevent CSRF attacks
    secure: process.env.NODE_ENV === "production" //set secure flag in production
   });


   res.status(201).json({ success: true, user: newUser });


 }catch(err){   
   console.log("Error in signup controller" , err);
   res.status(500).json({message: "Internal server error"});
}
}

export async function login(req, res) {

  try{
    const { email, password } = req.body;

    //check if email and password are provided
    if(!email || !password){
        return res.status(400).json({message: "All fields are required"});
    }
     
    //check if user exists
    const user = await User.findOne({email});
    if(!user){
        return res.status(401).json({message: "Invalid email or password"});
    }

    //check if password is correct
    const isPassswordcorrect = await user.matchPassword(password);
    if(!isPassswordcorrect)return res.status(401).json({message: "Invalid email or password"});

    
    //generate jwt token
    const token = jwt.sign(
    { userId : user._id },
    process.env.JWT_SECRET_KEY,
    {expiresIn: "7d"}
   );

   res.cookie("jwt", token, {
    maxAge: 7*24*60*60*1000, //7 days in milliseconds
    httpOnly: true,//prevent client side js to access the cookie
    sameSize : "strict", //to prevent CSRF attacks
    secure: process.env.NODE_ENV === "production" //set secure flag in production
   });

    res.status(200).json({ success: true, user });

  }catch(err){
      console.log("Error in login controller" , err);
      res.status(500).json({message: "Internal server error"});
  }
}

export async function logout(req, res) {
  res.clearCookie("jwt");
  res.status(200).json({message: "Logged out successfully"});
}

export async function onboard(req, res) {
  try {
    const userId = req.user._id;
    const {fullname, bio, nativeLanguage, learningLanguage ,location } = req.body;
     if(!fullname || !bio || !nativeLanguage || !learningLanguage || !location){
        return res.status(400).json(
          {message: "All fields are required",
           missingFields: [
            !fullname && "fullname",
            !bio && "bio",
            !nativeLanguage && "nativeLanguage",
            !learningLanguage && "learningLanguage",
            !location && "location",
           ].filter(Boolean) //filtering out the falsy values like undefined, null, false
          });
     }

     //find the user and update the details
        const updatedUser = await User.findByIdAndUpdate(userId, {
         ...req.body,//spread operator to update all fields at once
         isOnboarded: true
        }, {new: true}).select("-password");//to return the updated user object and exclude password field

        //if user not found
        if(!updatedUser){
          return res.status(404).json({message: "User not found"});
        }

 //update the user in stream as well
        try {
           await upsertStreamUser({
           id: updatedUser._id.toString(),
          name: updatedUser.fullname,
         image: updatedUser.profilePic || "",
      });
        console.log(`Stream user updated for ${updatedUser.fullname}`);
        } catch (stremError) {
          console.log("Error in updating stream user", stremError);
        }

        res.status(200).json({success: true, user: updatedUser});
     }
 catch (error) {
       console.log("Error in onboard controller" , error);
       res.status(500).json({message: "Internal server error"});
  }
}

