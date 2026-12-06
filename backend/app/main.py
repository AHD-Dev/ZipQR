"""
ZipQR Premium Engine - FastAPI Backend
Handles QR Code and Barcode generation.
Version-safe imports for compatibility with all qrcode versions.
"""
import io
import re
import base64
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import qrcode
from qrcode.image.styledpil import StyledPilImage
from PIL import Image

# ---------------------------------------------------------------------
# Version-safe drawer imports (fallback for older qrcode versions)
# ---------------------------------------------------------------------
try:
    from qrcode.image.styles.moduledrawers.pil import (
        SquareModuleDrawer,
        CircleModuleDrawer,
        RoundedModuleDrawer,
        GappedSquareModuleDrawer,
        HorizontalBarsDrawer,
        VerticalBarsDrawer,
    )
    HAS_ALL_DRAWERS = True
except ImportError:
    from qrcode.image.styles.moduledrawers.pil import (
        SquareModuleDrawer,
        CircleModuleDrawer,
        RoundedModuleDrawer,
    )
    HAS_ALL_DRAWERS = False

    class GappedSquareModuleDrawer(SquareModuleDrawer):
        pass

    class HorizontalBarsDrawer(SquareModuleDrawer):
        pass

    class VerticalBarsDrawer(SquareModuleDrawer):
        pass

# ---------------------------------------------------------------------
# Version-safe color mask imports
# ---------------------------------------------------------------------
try:
    from qrcode.image.styles.colormasks import (
        SolidFillColorMask,
        VerticalGradiantColorMask,
        RadialGradiantColorMask,
    )
    HAS_GRADIENTS = True
except ImportError:
    from qrcode.image.styles.colormasks import SolidFillColorMask
    HAS_GRADIENTS = False

    class VerticalGradiantColorMask(SolidFillColorMask):
        def __init__(self, back_color, top_color, bottom_color):
            super().__init__(back_color=back_color, front_color=top_color)

    class RadialGradiantColorMask(SolidFillColorMask):
        def __init__(self, back_color, center_color, edge_color):
            super().__init__(back_color=back_color, front_color=center_color)

# ---------------------------------------------------------------------
# Import schemas safely (BarcodeRequest is used by the barcode endpoint)
# ---------------------------------------------------------------------
try:
    from app.schemas import BarcodeRequest
except ImportError:
    try:
        from schemas import BarcodeRequest
    except ImportError:
        class BarcodeRequest(BaseModel):
            data: str
            barcode_type: str = "code128"
            width: Optional[float] = 0.2
            height: Optional[float] = 15.0
            foreground: Optional[str] = "#000000"
            background: Optional[str] = "#FFFFFF"
            text_toggle: Optional[bool] = True

# ---------------------------------------------------------------------
# FastAPI App
# ---------------------------------------------------------------------
app = FastAPI(title="ZipQR Premium Engine", version="3.0.0")

# Security: credentials are never used (no cookies), so keep them disabled.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory cache for quick regeneration (bounded to 50 entries)
qr_cache = {}
MAX_LOGO_BYTES = 5 * 1024 * 1024  # 5 MB, matches UI expectation
HEX_RE = re.compile(r"^#?[0-9a-fA-F]{6}$")

# ---------------------------------------------------------------------
# Health check endpoint (Electron waits for this)
# ---------------------------------------------------------------------
@app.get("/api/health")
def health_check():
    """Returns 200 OK when the backend is ready."""
    return {"status": "ok"}

# ---------------------------------------------------------------------
# Utilities
# ---------------------------------------------------------------------
def hex_to_rgb(hex_str: str):
    """Convert '#RRGGBB' to an (R, G, B) tuple with validation."""
    if not HEX_RE.match(hex_str or ""):
        raise ValueError(f"Invalid hex color: {hex_str!r}")
    hex_str = hex_str.lstrip("#")
    return tuple(int(hex_str[i : i + 2], 16) for i in (0, 2, 4))

# ---------------------------------------------------------------------
# QR Generation Endpoint
# ---------------------------------------------------------------------
@app.post("/api/generate-qr")
async def generate_qr(
    data: str = Form(...),
    size: int = Form(10),
    fill_color: str = Form("#000000"),
    back_color: str = Form("#FFFFFF"),
    gradient_type: str = Form("none"),
    gradient_color: str = Form("#000000"),
    style: str = Form("square"),
    error_correction: str = Form("H"),
    format: str = Form("png"),  # Reserved: only PNG is implemented today
    logo: Optional[UploadFile] = File(None),
):
    try:
        if not data or not data.strip():
            raise ValueError("QR data cannot be empty")

        cache_key = f"{data}_{size}_{fill_color}_{back_color}_{style}_{error_correction}"

        if cache_key in qr_cache and logo is None:
            return qr_cache[cache_key]

        ecc_map = {
            "L": qrcode.constants.ERROR_CORRECT_L,
            "M": qrcode.constants.ERROR_CORRECT_M,
            "Q": qrcode.constants.ERROR_CORRECT_Q,
            "H": qrcode.constants.ERROR_CORRECT_H,
        }
        ecc = ecc_map.get(error_correction.upper(), qrcode.constants.ERROR_CORRECT_H)

        logo_bytes = None
        if logo is not None:
            logo_bytes = await logo.read()
            if len(logo_bytes) > MAX_LOGO_BYTES:
                raise HTTPException(status_code=413, detail="Logo exceeds 5 MB limit")
            ecc = qrcode.constants.ERROR_CORRECT_H  # Logo needs max recovery

        qr = qrcode.QRCode(
            version=1,
            error_correction=ecc,
            box_size=size,
            border=2,
        )
        qr.add_data(data)
        qr.make(fit=True)

        drawers = {
            "square": SquareModuleDrawer,
            "circle": CircleModuleDrawer,
            "rounded": RoundedModuleDrawer,
            "gapped": GappedSquareModuleDrawer,
            "hbars": HorizontalBarsDrawer,
            "vbars": VerticalBarsDrawer,
        }
        drawer_class = drawers.get(style, SquareModuleDrawer)
        drawer = drawer_class()

        back_rgb = hex_to_rgb(back_color)
        fill_rgb = hex_to_rgb(fill_color)
        grad_rgb = hex_to_rgb(gradient_color) if gradient_color else fill_rgb

        if HAS_GRADIENTS and gradient_type == "vertical":
            color_mask = VerticalGradiantColorMask(
                back_color=back_rgb, top_color=fill_rgb, bottom_color=grad_rgb
            )
        elif HAS_GRADIENTS and gradient_type == "radial":
            color_mask = RadialGradiantColorMask(
                back_color=back_rgb, center_color=fill_rgb, edge_color=grad_rgb
            )
        else:
            color_mask = SolidFillColorMask(back_color=back_rgb, front_color=fill_rgb)

        img = qr.make_image(
            image_factory=StyledPilImage,
            module_drawer=drawer,
            color_mask=color_mask,
        )
        img = img.convert("RGBA")

        if logo_bytes is not None:
            logo_img = Image.open(io.BytesIO(logo_bytes)).convert("RGBA")
            qr_w, qr_h = img.size
            logo_size = int(qr_w * 0.20)
            logo_img = logo_img.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
            border_size = logo_size + 8
            logo_bg = Image.new("RGBA", (border_size, border_size), back_rgb + (255,))
            logo_bg.paste(logo_img, (4, 4), logo_img)
            pos = ((qr_w - border_size) // 2, (qr_h - border_size) // 2)
            img.paste(logo_bg, pos, logo_bg)

        buffer = io.BytesIO()
        img.save(buffer, format="PNG", optimize=True)
        img_str = base64.b64encode(buffer.getvalue()).decode("utf-8")
        result = {"status": "success", "image": f"data:image/png;base64,{img_str}"}

        if logo is None and len(data) < 500:
            qr_cache[cache_key] = result
            if len(qr_cache) > 50:
                qr_cache.pop(next(iter(qr_cache)))

        return result

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"QR generation failed: {e}")

# ---------------------------------------------------------------------
# Barcode Generation Endpoint
# ---------------------------------------------------------------------
@app.post("/api/generate-barcode")
async def generate_barcode(request: BarcodeRequest):
    try:
        import barcode
        from barcode.writer import ImageWriter
    except ImportError:
        raise HTTPException(
            status_code=500,
            detail="Barcode generation library is not installed.",
        )

    if not request.data or not request.data.strip():
        raise HTTPException(status_code=400, detail="Barcode data cannot be empty")

    try:
        barcode_type_lower = request.barcode_type.lower().replace("-", "").strip()
        type_mapping = {
            "code128": "code128",
            "ean13": "ean13",
            "upc": "upca",
            "upca": "upca",
            "itf": "itf",
            "code39": "code39",
        }
        mapped_type = type_mapping.get(barcode_type_lower, barcode_type_lower)

        if mapped_type not in barcode.PROVIDED_BARCODES:
            raise ValueError(
                f"Unsupported barcode: {request.barcode_type}. "
                f"Supported: {', '.join(barcode.PROVIDED_BARCODES)}"
            )

        barcode_class = barcode.get_barcode_class(mapped_type)
        writer_options = {
            "module_width": request.width if request.width is not None else 0.2,
            "module_height": request.height if request.height is not None else 15.0,
            "foreground": request.foreground if request.foreground else "#000000",
            "background": request.background if request.background else "#FFFFFF",
            "write_text": request.text_toggle if request.text_toggle is not None else True,
        }

        encoder = barcode_class(request.data, writer=ImageWriter())
        img = encoder.render(writer_options=writer_options)

        buffer = io.BytesIO()
        img.save(buffer, format="PNG")
        img_str = base64.b64encode(buffer.getvalue()).decode("utf-8")
        return {"status": "success", "image": f"data:image/png;base64,{img_str}"}

    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Barcode generation failed: {e}")

# ---------------------------------------------------------------------
# Clear cache endpoint
# ---------------------------------------------------------------------
@app.post("/api/clear-cache")
async def clear_cache():
    qr_cache.clear()
    return {"status": "success", "message": "Cache cleared"}

# ---------------------------------------------------------------------
# Direct run (testing only; desktop_main.py is used for packaging)
# ---------------------------------------------------------------------
if __name__ == "__main__":
    import uvicorn
    import os

    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="127.0.0.1", port=port, workers=1)