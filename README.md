<p align="center">
  <img src="frontend/public/logo.png" alt="ZipQR logo" width="160">
</p>

<h1 align="center">ZipQR</h1>

<p align="center">
  <strong>An offline QR code and barcode generator for Windows.</strong>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="Apache 2.0 License"></a>
  <img src="https://img.shields.io/badge/Status-Unmaintained-lightgrey" alt="Status: Unmaintained">
  <img src="https://img.shields.io/badge/Version-1.0.0-green" alt="Version 1.0.0">
</p>

<p align="center">
  <a href="https://github.com/AHD-Dev/ZipQR/releases"><strong>Download</strong></a> ·
  <a href="#features"><strong>Features</strong></a> ·
  <a href="#building-from-source"><strong>Build from source</strong></a> ·
  <a href="#known-limitations"><strong>Known limitations</strong></a>
</p>

---

## 📢 Project Status: Unmaintained

> ⚠️ **This project is no longer actively maintained.**
>
> I built ZipQR as a learning project and released it as-is under Apache-2.0.
> I am not planning new features, bug fixes, or regular updates.
>
> **However, contributions are welcome!**
>
> - 🐛 **Found a bug?** Open an issue — someone in the community might fix it
> - 🔧 **Want to fix it?** Submit a pull request — I'll review when possible
> - 🍴 **Want to take over?** Fork it and become the maintainer!
>
> **What this means:**
> - Issues and PRs may not receive timely responses from me
> - The community is encouraged to help each other
> - If you create an active fork, let me know — I'll link to it here
>
> Thank you for understanding!

---

## Screenshots

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/image%201.png" alt="ZipQR QR code generator interface" width="420">
      <br><br>
      <strong>QR code generator</strong>
    </td>
    <td align="center" width="50%">
      <img src="docs/image%202.png" alt="ZipQR barcode generator interface" width="420">
      <br><br>
      <strong>Barcode generator</strong>
    </td>
  </tr>
</table>

---

## Overview

ZipQR is a desktop application for generating QR codes and common retail or data barcodes. The interface runs locally, and a bundled Python service creates the images on the same Windows computer.

- **Offline-first:** generation is handled by a local backend at `127.0.0.1`. No account or cloud service is required.
- **Live preview:** see the generated code in the app before you download it.
- **Customizable:** adjust colors, dimensions, patterns, and other generation settings.
- **Easy install:** distributed as a Windows x64 installer with the Python backend bundled.

## Features

### QR code generator

**Seven content modes**

| Mode | Description |
| --- | --- |
| Website | Link to any URL |
| Text | Plain text |
| Wi-Fi | Network name, password, and security type |
| Email | Recipient, subject, and message |
| vCard | Contact details |
| Social | WhatsApp, Instagram, YouTube, Facebook, X, Telegram, TikTok |
| Map | Coordinates |

**Appearance controls**

- Six preset color palettes, plus custom foreground and background colors
- Solid, vertical-gradient, and radial-gradient color modes
- Six module patterns: square, circle, rounded, gapped, horizontal bars, vertical bars
- Four error-correction levels: L, M, Q, H
- Adjustable scale
- Optional center-logo overlay (PNG and JPEG)

### Barcode generator

**Supported standards:** Code 128, EAN-13, UPC-A, ITF

**Controls:** bar width, bar height, foreground and background colors, and text label visibility.

### Preview and export

- Live preview while you type or change settings
- Download QR codes and barcodes as PNG images

## Technology

| Component | Technology |
| --- | --- |
| Desktop shell | Electron |
| User interface | React |
| Frontend tooling | Vite, Tailwind CSS |
| Local API | Python, FastAPI, Uvicorn |
| QR generation | qrcode, Pillow |
| Barcode generation | python-barcode, Pillow |
| Windows packaging | electron-builder, PyInstaller |

## Installation

### Windows installer

1. Open the [ZipQR Releases](https://github.com/AHD-Dev/ZipQR/releases) page.
2. Download the Windows x64 installer attached to the latest release.
3. Run the installer and follow the setup wizard.
4. Start ZipQR from the Start Menu or Desktop shortcut.

The installer bundles the Python backend, so a separate Python installation is not required.

> **Note:** a downloadable installer must be attached to the GitHub release before users can install ZipQR from this page.

### System requirements

- Windows 10 or Windows 11, 64-bit
- A user account with permission to install desktop applications
- Local TCP port `8000` available for the bundled backend

## Privacy and network behavior

ZipQR generates codes locally. The Electron app talks to its backend only through the loopback address `127.0.0.1` on port `8000`. Content submitted for generation is processed by that local service, and the app does not need a remote generation API or user account.

ZipQR is not a security or encryption tool. Do not encode confidential information in a QR code unless you understand that anyone who can scan or obtain the code may be able to read its contents.

## Known limitations

- The packaged desktop target is Windows x64 only.
- The installer is not code-signed, so Windows may show a SmartScreen or publisher warning.
- The backend uses the fixed local port `8000`. If another application is using it, ZipQR may fail to start.
- Export is PNG only. Other formats are not supported.
- Center-logo uploads support PNG and JPEG. SVG logos are not supported.
- Barcode data must meet the rules of the selected standard. Invalid input results in a generation error.

## Building from source

### Prerequisites

- Windows 10/11 x64
- Node.js and npm
- Python 3.10 or later

### 1. Backend

Open a terminal in the `backend` directory:

```bash
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
pip install pyinstaller
```

Build the backend executable (required for the Electron app to run):

```bat
pyinstaller --noconfirm --onedir --noconsole --name api ^
  --hidden-import uvicorn.logging --hidden-import uvicorn.lifespan.on ^
  --hidden-import uvicorn.lifespan.off --hidden-import uvicorn.protocols.http.auto ^
  --hidden-import uvicorn.protocols.websockets.auto --hidden-import uvicorn.loops.auto ^
  --hidden-import uvicorn.config --hidden-import multipart --hidden-import python_multipart ^
  --collect-data barcode --collect-submodules uvicorn --collect-submodules qrcode ^
  desktop_main.py
```

The executable is generated at `backend/dist/api/api.exe`.

### 2. Frontend

In a second terminal, from the `frontend` directory:

```bash
cd frontend
npm install
npm run build
```

Run the desktop app in development mode:

```bash
npm run electron:dev
```

Build the final Windows installer:

```bash
npm run dist
```

## Project structure

```text
ZipQR/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   └── schemas.py
│   ├── desktop_main.py
│   └── requirements.txt
├── docs/
│   ├── image 1.png
│   └── image 2.png
├── frontend/
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── main.js
│   ├── preload.js
│   ├── vite.config.js
│   ├── postcss.config.cjs
│   └── package.json
├── .gitignore
├── CONTRIBUTING.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
└── README.md
```

## 🍴 Forking and Continuation

ZipQR is designed to be forked and extended. If you want to continue development:

### Ideas for improvements

- Add SVG/PDF export formats
- Support macOS and Linux builds
- Add bulk QR code generation
- Implement QR code scanning/decoding
- Add more barcode standards
- Create a mobile app version
- Add cloud sync (optional)
- Implement user accounts and saved templates

### How to fork

1. Click the **Fork** button at the top-right of this repository.
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/ZipQR.git`
3. Follow the [Building from source](#building-from-source) instructions.
4. Make your changes and create your own releases.

### Let me know

If you create an active fork, please:

- Open a discussion with your fork link.
- I'll add it to the README so others can find it.

Thank you for keeping this project alive!

## Contributing

This project is **not actively maintained**, so issues and pull requests may not receive a response. If you want to change it, forking is the most reliable option. See [CONTRIBUTING.md](CONTRIBUTING.md) for the development setup, code style, and pull request guidelines used in this project.

## License

ZipQR is licensed under the [Apache License 2.0](LICENSE). Third-party components remain subject to their own licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Development disclosure

ZipQR was developed with AI assistance.

Created by [AHD-Dev](https://github.com/AHD-Dev).

<div align="center">

**ZipQR** · Local code generation, without a cloud dependency.

</div>
