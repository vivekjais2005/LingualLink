import express from "express";
const router = express.Router();
import { protectRoute } from "../middleware/auth.middleware.js";
import {
  getRecommendedUsers,
  getMyFriends,
  sendFriendRequest,
  acceptFriendRequest,
  getFriendRequests,
  getOutgoingFriendRequests,
} from "../controllers/user.controller.js";

// Apply middleware to all routes
router.use(protectRoute);

// ✅ Get recommended users
router.get("/", getRecommendedUsers);

// ✅ Get current user's friends
router.get("/friends", getMyFriends);

// ✅ Send friend request
router.post("/friend-request/:id", sendFriendRequest);

// ✅ Accept friend request
router.put("/friend-request/:id/accept", acceptFriendRequest);

// ✅ Get incoming friend requests (notifications)
router.get("/friend-requests", getFriendRequests);

// ✅ Get outgoing friend requests (requests sent by current user)
router.get("/outgoing-friend-requests", getOutgoingFriendRequests);

export default router;
