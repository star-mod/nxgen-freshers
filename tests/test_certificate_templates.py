import io
import unittest

from pypdf import PdfReader
from reportlab.pdfgen import canvas

from app.services.certificates import inspect_certificate_template, render_personalized_certificate


def make_pdf(page_count=1):
    output = io.BytesIO()
    pdf = canvas.Canvas(output, pagesize=(792, 612))
    for page in range(page_count):
        pdf.drawString(36, 36, f"Certificate template {page + 1}")
        if page + 1 < page_count:
            pdf.showPage()
    pdf.save()
    return output.getvalue()


class CertificateTemplateTests(unittest.TestCase):
    def test_accepts_single_page_pdf_and_reads_page_size(self):
        self.assertEqual(inspect_certificate_template(make_pdf()), (792.0, 612.0))

    def test_rejects_multi_page_template(self):
        with self.assertRaisesRegex(ValueError, "exactly one page"):
            inspect_certificate_template(make_pdf(page_count=2))

    def test_personalized_pdf_contains_attendee_name(self):
        personalized = render_personalized_certificate(make_pdf(), "Aarav Sharma", 0.5, 0.5)
        reader = PdfReader(io.BytesIO(personalized))
        self.assertEqual(len(reader.pages), 1)
        self.assertIn("Aarav Sharma", reader.pages[0].extract_text())


if __name__ == "__main__":
    unittest.main()
