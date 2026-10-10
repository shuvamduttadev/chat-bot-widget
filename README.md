# AI Support Chatbot

A static single-page React chatbot UI built with Vite. It has no API calls. The chat screen can run by itself or inside the included website widget.

## Dev
```powershell
npm install
npm run dev
```

## Build
```powershell
npm run build
```

The production app is generated in `dist/`.

## Website widget

Deploy `dist/` to a web server, then add this script to any page. Set `data-chat-url` to the URL of the deployed React app. The widget script is included in the build at `/widget/chat-widget.js`.

```html
<script
  src="https://your-chatbot-app.example.com/widget/chat-widget.js"
  data-chat-url="https://your-chatbot-app.example.com/"
  defer
></script>
```

The script adds a chat button in the bottom-right corner. Clicking it loads the app in an iframe. The app's close button returns to the chat button, and its expand button resizes the iframe. Closing and reopening keeps the current conversation while the page remains open. You can set `data-chat-title="Support chat"` to change the button label and iframe title.

The deployed app must allow pages that use the widget to embed it in an iframe. If your server sends a `Content-Security-Policy` header, include those page origins in `frame-ancestors`.

## Direct iframe usage

You can also load the built app in an iframe without the widget script:

```html
<iframe
  src="https://your-chatbot-app.example.com/"
  title="AI support chat"
></iframe>
```
