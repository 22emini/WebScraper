import { getJson } from "serpapi"
import { execFile } from "child_process"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const DOWNLOADS_DIR = path.join(__dirname, "..", "downloads")

export const videoConntrol = async (req, res) => {
    const { q, count = 5 } = req.query

    if (!q) {
        return res.status(400).json({ error: "Query is required. Parameter Q is required" })
    }

    getJson({
        engine: "google_short_videos",
        q,
        api_key: process.env.API_KEY,
    }, (json) => {
        const videos = (json.short_video_results || []).slice(0, parseInt(count))
        res.json({ videos })
    })
}

export const download = async (req, res) => {
    const { url, title } = req.body

    if (!url) {
        return res.status(400).json({ error: "URL is required" })
    }

    if (!fs.existsSync(DOWNLOADS_DIR)) {
        fs.mkdirSync(DOWNLOADS_DIR, { recursive: true })
    }

    const safeName = (title || "video")
        .replace(/[^a-zA-Z0-9_-]/g, "_")
        .substring(0, 60)

    const outputTemplate = path.join(DOWNLOADS_DIR, `${safeName}.%(ext)s`)

    execFile("yt-dlp", [
        "-o", outputTemplate,
        "--no-playlist",
        "--merge-output-format", "mp4",
        url
    ], { timeout: 120000 }, (error, stdout, stderr) => {
        if (error) {
            console.error("yt-dlp error:", stderr)
            return res.status(500).json({ error: "Failed to download video", details: stderr })
        }

        const files = fs.readdirSync(DOWNLOADS_DIR)
        const downloaded = files.find(f => f.startsWith(safeName))

        if (downloaded) {
            res.json({
                success: true, filename: downloaded,
                path: `downloads/${downloaded}`
            })
        } else {
            res.json({ success: true, message: "Download completed but file not found" })
        }
    })
}