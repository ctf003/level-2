#!/usr/bin/env node

/**
 * Utility to create/verify steganography content in PNG images
 * This script helps embed a flag in PNG metadata using EXIF comment
 */

const fs = require('fs');
const path = require('path');

// Configuration
const FLAG = process.env.FLAG || 'flag{ENT_IN_CAMPUS}';
const IMAGE_PATH = './suspect.png';
const BACKUP_PATH = './suspect_backup.png';

function createMinimalPNG() {
    // Create a minimal 100x100 pixel PNG with some visual content
    // This is a simple PNG structure for demonstration
    const width = 100;
    const height = 100;
    
    // PNG signature
    const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
    
    // IHDR chunk (Image Header)
    const ihdrData = Buffer.alloc(13);
    ihdrData.writeUInt32BE(width, 0);     // Width
    ihdrData.writeUInt32BE(height, 4);    // Height
    ihdrData[8] = 8;                      // Bit depth
    ihdrData[9] = 2;                      // Color type (RGB)
    ihdrData[10] = 0;                     // Compression method
    ihdrData[11] = 0;                     // Filter method
    ihdrData[12] = 0;                     // Interlace method
    
    const ihdrCrc = crc32(Buffer.concat([Buffer.from('IHDR'), ihdrData]));
    const ihdrChunk = Buffer.concat([
        Buffer.from([0, 0, 0, 13]),       // Chunk length
        Buffer.from('IHDR'),              // Chunk type
        ihdrData,                         // Chunk data
        ihdrCrc                           // CRC
    ]);
    
    // Text chunk for EXIF comment (where we hide the flag)
    const commentKey = 'Comment';
    const commentValue = FLAG;
    const commentData = Buffer.concat([
        Buffer.from(commentKey),
        Buffer.from([0]),  // Null separator
        Buffer.from(commentValue)
    ]);
    
    const commentCrc = crc32(Buffer.concat([Buffer.from('tEXt'), commentData]));
    const commentChunk = Buffer.concat([
        Buffer.from([0, 0, 0, commentData.length]),
        Buffer.from('tEXt'),
        commentData,
        commentCrc
    ]);
    
    // Simple IDAT chunk (image data) - just a solid color
    const pixelData = Buffer.alloc(width * height * 3, 0x80); // Gray pixels
    const compressedData = require('zlib').deflateSync(pixelData);
    
    const idatCrc = crc32(Buffer.concat([Buffer.from('IDAT'), compressedData]));
    const idatChunk = Buffer.concat([
        Buffer.from([0, 0, compressedData.length >> 8, compressedData.length & 0xFF]),
        Buffer.from('IDAT'),
        compressedData,
        idatCrc
    ]);
    
    // IEND chunk (End of image)
    const iendCrc = crc32(Buffer.from('IEND'));
    const iendChunk = Buffer.concat([
        Buffer.from([0, 0, 0, 0]),        // Chunk length
        Buffer.from('IEND'),              // Chunk type
        iendCrc                           // CRC
    ]);
    
    return Buffer.concat([signature, ihdrChunk, commentChunk, idatChunk, iendChunk]);
}

// CRC32 calculation for PNG chunks
function crc32(data) {
    const crcTable = [];
    for (let i = 0; i < 256; i++) {
        let c = i;
        for (let j = 0; j < 8; j++) {
            if (c & 1) {
                c = 0xEDB88320 ^ (c >>> 1);
            } else {
                c = c >>> 1;
            }
        }
        crcTable[i] = c;
    }
    
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < data.length; i++) {
        crc = crcTable[(crc ^ data[i]) & 0xFF] ^ (crc >>> 8);
    }
    
    const result = Buffer.alloc(4);
    result.writeUInt32BE((crc ^ 0xFFFFFFFF) >>> 0, 0);
    return result;
}

function extractTextChunks(pngBuffer) {
    let offset = 8; // Skip PNG signature
    const chunks = [];
    
    while (offset < pngBuffer.length - 12) {
        const length = pngBuffer.readUInt32BE(offset);
        const type = pngBuffer.slice(offset + 4, offset + 8).toString();
        const data = pngBuffer.slice(offset + 8, offset + 8 + length);
        
        if (type === 'tEXt') {
            const nullIndex = data.indexOf(0);
            if (nullIndex !== -1) {
                const key = data.slice(0, nullIndex).toString();
                const value = data.slice(nullIndex + 1).toString();
                chunks.push({ type, key, value });
            }
        }
        
        offset += 12 + length; // 4 bytes length + 4 bytes type + data + 4 bytes CRC
        
        if (type === 'IEND') break;
    }
    
    return chunks;
}

function main() {
    console.log('🖼️  PNG Steganography Utility');
    console.log('===============================');
    console.log(`Target flag: ${FLAG}`);
    console.log(`Image path: ${IMAGE_PATH}`);
    console.log('');
    
    // Check if image exists
    if (fs.existsSync(IMAGE_PATH)) {
        console.log('📁 Existing image found. Analyzing...');
        
        try {
            const imageData = fs.readFileSync(IMAGE_PATH);
            const textChunks = extractTextChunks(imageData);
            
            if (textChunks.length > 0) {
                console.log('🔍 Found text chunks in existing image:');
                textChunks.forEach(chunk => {
                    console.log(`   ${chunk.key}: "${chunk.value}"`);
                });
                
                const flagChunk = textChunks.find(chunk => 
                    chunk.value.includes('flag{') || chunk.key.toLowerCase() === 'comment'
                );
                
                if (flagChunk && flagChunk.value === FLAG) {
                    console.log('✅ Image already contains the correct flag!');
                    return;
                } else if (flagChunk) {
                    console.log(`⚠️  Image contains different flag: "${flagChunk.value}"`);
                } else {
                    console.log('❌ No flag found in existing image');
                }
            } else {
                console.log('❌ No text chunks found in existing image');
            }
            
        } catch (error) {
            console.log(`❌ Error reading existing image: ${error.message}`);
        }
        
        // Backup existing image
        fs.copyFileSync(IMAGE_PATH, BACKUP_PATH);
        console.log(`💾 Backed up existing image to ${BACKUP_PATH}`);
    }
    
    console.log(`🔧 Creating new PNG with embedded flag...`);
    
    try {
        const pngData = createMinimalPNG();
        fs.writeFileSync(IMAGE_PATH, pngData);
        
        // Verify the created image
        const verification = extractTextChunks(pngData);
        const flagChunk = verification.find(chunk => chunk.key === 'Comment');
        
        if (flagChunk && flagChunk.value === FLAG) {
            console.log('✅ Successfully created PNG with embedded flag!');
            console.log(`🏳️  Embedded flag: "${flagChunk.value}"`);
            console.log('');
            console.log('🔍 Verification methods:');
            console.log('   - Use exiftool: exiftool suspect.png');
            console.log('   - Online tools: stegonline.com, aperisolve.fr');
            console.log('   - Text extraction: strings suspect.png | grep flag');
        } else {
            console.log('❌ Failed to embed flag properly');
        }
        
    } catch (error) {
        console.log(`❌ Error creating PNG: ${error.message}`);
    }
}

if (require.main === module) {
    main();
}
