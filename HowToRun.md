# How to Run GA_Lab

GA_Lab is a browser-based general-arrangement drawing preview. It uses native JavaScript modules and has no runtime npm dependencies.

## Requirements

- A modern web browser.
- Python 3 to serve the project locally.
- Node.js 18 or newer to run the test suite.

## Start the application

Open a terminal in the GA_Lab project root, then start a local web server:

```sh
cd /Users/vicky/vApps/GA_Lab
python3 -m http.server 8010 --directory .
```

Open <http://127.0.0.1:8010/> in your browser. Keep the terminal running while using the application. Stop the server with `Ctrl+C`.

Serve the project over HTTP rather than opening `index.html` directly; the app fetches its sample JSON and loads JavaScript modules from the server.

If port `8010` is already in use, choose another port in the command and use that port in the browser URL.

---- OR ----

index.html -> open with live server extension in Editor Code