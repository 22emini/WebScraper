import express from "express";
import { videoConntrol,download } from "../controller/control.js";
const router = express.Router();

router.get("/search",videoConntrol)
router.post("/download",download)



export default router

