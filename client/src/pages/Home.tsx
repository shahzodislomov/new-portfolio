import {
  ArrowDownRight,
  ArrowUpRight,
  Braces,
  Check,
  Copy,
  ExternalLink,
  Github,
  Layers3,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  ServerCog,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type Project = {
  index: string;
  category: string;
  title: string;
  description: string;
  stack: string[];
  link: string;
  linkLabel: string;
  featured?: boolean;
};

const profileEmail = "shahzodislomov39@gmail.com";

const navItems = [
  { label: "Profile", href: "#profile" },
  { label: "Work", href: "#work" },
  { label: "Stack", href: "#stack" },
  { label: "Contact", href: "#contact" },
];

const projects: Project[] = [
  {
    index: "01",
    category: "Team product / 2025",
    title: "ingame",
    description:
      "A team-built game marketplace with browsing, categories, search, cart and checkout flows, an admin dashboard, reviews, ratings, and wishlists.",
    stack: ["Next.js", "Tailwind CSS", "shadcn/ui", "TypeScript"],
    link: "https://github.com/shahzodislomov/ingame",
    linkLabel: "View repository",
  },
  {
    index: "02",
    category: "Education platform / 2026",
    title: "EduCRM",
    description:
      "A full education management platform for courses, students, teachers, groups, assignments, notifications, and invoicing, split across a Next.js frontend and Django REST backend.",
    stack: ["Next.js", "Django REST", "PostgreSQL", "JWT"],
    link: "https://github.com/shahzodislomov/edu-crm",
    linkLabel: "View repository",
  },
  {
    index: "03",
    category: "Security product / 2026",
    title: "DELE.TO",
    description:
      "A zero-knowledge secure sharing platform where credentials are encrypted in the browser, keys stay in the URL fragment, and shares can expire or burn after reading.",
    stack: ["Next.js", "AES-256-GCM", "Redis", "TypeScript"],
    link: "https://github.com/shahzodislomov/dele-to",
    linkLabel: "View repository",
  },
  {
    index: "04",
    category: "Operations UI / 2025",
    title: "BluePeak Logistics",
    description:
      "A modern logistics management interface with company setup, responsive animated UI, validated forms, charts and statistics, and interactive 3D components.",
    stack: ["React", "TypeScript", "Three.js", "Framer Motion"],
    link: "https://github.com/shahzodislomov/bluepeak-trucking",
    linkLabel: "View repository",
  },
];

const stackGroups = [
  {
    icon: Braces,
    label: "Build",
    title: "Product interfaces",
    items: ["JavaScript (ES6+)", "TypeScript", "React.js", "Next.js", "HTML5", "CSS3"],
  },
  {
    icon: Layers3,
    label: "Connect",
    title: "Full-stack surfaces",
    items: ["Node.js", "Express.js", "REST APIs", "MongoDB", "Mongoose", "PostgreSQL", "Prisma", "Python"],
  },
  {
    icon: ServerCog,
    label: "Ship",
    title: "Delivery & DevOps",
    items: ["Git", "CI/CD", "Docker", "Deployment workflows", "Environment config", "Linux", "Bash", "DevOps"],
  },
  {
    icon: ShieldCheck,
    label: "Test",
    title: "Penetration testing",
    items: ["OWASP Top 10", "Burp Suite", "Nmap", "BloodHound", "Active Directory", "JWT", "RBAC", "Python scripting"],
  },
];

function scrollToId(href: string) {
  const target = document.querySelector(href);
  target?.scrollIntoView({ behavior: "smooth", block: "start" });
}

function OrbitalGraphic() {
  return (
    <div className="orbit-stage" aria-hidden="true">
      <div className="orbit-grid" />
      <div className="orbit orbit-one" />
      <div className="orbit orbit-two" />
      <div className="orbit orbit-three" />
      <div className="orbit-core">
        <span>SH</span>
      </div>
      <div className="orbit-code orbit-code-top">const craft = (intent) =&gt; ship(intent);</div>
      <div className="orbit-code orbit-code-bottom">// build / break / learn / repeat</div>
      <div className="orbit-node node-a" />
      <div className="orbit-node node-b" />
      <div className="orbit-node node-c" />
    </div>
  );
}

function SectionLabel({ index, children }: { index: string; children: React.ReactNode }) {
  return (
    <div className="section-label">
      <span className="section-label-index">{index}</span>
      <span>{children}</span>
    </div>
  );
}

function ProjectCard({ project }: { project: Project }) {
  return (
    <article className={`project-card ${project.featured ? "project-card-featured" : ""}`}>
      <div className="project-card-topline">
        <span className="project-index">{project.index}</span>
        <span className="project-category">{project.category}</span>
        {project.featured ? <span className="project-featured">Featured</span> : null}
      </div>
      <div className="project-card-body">
        <div>
          <h3>{project.title}</h3>
          <p>{project.description}</p>
        </div>
        <a className="text-link" href={project.link} target="_blank" rel="noreferrer">
          {project.linkLabel}
          <ArrowUpRight size={16} strokeWidth={1.7} />
        </a>
      </div>
      <div className="project-card-footer">
        <div className="tag-row">
          {project.stack.map((tag) => (
            <span className="tag" key={tag}>{tag}</span>
          ))}
        </div>
        <span className="project-corner-mark">↗</span>
      </div>
    </article>
  );
}

export default function Home() {
  const [activeSection, setActiveSection] = useState("profile");
  const [copied, setCopied] = useState(false);

  const sectionIds = useMemo(() => navItems.map((item) => item.href.slice(1)), []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActiveSection(visible.target.id);
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: [0.1, 0.25, 0.5] },
    );

    sectionIds.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
  }, [sectionIds]);

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profileEmail);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="portfolio-shell">
      <div className="grain" aria-hidden="true" />
      <header className="site-header shell">
        <button className="wordmark" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Back to top">
          <span className="wordmark-mark">SH</span>
          <span className="wordmark-text">Shahzod Islomov</span>
        </button>
        <nav className="top-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <button
              className={activeSection === item.href.slice(1) ? "nav-link nav-link-active" : "nav-link"}
              key={item.href}
              onClick={() => scrollToId(item.href)}
            >
              {item.label}
            </button>
          ))}
        </nav>
        <a className="header-cta" href={`mailto:${profileEmail}`}>
          Start a conversation <ArrowUpRight size={15} />
        </a>
      </header>

      <main>
        <section className="hero shell" aria-labelledby="hero-title">
          <div className="hero-meta">
            <span>Portfolio / 2026</span>
            <span className="hero-meta-line" />
            <span>Frontend + Full-stack + Security</span>
          </div>
          <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">Shahzod Islomov — developer in Tashkent</p>
              <h1 id="hero-title">
                Build <em>boldly.</em>
                <br />
                Secure <em>deeply.</em>
              </h1>
              <p className="hero-intro">
                I make digital products that feel clear at the surface and considered underneath — from responsive interfaces to the systems and security practices that keep them moving.
              </p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => scrollToId("#work")}>
                  Explore selected work <ArrowDownRight size={17} />
                </button>
                <a className="quiet-link" href={`mailto:${profileEmail}`}>
                  {profileEmail} <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
            <div className="hero-art-wrap">
              <OrbitalGraphic />
              <div className="hero-art-caption">
                <span>01 / 04</span>
                <span>Craft is a system</span>
              </div>
            </div>
          </div>
          <div className="hero-bottomline">
            <div className="availability"><span className="status-dot" /> Based in Tashkent, Uzbekistan</div>
            <div className="scroll-cue"><span>Scroll to inspect</span><ArrowDownRight size={15} /></div>
            <div className="hero-socials">
              <a href="https://github.com/shahzodislomov" target="_blank" rel="noreferrer">GitHub</a>
              <a href="https://linkedin.com/in/shahzodislomov" target="_blank" rel="noreferrer">LinkedIn</a>
            </div>
          </div>
        </section>

        <section className="statement-section shell" id="profile" aria-labelledby="profile-title">
          <SectionLabel index="01">Profile / Point of view</SectionLabel>
          <div className="statement-grid">
            <h2 id="profile-title">The best interfaces are built with a second layer of thinking.</h2>
            <div className="statement-copy">
              <p>
                I am a frontend developer with a software-building background and a security practice. That combination shapes how I work: pay attention to the user-facing detail, understand the API and infrastructure underneath, and question the places where a product could become fragile.
              </p>
              <p>
                My toolkit spans JavaScript, TypeScript, C#, Python, React, Next.js, Node.js, databases, CI, Linux, and web application security. I am interested in full-stack teams where thoughtful delivery matters as much as the first visual impression.
              </p>
              <div className="profile-facts">
                <div><span>01</span><strong>Frontend craft</strong><small>React / Next / systems</small></div>
                <div><span>02</span><strong>Full-stack range</strong><small>APIs / data / delivery</small></div>
                <div><span>03</span><strong>Security lens</strong><small>Web / Linux / AD</small></div>
              </div>
            </div>
          </div>
        </section>

        <section className="work-section shell" id="work" aria-labelledby="work-title">
          <div className="section-heading-row">
            <SectionLabel index="02">Selected work / Public builds</SectionLabel>
            <a className="text-link" href="https://github.com/shahzodislomov" target="_blank" rel="noreferrer">
              Browse all repositories <Github size={16} />
            </a>
          </div>
          <div className="work-intro">
            <h2 id="work-title">A few things I have been building.</h2>
            <p>From interface experiments to security tooling, each project is a small record of how I learn: make it useful, make it legible, then make it stronger.</p>
          </div>
          <div className="project-list">
            {projects.map((project) => <ProjectCard key={project.title} project={project} />)}
          </div>
        </section>

        <section className="stack-section shell" id="stack" aria-labelledby="stack-title">
          <SectionLabel index="03">Capability map / Working stack</SectionLabel>
          <div className="stack-heading">
            <h2 id="stack-title">Wide enough to connect the dots. Focused enough to ship the detail.</h2>
            <p>These are not disconnected badges. They are the layers I like to move between when a product needs both momentum and care.</p>
          </div>
          <div className="stack-grid">
            {stackGroups.map((group) => {
              const Icon = group.icon;
              return (
                <article className="stack-card" key={group.title}>
                  <div className="stack-card-top"><Icon size={21} strokeWidth={1.5} /><span>{group.label}</span></div>
                  <h3>{group.title}</h3>
                  <div className="stack-items">{group.items.map((item) => <span key={item}>{item}</span>)}</div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="experience-section shell" aria-labelledby="experience-title">
          <div className="section-heading-row">
            <SectionLabel index="04">Trajectory / What shaped the work</SectionLabel>
            <span className="mono-note">TASHKENT · UTC+5</span>
          </div>
          <div className="experience-grid">
            <h2 id="experience-title">Built for the work.</h2>
            <div className="timeline">
              <article className="timeline-item">
                <span className="timeline-year">2026</span>
                <div><h3>Full-Stack Engineer <span>— TenzorSoft</span></h3><p>Worked on enterprise projects across frontend and backend features, integrated third-party APIs, collaborated with QA, maintained technical documentation, and supported Git-based CI/CD, environment configuration, and deployment workflows.</p></div>
              </article>
              <article className="timeline-item">
                <span className="timeline-year">2025 → now</span>
                <div><h3>Penetration Tester</h3><p>Perform authorized web application testing and bug bounty research through OWASP-oriented review, vulnerability reporting, and hands-on Linux, Windows, and Active Directory labs. Example: reported a P3 vulnerability through a NASA bug bounty program.</p></div>
              </article>
            </div>
          </div>
        </section>

        <section className="contact-section shell" id="contact" aria-labelledby="contact-title">
          <div className="contact-signal">///</div>
          <SectionLabel index="05">Contact / Next move</SectionLabel>
          <div className="contact-grid">
            <div>
              <h2 id="contact-title">Let’s ship something worth keeping.</h2>
              <p>For frontend, full-stack, DevOps, or security-minded product work, send a note. I would be glad to compare notes and see where I can be useful.</p>
            </div>
            <div className="contact-actions">
              <a className="contact-card contact-card-primary" href={`mailto:${profileEmail}`}>
                <span className="contact-card-label"><Mail size={16} /> Email</span>
                <strong>{profileEmail}</strong>
                <ArrowUpRight size={18} />
              </a>
              <button className="contact-card" onClick={copyEmail}>
                <span className="contact-card-label">{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Copied" : "Copy email"}</span>
                <strong>{copied ? "Ready to paste" : "Keep the line"}</strong>
                <span className="contact-card-arrow">{copied ? "✓" : "↗"}</span>
              </button>
              <div className="contact-links-row">
                <a href="tel:+998970347773"><Phone size={15} /> +998 97 034 77 73</a>
                <a href="https://linkedin.com/in/shahzodislomov" target="_blank" rel="noreferrer"><Linkedin size={15} /> LinkedIn</a>
                <a href="https://github.com/shahzodislomov" target="_blank" rel="noreferrer"><Github size={15} /> GitHub</a>
                <a href="https://profile.hackthebox.com/profile/019c8b9e-9835-730f-a5ca-060dc75ef3b8" target="_blank" rel="noreferrer"><ShieldCheck size={15} /> Hack The Box</a>
              </div>
            </div>
          </div>
          <div className="contact-footer-line"><span><MapPin size={14} /> Tashkent, Uzbekistan</span><span><Terminal size={14} /> Built with intent</span></div>
        </section>
      </main>

      <footer className="site-footer shell">
        <span>SH / Shahzod Islomov</span>
        <span>© 2026 — Make the next thing better.</span>
        <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>Back to top <ArrowUpRight size={14} /></button>
      </footer>
    </div>
  );
}
