# LinkedIn Predefined Messages

A simple Chrome extension that replaces LinkedIn's quick reply buttons with your own predefined messages.

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select this folder

## Usage

### Configure Messages
1. Click the extension icon in Chrome's toolbar
2. Add your predefined messages with a button name and message text
3. Click **Save**

### Use on LinkedIn
1. Go to LinkedIn and open a conversation
2. The quick reply buttons will be replaced with your custom buttons
3. Click any button to fill the message box with your predefined text
4. Edit if needed, then send!

## Default Messages

The extension comes with 3 default messages:
- **Interested** - Express interest in an opportunity
- **Not Interested** - Politely decline
- **Schedule Call** - Request a call

You can modify or delete these and add your own.

## Macro

Use `{{name}}` in your messages to automatically insert the recipient's first name.

**Example:**
```
Hi {{name}}, thank you for reaching out!
```

When talking to "Julie Jamar", this becomes:
```
Hi Julie, thank you for reaching out!
```

## Files

- `manifest.json` - Extension configuration
- `content.js` - Injects custom buttons on LinkedIn
- `popup.html` / `popup.js` - Configuration popup
- `styles.css` - Button styling

## Optional: Add Custom Icons

To add icons, create PNG files named:
- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)  
- `icon128.png` (128x128 pixels)

Then update `manifest.json` to include:
```json
"action": {
  "default_popup": "popup.html",
  "default_icon": {
    "16": "icon16.png",
    "48": "icon48.png",
    "128": "icon128.png"
  }
}
```

