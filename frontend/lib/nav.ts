// Navigation structure (generated from the approved menu map). Edit labels/links here.
export type NavLink = {href: string; label: string}
export type NavGroup = {title: string; links: NavLink[]}
export type NavSection = {title: string; href: string; groups: NavGroup[]}

export const NAV: NavSection[] = [
  {
    "title": "Training",
    "href": "/training",
    "groups": [
      {
        "title": "Get started",
        "links": [
          {
            "href": "/training/features",
            "label": "Program Features"
          },
          {
            "href": "/training/intro-video",
            "label": "Introduction Video"
          },
          {
            "href": "/training/faq",
            "label": "FAQ"
          },
          {
            "href": "/training/prices",
            "label": "Prices"
          },
          {
            "href": "/training/order-products",
            "label": "Order Products"
          }
        ]
      },
      {
        "title": "Become a trainer",
        "links": [
          {
            "href": "/training/instructor-development-program",
            "label": "Trainer Certification (IDP)"
          },
          {
            "href": "/training/instructor-development-program/workshops",
            "label": "Workshop Schedule"
          },
          {
            "href": "/training/master-trainers",
            "label": "Master Trainers"
          },
          {
            "href": "/training/archive",
            "label": "Past IDPs & Older Pages"
          }
        ]
      },
      {
        "title": "Certify employees",
        "links": [
          {
            "href": "/training/employees-certification",
            "label": "Employee Certification"
          },
          {
            "href": "/training/online-employee-training-set-up",
            "label": "Online Employee Set-Up"
          },
          {
            "href": "/training/online-server-products",
            "label": "Online Server Certification"
          },
          {
            "href": "/certification-card-request",
            "label": "Certification Card Request"
          }
        ]
      },
      {
        "title": "Laws & policies",
        "links": [
          {
            "href": "/training/state-laws",
            "label": "State Laws"
          },
          {
            "href": "/training/state-laws-dram-shop",
            "label": "Dram Shop Liability"
          },
          {
            "href": "/training/state-laws-mandatory-server-training",
            "label": "Mandatory Server Training"
          },
          {
            "href": "/training/reasonable-efforts",
            "label": "Reasonable Efforts"
          },
          {
            "href": "/training/policies",
            "label": "Policies"
          }
        ]
      }
    ]
  },
  {
    "title": "Fan Programs",
    "href": "/fan-education-101",
    "groups": [
      {
        "title": "Programs",
        "links": [
          {
            "href": "/fan-education-101",
            "label": "Responsible Consumer Programs"
          },
          {
            "href": "/about/fan-engagement-offerings",
            "label": "Fan Engagement Offerings"
          },
          {
            "href": "/sweepstakes",
            "label": "Sweepstakes"
          },
          {
            "href": "/sweepstakes/raise-one-million-arms",
            "label": "Raise One Million ARMs"
          }
        ]
      },
      {
        "title": "Sweepstakes by league",
        "links": [
          {
            "href": "/sweepstakes/nfl",
            "label": "NFL"
          },
          {
            "href": "/sweepstakes/nba",
            "label": "NBA"
          },
          {
            "href": "/sweepstakes/nhl",
            "label": "NHL"
          },
          {
            "href": "/sweepstakes/baseball",
            "label": "MLB"
          },
          {
            "href": "/sweepstakes/mls",
            "label": "MLS"
          },
          {
            "href": "/sweepstakes/nascar",
            "label": "NASCAR"
          },
          {
            "href": "/sweepstakes/ncaa",
            "label": "NCAA"
          },
          {
            "href": "/sweepstakes/live-nation",
            "label": "Live Nation"
          }
        ]
      },
      {
        "title": "Safe driving",
        "links": [
          {
            "href": "/about/drive-sober-or-get-pulled-over",
            "label": "Drive Sober or Get Pulled Over"
          },
          {
            "href": "/about/nhtsa-and-team-coalition-buzzed-driving-is-drunk-driving",
            "label": "Buzzed Driving Is Drunk Driving"
          }
        ]
      }
    ]
  },
  {
    "title": "Members & Partners",
    "href": "/about/membership-benefits",
    "groups": [
      {
        "title": "Membership",
        "links": [
          {
            "href": "/about/membership-benefits",
            "label": "Membership Benefits"
          },
          {
            "href": "/about/members-and-partners",
            "label": "Members & Partners"
          }
        ]
      },
      {
        "title": "Committees",
        "links": [
          {
            "href": "/about/committee-structure-training",
            "label": "Training"
          },
          {
            "href": "/about/committee-structure-comms-marketing",
            "label": "Marketing & Communications"
          },
          {
            "href": "/about/committee-structure-governance-finance",
            "label": "Governance & Finance"
          },
          {
            "href": "/about/committee-structure-membership",
            "label": "Membership"
          },
          {
            "href": "/about/committee-assignments",
            "label": "Committee Assignments"
          }
        ]
      },
      {
        "title": "Meetings & minutes",
        "links": [
          {
            "href": "/about/summer-2026-stakeholders",
            "label": "Summer 2026 Stakeholders Meeting"
          },
          {
            "href": "/about/membership-calls-and-meetings-minutes",
            "label": "Membership Meeting Minutes"
          },
          {
            "href": "/about/board-of-directors-meetings-minutes",
            "label": "Board Meeting Minutes"
          },
          {
            "href": "/about/archive",
            "label": "Meetings & Reports Archive"
          }
        ]
      }
    ]
  },
  {
    "title": "News & Resources",
    "href": "/news",
    "groups": [
      {
        "title": "Newsroom",
        "links": [
          {
            "href": "/news",
            "label": "Latest News"
          },
          {
            "href": "/news/calendar",
            "label": "Calendar"
          },
          {
            "href": "/news?cat=Press%20Release",
            "label": "Press Releases"
          },
          {
            "href": "/media-mentions",
            "label": "Media Mentions"
          },
          {
            "href": "/newsletters",
            "label": "Newsletter Archive"
          }
        ]
      },
      {
        "title": "Resources",
        "links": [
          {
            "href": "/news/annual-reports",
            "label": "Annual Reports"
          },
          {
            "href": "/news/resources",
            "label": "Resources"
          },
          {
            "href": "/news/media-kit",
            "label": "Media Kit"
          },
          {
            "href": "/news/editorials-articles",
            "label": "Editorials & Articles"
          },
          {
            "href": "/training/awards",
            "label": "Awards"
          }
        ]
      },
      {
        "title": "Stay connected",
        "links": [
          {
            "href": "/newsletter-subscription",
            "label": "Subscribe to The Reasonable Effort"
          },
          {
            "href": "/contact",
            "label": "Contact Us"
          }
        ]
      }
    ]
  },
  {
    "title": "About",
    "href": "/about",
    "groups": [
      {
        "title": "Who we are",
        "links": [
          {
            "href": "/team-101",
            "label": "TEAM Coalition 101"
          },
          {
            "href": "/about/about-team-history",
            "label": "Our History"
          },
          {
            "href": "/about/board-and-staff",
            "label": "Board & Staff"
          }
        ]
      },
      {
        "title": "Policies & contact",
        "links": [
          {
            "href": "/about/privacy",
            "label": "Privacy Policy"
          },
          {
            "href": "/contact",
            "label": "Contact Us"
          }
        ]
      }
    ]
  }
]

export const FDLFDD_NAV: NavSection = {
  title: 'FDLFDD',
  href: '/fdlfdd',
  groups: [
    {
      title: 'Leagues',
      links: [
        {href: '/fdlfdd/nfl', label: 'NFL'},
        {href: '/fdlfdd/mlb', label: 'MLB'},
        {href: '/fdlfdd/nba', label: 'NBA'},
        {href: '/fdlfdd/nhl', label: 'NHL'},
        {href: '/fdlfdd/mls', label: 'MLS'},
      ],
    },
    {
      title: 'Venues & events',
      links: [
        {href: '/fdlfdd/nascar', label: 'NASCAR'},
        {href: '/fdlfdd/live-nation', label: 'Live Nation'},
        {href: '/fdlfdd/ncaa', label: 'NCAA'},
        {href: '/fdlfdd/sma', label: 'SMA'},
      ],
    },
    {
      title: 'Standings',
      links: [
        {href: '/fdlfdd/nfl/standings', label: 'NFL standings'},
        {href: '/fdlfdd/mlb/standings', label: 'MLB standings'},
        {href: '/fdlfdd/nba/standings', label: 'NBA standings'},
        {href: '/fdlfdd/nhl/standings', label: 'NHL standings'},
        {href: '/fdlfdd/mls/standings', label: 'MLS standings'},
      ],
    },
  ],
}
NAV.push(FDLFDD_NAV)

export const UTILITY: {href: string; label: string; external?: boolean}[] = [
  {href: 'https://trainingdatabase.teamcoalition.org/', label: 'Trainer Login', external: true},
  {href: 'http://fansdontletfansdrivedrunk.org/', label: 'Fans Don’t Let Fans Drive Drunk', external: true},
  {href: '/certification-card-request', label: 'Certification card request'},
  {href: '/newsletter-subscription', label: 'Newsletter'},
  {href: '/contact', label: 'Contact'},
  {href: '/search', label: 'Search'},
]

const norm = (p: string) => (p.split('?')[0].replace(/\/+$/, '') || '/').toLowerCase()

/** Which top-level menu section a page belongs to (used for the sidebar and breadcrumbs). */
export function sectionFor(path: string): NavSection | undefined {
  const p = norm(path)
  for (const s of NAV) for (const g of s.groups) for (const l of g.links) if (norm(l.href) === p) return s
  if (p.startsWith('/training') || p === '/certification-card-request') return NAV[0]
  if (p.startsWith('/sweepstakes') || p.startsWith('/fan-education')) return NAV[1]
  if (p.startsWith('/about/') && /meeting|member|stakeholder|events-fy|committee|webinar|vote/.test(p)) return NAV[2]
  if (p.startsWith('/news') || p.startsWith('/media-mentions') || p.startsWith('/newsletter') || p.startsWith('/posts')) return NAV[3]
  if (p.startsWith('/about') || p === '/team-101' || p === '/contact') return NAV[4]
  return undefined
}
