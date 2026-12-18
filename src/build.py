"""Assemble the STREAM Apex Hub public pages from section fragments.
Run from the repo root with:  python src/build.py .
Fragments live next to this script. Newsletter and credits keep their existing <main> content, re-skinned."""
import os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SITE = sys.argv[1]

def frag(name):
    with open(os.path.join(HERE, name + ".html"), encoding="utf-8") as f:
        return f.read()

def read_site(name):
    with open(os.path.join(SITE, name), encoding="utf-8") as f:
        return f.read()

HEADER = frag("_header")
FOOTER = frag("_footer")

def page(fname, title, desc, active, main, body_class=""):
    header = HEADER
    if active:
        header = header.replace(f'data-nav="{active}" href=', f'data-nav="{active}" aria-current="page" href=')
    body_attr = f' class="{body_class}"' if body_class else ""
    html = f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  <link rel="icon" href="assets/logos/stream.png">
  <link rel="stylesheet" href="assets/css/fonts.css">
  <link rel="stylesheet" href="assets/css/stream.css">
</head>
<body{body_attr}>
{header}
  <main id="main">
{main}  </main>

{FOOTER}
  <script src="assets/js/icons.js" defer></script>
  <script src="assets/js/site.js" defer></script>
</body>
</html>
"""
    with open(os.path.join(SITE, fname), "w", encoding="utf-8", newline="\n") as f:
        f.write(html)
    print("wrote", fname, len(html) // 1024, "KB")

def head(crumb_en, crumb_ml, eyebrow_en, eyebrow_ml, h1_en, h1_ml, lede_en, lede_ml, bar=""):
    bar_cls = f" eyebrow--{bar}" if bar else ""
    return f"""    <section class="page-head net-bg">
      <div class="container">
        <ol class="breadcrumb">
          <li><a href="index.html" data-ml="ഹോം">Home</a></li>
          <li aria-current="page" data-ml="{crumb_ml}">{crumb_en}</li>
        </ol>
        <p class="eyebrow{bar_cls}" data-ml="{eyebrow_ml}">{eyebrow_en}</p>
        <h1 data-ml="{h1_ml}">{h1_en}</h1>
        <p class="lede" data-ml="{lede_ml}">{lede_en}</p>
      </div>
    </section>

"""

CTA_SCHOOL = """    <section class="section" aria-labelledby="join-title">
      <div class="container">
        <div class="cta-band on-dark">
          <div>
            <h2 id="join-title" data-ml="നിങ്ങളുടെ സ്കൂളിൽ STREAM സെന്റർ ഉണ്ടോ?">Is there a STREAM Centre in your school?</h2>
            <p data-ml="ആലപ്പുഴ, എറണാകുളം, പാലക്കാട്, കണ്ണൂർ, തൃശൂർ, മലപ്പുറം ജില്ലകളിലെ 87 ബി.ആർ.സി.കളിലാണ് ഇപ്പോൾ STREAM. പോർട്ടൽ ലോഗിൻ വിവരങ്ങൾക്ക് നിങ്ങളുടെ സ്കൂളിനെയോ ബി.ആർ.സി.യെയോ സമീപിക്കുക.">STREAM now runs at 87 BRCs across Alappuzha, Ernakulam, Palakkad, Kannur, Thrissur and Malappuram. Ask your school or BRC for your portal login.</p>
          </div>
          <a class="btn btn--primary" href="portal/login.html"><span data-ml="നിങ്ങളുടെ പോർട്ടലിൽ ലോഗിൻ ചെയ്യുക">Log in to your portal</span><i data-lucide="arrow-right" aria-hidden="true"></i></a>
        </div>
      </div>
    </section>

"""

# ---------- Home ----------
home = "".join(frag(n) for n in ["hero", "partners", "intro-home", "impact", "programmes", "objectives",
                                 "hubs", "structure", "projects", "activities", "portal-cta"])
page("index.html", "STREAM Apex Hub — Where Kerala's classrooms become innovation labs",
     "Hands-on science, robotics and research for Kerala's public school students, built around real problems from their own communities.",
     None, home, "home")

# ---------- About ----------
about = head("About", "ആമുഖം", "About STREAM", "STREAM-നെക്കുറിച്ച്",
             "Schools and universities, in one stream.", "സ്കൂളും സർവകലാശാലയും ഒരേ പ്രവാഹത്തിൽ.",
             "STREAM Ecosystem is the country's first programme that joins higher education and public school education, so the next generation is ready for the challenges the world is handing them.",
             "ഉന്നതവിദ്യാഭ്യാസ മേഖലയും പൊതുവിദ്യാഭ്യാസ മേഖലയും ഒരുമിച്ച് ചേരുന്ന രാജ്യത്തെ ആദ്യ പദ്ധതിയാണ് STREAM Ecosystem. ലോകം മുന്നോട്ടുവെക്കുന്ന വെല്ലുവിളികൾക്ക് പുതുതലമുറയെ ഒരുക്കുകയാണ് ലക്ഷ്യം.")
about += frag("intro-home") + frag("rollout") + frag("objectives") + frag("approach") + frag("structure") + frag("partners")
page("about.html", "About STREAM — STREAM Apex Hub",
     "What STREAM Ecosystem is, its vision and objectives, how it works with partners and how it is organised and monitored from the state to the school.",
     "about", about)

# ---------- Programmes (the three panels stacked instead of tabbed) ----------
prog = frag("programmes")
prog = re.sub(r'\s*<div class="prog-tabs".*?</div>\n', "\n", prog, flags=re.S)
prog = re.sub(r' role="tabpanel" id="panel-(\w+)" aria-labelledby="tab-\w+" tabindex="0"( hidden)?', lambda m: f' id="{ {"hubs": "stream-hubs", "ilab": "i-lab", "cc": "creative-corner"}[m.group(1)] }"', prog)
prog = re.sub(r'\s*<div class="dots" aria-hidden="true">.*?</div>', "", prog)
prog = prog.replace('<div class="container">', '<div class="container prog-stack">', 1)
prog = prog.replace('id="programmes" aria-labelledby="prog-title"', 'aria-labelledby="prog-title"')
steps = """    <section class="section section--dark net-bg on-dark" aria-labelledby="how-title">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow eyebrow--yellow" data-ml="പ്രവർത്തനങ്ങൾ">Activities</p>
            <h2 id="how-title" style="margin-top:16px" data-ml="ഒരു STREAM പ്രവർത്തനം എങ്ങനെയിരിക്കും.">What a STREAM activity looks like.</h2>
          </div>
          <p data-ml="വിവിധ ക്ലാസുകളിലെ വ്യത്യസ്ത വിഷയങ്ങളിലുള്ള ആശയങ്ങൾ, നിത്യജീവിതത്തിലെ ഒരു സന്ദർഭത്തിൽ ഒരുമിച്ച് ഉപയോഗിക്കുന്നു. ചിലത് സ്കൂളിൽ നടക്കുന്നു, ചിലത് സമൂഹത്തിലേക്ക് എത്തുന്നു.">Ideas from different subjects and classes, used together on a situation from everyday life. Some happen in school; some reach out into the community.</p>
        </div>
        <ol class="cards cards--4">
          <li class="card"><span class="num-sq bg-blue" aria-hidden="true">01</span><h3 data-ml="ഒരു ചോദ്യം കണ്ടെത്തുക">Find a question</h3><p data-ml="നമ്മുടെ കനാലിൽ എത്ര പ്ലാസ്റ്റിക് ഉണ്ട്?">How much plastic is in our canal?</p></li>
          <li class="card"><span class="num-sq bg-teal" aria-hidden="true">02</span><h3 data-ml="അളക്കുക">Measure it</h3><p data-ml="ശാസ്ത്രവും ഗണിതവും: സാമ്പിളുകൾ, കണക്കുകൾ, ചാർട്ടുകൾ.">Science and maths: samples, counts and charts.</p></li>
          <li class="card"><span class="num-sq bg-orange" aria-hidden="true">03</span><h3 data-ml="നിർമ്മിക്കുക">Build something</h3><p data-ml="എഞ്ചിനീയറിങ്ങും റോബോട്ടിക്സും: ഒരു ഒഴുകുന്ന ശേഖരണി.">Engineering and robotics: a floating collector.</p></li>
          <li class="card"><span class="num-sq bg-pink" aria-hidden="true">04</span><h3 data-ml="പങ്കുവെക്കുക">Tell people</h3><p data-ml="കലയും സാങ്കേതികവിദ്യയും: പോസ്റ്ററുകൾ, വീഡിയോ, പഞ്ചായത്തിൽ അവതരണം.">Arts and technology: posters, a video, a talk at the panchayat.</p></li>
        </ol>
      </div>
    </section>

"""
programmes = head("Programmes", "പദ്ധതികൾ", "Programmes", "പദ്ധതികൾ",
                  "Places to learn with your hands.", "കൈകൊണ്ട് പഠിക്കാനുള്ള ഇടങ്ങൾ.",
                  "STREAM learning happens in labs, in schools and at block resource centres (BRCs). Each programme has its own focus, and together they cover classes 5 to 12.",
                  "STREAM പഠനം നടക്കുന്നത് ലാബുകളിലാണ്, സ്കൂളുകളിലും ബ്ലോക്ക് റിസോഴ്സ് സെന്ററുകളിലും (ബി.ആർ.സി.). ഓരോ പദ്ധതിക്കും അതിന്റേതായ ശ്രദ്ധാകേന്ദ്രമുണ്ട്; എല്ലാം ചേർന്ന് ക്ലാസ് 5 മുതൽ 12 വരെ ഉൾക്കൊള്ളുന്നു.", "teal")
programmes += prog + frag("journey") + frag("opportunities") + frag("assessment") + frag("training") + steps + CTA_SCHOOL
page("programmes.html", "Programmes — STREAM Apex Hub",
     "STREAM Hubs, i-LAB and Creative Corner, the three-stage learning journey, learning opportunities like the Little Researchers Group, and how skills are assessed.",
     "programmes", programmes)

# ---------- Hubs ----------
hubs_sec = frag("hubs").replace('id="hubs" ', "")
hub_work = """    <section class="section section--cream" aria-labelledby="work-title">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow eyebrow--teal" data-ml="ഹബ്ബിൽ നടക്കുന്നത്">At the hub</p>
            <h2 id="work-title" style="margin-top:16px" data-ml="ഒരു ബ്ലോക്കിലെ എല്ലാ സ്കൂളുകൾക്കുമുള്ള ഒരു മുറി.">One room for every school in the block.</h2>
          </div>
          <p data-ml="ഓരോ ബ്ലോക്ക് റിസോഴ്സ് സെന്ററിലുമുള്ള (ബി.ആർ.സി.) ഹബ്, ഒരു സ്കൂളിന് ഒറ്റയ്ക്ക് നടത്താൻ കഴിയാത്തത് സമീപത്തെ എല്ലാ സ്കൂളുകൾക്കും പങ്കുവെക്കുന്നു.">The hub at each block resource centre (BRC) shares what one school could not run alone with every school nearby.</p>
        </div>
        <ul class="cards cards--4">
          <li class="card"><span class="num-sq bg-yellow" aria-hidden="true">01</span><h3 data-ml="ഗവേഷണ പ്രോജക്ടുകൾ">Research projects</h3><p data-ml="സമീപത്തെ സ്കൂളുകളിലെ വിദ്യാർത്ഥികൾ ഒരു ആശയവുമായി വന്ന് പ്രവർത്തിക്കുന്ന മാതൃകയുമായി മടങ്ങുന്നു.">Students from nearby schools arrive with an idea and leave with a working prototype.</p></li>
          <li class="card"><span class="num-sq bg-teal" aria-hidden="true">02</span><h3 data-ml="അധ്യാപക പരിശീലനം">Teacher training</h3><p data-ml="കിറ്റ്, ഉപകരണങ്ങൾ, പോർട്ടൽ എന്നിവയിൽ ബി.ആർ.സി. വിദഗ്ധർ അധ്യാപകർക്ക് പരിശീലനം നൽകുന്നു.">BRC experts train teachers on the kit, the instruments and the portal.</p></li>
          <li class="card"><span class="num-sq bg-orange" aria-hidden="true">03</span><h3 data-ml="പങ്കിട്ട ഉപകരണങ്ങൾ">Shared equipment</h3><p data-ml="3D പ്രിന്ററുകൾ, മൈക്രോസ്കോപ്പുകൾ, വി.ആർ. കിറ്റുകൾ എന്നിവ ബ്ലോക്കിലെ എല്ലാ സ്കൂളുകളും പങ്കിടുന്നു.">3D printers, microscopes and VR kits are shared across every school in the block.</p></li>
          <li class="card"><span class="num-sq bg-purple" aria-hidden="true">04</span><h3 data-ml="ടോക്കണുകളും അംഗീകാരവും">Tokens and recognition</h3><p data-ml="ഗെയിം വിജയികൾ 3D പ്രിന്റഡ് ടോക്കണുകൾ ഇവിടെ നിന്ന് വാങ്ങുന്നു; മികച്ച പ്രവർത്തനങ്ങൾ വാർത്താപത്രികയിലെത്തുന്നു.">Game winners collect their 3D-printed tokens here, and the best work goes into the newsletter.</p></li>
        </ul>
      </div>
    </section>

"""
hubs = head("Hubs", "ഹബ്ബുകൾ", "STREAM Hubs", "STREAM ഹബ്ബുകൾ",
            "Testing and prototyping labs at every BRC.", "എല്ലാ ബി.ആർ.സി.യിലും പരീക്ഷണ, പ്രോട്ടോടൈപ്പിങ് ലാബുകൾ.",
            "87 STREAM Hubs give students the space and the equipment for research projects, from 3D printing a prototype to wiring a sensor.",
            "പ്രോട്ടോടൈപ്പ് 3D പ്രിന്റ് ചെയ്യുന്നതു മുതൽ സെൻസർ ഘടിപ്പിക്കുന്നതു വരെ, ഗവേഷണ പ്രോജക്ടുകൾക്കു വേണ്ട ഇടവും ഉപകരണങ്ങളും 87 STREAM ഹബ്ബുകൾ നൽകുന്നു.")
hubs += hubs_sec + frag("people") + hub_work + frag("structure") + CTA_SCHOOL
page("hubs.html", "STREAM Hubs — STREAM Apex Hub",
     "Inside a STREAM Hub: six corners and more than 400 instruments, run by STREAM Experts at 87 block resource centres in six districts.",
     "hubs", hubs)

# ---------- Projects ----------
topics = [("clean-energy", "Clean Energy", "ശുദ്ധ ഊർജം", "bg-green"),
          ("climate-change", "Climate Change", "കാലാവസ്ഥാ വ്യതിയാനം", "bg-teal"),
          ("quality-education", "Quality Education", "ഗുണമേന്മയുള്ള വിദ്യാഭ്യാസം", "bg-blue"),
          ("artificial-intelligence", "Artificial Intelligence", "നിർമ്മിതബുദ്ധി", "bg-purple"),
          ("gender-equality", "Gender Equality", "ലിംഗസമത്വം", "bg-pink"),
          ("global-warming", "Global Warming", "ആഗോളതാപനം", "bg-red")]
buttons = '<button type="button" data-filter="all" aria-pressed="true"><span data-ml="എല്ലാം">All</span></button>\n' + "\n".join(
    f'          <button type="button" data-filter="{k}" aria-pressed="false"><span data-ml="{ml}">{en}</span></button>' for k, en, ml, _ in topics)
cards = "\n".join(f"""          <li class="project" data-topic="{k}">
            <div class="project__ph" aria-hidden="true"><span><i data-lucide="image"></i></span><span data-ml="പ്രോജക്ട് ഫോട്ടോ">Project photo</span></div>
            <div class="project__body">
              <p class="project__tags"><span class="tag {bg}" data-ml="{ml}">{en}</span><span class="tag tag--caps tag--outline" data-ml="മാതൃക">Placeholder</span></p>
              <h3 data-ml="പ്രോജക്ട് തലക്കെട്ട്">Project title</h3>
              <p data-ml="പ്രോജക്ടിന്റെ ഒറ്റവരി സംഗ്രഹം.">One-line summary of the project.</p>
              <p class="project__meta" data-ml="സ്കൂൾ · ജില്ല">School · District</p>
            </div>
          </li>""" for k, en, ml, bg in topics)
projects_list = f"""    <section class="section" aria-labelledby="list-title">
      <div class="container">
        <div class="section-head section-head--split">
          <div>
            <p class="eyebrow eyebrow--green" data-ml="വെല്ലുവിളി അനുസരിച്ച്">By challenge</p>
            <h2 id="list-title" style="margin-top:16px" data-ml="ഓരോ പ്രോജക്ടും ഒരു യഥാർത്ഥ പ്രശ്നത്തിൽ തുടങ്ങുന്നു.">Every project starts with a real problem.</h2>
          </div>
          <p data-ml="അധ്യാപകരും ബി.ആർ.സി. വിദഗ്ധരും സമർപ്പിക്കുന്ന പ്രോജക്ടുകൾ അഡ്മിൻ ടീം അംഗീകരിച്ച ശേഷം ഇവിടെ പ്രത്യക്ഷപ്പെടും. ഇപ്പോൾ കാണുന്നവ മാതൃകാ കാർഡുകളാണ്.">Projects appear here once teachers and BRC experts submit them and the admin team approves them. The cards below are placeholders.</p>
        </div>
        <div class="filters" role="group" aria-label="Filter projects by challenge" data-ml-aria-label="വെല്ലുവിളി അനുസരിച്ച് പ്രോജക്ടുകൾ തിരിക്കുക" data-filter-group="project-list">
          {buttons}
        </div>
        <p class="filters-status" aria-live="polite" data-filter-status></p>
        <ul class="cards cards--3 project-list" id="project-list">
{cards}
        </ul>
      </div>
    </section>

"""
projects = head("Projects", "പ്രോജക്ടുകൾ", "Student projects", "വിദ്യാർത്ഥി പ്രോജക്ടുകൾ",
                "From ideas to real-world solutions.", "ആശയങ്ങളിൽ നിന്ന് യഥാർത്ഥ പരിഹാരങ്ങളിലേക്ക്.",
                "Student teams take on the global challenges that show up in their own communities, through research, prototyping and testing.",
                "സ്വന്തം നാട്ടിൽ കാണുന്ന ആഗോള വെല്ലുവിളികളെ വിദ്യാർത്ഥി ടീമുകൾ ഗവേഷണത്തിലൂടെയും പ്രോട്ടോടൈപ്പിങ്ങിലൂടെയും പരീക്ഷണത്തിലൂടെയും നേരിടുന്നു.", "green")
projects += projects_list + frag("activities") + CTA_SCHOOL
page("projects.html", "Student projects — STREAM Apex Hub",
     "Student projects from STREAM schools and hubs, grouped by the global challenge they tackle.",
     "projects", projects)

# ---------- Newsletter and credits: keep their content, apply the new skin ----------
def reskin(name):
    src = read_site(name)
    m = re.search(r'<main id="main">\n(.*?)  </main>', src, re.S)
    main = m.group(1)
    main = main.replace('<section class="page-head">', '<section class="page-head net-bg">')
    main = main.replace('class="arc-mark"', 'class="eyebrow"')
    main = main.replace("section--mist", "section--cream").replace("section--wash", "section--soft")
    main = main.replace('class="programme"', 'class="card"')
    main = re.sub(r'(<h2 id="[^"]+") style="margin-top:12px"', r'\1 style="margin-top:16px"', main)
    t = re.search(r"<title>(.*?)</title>", src).group(1).replace("Stream Hub", "STREAM Apex Hub").replace("STREAM Ecosystem", "STREAM Apex Hub")
    d = re.search(r'<meta name="description" content="([^"]*)">', src).group(1)
    return t, d, main

for fname, active in [("newsletter.html", "newsletter"), ("credits.html", None)]:
    t, d, main = reskin(fname)
    page(fname, t, d, active, main)
