// Single source of truth for site-wide content.
// Edit text, links and contact details here instead of inside components.

export const siteConfig = {
  name: "Lost & Found Productions",
  shortName: "Lost & Found",
  tagline: "Every unforgettable story deserves to be found.",
  description:
    "Lost & Found Productions is a theatre and film production collective based in Ahmedabad, Gujarat, India.",
  url: "https://lostandfoundproductions.com",

  logo: { src: "/images/logo.png", width: 3114, height: 1328 },

  disciplines: ["Theatre", "Film", "Art", "Animation"],

  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/#about" },
    { label: "Clients", href: "/#clients" },
    { label: "Contact", href: "/#contact" },
  ],

  productions: [
    {
      slug: "theatre",
      title: "Theatre",
      label: "Theatre Productions",
      href: "/theatre",
      description: "Original plays, adaptations and live performances that pull the audience into the story.",
    },
    {
      slug: "film",
      title: "Film",
      label: "Film Productions",
      href: "/film",
      description: "Short films, brand films and narrative work crafted frame by frame for the screen.",
    },
  ],

  stats: [
    { value: "100+", label: "Performances" },
    { value: "15+", label: "Productions" },
    { value: "3", label: "Awards" },
  ],

  contact: {
    email: "workwithlostandfound@gmail.com",
    phone: "+91 7600 742 212",
    phoneHref: "tel:+917600742212",
    location: "Ahmedabad, Gujarat, India",
  },

  socials: [] as { label: string; href: string }[],
} as const;

export type Production = (typeof siteConfig.productions)[number];
