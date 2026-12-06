# Third-Party Notices — ZipQR

ZipQR © 2026 AHD-Dev — Licensed under Apache-2.0.
This product bundles open-source software under their respective licenses.

## Desktop & Build Tools (Development-time)
| Package | License |
| --- | --- |
| Electron 42 | MIT |
| electron-builder 26 | MIT |
| Vite 8 | MIT |
| @vitejs/plugin-react 6 | MIT |
| Tailwind CSS 4 | MIT |
| PostCSS 8 | MIT |
| ESLint 10 | MIT |
| cross-env 10 | MIT |

## Frontend Runtime (Shipped inside the app)
| Package | License |
| --- | --- |
| React / React DOM 19 | MIT |
| scheduler (transitive via React DOM) | MIT |
| lucide-react | ISC |

## Backend (Python, shipped as the api.exe sidecar)
| Package | License |
| --- | --- |
| Python 3.12 | PSF-2.0 |
| FastAPI | MIT |
| Uvicorn | BSD-3-Clause |
| Pydantic | MIT |
| python-multipart | Apache-2.0 |
| qrcode | BSD-3-Clause |
| python-barcode | MIT |
| Pillow | HPND (MIT-style) |
| PyInstaller | GPL-2.0 + Bootloader Exception |

⚠️ **PyInstaller note:** The GPL bootloader exception permits closed-source commercial apps; generated executables are not GPL-covered.

## Build-time & Bundled Runtime Components
| Component | License |
| --- | --- |
| Lightning CSS (build-time, via Tailwind/Vite) | MPL-2.0 |
| Chromium (inside Electron) | BSD-3-Clause |
| Node.js (inside Electron) | MIT |
| OpenSSL (inside Electron) | Apache-2.0 |
| FFmpeg codec subset (inside Electron, unmodified) | LGPL-2.1-or-later |
| NSIS installer engine | Zlib/libpng |

## Trademarks
React, Python, Electron, Windows and similar names are trademarks of their respective owners, referenced descriptively only. "ZipQR" name and logo © 2026 AHD-Dev.

## Auto-generated full list (run for exact versions)
- Frontend: `npx license-checker --production > THIRD_PARTY_NODE.txt`
- Backend: `pip-licenses --format=markdown > THIRD_PARTY_PY.md`