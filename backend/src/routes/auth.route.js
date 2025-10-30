import express from 'express';
const router = express.Router();

//importing controllers routes
import{signup} from "../controllers/auth.controller.js"
import{login} from "../controllers/auth.controller.js"
import{logout} from "../controllers/auth.controller.js"
import{onboard} from "../controllers/auth.controller.js"
import {protectRoute} from "../middleware/auth.middleware.js"

//these routes for authentication
router.post('/login', login);

router.post("/signup", signup);

router.post("/logout", logout);

router.post("/Onboarding" ,protectRoute ,  onboard);

//TODO : 
//routes for forget password
//reset password / email verification

//ROUTE  to check if user is protected or not
router.get("/me" , protectRoute , (req , res) => {
    res.status(200).json({ success: true ,user : req.user});
});

export default router;
