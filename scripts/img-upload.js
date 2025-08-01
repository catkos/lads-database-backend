import path from "path";
import fs from "fs";

const imgUpload = async (fileBuffer, fileName) => {
  if (!fileBuffer) {
    throw new Error("No file provided");
  }

  try {
    const timestamp = Date.now();
    const newFileName = `${timestamp}_${fileName}`;
    const uploadPath = path.join(
      process.cwd(),
      "public",
      "uploads",
      newFileName
    );

    // Ensure uploads directory exists
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    // Save file
    fs.writeFileSync(uploadPath, fileBuffer);

    // Return URL (adjust based on your server setup)
    const downloadURL = `http://localhost:3000/uploads/${newFileName}`;

    return {
      downloadURL,
      fileName: newFileName,
    };
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};

export default imgUpload;
