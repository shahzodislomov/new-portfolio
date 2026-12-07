from pathlib import Path
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor

OUT = Path('/home/ubuntu/motionlab/exports')
OUT.mkdir(parents=True, exist_ok=True)

ORANGE = RGBColor(0x00, 0x00, 0x00)
INK = RGBColor(0x00, 0x00, 0x00)
MUTED = RGBColor(0x00, 0x00, 0x00)
LINE = '000000'


def set_cell_shading(cell, fill):
    tcPr = cell._tc.get_or_add_tcPr()
    shd = tcPr.find(qn('w:shd'))
    if shd is None:
        shd = OxmlElement('w:shd')
        tcPr.append(shd)
    shd.set(qn('w:fill'), fill)


def set_cell_border(cell, **kwargs):
    tc = cell._tc
    tcPr = tc.get_or_add_tcPr()
    tcBorders = tcPr.first_child_found_in('w:tcBorders')
    if tcBorders is None:
        tcBorders = OxmlElement('w:tcBorders')
        tcPr.append(tcBorders)
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        if edge in kwargs:
            tag = 'w:{}'.format(edge)
            element = tcBorders.find(qn(tag))
            if element is None:
                element = OxmlElement(tag)
                tcBorders.append(element)
            for key in ['val', 'sz', 'space', 'color']:
                if key in kwargs[edge]:
                    element.set(qn('w:{}'.format(key)), str(kwargs[edge][key]))


def add_page_number(paragraph):
    run = paragraph.add_run()
    fldChar1 = OxmlElement('w:fldChar')
    fldChar1.set(qn('w:fldCharType'), 'begin')
    instrText = OxmlElement('w:instrText')
    instrText.set(qn('xml:space'), 'preserve')
    instrText.text = ' PAGE '
    fldChar2 = OxmlElement('w:fldChar')
    fldChar2.set(qn('w:fldCharType'), 'end')
    run._r.append(fldChar1)
    run._r.append(instrText)
    run._r.append(fldChar2)
    return run


def add_hyperlink(paragraph, text, url):
    part = paragraph.part
    r_id = part.relate_to(url, 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink', is_external=True)
    hyperlink = OxmlElement('w:hyperlink')
    hyperlink.set(qn('r:id'), r_id)
    new_run = OxmlElement('w:r')
    rPr = OxmlElement('w:rPr')
    color = OxmlElement('w:color')
    color.set(qn('w:val'), '000000')
    rPr.append(color)
    underline = OxmlElement('w:u')
    underline.set(qn('w:val'), 'single')
    rPr.append(underline)
    new_run.append(rPr)
    t = OxmlElement('w:t')
    t.text = text
    new_run.append(t)
    hyperlink.append(new_run)
    paragraph._p.append(hyperlink)


def set_run(run, size=9.5, bold=False, color=INK, font='Aptos'):
    run.font.name = font
    run._element.rPr.rFonts.set(qn('w:eastAsia'), font)
    run.font.size = Pt(size)
    run.bold = bold
    run.font.color.rgb = color


def add_text(paragraph, text, size=9.5, bold=False, color=INK, font='Aptos'):
    run = paragraph.add_run(text)
    set_run(run, size, bold, color, font)
    return run


def set_spacing(paragraph, before=0, after=0, line=1.0):
    fmt = paragraph.paragraph_format
    fmt.space_before = Pt(before)
    fmt.space_after = Pt(after)
    fmt.line_spacing = line


def add_title(doc, title, subtitle):
    table = doc.add_table(rows=1, cols=2)
    table.autofit = False
    table.columns[0].width = Inches(4.9)
    table.columns[1].width = Inches(2.1)
    left, right = table.rows[0].cells
    left.width = Inches(4.9)
    right.width = Inches(2.1)
    left.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    right.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    for cell in (left, right):
        set_cell_border(cell, top={'val':'nil'}, left={'val':'nil'}, bottom={'val':'nil'}, right={'val':'nil'})
    p = left.paragraphs[0]
    set_spacing(p, after=2)
    add_text(p, 'SHAHZOD ISLOMOV', size=23, bold=True, color=INK)
    p = left.add_paragraph()
    set_spacing(p, after=0)
    add_text(p, subtitle.upper(), size=9, bold=True, color=ORANGE, font='Aptos')
    p = right.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=2)
    add_text(p, 'TASHKENT, UZBEKISTAN', size=7.5, bold=True, color=MUTED, font='Aptos')
    p = right.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=0)
    add_text(p, 'shahzodislomov39@gmail.com', size=7.5, color=MUTED)
    p = right.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=0)
    add_text(p, '+998 97 034 77 73', size=7.5, color=MUTED)
    p = right.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=0)
    add_hyperlink(p, 'linkedin.com/in/shahzodislomov', 'https://linkedin.com/in/shahzodislomov')
    p = right.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=0)
    add_hyperlink(p, 'github.com/shahzodislomov', 'https://github.com/shahzodislomov')
    p = right.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=0)
    add_hyperlink(p, 'Hack The Box profile', 'https://profile.hackthebox.com/profile/019c8b9e-9835-730f-a5ca-060dc75ef3b8')
    rule = doc.add_paragraph()
    set_spacing(rule, before=5, after=6)
    pPr = rule._p.get_or_add_pPr()
    pBdr = OxmlElement('w:pBdr')
    bottom = OxmlElement('w:bottom')
    bottom.set(qn('w:val'), 'single')
    bottom.set(qn('w:sz'), '9')
    bottom.set(qn('w:space'), '1')
    bottom.set(qn('w:color'), '000000')
    pBdr.append(bottom)
    pPr.append(pBdr)


def add_section_heading(doc, text):
    p = doc.add_paragraph()
    set_spacing(p, before=5, after=2)
    add_text(p, text.upper(), size=9, bold=True, color=ORANGE, font='Aptos')
    return p


def add_body(doc, text, size=9.3, after=4, color=INK):
    p = doc.add_paragraph()
    set_spacing(p, after=min(after, 3), line=1.06)
    add_text(p, text, size=size, color=color)
    return p


def add_bullet(doc, text, after=1):
    p = doc.add_paragraph(style='List Bullet')
    p.paragraph_format.left_indent = Inches(.17)
    p.paragraph_format.first_line_indent = Inches(-.13)
    set_spacing(p, after=after, line=1.02)
    add_text(p, text, size=8.7)
    return p


def add_role(doc, role, org, dates, location, bullets):
    table = doc.add_table(rows=1, cols=2)
    table.autofit = False
    table.columns[0].width = Inches(5.35)
    table.columns[1].width = Inches(1.65)
    left, right = table.rows[0].cells
    left.width = Inches(5.35)
    right.width = Inches(1.65)
    for cell in (left, right):
        set_cell_border(cell, top={'val':'nil'}, left={'val':'nil'}, bottom={'val':'nil'}, right={'val':'nil'})
    p = left.paragraphs[0]
    set_spacing(p, after=1)
    add_text(p, role, size=10.5, bold=True)
    add_text(p, '  —  ' + org, size=10.5, color=MUTED)
    p = right.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(p, after=1)
    add_text(p, dates, size=8.2, bold=True, color=ORANGE, font='Aptos')
    p = left.add_paragraph()
    set_spacing(p, after=3)
    add_text(p, location, size=8, color=MUTED)
    for bullet in bullets:
        add_bullet(doc, bullet, after=1)


def add_skill_line(doc, label, content):
    p = doc.add_paragraph()
    set_spacing(p, after=2, line=1.05)
    add_text(p, label + '  ', size=8.8, bold=True, color=INK)
    add_text(p, content, size=8.8, color=MUTED)
    return p


def add_project(doc, name, description, stack, url):
    p = doc.add_paragraph()
    set_spacing(p, after=1)
    add_text(p, name + '  ', size=9.5, bold=True)
    add_text(p, '· ' + stack, size=8.2, color=ORANGE, font='Aptos')
    add_text(p, '  |  ', size=8.2, color=MUTED, font='Aptos')
    add_hyperlink(p, 'View project', url)
    p = doc.add_paragraph()
    set_spacing(p, after=2, line=1.02)
    add_text(p, description, size=8.7, color=MUTED)


def setup_doc(doc):
    sec = doc.sections[0]
    sec.top_margin = Inches(.25)
    sec.bottom_margin = Inches(.25)
    sec.left_margin = Inches(.55)
    sec.right_margin = Inches(.55)
    sec.header_distance = Inches(.2)
    sec.footer_distance = Inches(.2)
    styles = doc.styles
    normal = styles['Normal']
    normal.font.name = 'Aptos'
    normal._element.rPr.rFonts.set(qn('w:eastAsia'), 'Aptos')
    normal.font.size = Pt(9.3)
    normal.font.color.rgb = INK
    for style_name in ['List Bullet']:
        style = styles[style_name]
        style.font.name = 'Aptos'
        style._element.rPr.rFonts.set(qn('w:eastAsia'), 'Aptos')
        style.font.size = Pt(8.7)
        style.font.color.rgb = INK
    footer = sec.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    set_spacing(footer, before=3, after=0)
    add_text(footer, 'SHAHZOD ISLOMOV  ·  ', size=7.5, color=MUTED, font='Aptos')
    add_page_number(footer)
    for run in footer.runs:
        set_run(run, size=7.5, color=MUTED)
    return doc


def build_master():
    doc = setup_doc(Document())
    add_title(doc, 'Shahzod Islomov', 'Full-Stack Engineer · Penetration Tester')
    add_section_heading(doc, 'Profile')
    add_body(doc, 'Frontend developer and penetration tester with a software development background. I build responsive web experiences, connect them to practical APIs and data systems, and assess applications through authorized testing, OWASP-oriented review, and security-focused reporting.')
    add_section_heading(doc, 'Professional experience')
    add_role(doc, 'Full-Stack Engineer', 'TenzorSoft', '2026', 'Tashkent, Uzbekistan', [
        'Worked on enterprise projects across frontend and backend features for web applications and built reusable components.',
        'Integrated third-party APIs, collaborated with QA, maintained technical documentation, and supported Git-based CI/CD, environment configuration, and deployment workflows.',
    ])
    add_role(doc, 'Penetration Tester', 'Self-directed', '2025–Present', 'Remote / authorized targets and labs', [
        'Perform authorized web application testing and bug bounty research with a focus on application behavior, authentication, authorization, and configuration.',
        'Assess injection, authentication, authorization, and configuration flaws using OWASP Top 10 concepts; document reproduction steps, impact, and remediation guidance.',
        'Reported a P3 vulnerability through a NASA bug bounty program as one example of responsible disclosure work.',
        'Apply software development knowledge to review application logic, APIs, and source code.',
    ])
    add_role(doc, 'Penetration Testing Labs', 'Hack The Box & Offensive Security', '2025–Present', 'Hands-on training', [
        'Practice reconnaissance, enumeration, exploitation, privilege escalation, and post-exploitation across web applications, Linux, Windows, and Active Directory.',
        'Work with Burp Suite, Nmap, BloodHound, Certipy, Impacket, Wireshark, and Metasploit; write Python and Bash scripts for security testing and CTF tasks.',
    ])
    add_role(doc, 'Software Developer', 'Independent / project work', 'Earlier experience', 'Remote', [
        'Built reusable UI components, integrated third-party APIs, collaborated with QA, and maintained system specifications for web application work.',
    ])
    add_section_heading(doc, 'Selected projects')
    add_project(doc, 'ingame', 'Team-built game marketplace with catalog, checkout, admin, reviews, ratings, and wishlists.', 'Next.js · Tailwind · shadcn/ui · TypeScript', 'https://github.com/shahzodislomov/ingame')
    add_project(doc, 'EduCRM', 'Education management platform spanning courses, roles, assignments, notifications, and invoicing.', 'Next.js · Django REST · PostgreSQL · JWT', 'https://github.com/shahzodislomov/edu-crm')
    add_section_heading(doc, 'Skills')
    add_skill_line(doc, 'Languages', 'JavaScript (ES6+), TypeScript, C#, Python, Bash, HTML5, CSS3')
    add_skill_line(doc, 'Frontend', 'React.js, Next.js, Redux Toolkit, Zustand, TanStack Query, Tailwind CSS, Material UI, NextUI, responsive design, SSR, ISR, SEO')
    add_skill_line(doc, 'Backend & data', 'Node.js, Express.js, REST APIs, WebSockets, JWT authentication, RBAC, MongoDB, Mongoose, PostgreSQL, Prisma')
    add_skill_line(doc, 'Delivery & DevOps', 'Git, CI/CD, Docker, deployment workflows, environment configuration, Linux, Bash, SSR, ISR, SEO')
    add_skill_line(doc, 'Penetration testing', 'OWASP Top 10, Burp Suite, Nmap, BloodHound, Active Directory, JWT, RBAC, Python scripting, vulnerability reporting')
    add_section_heading(doc, 'Education & certifications')
    add_skill_line(doc, 'Education', 'Junior Frontend Developer training — Astrum Academy, Tashkent (2024–2025). Self-directed cybersecurity training through Hack The Box & Offensive Security (2025–Present).')
    add_skill_line(doc, 'Certifications', 'Certified Junior Cybersecurity Analyst (CJCA) · Certified Red Team Analyst (CRTA) · Certified Penetration Testing Specialist (CPTS)')
    add_skill_line(doc, 'Languages', 'English (B2–C1) · Russian · Uzbek (native)')
    return doc


def build_fullstack():
    doc = setup_doc(Document())
    add_title(doc, 'Shahzod Islomov', 'Full-Stack Developer')
    add_section_heading(doc, 'Summary')
    add_body(doc, 'Full-stack developer and penetration tester focused on responsive interfaces, dependable APIs, maintainable data flows, and authorized security testing. Strong frontend foundation in React and Next.js, with working knowledge across Node.js, Express, REST, MongoDB, PostgreSQL, Prisma, Python, CI/CD, Docker, Linux, and application security.')
    add_section_heading(doc, 'Engineering strengths')
    add_skill_line(doc, 'Build', 'React.js, Next.js, TypeScript, JavaScript, HTML5, CSS3, Redux Toolkit, Zustand, TanStack Query, Tailwind CSS')
    add_skill_line(doc, 'Connect', 'Node.js, Express.js, REST APIs, WebSockets, Next.js API routes, JWT authentication, role-based access control')
    add_skill_line(doc, 'Persist', 'MongoDB, Mongoose, PostgreSQL, Prisma, schema-oriented application data')
    add_skill_line(doc, 'Ship', 'Git, CI/CD, Docker, deployment workflows, environment configuration, SSR, ISR, SEO, Linux, Bash, DevOps')
    add_skill_line(doc, 'Extend', 'Python scripting, C#, third-party API integration')
    add_section_heading(doc, 'Experience')
    add_role(doc, 'Full-Stack Engineer', 'TenzorSoft', '2026', 'Tashkent, Uzbekistan', [
        'Worked on enterprise projects across frontend and backend features with reusable components and clear technical documentation.',
        'Integrated third-party APIs, collaborated with QA, and supported Git-based CI/CD, environment configuration, and deployment workflows for enterprise software.',
    ])
    add_role(doc, 'Software Developer', 'Independent / project work', 'Earlier experience', 'Remote', [
        'Built frontend and backend features, reusable UI components, and API-connected flows for web application work.',
        'Worked across implementation and documentation so product changes stayed understandable for the wider team.',
    ])
    add_role(doc, 'Penetration Tester', 'Self-directed', '2025–Present', 'Remote / authorized targets and labs', [
        'Perform authorized web application testing and bug bounty research using OWASP-oriented review, vulnerability reporting, and hands-on labs.',
        'Reported a P3 vulnerability through a NASA bug bounty program as one example of responsible disclosure work.',
        'Write Python and Bash scripts and use Linux-based tooling to support investigation across web applications, Windows, and Active Directory.',
    ])
    add_section_heading(doc, 'Selected projects')
    add_project(doc, 'ingame', 'Team-built game marketplace with catalog browsing, cart and checkout, admin workflows, reviews, ratings, and wishlists.', 'Next.js · Tailwind · TypeScript', 'https://github.com/shahzodislomov/ingame')
    add_project(doc, 'EduCRM', 'Full education management platform spanning a Next.js frontend and Django REST backend with JWT role access.', 'Next.js · Django REST · PostgreSQL · JWT', 'https://github.com/shahzodislomov/edu-crm')
    add_project(doc, 'DELE.TO', 'Secure sharing platform built around client-side AES-256-GCM encryption, zero-knowledge URL fragment keys, and expiring shares.', 'Next.js · TypeScript · Redis · Web Crypto API', 'https://github.com/shahzodislomov/dele-to')
    add_project(doc, 'BluePeak Logistics', 'React and TypeScript logistics UI with animated interactions, forms, charts, and Three.js components.', 'React · TypeScript · Three.js', 'https://github.com/shahzodislomov/bluepeak-trucking')
    add_section_heading(doc, 'Education & additional capability')
    add_skill_line(doc, 'Education', 'Junior Frontend Developer — Astrum Academy, Tashkent (2024–2025)')
    add_skill_line(doc, 'Cybersecurity', 'Hands-on training in web applications, Linux, Windows, Active Directory, enumeration, exploitation, privilege escalation, and vulnerability reporting.')
    add_skill_line(doc, 'Certifications', 'CJCA · CRTA · CPTS')
    add_skill_line(doc, 'Languages', 'English (B2–C1) · Russian · Uzbek (native)')
    return doc


if __name__ == '__main__':
    master = build_master()
    master_path = OUT / 'Shahzod_Islomov_Master_Resume.docx'
    master.save(master_path)
    fullstack = build_fullstack()
    fullstack_path = OUT / 'Shahzod_Islomov_Full_Stack_Resume.docx'
    fullstack.save(fullstack_path)
    print(master_path)
    print(fullstack_path)
