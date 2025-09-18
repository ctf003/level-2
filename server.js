#!/usr/bin/env node

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();

// Environment variables with defaults
const FLAG = process.env.FLAG || 'flag{STUDENT_SECTION}';
const TEAM_SALT = process.env.TEAM_SALT || '';
const PORT = process.env.PORT || 8080;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static file serving with proper CORS
app.use(express.static(path.join(__dirname), {
    setHeaders: (res, path, stat) => {
        // Add CORS headers for local development
        res.set('Access-Control-Allow-Origin', '*');
        res.set('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS, POST');
        res.set('Access-Control-Allow-Headers', 'Content-Type');
        
        // No cache for images to ensure fresh downloads
        if (path.endsWith('.png') || path.endsWith('.jpg') || path.endsWith('.jpeg')) {
            res.set('Cache-Control', 'no-store');
        }
    }
}));

// CORS middleware for API endpoints
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS, POST');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
    
    if (req.method === 'OPTIONS') {
        res.sendStatus(200);
    } else {
        next();
    }
});

// Flag validation function
function validateFlag(submittedFlag) {
    // Remove whitespace and normalize
    const normalizedSubmitted = submittedFlag.trim().toLowerCase();
    const normalizedCorrect = (TEAM_SALT + FLAG).toLowerCase();
    
    // Also check without team salt in case it's not provided
    const normalizedFlagOnly = FLAG.toLowerCase();
    
    return normalizedSubmitted === normalizedCorrect || normalizedSubmitted === normalizedFlagOnly;
}

// Submit endpoint for flag validation
app.post('/submit', (req, res) => {
    const { flag: submittedFlag } = req.body;

    if (!submittedFlag) {
        return res.status(400).json({
            success: false,
            message: 'Flag is required.'
        });
    }

    if (validateFlag(submittedFlag)) {
        res.json({
            success: true,
            message: 'Congratulations! Flag accepted. Mission complete.',
            flag: FLAG
        });
    } else {
        res.json({
            success: false,
            message: 'Try again! Incorrect flag.'
        });
    }
});

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({ status: 'operational', timestamp: new Date().toISOString() });
});

// Enhanced image serving for steganography
app.get('/*.png', (req, res, next) => {
    const imagePath = path.join(__dirname, req.path);
    
    if (fs.existsSync(imagePath)) {
        res.setHeader('Content-Type', 'image/png');
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('X-Content-Source', 'steganography-challenge');
        res.sendFile(imagePath);
    } else {
        next();
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 CTF Steganography Challenge Server started on port ${PORT}`);
    console.log(`📁 Serving from: ${__dirname}`);
    console.log(`🌐 Access at: http://localhost:${PORT}`);
    console.log(`🖼️  Image accessible at: http://localhost:${PORT}/suspect.png`);
    console.log(`🏳️  Flag validation endpoint: POST http://localhost:${PORT}/submit`);
    console.log(`⚙️  Environment: FLAG="${FLAG.substring(0, 12)}..." TEAM_SALT="${TEAM_SALT}"`);
    console.log(`\nPress Ctrl+C to stop the server`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n👋 Server stopped gracefully');
    process.exit(0);
});
