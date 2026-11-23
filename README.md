<p align="center">
  <img src="frontend/public/logo.png" alt="ZipQR logo" width="160">
</p>

<h1 align="center">ZipQR</h1>

<p align="center">
  <strong>An offline QR code and barcode generator for Windows.</strong>
</p>

Create QR codes and barcodes, customize their appearance, preview the result, and save the generated image — all through a desktop interface powered by React, Electron, and a local FastAPI backend.

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/image%201.png" alt="ZipQR QR code generator interface" width="360">
      <br>
      <strong>QR code generator</strong>
    </td>
    <td align="center" width="50%">
      <img src="docs/image%202.png" alt="ZipQR barcode generator interface" width="360">
      <br>
      <strong>Barcode generator</strong>
    </td>
  </tr>
</table>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-Apache--2.0-blue.svg" alt="Apache 2.0 License"></a>
  <img src="https://img.shields.io/badge/Platform-Windows%20x64-lightgrey" alt="Windows x64">
  <img src="https://img.shields.io/badge/Status-v1.0.0-green" alt="Version 1.0.0">
  <img src="https://img.shields.io/badge/AI-assisted%20development-disclosed-informational" alt="AI-assisted development">
</p>

---

## Overview

ZipQR is a desktop application for generating QR codes and common retail or data barcodes. The user interface runs locally, while a bundled Python service performs image generation on the same Windows computer.

- **Offline-first:** generation is handled by a local backend at `127.0.0.1`; no account or cloud service is required.
- **Live preview:** the generated code is previewed in the application before downloading.
- **Customizable:** adjust colors, dimensions, patterns, and other available generation settings.
- **Desktop packaging:** distributed as a Windows x64 installer with the Python backend bundled.

## Features

### QR code generator

The interface provides these seven QR content modes:

- Website links
- Plain text
- Wi-Fi network details
- Email (recipient, subject, and message)
- vCard contact details
- Social profile links: WhatsApp, Instagram, YouTube, Facebook, X, Telegram, and TikTok
- Map coordinates

### QR appearance controls

- Six preset color palettes, plus custom foreground and background colors
- Solid, vertical-gradient, and radial-gradient color modes
- Six module patterns: square, circle, rounded, gapped, horizontal bars, and vertical bars
- Four error-correction levels: L, M, Q, and H
- Adjustable scale
- Optional center-logo overlay (PNG and JPEG images)

### Barcode generator

Four barcode standards are selectable in the interface:

- Code 128
- EAN-13
- UPC-A
- ITF

Additional controls include bar width, bar height, foreground and background colors, and visibility of the text label.

### Preview and export

- Live preview while entering or changing data
- Download generated QR codes and barcodes as **PNG images**

## Technology

| Component | Technology |
|---|---|
| Desktop shell | Electron |
| User interface | React |
| Frontend tooling | Vite |
| Local API | Python, FastAPI, Uvicorn |
| QR generation | qrcode, Pillow |
| Barcode generation | python-barcode, Pillow |
| Windows packaging | electron-builder, PyInstaller |

## Installation

### Windows installer

1. Open the [ZipQR Releases](https://github.com/AHD-Dev/ZipQR/releases) page.
2. Download the Windows x64 installer attached to the release.
3. Run the installer and follow the setup wizard.
4. Start ZipQR from the Start Menu or Desktop shortcut.

The desktop installer is designed to bundle the Python backend. A separate Python installation is not required for the packaged application.

> **Release availability:** a downloadable installer must be attached to the GitHub release before users can install ZipQR from this page.

### System requirements

- Windows 10 or Windows 11, 64-bit
- A standard user account with permission to install desktop applications
- Local TCP port **8000** available for the bundled backend

## Privacy and network behaviour

ZipQR is designed to generate codes locally. The Electron application communicates with its backend through the loopback address `127.0.0.1` on port `8000`. QR and barcode content submitted for generation is processed by that local service; the application does not require a remote generation API or user account.

The application is not represented as a security or encryption tool. Do not encode confidential information in a QR code unless you understand that anyone who can scan or obtain the generated code may be able to read its contents.

## Known limitations

- The packaged desktop target is Windows x64.
- The installer is not code-signed. Windows may display a SmartScreen or publisher warning.
- The backend uses the fixed local port `8000`. If another application occupies that port, ZipQR may fail to start.
- Generated QR codes and barcodes are currently exported as PNG images. Other export formats are not currently supported.
- Center-logo uploads support PNG and JPEG images; SVG logos are not supported.
- Barcode data must meet the format-specific requirements of the selected barcode standard. Invalid input may result in a generation error.

## Building from source

### Prerequisites

- Windows 10/11 x64
- Node.js and npm
- Python 3.10 or later

### Backend

Open a terminal:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Frontend

In a second terminal:

```powershell
cd frontend
npm install
npm run build
```

The packaged Electron application expects the PyInstaller backend executable at `backend/dist/api/api.exe`. The desktop development launcher also expects this backend executable to be present. Build the backend executable using the project's packaging workflow before launching the Electron desktop application.

## Project structure

```text
ZipQR/
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── schemas.py
│   │   └── launcher.py
│   ├── desktop_main.py
│   └── requirements.txt
├── docs/
│   ├── image 1.png
│   └── image 2.png
├── frontend/
│   ├── src/
│   ├── main.js
│   ├── preload.js
│   └── package.json
├── LICENSE
├── THIRD_PARTY_NOTICES.md
└── README.md
```

## License

ZipQR is licensed under the [Apache License 2.0](LICENSE). Third-party components remain subject to their respective licenses; see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Development disclosure

ZipQR was developed with AI assistance. Created by [AHD-Dev](https://github.com/AHD-Dev).

---

<p align="center">
  <strong>ZipQR</strong> · Local code generation, without a cloud dependency.
</p>
