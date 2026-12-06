# Contributing to ZipQR

Thank you for your interest in contributing to ZipQR! This guide explains how to report issues, suggest features, set up your development environment, and submit changes.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Project Status](#project-status)
- [Ways to Contribute](#ways-to-contribute)
- [Reporting Bugs](#reporting-bugs)
- [Suggesting Features](#suggesting-features)
- [Development Setup](#development-setup)
- [Building for Production](#building-for-production)
- [Code Style Guidelines](#code-style-guidelines)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)
- [License](#license)

## Code of Conduct

This project follows a simple code of conduct:

- **Be respectful:** treat everyone with dignity and respect.
- **Be constructive:** give helpful feedback and suggestions.
- **Be patient:** contributors and maintainers volunteer their time.
- **Be inclusive:** welcome newcomers and help them get started.

## Project Status

ZipQR is a small open-source project maintained in spare time. Reviews and replies may take a while, and not every feature request can be accepted. Please keep this in mind, and open an issue to discuss larger changes before you start work on them.

## Ways to Contribute

- Report bugs
- Suggest or discuss new features
- Improve documentation
- Fix bugs or implement features through pull requests
- Test the Windows installer on different systems and report what you find

## Reporting Bugs

### Before reporting

1. **Search existing issues.** Your bug may already be reported.
2. **Use the latest version.** Update to the newest release first.
3. **Reproduce it.** Confirm the bug happens consistently.

### How to report

Open a [new issue](https://github.com/AHD-Dev/ZipQR/issues/new) and include the following:

```markdown
## Bug Description
A brief description of the bug.

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See the error

## Expected Behavior
What you expected to happen.

## Actual Behavior
What actually happened.

## Screenshots
If applicable, add screenshots.

## Environment
- OS: Windows 10/11
- ZipQR version: 1.0.0
- Python version (if building from source): 3.12.x
- Node.js version (if building from source): 20.x.x

## Additional Context
Any other relevant information.
```

## Suggesting Features

### Before suggesting

1. **Search existing issues.** The feature may already be planned or discussed.
2. **Consider the scope.** ZipQR is an offline-first QR code and barcode generator, so ideas should fit that goal.
3. **Think about implementation.** Describe how it could work.

### How to suggest

Open a [new issue](https://github.com/AHD-Dev/ZipQR/issues/new) and include the following:

```markdown
## Feature Description
A clear description of the proposed feature.

## Problem Statement
What problem does this feature solve?

## Proposed Solution
How should the feature work?

## Alternatives Considered
Other approaches you have thought about.

## Additional Context
Mockups, examples, or other relevant information.
```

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

Use this format:

```text
type: brief description

Detailed explanation if needed.

- Bullet point changes
- Another change

Fixes #123 (if applicable)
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

**Examples**

```text
feat: add SVG export format for QR codes

- Implement SVG generation in backend
- Add format selector in UI
- Update PreviewPanel to handle SVG

Fixes #42
```

```text
fix: resolve backend timeout on Windows

- Add retry logic for health check
- Increase timeout to 90 seconds
- Add better error messages

Fixes #15
```

## Pull Request Process

### 1. Create a branch

```bash
git checkout -b feature/your-feature-name
```

Use descriptive branch names:

| Prefix | Use for | Example |
| --- | --- | --- |
| `feature/` | New features | `feature/add-svg-export` |
| `fix/` | Bug fixes | `fix/backend-timeout` |
| `docs/` | Documentation updates | `docs/update-readme` |
| `refactor/` | Code improvements | `refactor/cleanup-imports` |

### 2. Make and commit your changes

```bash
git add .
git commit -m "type: brief description"
```

### 3. Push and open a pull request

```bash
git push origin feature/your-feature-name
```

Then go to your fork on GitHub, click **Compare & pull request**, and fill in the description.

### Before submitting

- [ ] Code follows the style guidelines
- [ ] Changes were tested (backend and frontend, where relevant)
- [ ] Documentation is updated (if applicable)
- [ ] Commit messages are clear and descriptive
- [ ] Branch is up to date with `main`

### Pull request description

```markdown
## Description
A brief description of the changes.

## Type of Change
- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that changes existing behavior)
- [ ] Documentation update

## Testing
Describe how you tested your changes.

## Screenshots
If applicable, add screenshots showing the changes.

## Checklist
- [ ] My code follows the project's style guidelines
- [ ] I have performed a self-review of my code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have updated the documentation where needed
- [ ] My changes generate no new warnings or errors
```

### Review process

1. **Automated checks:** any configured checks (tests, linters) must pass.
2. **Code review:** a maintainer reviews your changes.
3. **Feedback:** address any requested changes.
4. **Approval:** once approved, a maintainer merges your pull request.

Merged contributions are included in the next release.

## License

By contributing to ZipQR, you agree that your contributions will be licensed under the [Apache License 2.0](LICENSE).

## Questions?

- Check existing issues and discussions.
- Open a new discussion for general questions.
- Open an issue for specific problems.

Thank you for helping make ZipQR better! 🚀
