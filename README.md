# CTF: Signal in the Noise (Steganography Level 2)

A hacker-themed CTF steganography challenge where players must locate and analyze an image to extract a hidden flag, then submit it for validation.

## Challenge Overview

- **Difficulty**: Easy to Medium
- **Type**: Steganography + Web Challenge
- **Flag**: `flag{STUDENT_SECTION}` (hidden in PNG metadata)
- **Skills Required**: Basic steganography analysis, online tool usage

## How it Works

1. Players interact with a terminal-style interface that scans for image signals
2. Players discover and download the `suspect.png` image
3. The image contains the flag hidden in PNG text chunks (EXIF comment)
4. Players use steganography tools to extract the flag
5. Players submit the flag via the terminal for server validation

## Setup Instructions

### Prerequisites
- Node.js (v14+ recommended)
- npm or yarn

### Installation

1. **Install dependencies**:
```bash
npm install
```

2. **Start the Node.js server**:
```bash
npm start
```

3. **Access the challenge**:
   - Open `http://localhost:8080` in your browser
   - Image accessible at: `http://localhost:8080/suspect.png`

### Environment Variables (Optional)

```bash
# Custom flag (default: flag{STUDENT_SECTION})
export FLAG="flag{YOUR_CUSTOM_FLAG}"

# Team-specific salt for validation
export TEAM_SALT="team01_"

# Custom port (default: 8080)
export PORT=3000
```

## Challenge Flow

1. **Terminal Investigation**: Players use the hacker-themed terminal interface
2. **Image Discovery**: Commands like `scan`, `ls`, and `find` reveal the suspect image
3. **Image Download**: Players access `http://localhost:8080/suspect.png` directly
4. **Steganography Analysis**: Players use online or offline tools to extract the hidden flag
5. **Flag Submission**: Players submit the extracted flag using the `submit` command

## Available Terminal Commands

- `help` - Show all available commands
- `scan` - Probe network for anomalies and detect images
- `ls` - List directory contents 
- `find <extension>` - Search for files (e.g., `find .png`)
- `file <filename>` - Analyze file properties
- `hint` - Get subtle investigation guidance
- `submit <flag>` - Submit extracted flag for validation
- `clear` - Clear terminal screen
- `status` - Show current operation status
- `whoami` - Display user information

## Steganography Details

### Flag Location
- **Method**: PNG tEXt chunk (EXIF Comment field)
- **Flag**: `flag{ENT_IN_CAMPUS}`
- **Extraction Tools**:
  - **Online**: [stegonline.com](https://stegonline.com), [aperisolve.fr](https://aperisolve.fr)
  - **Command Line**: `exiftool suspect.png`, `strings suspect.png | grep flag`
  - **GUI Tools**: stegsolve, binwalk

### Hint System
The terminal provides progressive hints without revealing the exact method:
- Suggests looking where "pictures tell no words" (metadata)
- Recommends specialized analysis tools
- Points toward online resources for hidden data extraction

## File Structure

```
├── index.html          # Main challenge page with terminal interface
├── styles.css          # Hacker-themed styling
├── app.js             # Terminal logic with steganography hints
├── server.js          # Node.js/Express backend with flag validation
├── package.json       # Node.js dependencies
├── suspect.png        # Challenge image with embedded flag
├── create-stego.js    # Utility to create/verify steganography content
├── suspect_backup.png # Backup of original image
└── README.md          # This documentation
```

## Solution Process

1. Use terminal commands to discover the image (`scan`, `ls`, `find .png`)
2. Download `suspect.png` from `http://localhost:8080/suspect.png`
3. Analyze using steganography tools:
   - **Quick method**: `strings suspect.png | grep flag`
   - **Online tools**: Upload to stegonline.com → check "Strings" or "Metadata"
   - **ExifTool**: `exiftool suspect.png` (look for Comment field)
4. Extract flag: `flag{STUDENT_SECTION}`
5. Submit via terminal: `submit flag{STUDENT_SECTION}`

## Security Features

- ✅ **No client-side flag exposure**: Flag never appears in HTML/JS/CSS
- ✅ **Server-side validation**: Backend validates submitted flags
- ✅ **Steganography obfuscation**: Flag hidden in image metadata
- ✅ **Progressive hints**: Subtle guidance without revealing exact method
- ✅ **Anti-AI resistant**: Requires tool usage and human reasoning

## Customization

### Creating New Challenges
```bash
# Set custom flag
export FLAG="flag{YOUR_CUSTOM_FLAG}"

# Generate new steganography image
node create-stego.js

# Start with custom settings
npm start
```

### Modifying Difficulty
- **Easier**: More explicit hints in terminal messages
- **Harder**: Remove hint system, use LSB encoding instead of metadata
- **Advanced**: Multiple steganography layers, encrypted flags
