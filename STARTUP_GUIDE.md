# 🚀 Tax Organizer Apps Startup Guide

## Quick Start Instructions

### 1. Start the Web Server
```bash
cd "/home/keshav/Projects/free resource"
python3 -m http.server 8080
```

### 2. Open the Applications

**Document-First Tax Organizer:**
```
http://localhost:8080/document-first-tax-organizer/
```

**Life Events Tax Organizer:**
```
http://localhost:8080/life-events-tax-organizer/
```

## 🎯 Life Events Tax Organizer Usage

### Why is the "Start Journey" button disabled?
The button is **intentionally disabled** until you select at least one life event. This is the core design of the application.

### Step-by-Step Instructions:

1. **Open the app** at `http://localhost:8080/life-events-tax-organizer/`

2. **Select Life Events:**
   - Scroll down to see the life event categories
   - Click on event cards that apply to you (e.g., "Started a New Job", "Got Married", etc.)
   - Selected events will show a green checkmark
   - OR click "⚡ Select Common Events" for quick selection

3. **Start Journey:**
   - Once you select at least one event, the "Start My Tax Journey" button becomes enabled
   - Click the button to proceed to the journey flow

4. **Complete the Journey:**
   - Answer questions for each selected life event
   - Upload documents within each event context
   - View your complete tax story at the end

## 🔧 Troubleshooting

### If the Life Events Don't Appear:
1. **Check browser console** (F12 → Console tab) for JavaScript errors
2. **Ensure server is running** - you should see the events populate automatically
3. **Try refreshing** the page
4. **Check browser compatibility** - use Chrome, Firefox, or Safari

### If Events Appear but No Interaction:
1. **Click directly on the event cards** (not just hover)
2. **Look for the green checkmark** indicating selection
3. **Check the "Your Selected Life Events" section** appears
4. **The button should enable** once any event is selected

### Browser Console Debugging:
Open browser console (F12) and check for errors. The page should show:
- Life events loading automatically
- No JavaScript errors in console
- Event cards clickable and responsive

## 📱 Document-First Tax Organizer Usage

1. **Open** `http://localhost:8080/document-first-tax-organizer/`
2. **Drag & drop** or select tax documents (PDFs, images)
3. **Review** the automatic analysis
4. **Answer** gap-filling questions
5. **Export** your organized summary

## 🎨 Expected Behavior

### Life Events App Should Show:
- ✅ Colorful life event cards organized by category
- ✅ Interactive card selection with animations
- ✅ Progress tracking as you select events
- ✅ Enabled "Start Journey" button after selection

### Document-First App Should Show:
- ✅ Professional upload interface
- ✅ Drag & drop file handling
- ✅ Document analysis simulation
- ✅ Targeted question generation

## 🆘 If Still Not Working

### Manual File Opening (Fallback):
If the server approach doesn't work, you can try opening files directly:

1. **Navigate to project folders**
2. **Double-click index.html files**
3. **Note:** Some features may not work due to browser security restrictions

### Alternative Server Options:
```bash
# If Python doesn't work, try Node.js:
npx http-server -p 8080

# Or use PHP if available:
php -S localhost:8080
```

## 📞 Support

If you continue having issues:

1. **Check browser console** for specific error messages
2. **Try different browsers** (Chrome works best)
3. **Verify all files** are in correct directories
4. **Confirm server** is running on correct port

The applications are designed to work completely in the browser with no backend required - they should run smoothly once the initial setup is complete!