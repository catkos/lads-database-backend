import express from "express";
import db from "../firebase.js";
import {
  doc,
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
  deleteDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import multer from "multer";
import imgUpload from "../scripts/img-upload.js";

const router = express.Router();

// Configure multer
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed"), false);
    }
  },
});

// test
router.get("/data", (req, res) => {
  res.json({ message: "Card data works!" });
});

// CREATE CARD
router.post("/create", async (req, res) => {
  try {
    const data = req.body;
    if (!data || !data.name) {
      return res.status(400).json({ error: "Missing required field: name" });
    }
    const collectionData = {
      name: data.name,
      character: data.character,
      rarity: data.rarity,
      stellactrum: data.stellactrum,
      talent: data.talent,
      stats: data.stats,
    };
    const docRef = await addDoc(collection(db, "cards"), collectionData);
    console.log("Document written with ID: ", docRef.id);
    res.json({ message: "card added" });
  } catch (e) {
    console.error("Error adding document: ", e);
    res.status(500).json({ error: e.message });
  }
});

// UPLOAD IMAGE TO CARD
router.post(
  "/upload-image/:cardId",
  upload.single("image"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No image file provided" });
      }

      const uploadResult = await imgUpload(
        req.file.buffer,
        req.file.originalname
      );

      const cardRef = doc(db, "cards", req.params.cardId);
      await updateDoc(cardRef, {
        imageUrl: uploadResult.downloadURL,
      });

      res.json({
        message: "Image uploaded successfully",
        imageUrl: uploadResult.downloadURL,
      });
    } catch (error) {
      console.error("Error uploading image:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

// GET CARD(S)
router.get("/get", async (req, res) => {
  try {
    let q = query(collection(db, "cards"));

    // Add filters based on query parameters
    const filters = [];

    if (req.query.character) {
      filters.push(where("character", "==", req.query.character));
    }

    if (req.query.rarity) {
      filters.push(where("rarity", "==", parseInt(req.query.rarity)));
    }

    if (req.query.stellactrum) {
      filters.push(where("stellactrum", "==", req.query.stellactrum));
    }

    // Apply all filters to the query
    if (filters.length > 0) {
      q = query(collection(db, "cards"), ...filters);
    }

    // Add sorting if specified
    if (req.query.sortBy) {
      const sortField = req.query.sortBy;
      const sortOrder = req.query.sortOrder === "desc" ? "desc" : "asc";
      q = query(
        collection(db, "cards"),
        ...filters,
        orderBy(sortField, sortOrder)
      );
    }

    const querySnapshot = await getDocs(q);

    // Save docs in an array
    const docData = [];
    querySnapshot.forEach((doc) => {
      docData.push({
        id: doc.id,
        ...doc.data(),
      });
    });

    console.log(`Fetched ${docData.length} docs with filters:`, req.query);
    res.json(docData);
  } catch (e) {
    console.log("Error getting documents", e);
    res.status(500).json({ error: e.message });
  }
});

export { router };
