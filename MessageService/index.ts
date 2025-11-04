import express from 'express'
import fs from "fs";
import path from "path";
import config from './config'
import { connectDB } from './db'
import cors from 'cors'
import { route } from './routes/routes'

const app = express()

connectDB()

app.use(express.json())
app.use(cors())

app.use(route)

// route pour servir en streaming les fichiers uploadés avec support Range
app.get("/files/:filename", (req:any, res:any) => {
  const filename = req.params.filename;
  const filePath = path.join(process.cwd(), "uploads", filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).end("File not found");
  }

  const stat = fs.statSync(filePath);
  const total = stat.size;
  const range = req.headers.range;

  if (range) {
    // range present -> partial content
    const parts = range.replace(/bytes=/, "").split("-");
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : total - 1;

    if (start >= total || end >= total) {
      res.status(416).set({
        "Content-Range": `bytes */${total}`,
      }).end();
      return;
    }

    const chunkSize = (end - start) + 1;
    const file = fs.createReadStream(filePath, { start, end });
    const contentType = getMimeTypeByFilename(filename);

    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${total}`,
      "Accept-Ranges": "bytes",
      "Content-Length": chunkSize,
      "Content-Type": contentType,
    });

    file.pipe(res);
  } else {
    // no range -> send whole
    const contentType = getMimeTypeByFilename(filename);
    res.writeHead(200, {
      "Content-Length": total,
      "Content-Type": contentType,
      "Accept-Ranges": "bytes",
    });
    fs.createReadStream(filePath).pipe(res);
  }
});

// helper mime
function getMimeTypeByFilename(filename: string) {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg": return "image/jpeg";
    case ".png": return "image/png";
    case ".gif": return "image/gif";
    case ".mp4": return "video/mp4";
    case ".webm": return "video/webm";
    case ".pdf": return "application/pdf";
    case ".txt": return "text/plain";
    case ".docx": return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    default: return "application/octet-stream";
  }
}

app.listen(config.PORT, ()=>{
    console.log(`App turning in port ${config.PORT}`)
})
