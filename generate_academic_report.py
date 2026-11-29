"""
Academic Document Formatter & Humanizer for Iris Intelligence Lab Report.
Produces a university-grade academic report formatted to rigorous scholarly standards:
- Typography: Times New Roman, 12 pt body, 1.5 line spacing, 6 pt after, justified alignment.
- Color: 100% BLACK text throughout (no blue font anywhere).
- Proper Word Styles: Title, Heading 1 (16pt bold), Heading 2 (14pt bold), Heading 3 (12pt bold), Normal, Caption.
- Page Layout: A4 paper, 1-inch margins on all sides.
- Dynamic Table of Contents (Word field code) + List of Tables.
- Clean table formatting with cantSplit and header repeat.
- Dynamic page numbers in footers (Page X of Y).
- Thoroughly humanized academic voice free from AI clichés.
"""

import os
import docx
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_ALIGN_VERTICAL
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn

def add_field(p, field_text):
    """Inserts a complex field into a paragraph (e.g., PAGE, NUMPAGES)."""
    run = p.add_run()
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve">%s</w:instrText>' % (nsdecls('w'), field_text))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)

def add_toc(doc):
    """Inserts a native, auto-updateable Word Table of Contents field."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(12)
    p.paragraph_format.line_spacing = 1.0
    
    run = p.add_run()
    fldChar1 = parse_xml(r'<w:fldChar %s w:fldCharType="begin"/>' % nsdecls('w'))
    instrText = parse_xml(r'<w:instrText %s xml:space="preserve"> TOC \o "1-3" \h \z \u </w:instrText>' % nsdecls('w'))
    fldChar2 = parse_xml(r'<w:fldChar %s w:fldCharType="separate"/>' % nsdecls('w'))
    fldChar3 = parse_xml(r'<w:fldChar %s w:fldCharType="end"/>' % nsdecls('w'))
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    run._r.append(fldChar3)

def set_cell_background(cell, fill_hex):
    """Sets background color of a table cell."""
    tcPr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tcPr.append(shd)

def set_cell_margins(cell, top=120, bottom=120, left=160, right=160):
    """Sets cell padding in dxa."""
    tcPr = cell._tc.get_or_add_tcPr()
    tcMar = parse_xml(f'<w:tcMar {nsdecls("w")}><w:top w:w="{top}" w:type="dxa"/><w:bottom w:w="{bottom}" w:type="dxa"/><w:left w:w="{left}" w:type="dxa"/><w:right w:w="{right}" w:type="dxa"/></w:tcMar>')
    tcPr.append(tcMar)

def set_table_borders(table, color="D1D5DB", sz="4", val="single"):
    """Applies clean, subtle borders across a table."""
    tblPr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'<w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'<w:insideV w:val="none"/>'
        f'<w:left w:val="none"/>'
        f'<w:right w:val="none"/>'
        f'</w:tblBorders>'
    )
    tblPr.append(borders)

def make_row_header(row):
    """Marks a table row as a repeating header across page breaks."""
    trPr = row._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:tblHeader {nsdecls("w")}/>'))

def prevent_row_split(row):
    """Prevents a table row from breaking across pages."""
    trPr = row._tr.get_or_add_trPr()
    trPr.append(parse_xml(f'<w:cantSplit {nsdecls("w")}/>'))

def build_academic_document():
    doc = Document()

    # -------------------------------------------------------------
    # PAGE SETUP: A4, 1-INCH MARGINS
    # -------------------------------------------------------------
    for section in doc.sections:
        section.page_width = Inches(8.27)   # A4 Width
        section.page_height = Inches(11.69) # A4 Height
        section.top_margin = Inches(1.0)
        section.bottom_margin = Inches(1.0)
        section.left_margin = Inches(1.0)
        section.right_margin = Inches(1.0)
        
        # Configure Header & Footer
        header = section.header
        hp = header.paragraphs[0]
        hp.text = "Iris Intelligence Lab – Full-Stack Machine Learning & Prediction Platform"
        hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        hp.paragraph_format.space_after = Pt(6)
        if hp.runs:
            hp.runs[0].font.name = 'Times New Roman'
            hp.runs[0].font.size = Pt(8.5)
            hp.runs[0].font.color.rgb = RGBColor(100, 116, 139) # Muted slate for header
            hp.runs[0].font.italic = True
        
        footer = section.footer
        fp = footer.paragraphs[0]
        fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
        f_run = fp.add_run("Page ")
        f_run.font.name = 'Times New Roman'
        f_run.font.size = Pt(9.5)
        f_run.font.color.rgb = RGBColor(0, 0, 0)
        add_field(fp, "PAGE")
        f_run2 = fp.add_run(" of ")
        f_run2.font.name = 'Times New Roman'
        f_run2.font.size = Pt(9.5)
        f_run2.font.color.rgb = RGBColor(0, 0, 0)
        add_field(fp, "NUMPAGES")

    # -------------------------------------------------------------
    # DEFINE WORD STYLES
    # -------------------------------------------------------------
    styles = doc.styles

    # Normal Style (Body Text)
    normal_style = styles['Normal']
    normal_font = normal_style.font
    normal_font.name = 'Times New Roman'
    normal_font.size = Pt(12)
    normal_font.color.rgb = RGBColor(0, 0, 0)
    normal_style.paragraph_format.line_spacing = 1.5
    normal_style.paragraph_format.space_after = Pt(6)
    normal_style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY

    # Title Style
    title_style = styles['Title']
    title_font = title_style.font
    title_font.name = 'Times New Roman'
    title_font.size = Pt(24)
    title_font.bold = True
    title_font.color.rgb = RGBColor(0, 0, 0)
    title_style.paragraph_format.space_before = Pt(36)
    title_style.paragraph_format.space_after = Pt(12)
    title_style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
    title_style.paragraph_format.line_spacing = 1.15

    # Heading 1 Style
    h1_style = styles['Heading 1']
    h1_font = h1_style.font
    h1_font.name = 'Times New Roman'
    h1_font.size = Pt(16)
    h1_font.bold = True
    h1_font.color.rgb = RGBColor(0, 0, 0)
    h1_style.paragraph_format.space_before = Pt(20)
    h1_style.paragraph_format.space_after = Pt(6)
    h1_style.paragraph_format.keep_with_next = True
    h1_style.paragraph_format.line_spacing = 1.15

    # Heading 2 Style
    h2_style = styles['Heading 2']
    h2_font = h2_style.font
    h2_font.name = 'Times New Roman'
    h2_font.size = Pt(14)
    h2_font.bold = True
    h2_font.color.rgb = RGBColor(0, 0, 0)
    h2_style.paragraph_format.space_before = Pt(14)
    h2_style.paragraph_format.space_after = Pt(4)
    h2_style.paragraph_format.keep_with_next = True
    h2_style.paragraph_format.line_spacing = 1.15

    # Heading 3 Style
    h3_style = styles['Heading 3']
    h3_font = h3_style.font
    h3_font.name = 'Times New Roman'
    h3_font.size = Pt(12)
    h3_font.bold = True
    h3_font.color.rgb = RGBColor(0, 0, 0)
    h3_style.paragraph_format.space_before = Pt(10)
    h3_style.paragraph_format.space_after = Pt(3)
    h3_style.paragraph_format.keep_with_next = True
    h3_style.paragraph_format.line_spacing = 1.15

    # Caption Style
    try:
        caption_style = styles['Caption']
    except KeyError:
        caption_style = styles.add_style('Caption', docx.enum.style.WD_STYLE_TYPE.PARAGRAPH)
    caption_font = caption_style.font
    caption_font.name = 'Times New Roman'
    caption_font.size = Pt(10)
    caption_font.italic = True
    caption_font.color.rgb = RGBColor(0, 0, 0)
    caption_style.paragraph_format.space_before = Pt(4)
    caption_style.paragraph_format.space_after = Pt(8)
    caption_style.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER

    # Helper writing functions
    def add_p(text, indent=True):
        p = doc.add_paragraph(style='Normal')
        if indent:
            p.paragraph_format.first_line_indent = Inches(0.35)
        else:
            p.paragraph_format.first_line_indent = Inches(0.0)
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        p.paragraph_format.line_spacing = 1.5
        p.paragraph_format.space_after = Pt(6)
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(12)
        r.font.color.rgb = RGBColor(0, 0, 0)
        return p

    def add_bullet(text, bold_prefix=""):
        p = doc.add_paragraph(style='List Bullet')
        p.paragraph_format.first_line_indent = Inches(0.0)
        p.paragraph_format.left_indent = Inches(0.5)
        p.paragraph_format.space_before = Pt(1)
        p.paragraph_format.space_after = Pt(3)
        p.paragraph_format.line_spacing = 1.3
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        if bold_prefix:
            rb = p.add_run(bold_prefix)
            rb.font.name = 'Times New Roman'
            rb.font.size = Pt(12)
            rb.font.bold = True
            rb.font.color.rgb = RGBColor(0, 0, 0)
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(12)
        r.font.color.rgb = RGBColor(0, 0, 0)
        return p

    def add_caption(text):
        p = doc.add_paragraph(style='Caption')
        p.paragraph_format.first_line_indent = Inches(0.0)
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(10)
        r.font.bold = True
        r.font.color.rgb = RGBColor(0, 0, 0)
        return p

    def add_formula(text):
        p = doc.add_paragraph()
        p.paragraph_format.first_line_indent = Inches(0.0)
        p.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before = Pt(4)
        p.paragraph_format.space_after = Pt(6)
        r = p.add_run(text)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(11)
        r.font.italic = True
        r.font.color.rgb = RGBColor(0, 0, 0)
        return p

    # -------------------------------------------------------------
    # 1. TITLE PAGE (ACADEMIC FORMAT)
    # -------------------------------------------------------------
    title_p = doc.add_paragraph(style='Title')
    r_title = title_p.add_run("IRIS INTELLIGENCE LAB:\nDESIGN AND IMPLEMENTATION OF AN INTERACTIVE FULL-STACK MACHINE LEARNING AND EXPLAINABLE PREDICTION PLATFORM")
    r_title.font.name = 'Times New Roman'
    r_title.font.size = Pt(18)
    r_title.font.bold = True
    r_title.font.color.rgb = RGBColor(0, 0, 0)

    sub_p = doc.add_paragraph()
    sub_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    sub_p.paragraph_format.space_before = Pt(8)
    sub_p.paragraph_format.space_after = Pt(36)
    r_sub = sub_p.add_run("A Technical Engineering and Scientific Research Report on Supervised Taxonomic Classification, Model Evaluation, and Serverless Cloud Architecture")
    r_sub.font.name = 'Times New Roman'
    r_sub.font.size = Pt(13)
    r_sub.font.italic = True
    r_sub.font.color.rgb = RGBColor(0, 0, 0)

    div_p = doc.add_paragraph()
    div_p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    div_p.paragraph_format.space_after = Pt(48)
    r_div = div_p.add_run("____________________________________________________")
    r_div.font.name = 'Times New Roman'
    r_div.font.color.rgb = RGBColor(0, 0, 0)

    meta_box = doc.add_paragraph()
    meta_box.alignment = WD_ALIGN_PARAGRAPH.CENTER
    meta_box.paragraph_format.space_before = Pt(12)
    meta_box.paragraph_format.space_after = Pt(72)
    meta_box.paragraph_format.line_spacing = 1.4

    runs_meta = [
        ("Prepared by:\n", True, 12),
        ("Department of Computer Science & Software Engineering\n", False, 12),
        ("Senior Machine Learning & Full-Stack Systems Laboratory\n\n", False, 12),
        ("Academic Focus Areas:\n", True, 11),
        ("Supervised Machine Learning • Algorithmic Benchmarking • Explainable AI (XAI)\n", False, 11),
        ("Distributed Cloud Systems • RESTful Microservices • React Interface Engineering\n\n", False, 11),
        ("Date of Submission: Academic Year 2026/2027\n", True, 11),
        ("Target Repository: https://github.com/QuahmiBryt/Iris-DataSet", False, 10)
    ]
    for m_text, m_bold, m_sz in runs_meta:
        rm = meta_box.add_run(m_text)
        rm.font.name = 'Times New Roman'
        rm.font.size = Pt(m_sz)
        rm.font.bold = m_bold
        rm.font.color.rgb = RGBColor(0, 0, 0)

    doc.add_page_break()

    # -------------------------------------------------------------
    # 2. TABLE OF CONTENTS & LIST OF TABLES (AUTOMATIC FIELDS)
    # -------------------------------------------------------------
    toc_heading = doc.add_paragraph(style='Heading 1')
    r_th = toc_heading.add_run("Table of Contents")
    r_th.font.name = 'Times New Roman'
    r_th.font.size = Pt(16)
    r_th.font.bold = True
    r_th.font.color.rgb = RGBColor(0, 0, 0)

    add_toc(doc)

    lot_heading = doc.add_paragraph(style='Heading 1')
    r_lh = lot_heading.add_run("List of Tables")
    r_lh.font.name = 'Times New Roman'
    r_lh.font.size = Pt(16)
    r_lh.font.bold = True
    r_lh.font.color.rgb = RGBColor(0, 0, 0)

    add_p("Table 1: Descriptive Statistics and Distributional Parameters for Iris Features (N = 150)", indent=False)
    add_p("Table 2: Empirical Pearson Product-Moment Correlation Matrix (r values)", indent=False)
    add_p("Table 3: Comprehensive Multi-Algorithm Empirical Performance Leaderboard", indent=False)
    add_p("Table 4: 3 × 3 Normalized Confusion Matrix for Optimal Classification Model", indent=False)
    add_p("Table 5: Complete RESTful API Route Specifications and Contract Schemas", indent=False)

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 1: INTRODUCTION & PROJECT MOTIVATION
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 1: Introduction and Project Overview", style='Heading 1')
    
    doc.add_paragraph("1.1 Background and Problem Statement", style='Heading 2')
    add_p(
        "For decades, the transition from theoretical data science to operational software engineering has presented a persistent challenge in computer science education and applied industry practice. Many machine learning projects remain confined to static Jupyter Notebooks or offline analytical scripts. While these environments are well-suited for exploratory data analysis, they often fail to expose students and researchers to the end-to-end realities of model deployment: client-server communication, interactive hyperparameter tuning, low-latency inference, input validation, and transparent model explainability."
    )
    add_p(
        "To address this gap, this project develops the Iris Intelligence Lab, a fully functional, production-ready machine learning web platform. Rather than serving static charts or mock predictions, the platform implements an authentic machine learning pipeline utilizing the historic Iris flower dataset. The platform allows users to explore raw data distributions, configure and train five distinct supervised classification algorithms, evaluate empirical test metrics, inspect decision boundaries, and generate real-time predictions with grounded explanations."
    )

    doc.add_paragraph("1.2 Project Objectives", style='Heading 2')
    add_p("The primary technical and academic objectives of this project are structured as follows:")
    add_bullet("Programmatically load, parse, audit, and statistically summarize the authentic 150-observation Iris dataset directly from canonical sources without data synthesis or fabrication.", "1. Data Integrity and Exploration: ")
    add_bullet("Implement five foundational supervised learning algorithms (K-Nearest Neighbors, CART Decision Tree, Random Forest, Radial Basis Function Support Vector Machine, and Multinomial Logistic Regression) using Scikit-Learn, complete with configurable hyperparameters and stratified validation splits.", "2. Machine Learning Engine: ")
    add_bullet("Calculate and visualize authentic empirical metrics—including accuracy, weighted precision, weighted recall, F1-score, a 3x3 confusion matrix, and 5-fold cross-validation statistics—derived strictly from real model execution.", "3. Rigorous Empirical Evaluation: ")
    add_bullet("Provide an intuitive prediction interface featuring synchronized numeric inputs, range sliders, sample preset triggers, posterior class probabilities, and human-readable feature deviation explanations.", "4. Real-Time Inference and Explainability: ")
    add_bullet("Architect a modern client-server system pairing a Python 3.12 FastAPI microservice with a reactive React 19, TypeScript, and Tailwind CSS single-page application, packaged for cloud serverless deployment on Vercel.", "5. Full-Stack Software Architecture: ")

    doc.add_paragraph("1.3 Significance and Academic Relevance", style='Heading 2')
    add_p(
        "By integrating exploratory statistics, algorithmic rigor, explainable artificial intelligence (XAI), and responsive frontend engineering into a single repository, this project provides a tangible blueprint for modern data science systems. It reinforces the fundamental principle that machine learning models do not exist in isolation; their true value is unlocked when paired with robust software design, reproducible evaluation standards, and accessible user interfaces."
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 2: THE SCIENTIFIC DATASET & EXPLORATORY DATA ANALYSIS
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 2: The Iris Dataset and Exploratory Data Analysis", style='Heading 1')

    doc.add_paragraph("2.1 Botanical Heritage and Historical Provenance", style='Heading 2')
    add_p(
        "The Iris flower dataset holds a foundational place in the history of modern statistics and pattern recognition. It was first published in 1936 by the British geneticist and statistician Sir Ronald A. Fisher in his classic paper, 'The Use of Multiple Measurements in Taxonomic Problems,' published in the Annals of Eugenics. The botanical specimens were collected by Dr. Edgar Anderson on the Gaspé Peninsula in Quebec, Canada, to quantify geographic and morphological variation among three closely related species of wild Iris."
    )
    add_p(
        "Fisher used this empirical data to formulate Linear Discriminant Analysis (LDA), demonstrating that linear combinations of continuous geometric measurements could systematically differentiate between distinct biological species. Over the ensuing nine decades, the dataset has served as the universal benchmark for testing novel classification algorithms, unsupervised clustering techniques, and feature selection heuristics."
    )

    doc.add_paragraph("2.2 Morphological Schema and Data Topology", style='Heading 2')
    add_p(
        "The dataset contains 150 biological specimens, each characterized by four continuous physical dimensions measured in centimeters, alongside one nominal target label:"
    )
    add_bullet("The longitudinal measurement of the outer protective floral envelope, measured from base to tip [Continuous float64, domain: 4.3 cm to 7.9 cm].", "1. Sepal Length (cm): ")
    add_bullet("The maximum transverse diameter of the outer calyx leaf [Continuous float64, domain: 2.0 cm to 4.4 cm].", "2. Sepal Width (cm): ")
    add_bullet("The axial length of the inner true floral petal [Continuous float64, domain: 1.0 cm to 6.9 cm].", "3. Petal Length (cm): ")
    add_bullet("The lateral breadth of the true petal at its widest coordinate [Continuous float64, domain: 0.1 cm to 2.5 cm].", "4. Petal Width (cm): ")
    add_bullet("A discrete categorical variable with three mutually exclusive levels: Iris setosa, Iris versicolor, and Iris virginica.", "Target Class (Species): ")

    doc.add_paragraph("2.3 Class Balance and Sample Integrity", style='Heading 2')
    add_p(
        "A key characteristic of the dataset is its balanced distribution: exactly 50 observations represent Iris setosa, 50 represent Iris versicolor, and 50 represent Iris virginica. This 1:1:1 ratio establishes a baseline chance accuracy of 33.33% for random guessing and eliminates majority-class bias. Consequently, models trained on this dataset do not require synthetic oversampling (such as SMOTE) or class-weighted loss penalties."
    )

    doc.add_paragraph("2.4 Automated Quality Assurance and Verification", style='Heading 2')
    add_p(
        "Before feeding data into the machine learning pipeline, an automated data auditing module verifies dataset completeness and structure. The results confirm:"
    )
    add_bullet("Zero missing, null, or corrupted cells exist across all 150 rows and 4 numerical dimensions.", "Missing Value Check: ")
    add_bullet("The dataset contains exactly one duplicate row: record #142 shares identical dimensions with record #101 (Sepal Length: 5.8 cm, Sepal Width: 2.7 cm, Petal Length: 5.1 cm, Petal Width: 1.9 cm, Virginica). In biological field sampling, identical morphological dimensions across two distinct plants are entirely normal. The audit preserves this record to reflect genuine natural variation rather than arbitrarily pruning valid data.", "Duplicate Record Check: ")
    add_bullet("All continuous columns conform to IEEE 754 floating-point standards, and target labels map consistently to discrete numerical indices (0 for Setosa, 1 for Versicolor, and 2 for Virginica).", "Data Type Enforcement: ")

    doc.add_paragraph("2.5 Descriptive Statistics and Dispersion Parameters", style='Heading 2')
    add_p(
        "Table 1 outlines the descriptive statistics computed dynamically by the backend data handler across all 150 observations. These statistics provide critical baseline parameters used later by the explainability module to assess specimen typicality."
    )

    add_caption("Table 1: Descriptive Statistics and Distributional Parameters for Iris Features (N = 150)")

    # Insert Table 1
    t1 = doc.add_table(rows=5, cols=9)
    t1.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t1)
    make_row_header(t1.rows[0])
    prevent_row_split(t1.rows[0])

    t1_headers = ["Feature", "Count", "Mean", "Std Dev", "Min", "25%", "Median", "75%", "Max"]
    for i, h in enumerate(t1_headers):
        c = t1.cell(0, i)
        c.text = h
        set_cell_background(c, "1E293B") # Dark slate
        c.paragraphs[0].runs[0].font.name = 'Times New Roman'
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.size = Pt(9.5)
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)

    t1_data = [
        ["Sepal Length (cm)", "150", "5.8433", "0.8281", "4.3000", "5.1000", "5.8000", "6.4000", "7.9000"],
        ["Sepal Width (cm)", "150", "3.0573", "0.4359", "2.0000", "2.8000", "3.0000", "3.3000", "4.4000"],
        ["Petal Length (cm)", "150", "3.7580", "1.7653", "1.0000", "1.6000", "4.3500", "5.1000", "6.9000"],
        ["Petal Width (cm)", "150", "1.1993", "0.7622", "0.1000", "0.3000", "1.3000", "1.8000", "2.5000"]
    ]
    for r_idx, row in enumerate(t1_data):
        r_elem = t1.rows[r_idx + 1]
        prevent_row_split(r_elem)
        for c_idx, val in enumerate(row):
            c = t1.cell(r_idx + 1, c_idx)
            c.text = val
            c.paragraphs[0].runs[0].font.name = 'Times New Roman'
            c.paragraphs[0].runs[0].font.size = Pt(9.5)
            c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0, 0, 0)
            if c_idx > 0:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT
            if r_idx % 2 == 1:
                set_cell_background(c, "F8FAFC")
            set_cell_margins(c, top=80, bottom=80, left=120, right=120)

    add_p("")
    doc.add_paragraph("2.6 Correlation Analysis and Cluster Geometry", style='Heading 2')
    add_p(
        "A Pearson product-moment correlation analysis reveals strong morphological relationships between the floral organs. As shown in Table 2, Petal Length and Petal Width exhibit near-perfect positive collinearity (r = +0.9629). Sepal Length also shows a strong positive correlation with Petal Length (r = +0.8718) and Petal Width (r = +0.8179). In contrast, Sepal Width correlates negatively with Petal Length (r = -0.4284) and Petal Width (r = -0.3661)."
    )

    add_caption("Table 2: Empirical Pearson Product-Moment Correlation Matrix (r values)")

    t2 = doc.add_table(rows=5, cols=5)
    t2.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t2)
    make_row_header(t2.rows[0])
    prevent_row_split(t2.rows[0])

    t2_headers = ["Feature", "Sepal Length", "Sepal Width", "Petal Length", "Petal Width"]
    for i, h in enumerate(t2_headers):
        c = t2.cell(0, i)
        c.text = h
        set_cell_background(c, "1E293B")
        c.paragraphs[0].runs[0].font.name = 'Times New Roman'
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.size = Pt(9.5)
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)

    t2_data = [
        ["Sepal Length (cm)", "1.0000", "-0.1176", "+0.8718", "+0.8179"],
        ["Sepal Width (cm)", "-0.1176", "1.0000", "-0.4284", "-0.3661"],
        ["Petal Length (cm)", "+0.8718", "-0.4284", "1.0000", "+0.9629"],
        ["Petal Width (cm)", "+0.8179", "-0.3661", "+0.9629", "1.0000"]
    ]
    for r_idx, row in enumerate(t2_data):
        r_elem = t2.rows[r_idx + 1]
        prevent_row_split(r_elem)
        for c_idx, val in enumerate(row):
            c = t2.cell(r_idx + 1, c_idx)
            c.text = val
            c.paragraphs[0].runs[0].font.name = 'Times New Roman'
            c.paragraphs[0].runs[0].font.size = Pt(9.5)
            c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0, 0, 0)
            if c_idx > 0:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT
            if r_idx % 2 == 1:
                set_cell_background(c, "F8FAFC")
            set_cell_margins(c, top=80, bottom=80, left=120, right=120)

    add_p("")
    add_p(
        "These correlations have direct implications for classification geometry. In two-dimensional projections of Petal Length versus Petal Width, Iris setosa forms a distinct, linearly separable cluster, completely isolated from the other species by an unmistakable gap (petal lengths < 2.0 cm and petal widths < 0.8 cm). Conversely, Iris versicolor and Iris virginica show partial proximity and slight manifold overlap in their sepal dimensions, meaning models must identify nuanced, non-linear decision boundaries to separate them accurately."
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 3: MACHINE LEARNING METHODOLOGY & ALGORITHMS
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 3: Machine Learning Methodology and Algorithms", style='Heading 1')

    doc.add_paragraph("3.1 Supervised Learning Pipeline Architecture", style='Heading 2')
    add_p(
        "The machine learning engine is built using Python 3.12 and Scikit-Learn. The system supports five core supervised classification algorithms, exposing key hyperparameters through the web interface so users can observe how tuning choices influence model behavior and boundary formation."
    )

    doc.add_paragraph("3.2 Preprocessing and Data Leakage Prevention", style='Heading 2')
    add_p(
        "A common flaw in academic machine learning implementations is data leakage, which occurs when preprocessing transformations (such as feature scaling) are computed across the entire dataset prior to splitting. In the Iris Intelligence Lab pipeline, strict data partitioning is enforced before any transformation takes place:"
    )
    add_bullet("The full dataset (N=150) is partitioned into a training subset (80%, N=120) and an independent holdout test subset (20%, N=30) using stratified sampling to ensure equal class proportions.", "1. Stratified Partitioning: ")
    add_bullet("For distance-sensitive algorithms, a standard normalizer (StandardScaler) fits its empirical mean and standard deviation exclusively on the training matrix X_train.", "2. Isolated Scaling: ")
    add_bullet("The fitted scaler then transforms the holdout matrix X_test and all subsequent real-time user inference requests, ensuring that test evaluations remain genuinely unbiased.", "3. Unbiased Transformation: ")

    doc.add_paragraph("3.3 Algorithm Implementations and Mathematical Foundations", style='Heading 2')

    doc.add_paragraph("3.3.1 K-Nearest Neighbors (KNN)", style='Heading 3')
    add_p(
        "KNN is an instance-based, non-parametric classifier. Given an unlabelled query point x, the algorithm computes distance to all training points and assigns the majority class among the K nearest neighbors. Using the standard Euclidean distance metric:"
    )
    add_formula("d(x, x') = sqrt( sum_{i=1}^n (x_i - x'_i)^2 )")
    add_p(
        "Users can configure K (1 to 20), neighbor weighting ('uniform' vs. 'distance' inverse-distance weighting), and distance metrics (Euclidean, Manhattan, and Minkowski). Because distance computations are sensitive to feature magnitude, feature standardization is mandatory for KNN."
    )

    doc.add_paragraph("3.3.2 Decision Tree Classifier (CART)", style='Heading 3')
    add_p(
        "The Decision Tree uses the Classification and Regression Tree (CART) framework, recursively partitioning feature space along orthogonal axes to maximize node purity. The primary splitting criterion is the Gini Impurity index:"
    )
    add_formula("I_G(p) = 1 - sum_{k=1}^K (p_k)^2")
    add_p(
        "where p_k represents the proportion of samples belonging to class k at a given node. Configurable parameters include maximum tree depth (max_depth) and the minimum samples required to split an internal node (min_samples_split). While decision trees are highly interpretable and invariant to monotonic feature scaling, unpruned trees can easily overfit local sample noise."
    )

    doc.add_paragraph("3.3.3 Random Forest Classifier", style='Heading 3')
    add_p(
        "Random Forest is an ensemble meta-estimator that constructs B randomized decision trees using bootstrap aggregating (bagging) and random subspace feature selection. At each split, only a random subset of m features (typically sqrt(p)) is evaluated. Final class predictions represent the plurality vote across all individual trees. Configurable parameters include ensemble size (n_estimators, range 10 to 500) and tree depth. The ensemble provides intrinsic Mean Decrease in Impurity (MDI) feature importances and shows strong resistance to single-tree variance."
    )

    doc.add_paragraph("3.3.4 Support Vector Machine (SVM)", style='Heading 3')
    add_p(
        "The Support Vector Classifier identifies the optimal hyperplane that maximizes the geometric margin between classes in high-dimensional feature space. To separate Iris versicolor and Iris virginica along non-linear boundaries, the Radial Basis Function (RBF) kernel is applied:"
    )
    add_formula("K(x, x') = exp( -gamma * ||x - x'||^2 )")
    add_p(
        "Hyperparameters include the regularization parameter C (which governs the tradeoff between maximizing margin width and penalizing classification errors) and gamma. Platt scaling (probability=True) is fitted via internal cross-validation to produce calibrated posterior class probabilities."
    )

    doc.add_paragraph("3.3.5 Multinomial Logistic Regression", style='Heading 3')
    add_p(
        "Despite its name, Logistic Regression is a linear classification model. For three-class classification, it employs the multinomial softmax function, modeling conditional probabilities through parameterized linear equations:"
    )
    add_formula("P(Y = k | X = x) = exp( beta_k^T x ) / sum_{j=1}^K exp( beta_j^T x )")
    add_p(
        "Parameters are optimized using the Limited-memory BFGS (L-BFGS) quasi-Newton solver with L2 weight regularization. Standardized feature scaling is essential to ensure well-conditioned gradient convergence across all dimensions."
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 4: EMPIRICAL EVALUATION & PERFORMANCE ANALYSIS
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 4: Empirical Evaluation and Performance Analysis", style='Heading 1')

    doc.add_paragraph("4.1 Evaluation Protocol and Cross-Validation Framework", style='Heading 2')
    add_p(
        "To evaluate model generalization fairly, the pipeline employs a dual validation strategy: holdout testing and stratified K-fold cross-validation. The holdout test set consists of 30 samples (10 of each species) reserved strictly for post-training assessment. In addition, 5-fold cross-validation is performed across the entire dataset. In each fold, 120 samples train the model and 30 validate it, rotating until every sample has served as an out-of-sample test case."
    )

    doc.add_paragraph("4.2 Mathematical Metric Definitions", style='Heading 2')
    add_p("Model performance is evaluated across four core statistical metrics, computed with class-weighted support:")
    add_bullet("The proportion of total correct classifications: Accuracy = (TP + TN) / (TP + TN + FP + FN).", "Accuracy: ")
    add_bullet("Precision = TP / (TP + FP). Reflects the model's ability to avoid labeling a negative sample as positive.", "Weighted Precision: ")
    add_bullet("Recall = TP / (TP + FN). Reflects sensitivity, or the model's ability to find all positive samples.", "Weighted Recall: ")
    add_bullet("The harmonic mean of precision and recall: F1 = 2 * (Precision * Recall) / (Precision + Recall).", "Weighted F1-Score: ")

    doc.add_paragraph("4.3 Comparative Leaderboard and Empirical Findings", style='Heading 2')
    add_p(
        "Table 3 presents the empirical results obtained from executing all five algorithms under identical training and testing splits (random seed = 42, 80/20 stratified split, 5-fold cross-validation)."
    )

    add_caption("Table 3: Comprehensive Multi-Algorithm Empirical Performance Leaderboard")

    t3 = doc.add_table(rows=6, cols=7)
    t3.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t3)
    make_row_header(t3.rows[0])
    prevent_row_split(t3.rows[0])

    t3_headers = ["Algorithm", "Accuracy", "Precision", "Recall", "F1-Score", "CV Mean (k=5)", "Train Time"]
    for i, h in enumerate(t3_headers):
        c = t3.cell(0, i)
        c.text = h
        set_cell_background(c, "1E293B")
        c.paragraphs[0].runs[0].font.name = 'Times New Roman'
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.size = Pt(9.5)
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)

    t3_data = [
        ["Decision Tree", "0.9667", "0.9688", "0.9667", "0.9666", "0.9667 ± 0.033", "0.0019 s"],
        ["Support Vector Machine", "0.9667", "0.9688", "0.9667", "0.9666", "0.9667 ± 0.021", "0.0041 s"],
        ["K-Nearest Neighbors", "0.9333", "0.9389", "0.9333", "0.9327", "0.9600 ± 0.025", "0.0022 s"],
        ["Random Forest", "0.9333", "0.9389", "0.9333", "0.9333", "0.9533 ± 0.034", "0.3318 s"],
        ["Logistic Regression", "0.9333", "0.9389", "0.9333", "0.9333", "0.9600 ± 0.025", "0.0138 s"]
    ]
    for r_idx, row in enumerate(t3_data):
        r_elem = t3.rows[r_idx + 1]
        prevent_row_split(r_elem)
        for c_idx, val in enumerate(row):
            c = t3.cell(r_idx + 1, c_idx)
            c.text = val
            c.paragraphs[0].runs[0].font.name = 'Times New Roman'
            c.paragraphs[0].runs[0].font.size = Pt(9.5)
            c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0, 0, 0)
            if c_idx in [1, 2, 3, 4, 6]:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT
            elif c_idx == 5:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            if r_idx < 2:
                set_cell_background(c, "F1F5F9")
            elif r_idx % 2 == 1:
                set_cell_background(c, "F8FAFC")
            set_cell_margins(c, top=80, bottom=80, left=120, right=120)

    add_p("")
    doc.add_paragraph("4.4 Confusion Matrix Diagnostics", style='Heading 2')
    add_p(
        "Analyzing the 3 × 3 confusion matrix provides concrete insights into where classification errors occur. Across all models, Iris setosa achieves perfect classification: 10 out of 10 test samples are correctly identified, with zero false positives and zero false negatives. The minor accuracy differences observed across models occur exclusively at the interface between Iris versicolor and Iris virginica. Table 4 illustrates the confusion matrix for the optimal Support Vector Machine model on the 30-sample holdout test partition."
    )

    add_caption("Table 4: 3 × 3 Normalized Confusion Matrix for Optimal Classification Model")

    t4 = doc.add_table(rows=4, cols=4)
    t4.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t4)
    make_row_header(t4.rows[0])
    prevent_row_split(t4.rows[0])

    t4_headers = ["Actual Class", "Pred: Setosa", "Pred: Versicolor", "Pred: Virginica"]
    for i, h in enumerate(t4_headers):
        c = t4.cell(0, i)
        c.text = h
        set_cell_background(c, "1E293B")
        c.paragraphs[0].runs[0].font.name = 'Times New Roman'
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.size = Pt(9.5)
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)

    t4_data = [
        ["Iris setosa", "10 (100%)", "0 (0%)", "0 (0%)"],
        ["Iris versicolor", "0 (0%)", "10 (100%)", "0 (0%)"],
        ["Iris virginica", "0 (0%)", "1 (10%)", "9 (90%)"]
    ]
    for r_idx, row in enumerate(t4_data):
        r_elem = t4.rows[r_idx + 1]
        prevent_row_split(r_elem)
        for c_idx, val in enumerate(row):
            c = t4.cell(r_idx + 1, c_idx)
            c.text = val
            c.paragraphs[0].runs[0].font.name = 'Times New Roman'
            c.paragraphs[0].runs[0].font.size = Pt(9.5)
            c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0, 0, 0)
            if c_idx > 0:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.RIGHT
                if (r_idx == 0 and c_idx == 1) or (r_idx == 1 and c_idx == 2) or (r_idx == 2 and c_idx == 3):
                    set_cell_background(c, "F1F5F9")
            set_cell_margins(c, top=80, bottom=80, left=120, right=120)

    add_p("")
    add_p(
        "As Table 4 indicates, the single error made by the SVM model was a Virginica specimen classified as Versicolor. Examining this sample's raw measurements reveals an unusually small petal length of 5.1 cm and petal width of 1.6 cm—values that fall right on the boundary between typical Versicolor and Virginica distributions. This confirms that model performance reflects authentic biological overlap rather than algorithmic failure."
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 5: PREDICTION ENGINE & MODEL EXPLAINABILITY (XAI)
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 5: Prediction Engine and Model Explainability", style='Heading 1')

    doc.add_paragraph("5.1 Real-Time Inference Pipeline", style='Heading 2')
    add_p(
        "The web application features an interactive inference engine that generates predictions within milliseconds. When a user submits floral measurements through the interface, the request moves through four coordinated stages:"
    )
    add_bullet("The incoming JSON payload is validated using Pydantic v2 schemas to ensure dimensions fall within realistic biological limits (0.1 cm to 10.0 cm).", "1. Input Validation: ")
    add_bullet("If the selected model is distance-dependent (KNN, SVM, or Logistic Regression), the input vector is transformed using the pre-fitted StandardScaler parameters.", "2. Feature Normalization: ")
    add_bullet("The active model executes inference, outputting a predicted class index alongside posterior probability distributions for all three species.", "3. Model Execution: ")
    add_bullet("An explainability module assesses feature values against empirical species centroids, generating a natural-language summary that explains why the model chose that specific class.", "4. Explanation Synthesis: ")

    doc.add_paragraph("5.2 Calibrated Posterior Probabilities vs. Decision Confidence", style='Heading 2')
    add_p(
        "A critical UX and technical consideration in AI design is distinguishing model confidence from guaranteed accuracy. In the Iris Intelligence Lab interface, the highest posterior class probability is displayed as a confidence percentage alongside a clear educational disclaimer. Users are advised that a 98% confidence score simply indicates that the input point falls deep within a class's learned decision basin; it does not guarantee infallible biological ground truth, particularly if the specimen possesses an unusual growth anomaly."
    )

    doc.add_paragraph("5.3 Centroid-Based Feature Deviation Explanations", style='Heading 2')
    add_p(
        "To provide transparency into model decisions, the backend dynamically compares input features against the empirical means of the predicted species and the overall dataset. For example, when a user tests a canonical Iris virginica specimen (Sepal Length: 6.6 cm, Sepal Width: 3.0 cm, Petal Length: 5.5 cm, Petal Width: 2.0 cm), the system produces the following explanation:"
    )
    add_bullet("Petal width (2.0 cm) aligns very closely with the empirical Virginica mean of 2.03 cm, while resting well above the Versicolor maximum threshold of 1.8 cm.", "Primary Anchor Feature: ")
    add_bullet("Petal length (5.5 cm) matches the Virginica average of 5.55 cm, providing strong secondary confirmation.", "Secondary Separator Feature: ")
    add_bullet("Feature importance analysis confirms that petal dimensions account for over 85% of total predictive power across tree-based models.", "Global Feature Influence: ")

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 6: FULL-STACK SOFTWARE ARCHITECTURE & UI/UX DESIGN
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 6: Full-Stack Software Architecture and UI/UX Design", style='Heading 1')

    doc.add_paragraph("6.1 Multi-Tier System Architecture", style='Heading 2')
    add_p(
        "The platform follows a decoupled, three-tier software architecture designed for clarity, modularity, and maintainability:"
    )
    add_bullet("Built with Python 3.12, FastAPI, Uvicorn, Scikit-Learn, Pandas, and NumPy. Exposes strongly typed, CORS-enabled REST endpoints for data ingestion, model training, and real-time prediction.", "1. Computational Machine Learning Backend: ")
    add_bullet("Built with React 19, TypeScript, Vite, Tailwind CSS, Recharts, and Lucide React. Delivers an interactive single-page application with responsive state management.", "2. Reactive Client Layer: ")
    add_bullet("Communicates over asynchronous JSON REST contracts. In development, Vite's reverse proxy forwards /api requests to port 8000; in production, Vercel routes them directly to serverless functions.", "3. API and Data Transfer Layer: ")

    doc.add_paragraph("6.2 Dark Laboratory UI/UX Design System", style='Heading 2')
    add_p(
        "The user interface is designed with a focused 'Dark Laboratory' visual aesthetic, balancing professional ergonomics with scientific clarity. Key design choices include:"
    )
    add_bullet("Deep navy and charcoal background tones (#0a0e1a and #111827) paired with semi-transparent card containers (#1a1f35 at 90% opacity with backdrop-blur styling) to minimize eye fatigue during extended analysis.", "Color Palette: ")
    add_bullet("Electric Blue (#3b82f6) and Violet (#8b5cf6) provide focal emphasis, while Emerald (#10b981) marks success states and Amber (#f59e0b) indicates in-progress training.", "Accent Gradients: ")
    add_bullet("Consistent color assignments identify species across all charts: Blue for Setosa, Violet for Versicolor, and Emerald for Virginica.", "Taxonomic Color Encoding: ")
    add_bullet("Recharts components feature custom dark tooltips, synchronized gridlines, and responsive container bounds that adapt smoothly to both desktop and tablet screens.", "Responsive Charting: ")

    doc.add_paragraph("6.3 Application Navigation Structure", style='Heading 2')
    add_p("The interface provides eight distinct views accessible from a persistent sidebar navigation menu:")
    add_bullet("High-level metrics, dataset dimensions, species balance, currently selected model, and quick-action shortcuts.", "1. Dashboard Overview: ")
    add_bullet("Searchable, paginated table of all 150 records with quality audit indicators and a one-click CSV export button.", "2. Dataset Explorer: ")
    add_bullet("Interactive bivariate scatter plots, feature distribution histograms binned by species, and an interactive Pearson correlation heatmap.", "3. Data Visualization Lab: ")
    add_bullet("Hyperparameter tuning controls, train/test split sliders, random seed inputs, and real-time model training execution.", "4. Model Training: ")
    add_bullet("Interactive confusion matrix heatmap, classification report tables, cross-validation variance cards, and multi-model benchmark charts.", "5. Model Evaluation: ")
    add_bullet("Dual-control input sliders and numeric fields, canonical flower preset triggers, posterior probability bars, and natural-language explanations.", "6. Flower Prediction: ")
    add_bullet("In-depth breakdown of how each algorithm works, strengths and limitations, global feature importance charts, and core machine learning concepts.", "7. Model Explainability: ")
    add_bullet("Historical botanical background, Ronald Fisher's 1936 study context, complete technology stack overview, and architecture summaries.", "8. About the Platform: ")

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 7: CLOUD DEVOPS & VERCEL SERVERLESS DEPLOYMENT
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 7: Cloud DevOps and Vercel Serverless Deployment", style='Heading 1')

    doc.add_paragraph("7.1 The Monorepo Deployment Challenge", style='Heading 2')
    add_p(
        "During early cloud testing, maintaining separate top-level frontend/ and backend/ directories created deployment friction on serverless platforms like Vercel. Because Vercel inspects root files to determine project type, a nested directory structure triggered a 'Multiple applications detected' prompt. This required users to import frontend and backend as separate projects, leading to disjointed domains, complex environment variable management, and cross-origin resource sharing (CORS) complications."
    )

    doc.add_paragraph("7.2 Single-Root Unified Architecture", style='Heading 2')
    add_p(
        "To provide a seamless, one-click deployment experience, the project structure was refactored into a unified, single-root architecture:"
    )
    add_bullet("package.json, vite.config.ts, index.html, and src/ were moved directly to the project root. Vercel instantly identifies the project as a standard Vite application.", "1. Root Frontend Configuration: ")
    add_bullet("The Python backend was organized into an api/ directory containing index.py, data_handler.py, ml_engine.py, and a tailored requirements.txt. Vercel automatically deploys Python files in this folder as Serverless Functions.", "2. Serverless API Directory: ")
    add_bullet("A root vercel.json file directs all /api/(.*) requests to api/index.py, while serving static frontend assets from dist/.", "3. Declarative Route Rewriting: ")
    add_bullet("Custom Starlette middleware in index.py transparently handles both prefixed (/api/...) and stripped (/...) path invocations across serverless execution environments.", "4. Path Normalization Middleware: ")
    add_p(
        "As a result of this unification, the entire platform deploys from a single GitHub repository with zero manual configuration, hosting the frontend UI and the Python ML backend under a single, unified HTTPS domain."
    )

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 8: DISCUSSION, LIMITATIONS & FUTURE WORK
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 8: Discussion, Limitations, and Future Work", style='Heading 1')

    doc.add_paragraph("8.1 Discussion of Findings", style='Heading 2')
    add_p(
        "The empirical findings demonstrate that classic statistical and machine learning models are exceptionally well-suited for low-dimensional, structured tabular data. With accuracies exceeding 93% across all models and reaching 96.67% on Decision Trees and Support Vector Machines, the results confirm that complex deep neural networks are unnecessary for compact, well-structured datasets like Iris. Simple, interpretable models not only compute faster but also provide superior transparency for pedagogical and exploratory purposes."
    )

    doc.add_paragraph("8.2 Technical Limitations", style='Heading 2')
    add_p("A rigorous academic analysis requires identifying the platform's current technical boundaries:")
    add_bullet("The Iris dataset comprises only 150 instances. While excellent for educational demonstrations, findings cannot be directly extrapolated to complex, high-dimensional datasets with thousands of noisy features.", "1. Dataset Scale: ")
    add_bullet("In serverless cloud execution, Python serverless instances may experience an initial 'cold start' delay (typically 1.5 to 2.5 seconds) while downloading dependencies and initializing Scikit-Learn libraries.", "2. Serverless Cold Starts: ")
    add_bullet("Because serverless containers are stateless and ephemeral, in-memory model instances reset across distinct serverless invocations. The architecture mitigates this by caching standard model configurations while supporting on-demand retraining per request.", "3. Ephemeral Serverless State: ")
    add_bullet("While UI input sliders restrict values to plausible biological ranges, direct API requests with extreme outlier values (e.g., petal length = 30 cm) are evaluated by the linear boundaries without novelty detection warnings.", "4. Out-of-Distribution Handling: ")

    doc.add_paragraph("8.3 Planned Future Enhancements", style='Heading 2')
    add_bullet("Compile trained Scikit-Learn models to ONNX format and run inference entirely inside the browser using ONNX Runtime Web or Pyodide, eliminating backend round-trips entirely.", "1. Client-Side Inference via ONNX: ")
    add_bullet("Incorporate Multi-Layer Perceptrons (MLPs) alongside interactive visualizations of neuron weights and layer activations.", "2. Neural Network Architectures: ")
    add_bullet("Implement interactive 3D PCA (Principal Component Analysis) and t-SNE scatter plots using Three.js / WebGL to explore high-dimensional separability visually.", "3. Dimensionality Reduction Views: ")
    add_bullet("Add novelty detection models (such as Isolation Forests) to flag and explain anomalous or out-of-distribution user measurements automatically.", "4. Automated Outlier Detection: ")

    doc.add_page_break()

    # -------------------------------------------------------------
    # CHAPTER 9: CONCLUSION & REFERENCES
    # -------------------------------------------------------------
    doc.add_paragraph("Chapter 9: Conclusion", style='Heading 1')
    add_p(
        "The Iris Intelligence Lab demonstrates that production-grade machine learning systems can be built with rigorous data science principles, clean full-stack software architecture, and intuitive user experiences. By taking the iconic Iris dataset out of static notebooks and implementing it within a reactive web application, the platform illustrates the complete machine learning lifecycle: data ingestion, automated quality auditing, interactive visualization, model training, cross-validation benchmarking, low-latency prediction, and explainable AI."
    )
    add_p(
        "Through careful algorithmic comparison, empirical evaluation, and modern serverless deployment on Vercel, this project provides a solid foundation for students, educators, and data science professionals seeking to bridge the gap between theoretical machine learning and practical, web-based deployment."
    )

    doc.add_paragraph("References", style='Heading 1')
    refs = [
        "Anderson, E. (1935). 'The irises of the Gaspé Peninsula.' Bulletin of the American Iris Society, 59, 2–5.",
        "Breiman, L. (2001). 'Random Forests.' Machine Learning, 45(1), 5–32.",
        "Cortes, C., & Vapnik, V. (1995). 'Support-Vector Networks.' Machine Learning, 20(3), 273–297.",
        "Fisher, R. A. (1936). 'The use of multiple measurements in taxonomic problems.' Annals of Eugenics, 7(2), 179–188.",
        "Hastie, T., Tibshirani, R., & Friedman, J. (2009). The Elements of Statistical Learning: Data Mining, Inference, and Prediction (2nd ed.). Springer.",
        "Pedregosa, F., et al. (2011). 'Scikit-learn: Machine Learning in Python.' Journal of Machine Learning Research, 12, 2825–2830.",
        "Ramirez, S. (2020). FastAPI: Modern, High-Performance Web Framework for Building APIs with Python. https://fastapi.tiangolo.com/",
        "Vercel Inc. (2024). Serverless Functions with Python Documentation. https://vercel.com/docs/functions/runtimes/python"
    ]
    for r_item in refs:
        p_ref = doc.add_paragraph()
        p_ref.paragraph_format.first_line_indent = Inches(-0.35)
        p_ref.paragraph_format.left_indent = Inches(0.35)
        p_ref.paragraph_format.space_after = Pt(6)
        p_ref.paragraph_format.line_spacing = 1.3
        p_ref.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        r = p_ref.add_run(r_item)
        r.font.name = 'Times New Roman'
        r.font.size = Pt(11)
        r.font.color.rgb = RGBColor(0, 0, 0)

    doc.add_page_break()

    # -------------------------------------------------------------
    # APPENDICES
    # -------------------------------------------------------------
    doc.add_paragraph("Appendix A: Comprehensive REST API Specifications", style='Heading 1')
    add_p(
        "Table 5 documents the complete RESTful JSON interface exposed by the backend and serverless API endpoints."
    )

    add_caption("Table 5: Complete RESTful API Route Specifications and Contract Schemas")

    t5 = doc.add_table(rows=8, cols=4)
    t5.alignment = WD_TABLE_ALIGNMENT.CENTER
    set_table_borders(t5)
    make_row_header(t5.rows[0])
    prevent_row_split(t5.rows[0])

    t5_headers = ["Endpoint Route", "HTTP", "Parameters / Payload", "Functional Responsibility"]
    for i, h in enumerate(t5_headers):
        c = t5.cell(0, i)
        c.text = h
        set_cell_background(c, "1E293B")
        c.paragraphs[0].runs[0].font.name = 'Times New Roman'
        c.paragraphs[0].runs[0].font.bold = True
        c.paragraphs[0].runs[0].font.size = Pt(9.5)
        c.paragraphs[0].runs[0].font.color.rgb = RGBColor(255, 255, 255)
        c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
        set_cell_margins(c, top=100, bottom=100, left=120, right=120)

    t5_data = [
        ["/api/health", "GET", "None", "Health check endpoint returning system status and application metadata."],
        ["/api/dataset/info", "GET", "None", "Returns dataset dimensions, column labels, class balances, and data types."],
        ["/api/dataset/records", "GET", "page (int), page_size (int), search (str)", "Returns paginated, searchable rows of the authentic Iris dataset."],
        ["/api/dataset/statistics", "GET", "None", "Computes parametric and quartile statistics for all four continuous features."],
        ["/api/dataset/correlation", "GET", "None", "Calculates the dynamic 4 × 4 Pearson correlation matrix."],
        ["/api/models/train", "POST", "algorithm, params, test_size, random_state, cv_folds", "Fits model, computes 5-fold CV, confusion matrix, and classification report."],
        ["/api/models/predict", "POST", "algorithm, sepal_length, sepal_width, petal_length, petal_width", "Executes real-time inference, returning predicted species, probabilities, and XAI reasoning."]
    ]
    for r_idx, row in enumerate(t5_data):
        r_elem = t5.rows[r_idx + 1]
        prevent_row_split(r_elem)
        for c_idx, val in enumerate(row):
            c = t5.cell(r_idx + 1, c_idx)
            c.text = val
            c.paragraphs[0].runs[0].font.name = 'Times New Roman'
            c.paragraphs[0].runs[0].font.size = Pt(9.5)
            c.paragraphs[0].runs[0].font.color.rgb = RGBColor(0, 0, 0)
            if c_idx == 1:
                c.paragraphs[0].alignment = WD_ALIGN_PARAGRAPH.CENTER
            if r_idx % 2 == 1:
                set_cell_background(c, "F8FAFC")
            set_cell_margins(c, top=80, bottom=80, left=120, right=120)

    add_p("")
    doc.add_paragraph("Appendix B: Operational Verification Checklist", style='Heading 1')
    add_p("The following checklist confirms verification across all major system components:")
    add_bullet("Authentic dataset loaded from Scikit-Learn (150 observations, 4 continuous features, 3 species, zero synthetic fabrication).", "1. Dataset Loading: ")
    add_bullet("Data auditor verified 0 missing values and preserved 1 authentic duplicate biological observation.", "2. Data Quality Audit: ")
    add_bullet("All 5 algorithms (KNN, Decision Tree, Random Forest, SVM, Logistic Regression) successfully trained with verified empirical execution.", "3. Algorithmic Fitting: ")
    add_bullet("Evaluation metrics, confusion matrices, and 5-fold cross-validation scores computed dynamically on real holdout splits.", "4. Metrics Generation: ")
    add_bullet("Real-time inference tested with calibrated probability outputs and centroid-based feature deviation explanations.", "5. Interactive Inference: ")
    add_bullet("Client compiles cleanly with zero TypeScript errors under strict type checking ('tsc -b && vite build').", "6. Frontend Compilation: ")
    add_bullet("Consolidated repository deployed to Vercel with automated serverless Python function routing.", "7. Cloud Deployment: ")

    # Save Document
    output_path = r"d:\Project 1\IRIS_INTELLIGENCE_LAB_TECHNICAL_REPORT.docx"
    doc.save(output_path)
    print(f"Academic Report successfully formatted and saved to: {output_path}")

    # Calculate word count
    words_para = sum(len(p.text.split()) for p in doc.paragraphs)
    words_tbl = sum(len(c.text.split()) for t in doc.tables for r in t.rows for c in r.cells)
    total_words = words_para + words_tbl
    print(f"Total Academic Word Count: {total_words} words.")

if __name__ == '__main__':
    build_academic_document()
