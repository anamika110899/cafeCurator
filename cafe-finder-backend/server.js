import express from "express";
import cors from "cors";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());

const PORT = process.env.PORT || 5000;

/**
 * GET /api/cafes?lat=&lng=
 */
app.get("/api/cafes", async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: "Latitude and Longitude required" });
  }

  try {
    const response = await axios.post(
      "https://places.googleapis.com/v1/places:searchNearby",
      {
        includedTypes: ["cafe"],
        maxResultCount: 10,
        locationRestriction: {
          circle: {
            center: {
              latitude: Number(lat),
              longitude: Number(lng),
            },
            radius: 1500,
          },
        },
      },
      {
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": process.env.GOOGLE_API_KEY,
          "X-Goog-FieldMask":
            "places.id,places.displayName,places.rating,places.photos",
        },
      }
    );

    res.json(response.data.places || []);
  } catch (error) {
    console.error("Google API error:", error.response?.data || error.message);
    res.status(500).json({ error: "Failed to fetch cafes" });
  }
});

app.listen(PORT, () => {
  console.log(`☕ Cafe backend running on http://localhost:${PORT}`);
});
