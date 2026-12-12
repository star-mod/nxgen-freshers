import io

from pypdf import PdfReader, PdfWriter
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfgen import canvas


MAX_TEMPLATE_BYTES = 10 * 1024 * 1024
CERTIFICATE_FONT = "Helvetica-Bold"
DEFAULT_NAME_FONT_SIZE = 28
MAX_NAME_FONT_SIZE = 48
MIN_NAME_FONT_SIZE = 10


def inspect_certificate_template(pdf_data: bytes) -> tuple[float, float]:
    if not pdf_data.startswith(b"%PDF-"):
        raise ValueError("Upload a valid PDF certificate template.")
    try:
        reader = PdfReader(io.BytesIO(pdf_data), strict=True)
        if reader.is_encrypted:
            raise ValueError("Password-protected PDF templates are not supported.")
        if len(reader.pages) != 1:
            raise ValueError("The certificate template must contain exactly one page.")
        page = reader.pages[0]
        if int(page.get("/Rotate", 0)) % 360:
            raise ValueError("Rotate the PDF page before uploading; rotated templates are not supported.")
        width = float(page.cropbox.width)
        height = float(page.cropbox.height)
        if width <= 0 or height <= 0 or width > 20000 or height > 20000:
            raise ValueError("The PDF page dimensions are invalid or too large.")
        return width, height
    except ValueError:
        raise
    except Exception as exc:
        raise ValueError("The PDF could not be read. Upload a valid, unencrypted single-page PDF.") from exc


def render_personalized_certificate(
    pdf_data: bytes,
    full_name: str,
    x_position: float,
    y_position: float,
    font_size: int = DEFAULT_NAME_FONT_SIZE,
) -> bytes:
    reader = PdfReader(io.BytesIO(pdf_data), strict=True)
    writer = PdfWriter(clone_from=reader)
    page = writer.pages[0]
    cropbox = page.cropbox
    crop_left = float(cropbox.left)
    crop_bottom = float(cropbox.bottom)
    width = float(cropbox.width)
    height = float(cropbox.height)

    safe_x = min(1.0, max(0.0, x_position))
    safe_y = min(1.0, max(0.0, y_position))
    font_size = min(MAX_NAME_FONT_SIZE, max(MIN_NAME_FONT_SIZE, int(font_size)))
    max_text_width = width * 0.82
    try:
        while font_size > MIN_NAME_FONT_SIZE and pdfmetrics.stringWidth(full_name, CERTIFICATE_FONT, font_size) > max_text_width:
            font_size -= 1
        if pdfmetrics.stringWidth(full_name, CERTIFICATE_FONT, font_size) > max_text_width:
            raise ValueError("This name is too long to fit on the certificate. Shorten it or choose a wider placement area.")
    except UnicodeEncodeError as exc:
        raise ValueError("This certificate font does not support those characters. Use the student's Latin-script name for this certificate.") from exc

    overlay_buffer = io.BytesIO()
    overlay = canvas.Canvas(overlay_buffer, pagesize=(width, height), pageCompression=1)
    overlay.setFillColorRGB(0.08, 0.12, 0.2)
    overlay.setFont(CERTIFICATE_FONT, font_size)
    center_x = safe_x * width
    center_y = (1.0 - safe_y) * height
    ascent, descent = pdfmetrics.getAscentDescent(CERTIFICATE_FONT, font_size)
    baseline = center_y - (ascent + descent) / 2
    try:
        overlay.drawCentredString(center_x, baseline, full_name)
    except UnicodeEncodeError as exc:
        raise ValueError("This certificate font does not support those characters. Use the student's Latin-script name for this certificate.") from exc
    overlay.save()

    overlay_page = PdfReader(io.BytesIO(overlay_buffer.getvalue())).pages[0]
    from pypdf import Transformation

    page.merge_transformed_page(overlay_page, Transformation().translate(tx=crop_left, ty=crop_bottom))
    output = io.BytesIO()
    writer.write(output)
    return output.getvalue()
