"""
Generación de reportes Excel y PDF para eventos.
"""
import io
from datetime import date

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph,
    Spacer, HRFlowable,
)
from reportlab.lib.enums import TA_CENTER, TA_LEFT


ROJO_UNILLANOS = 'C8102E'
ROJO_RL = colors.HexColor('#C8102E')
GRIS_RL = colors.HexColor('#333333')


# ──────────────────────────────────────────────
# EXCEL
# ──────────────────────────────────────────────

def generar_excel_evento(evento):
    """
    Genera un .xlsx con la lista de emprendimientos de un evento.
    Retorna un BytesIO listo para enviar como HttpResponse.
    """
    wb = Workbook()
    ws = wb.active
    ws.title = 'Emprendimientos'

    fill_header = PatternFill(fill_type='solid', fgColor=ROJO_UNILLANOS)
    font_header = Font(bold=True, color='FFFFFF', size=11)
    font_title = Font(bold=True, color=ROJO_UNILLANOS, size=14)
    border_thin = Border(
        left=Side(style='thin', color='CCCCCC'),
        right=Side(style='thin', color='CCCCCC'),
        bottom=Side(style='thin', color='CCCCCC'),
    )
    center = Alignment(horizontal='center', vertical='center')

    # Título del reporte
    ws.merge_cells('A1:G1')
    ws['A1'] = 'REPORTE DE EVENTO — SISTEMA DE GESTIÓN DE EMPRENDEDORES'
    ws['A1'].font = font_title
    ws['A1'].alignment = center

    ws.merge_cells('A2:G2')
    ws['A2'] = f'Evento: {evento.nombre}'
    ws['A2'].font = Font(bold=True, size=12)
    ws['A2'].alignment = center

    ws.merge_cells('A3:G3')
    ws['A3'] = (
        f'Fecha: {evento.fecha.strftime("%d/%m/%Y")} | '
        f'Lugar: {evento.lugar} | '
        f'Generado: {date.today().strftime("%d/%m/%Y")}'
    )
    ws['A3'].alignment = center

    ws.row_dimensions[1].height = 24
    ws.row_dimensions[2].height = 20
    ws.row_dimensions[3].height = 18

    # Encabezados tabla
    headers = ['#', 'Emprendimiento', 'Emprendedor', 'Documento', 'Categoría', 'Etapa', 'Teléfono']
    for col_idx, header in enumerate(headers, 1):
        cell = ws.cell(row=5, column=col_idx, value=header)
        cell.fill = fill_header
        cell.font = font_header
        cell.alignment = center
        cell.border = border_thin

    ws.row_dimensions[5].height = 20

    # Datos
    emprendimientos = (
        evento.emprendimientos
        .select_related('emprendedor', 'categoria', 'etapa')
        .order_by('nombre')
    )
    for fila_idx, emp in enumerate(emprendimientos, 1):
        row = fila_idx + 5
        fila_bg = PatternFill(fill_type='solid', fgColor='F9F9F9' if fila_idx % 2 == 0 else 'FFFFFF')
        valores = [
            fila_idx,
            emp.nombre,
            emp.emprendedor.nombre,
            emp.emprendedor.documento,
            emp.categoria.nombre if emp.categoria else '—',
            emp.etapa.nombre if emp.etapa else '—',
            emp.emprendedor.telefono,
        ]
        for col_idx, val in enumerate(valores, 1):
            cell = ws.cell(row=row, column=col_idx, value=val)
            cell.fill = fila_bg
            cell.border = border_thin
            cell.alignment = Alignment(vertical='center')

    # Anchos de columna
    anchos = [5, 35, 30, 15, 20, 20, 15]
    for i, ancho in enumerate(anchos, 1):
        ws.column_dimensions[get_column_letter(i)].width = ancho

    buffer = io.BytesIO()
    wb.save(buffer)
    buffer.seek(0)
    return buffer


# ──────────────────────────────────────────────
# PDF
# ──────────────────────────────────────────────

def generar_pdf_evento(evento):
    """
    Genera un .pdf con la lista de emprendimientos de un evento.
    Retorna un BytesIO listo para enviar como HttpResponse.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=landscape(A4),
        rightMargin=1.5 * cm,
        leftMargin=1.5 * cm,
        topMargin=2 * cm,
        bottomMargin=1.5 * cm,
    )

    styles = getSampleStyleSheet()
    estilo_titulo = ParagraphStyle(
        'titulo',
        parent=styles['Title'],
        textColor=ROJO_RL,
        fontSize=16,
        spaceAfter=4,
    )
    estilo_subtitulo = ParagraphStyle(
        'subtitulo',
        parent=styles['Normal'],
        textColor=GRIS_RL,
        fontSize=11,
        spaceAfter=2,
    )
    estilo_meta = ParagraphStyle(
        'meta',
        parent=styles['Normal'],
        textColor=colors.grey,
        fontSize=9,
        spaceAfter=6,
    )

    elements = []

    # Encabezado
    elements.append(Paragraph('Universidad de los Llanos — SGE', estilo_meta))
    elements.append(Paragraph(f'Reporte de Evento: {evento.nombre}', estilo_titulo))
    elements.append(Paragraph(
        f'Fecha: {evento.fecha.strftime("%d/%m/%Y")} &nbsp;|&nbsp; Lugar: {evento.lugar}',
        estilo_subtitulo,
    ))
    elements.append(Paragraph(
        f'Generado el {date.today().strftime("%d/%m/%Y")} &nbsp;|&nbsp; '
        f'Total emprendimientos: {evento.emprendimientos.count()}',
        estilo_meta,
    ))
    elements.append(HRFlowable(width='100%', thickness=2, color=ROJO_RL, spaceAfter=8))

    # Tabla
    emprendimientos = (
        evento.emprendimientos
        .select_related('emprendedor', 'categoria', 'etapa')
        .order_by('nombre')
    )

    cabecera = ['#', 'Emprendimiento', 'Emprendedor', 'Documento', 'Categoría', 'Etapa', 'Teléfono']
    filas = [cabecera]
    for idx, emp in enumerate(emprendimientos, 1):
        filas.append([
            str(idx),
            emp.nombre,
            emp.emprendedor.nombre,
            emp.emprendedor.documento,
            emp.categoria.nombre if emp.categoria else '—',
            emp.etapa.nombre if emp.etapa else '—',
            emp.emprendedor.telefono,
        ])

    col_widths = [1 * cm, 5.5 * cm, 5 * cm, 3 * cm, 3.5 * cm, 3.5 * cm, 3 * cm]

    tabla = Table(filas, colWidths=col_widths, repeatRows=1)
    tabla.setStyle(TableStyle([
        # Cabecera
        ('BACKGROUND', (0, 0), (-1, 0), ROJO_RL),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, 0), 9),
        ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
        ('VALIGN', (0, 0), (-1, 0), 'MIDDLE'),
        ('ROWBACKGROUND', (0, 0), (-1, 0), ROJO_RL),
        # Datos
        ('FONTNAME', (0, 1), (-1, -1), 'Helvetica'),
        ('FONTSIZE', (0, 1), (-1, -1), 8),
        ('VALIGN', (0, 1), (-1, -1), 'MIDDLE'),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor('#F5F5F5')]),
        # Bordes
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#CCCCCC')),
        ('LINEBELOW', (0, 0), (-1, 0), 1.5, ROJO_RL),
        # Padding
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 6),
        ('RIGHTPADDING', (0, 0), (-1, -1), 6),
    ]))

    elements.append(tabla)
    doc.build(elements)

    buffer.seek(0)
    return buffer
