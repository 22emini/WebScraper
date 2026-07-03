//  location: "Lagos, Lagos, Nigeria",

import express from "express";
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url";
import { execFile } from "child_process";
import videoRoute from "./router/route.js"

import dotenv from "dotenv"

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);

dotenv.config()


const app = express()
const PORT =  process.env.PORT || 5000;

const DOWNLOADS_DIR = path.join(__dirname,"downloads")



if(!fs.existsSync(DOWNLOADS_DIR)){
  fs.mkdirSync(DOWNLOADS_DIR)
}

app.use(express.json())
app.use(express.static(path.join(__dirname,"public")))
app.use("/download",express.static(DOWNLOADS_DIR))
app.use("/api",videoRoute)

app.listen(PORT,(req,res)=>{
  console.log(`Server is running on port  https://locahost: ${PORT}`)
})




