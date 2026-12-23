"use client";
import { C as CobaltToile } from "@/components/ui/CobaltToile";

export default function Page() {
  return (
    <CobaltToile
      brand="Hemanth Talari"
      monogram="H"
      theme="light"
      nav={[
        { label: "About", href: "#about" },
        { label: "Expertise", href: "#solutions" },
        { label: "Services", href: "#services" },
        { label: "Work", href: "#insights" },
      ]}
      cta={{ label: "Contact me", href: "#contact" }}
      hero={{
        title: "Full Stack Developer\nBuilding with Next.js",
        subtitle: "I design, build and deploy business websites and admin panels, from Figma to Vercel.",
        action: { label: "View my work", href: "#insights" },
        est: "Hyderabad, India",
        edition: "Portfolio",
      }}
      clientsLabel="Tools I build with"
      clients={["Next.js", "React", "Tailwind CSS", "MongoDB", "Node.js", "GSAP", "Three.js", "Framer Motion", "Vercel", "Figma"]}
      about={{
        kicker: "About me",
        statement: "I build *fast, polished websites* and the admin panels that let clients run them on their own.",
        body: "I am a full stack developer based in Hyderabad. I handle design, development, deployment and domain setup, and I like turning a rough idea into a clean, working product.",
        stats: [
          { value: 6, label: "Client projects" },
          { value: 6, label: "Admin panels built" },
          { value: 2, suffix: "+", label: "Years building" },
        ],
        seal: "Next.js developer · Hyderabad · ",
      }}
      solutionsCopy={{ kicker: "Expertise", title: "Four skills, *one pipeline*", intro: "Pick a bookmark to see what I bring to each stage." }}
      solutions={[
        { kicker: "Frontend", title: "Frontend & UI", quote: "Fast pages people enjoy.", body: "Responsive, SEO-friendly interfaces built with Next.js and Tailwind CSS, designed first in Figma.", points: ["Next.js App Router", "Tailwind CSS", "Responsive design"], art: "typewriter", tone: "paper" },
        { kicker: "Backend", title: "Backend & Admin Panels", quote: "Clients run their own site.", body: "Next.js API routes and MongoDB behind CRM-style dashboards: manage enquiries and subscribers, send emails, edit page content, add projects and track project status.", points: ["API routes", "MongoDB", "Admin dashboards"], art: "steamer", tone: "ink" },
        { kicker: "Motion", title: "Motion & 3D", quote: "Small details, big impression.", body: "Scroll-driven animation and 3D touches that make a site feel alive without hurting performance.", points: ["GSAP", "Framer Motion", "Three.js"], art: "monogram", tone: "paper" },
        { kicker: "Launch", title: "Deploy & Launch", quote: "Live, hosted and fast.", body: "Production deployment on Vercel with custom domains and DNS handled end to end.", points: ["Vercel", "Custom domains", "SEO basics"], art: "tower", tone: "ink" },
      ]}
      servicesCopy={{ kicker: "Services", title: "A ledger of *what I build*", intro: "Each project is planned, built and launched by me from start to finish." }}
      services={[
        { title: "Business Websites", summary: "Fast, responsive sites for companies.", details: "Corporate and service websites with clean design, strong SEO foundations and quick load times.", deliverables: ["Figma design", "Next.js build", "SEO setup"] },
        { title: "Admin Panels & CRM", summary: "Dashboards clients can manage themselves.", details: "Custom panels where admins view enquiries and subscribers, email users, edit headings and content, add projects and update client project status.", deliverables: ["MongoDB backend", "Email sending", "Content editing"] },
        { title: "Animated Landing Pages", summary: "Interactive pages that stand out.", details: "Landing pages with GSAP, Framer Motion and Three.js effects tuned for performance.", deliverables: ["Scroll animations", "3D elements", "Mobile-friendly"] },
        { title: "Full Stack Web Apps", summary: "From database to interface.", details: "Complete features built with Next.js API routes and MongoDB, ready to grow.", deliverables: ["API routes", "Database design", "Auth-ready structure"] },
        { title: "Deployment & Domains", summary: "Live on your own domain.", details: "Hosting on Vercel, domain connection and production release handled for you.", deliverables: ["Vercel deploy", "DNS setup", "Go-live support"] },
      ]}
      pressCopy={{ kicker: "Work", title: "Selected Work", intro: "" }}
      press={[
        { title: "Corporate website with a full admin panel", source: "Fiable Constructions", date: "Next.js · MongoDB", category: "Website", href: "https://www.fiableconstructions.com/" },
        { title: "Immersive agency website with 3D and animation", source: "KUE AUREX Solutions", date: "Next.js · GSAP · Three.js", category: "Website", href: "https://www.kueaurexsolutions.com/" },
        { title: "Business website with an admin dashboard", source: "Pacific International Services", date: "Next.js · MongoDB", category: "Website", href: "https://pacificinternational.vercel.app/" },
        { title: "Company portfolio website with admin panel", source: "Sage Stack Sol", date: "Next.js · MongoDB", category: "Website", href: "https://sagestacksol.vercel.app/" },
        { title: "Digital services website with CRM-style dashboard", source: "DigiFloWorx", date: "Next.js · MongoDB", category: "Website", href: "https://digifloworx-theta.vercel.app/" },
        { title: "Printing services website with admin panel", source: "Corp Prints", date: "Next.js · MongoDB", category: "Website", href: "https://corp-prints-c5ce.vercel.app/" },
      ]}
      notes={[
        { title: "Design", body: "Every project starts with a Figma design." },
        { title: "Build", body: "Next.js and Tailwind for fast, SEO-friendly pages." },
        { title: "Manage", body: "Admin panels let clients update their own content." },
        { title: "Launch", body: "Deployed on Vercel with a custom domain." },
      ]}
      contactBand={{
        title: "Let us build something *great*.",
        body: "Have a project or a role in mind? Send me a message and I will reply soon.",
        action: { label: "Email me", href: "mailto:hemanthdevelops@gmail.com" },
        secondary: { label: "View my work", href: "#insights" },
      }}
      contact={{ email: "hemanthdevelops@gmail.com", phone: "", location: "Hyderabad, India" }}
      tagline="Full stack developer building fast Next.js websites and admin panels."
      columns={[
        { title: "Explore", links: [{ label: "About", href: "#about" }, { label: "Expertise", href: "#solutions" }, { label: "Services", href: "#services" }, { label: "Work", href: "#insights" }] },
        { title: "Find me", links: [{ label: "GitHub", href: "https://github.com/TalariHemanth02" }, { label: "LinkedIn", href: "https://www.linkedin.com/in/talari-hemanth-392b54266/" }] },
        { title: "Contact", links: [{ label: "Email me", href: "mailto:hemanthdevelops@gmail.com" }] },
      ]}
      newsletter={{ title: "Say hello", body: "Leave your email and I will get back to you.", placeholder: "Enter your email", success: "Thanks. I will be in touch." }}
      socials={[{ kind: "linkedin", href: "https://www.linkedin.com/in/talari-hemanth-392b54266/", label: "LinkedIn" }]}
      legal={[]}
    />
  );
}