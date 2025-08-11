import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import shortid from "shortid";
import validUrl from "valid-url";
import { Url } from "./models/url.model.js";


const app = express();

app.use(cors());
app.use(express.json());

const generateShortCode = () => {
    return shortid.generate();
}



// POST /api/shorten - Create shortened URL
app.post('/api/shorten', async (req, res) => {
  try {
    const { longUrl } = req.body;

    // Validate the long URL
    if (!validUrl.isUri(longUrl)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid URL format'
      });
    }

    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';

    // Check if URL already exists
    let url = await Url.findOne({ originalUrl: longUrl });
    
    if (url) {
      return res.json({
        success: true,
        data: {
          originalUrl: url.originalUrl,
          shortUrl: url.shortUrl,
          shortCode: url.shortCode,
          clicks: url.clicks
        }
      });
    }

    // Generate short code
    const shortCode = generateShortCode();
    const shortUrl = `${baseUrl}/${shortCode}`;

    // Create new URL document
    url = new Url({
      originalUrl: longUrl,
      shortCode,
      shortUrl,
    });

    await url.save();

    res.json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortUrl: url.shortUrl,
        shortCode: url.shortCode,
        clicks: url.clicks
      }
    });

  } catch (error) {
    console.error('Error creating short URL:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// / GET /api/urls - Get all URLs (Admin endpoint)
app.get('/api/urls', async (req, res) => {
  try {
    const urls = await Url.find().sort({ createdAt: -1 });
    
    res.json({
      success: true,
      data: urls,
      count: urls.length
    });

  } catch (error) {
    console.error('Error fetching URLs:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// / GET /:shortcode - Redirect to original URL
app.get('/api/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;

    // Find URL by short code
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'Short URL not found'
      });
    }

    // Increment click count
    url.clicks += 1;
    // console.log(url.clicks);
    await url.save();

    // Redirect to original URL
    res.redirect(url.originalUrl);

  } catch (error) {
    console.error('Error redirecting:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});


// GET /api/urls/:shortCode - Get specific URL details
app.get('/api/urls/:shortCode', async (req, res) => {
  try {
    const { shortCode } = req.params;
    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'URL not found'
      });
    }

    res.json({
      success: true,
      data: url
    });

  } catch (error) {
    console.error('Error fetching URL:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// DELETE /api/urls/:id - Delete a URL (Admin endpoint)
app.delete('/api/urls/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const url = await Url.findByIdAndDelete(id);

    if (!url) {
      return res.status(404).json({
        success: false,
        message: 'URL not found'
      });
    }

    res.json({
      success: true,
      message: 'URL deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting URL:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});


// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!'
  });
});

//404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});





const start = async () => {
    try {
        const connectionDb = await mongoose.connect(process.env.ATLASDB_URL);
        console.log(`Mongo Connected DB Host: ${connectionDb.connection.host}`);
    } catch (e) {
        console.log(e);
    }

    app.listen(8000, () => {
        console.log("Listning of Port 8000");
    })
}

start();