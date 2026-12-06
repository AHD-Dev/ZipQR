"""
Pydantic schemas for the ZipQR backend.
Note: the QR endpoint currently uses multipart Form fields;
QRRequest is retained as the canonical contract for future JSON APIs.
"""
from pydantic import BaseModel
from typing import Optional


class QRRequest(BaseModel):
    data: str
    qr_type: str = "URL"  # URL, WIFI, Text, Vcard, etc.
    size: Optional[int] = 10
    fill_color: Optional[str] = "#000000"
    back_color: Optional[str] = "#FFFFFF"
    error_correction: Optional[str] = "H"  # L, M, Q, H
    style: Optional[str] = "square"  # square, circle, rounded
    format: Optional[str] = "png"  # png (svg reserved)


class BarcodeRequest(BaseModel):
    data: str
    barcode_type: str = "code128"  # code128, ean13, upca, itf, code39
    width: Optional[float] = 0.2
    height: Optional[float] = 15.0
    foreground: Optional[str] = "#000000"
    background: Optional[str] = "#FFFFFF"
    text_toggle: Optional[bool] = True
    format: Optional[str] = "png"