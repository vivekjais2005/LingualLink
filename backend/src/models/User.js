import mongoose from "mongoose";
//to hash password
import bcrypt from "bcryptjs";


const userSchema = new mongoose.Schema({
    fullname: {
        type: String,
        required: true
        },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true,
        minlength: 6
        },
   bio: {
        type: String,
        default: "" 
        },
   profilePic: {
        type: String,
        default: ""
        },
        nativeLanguage: {
            type: String,
            default: ""
        },
        learningLanguage: {
            type: String,
            default: ""
        },
        location: {
            type: String,
            default: ""
        },
        isOnboarded: {
            type: Boolean,
            default: false
        },
        friends: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User"
        }],
} ,
{timestamps: true}
);

//pre hook to hash password before saving user
//jhon@gmail.com 123456 =?> asdflkj2342j3lk4j23l4kj23l4kj23l4kj
 userSchema.pre("save", async function(next){
    if(!this.isModified("password")){
        return next();
    }
    try{
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    }catch(err){
        return next(err);
    }
 });

 userSchema.methods.matchPassword = async function(enteredPassword){
    const isPassswordcorrect=  await bcrypt.compare(enteredPassword, this.password);
    return isPassswordcorrect;
 }
const User = mongoose.model("User", userSchema);



export default User;
