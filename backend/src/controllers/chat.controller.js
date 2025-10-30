import { generateStreamToken, upsertStreamUser } from "../lib/stream.js";

export async function getStreamToken(req, res) {
  try {
    const user = req.user; // logged-in user

    // Ensure the user exists (and is updated) in Stream
    await upsertStreamUser({
      id: user.id.toString(),
      name: user.fullname,
      image: user.profilePic,
    });

    // Now generate token
    const token = generateStreamToken(user.id);

    res.status(200).json({ token });
  } catch (error) {
    console.error("Error generating stream token:", error);
    res.status(500).json({ message: "Internal server error" });
  }
}
