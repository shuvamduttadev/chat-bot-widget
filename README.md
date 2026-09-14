# AI Support Chatbot

A static single-page React chatbot UI built with Vite. It has no API calls, no widget script,
and no runtime configuration. The chat screen is the main app, with history shown in a bottom drawer.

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

## Iframe usage
Load the built app in an iframe:

```html
<iframe
  src="https://your-chatbot-app.example.com/"
  title="AI support chat"
></iframe>
```
