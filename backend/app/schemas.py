# schemas.py
from pydantic import BaseModel
from typing import Optional

class QRRequest(BaseModel):
    data: str
    qr_type: str  # URL, WIFI, Text, Vcard, etc.
    size: Optional[int] = 10
    fill_color: Optional[str] = "#000000"
    back_color: Optional[str] = "#FFFFFF"
    error_correction: Optional[str] = "H"  # L, M, Q, H
    style: Optional[str] = "square"  # square, circle, rounded
    format: Optional[str] = "png"  # png, svg

class BarcodeRequest(BaseModel):
    data: str
    barcode_type: str  # code128, ean13, code39, etc.
    width: Optional[float] = 0.2
    height: Optional[float] = 15.0
    foreground: Optional[str] = "#000000"
    background: Optional[str] = "#FFFFFF"
    text_toggle: Optional[bool] = True
    format: Optional[str] = "png"