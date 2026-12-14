# Contributing to ZipQR

Thank you for your interest in ZipQR!

## 📦 Feature-Complete Release Notice

This repository is released as **feature-complete (`v1.0.0`)** and is **no longer actively maintained** by the original author.

**What this means:**

- 🚫 **Issues and Pull Requests are disabled** — no new bug reports, feature requests, or PRs are actively monitored on this repository.
- 🍴 **Forking is encouraged** — if you want to fix bugs, add features, or continue development, please **fork this repository** and maintain your own version.
- 🤖 **AI-Assisted Project** — ZipQR was built as an AI-assisted learning project and is released as-is under the Apache License 2.0.

This guide is preserved for developers who fork ZipQR and wish to set up the development environment, build the application from source, or follow the original project conventions.

## Table of Contents

- [Continuing Development (Forking)](#continuing-development-forking)
- [Development Setup](#development-setup)
- [Building for Production](#building-for-production)
- [Code Style Guidelines](#code-style-guidelines)
- [Commit Messages](#commit-messages)
- [License](#license)

## Continuing Development (Forking)

Because the original repository is not actively maintained, all future changes should happen in forks:

1. Click the **Fork** button at the top-right of the [ZipQR repository](https://github.com/AHD-Dev/ZipQR).
2. Enable **Issues** and **Discussions** in your fork's settings so users can report bugs and suggest features to you.
3. Update the `README.md` and links in your fork to point to your own repository.
4. Build and publish your own releases under the terms of the [Apache License 2.0](LICENSE).

## Development Setup

### Prerequisites

- Windows 10/11 (64-bit)
- [Node.js](https://nodejs.org/) 20.x or later
- [Python](https://www.python.org/downloads/) 3.12.x (3.10 or later should also work)
- [Git](https://git-scm.com/downloads)

### 1. Fork and clone

Fork the [ZipQR repository](https://github.com/AHD-Dev/ZipQR) on GitHub, then clone your fork:

```bash
git clone https://github.com/YOUR_USERNAME/ZipQR.git
cd ZipQR
```

### 2. Backend setup

```powershell
# Go to the backend directory
cd backend

# Create and activate a virtual environment
python -m venv .venv
.venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run the backend in development mode
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

Expected output:

```text
INFO:     Uvicorn running on http://127.0.0.1:8000 (Press CTRL+C to quit)
INFO:     Started reloader process [12345] using WatchFiles
INFO:     Started server process [12346]
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

> **Note:** the backend uses the fixed local port `8000`. Make sure no other application is using it.

### 3. Frontend setup

Open a second terminal:

```bash
# Go to the frontend directory
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

Expected output:

```text
VITE v8.x.x  ready in 1234 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### 4. Test the application

1. Open `http://localhost:5173` in your browser.
2. Verify QR code generation works.
3. Verify barcode generation works.
4. Test theme switching (light and dark mode).
5. Check the browser console for errors.

To run the full desktop app in development mode, use `npm run electron:dev` from the `frontend` directory.

## Building for Production

### Backend executable

```bat
cd backend
.venv\Scripts\activate
pyinstaller --noconfirm --onedir --noconsole --name api ^
  --hidden-import uvicorn.logging ^
  --hidden-import uvicorn.lifespan.on ^
  --hidden-import uvicorn.lifespan.off ^
  --hidden-import uvicorn.protocols.http.auto ^
  --hidden-import uvicorn.protocols.websockets.auto ^
  --hidden-import uvicorn.loops.auto ^
  --hidden-import uvicorn.config ^
  --hidden-import multipart ^
  --hidden-import python_multipart ^
  --collect-data barcode ^
  --collect-submodules uvicorn ^
  --collect-submodules qrcode ^
  desktop_main.py
```

The executable is generated at `backend/dist/api/api.exe`.

### Windows installer

```bash
cd frontend
npm run build
npm run dist
```

Output: `frontend\dist-electron\ZipQR-Setup-1.0.0.exe`

## Code Style Guidelines

### Python (backend)

Follow [PEP 8](https://peps.python.org/pep-0008/).

```python
# Good
def generate_qr_code(data: str, size: int = 10) -> bytes:
    """Generate a QR code from data.

    Args:
        data: The data to encode in the QR code.
        size: The size of each QR module in pixels.

    Returns:
        PNG image as bytes.
    """
    qr = qrcode.QRCode(box_size=size)
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    img.save(buffer, format="PNG")
    return buffer.getvalue()
```

```python
# Bad
def genqr(d,s=10):
    qr=qrcode.QRCode(box_size=s)
    qr.add_data(d)
    qr.make(fit=True)
    img=qr.make_image(fill_color="black",back_color="white")
    buf=io.BytesIO()
    img.save(buf,format="PNG")
    return buf.getvalue()
```

**Key rules**

- Use type hints for parameters and return values.
- Write docstrings for all public functions.
- Use descriptive variable names, not single letters.
- Keep lines to a maximum of 100 characters.
- Use f-strings for string formatting.

### JavaScript / React (frontend)

```jsx
// Good
import React, { useState, useEffect } from 'react';
import { QrCode } from 'lucide-react';

export default function QRGenerator({ onConfigChange, logoFile }) {
  const [qrData, setQrData] = useState('');

  useEffect(() => {
    // Effect logic here
  }, [qrData]);

  const handleChange = (event) => {
    setQrData(event.target.value);
  };

  return (
    <div className="space-y-4">
      <input
        type="text"
        value={qrData}
        onChange={handleChange}
        className="w-full px-4 py-2 rounded-xl"
      />
    </div>
  );
}
```

**Key rules**

- Use functional components with hooks.
- Destructure props at the top of the component.
- Use `const` and `let`, never `var`.
- Use arrow functions for callbacks.
- Use meaningful component and variable names.

### CSS (Tailwind)

Prefer Tailwind utility classes over custom CSS or inline styles.

```jsx
// Good
<div className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md">
  <h2 className="text-lg font-bold text-gray-900 dark:text-white">Title</h2>
  <button className="px-4 py-2 bg-brandGreen text-black rounded-lg hover:bg-brandGreen-hover">
    Click me
  </button>
</div>
```

```jsx
// Bad (inline styles)
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '1rem' }}>
  <h2 style={{ fontSize: '18px', fontWeight: 'bold' }}>Title</h2>
</div>
```

**Key rules**

- Use the custom theme colors (`brandGreen`, `brandDark-bg`, and so on).
- Use responsive prefixes (`sm:`, `md:`, `lg:`) for different screen sizes.
- Use `dark:` classes to support both themes.

## Commit Messages

If you maintain a fork, consider using this conventional commit format:

```text
type: brief description

Detailed explanation if needed.

- Bullet point changes
- Another change
```

| Type | Use for |
| --- | --- |
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation changes |
| `style` | Code formatting (no logic changes) |
| `refactor` | Code restructuring |
| `perf` | Performance improvements |
| `test` | Adding or updating tests |
| `chore` | Maintenance tasks |

## License

ZipQR is licensed under the [Apache License 2.0](LICENSE). Any forks or derivative works must comply with the terms of this license.
