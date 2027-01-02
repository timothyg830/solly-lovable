export type ComparisonStory = {
  slug: string;
  name: string;
  category: string;
  title: string;
  description: string;
  takeaway: string;
  sections: { title: string; paragraphs: string[] }[];
  sources: { label: string; url: string }[];
};

// Editorial scenarios, not customer testimonials or measured migration results.
export const comparisonStories: ComparisonStory[] = [
  {
    slug: "dreamliner",
    name: "Dreamliner",
    category: "Server management vs. membership planning",
    title: "DisMembership vs. Dreamliner: keeping a server safe is only half the story",
    description: "A gaming club wants both a well-run Discord and a clear supporter membership. Here is where each tool fits, and why they need not replace each other.",
    takeaway: "Choose Dreamliner for server operations; consider DisMembership when the next task is organising a membership. They can serve different jobs in the same community.",
    sections: [
      { title: "The community before the decision", paragraphs: [
        "Imagine a gaming club that runs weekly matches and a monthly tournament. The public channels are busy, volunteers handle moderation, and regular players have asked how they can support the organisers. The owner is facing two separate problems: keeping the server welcoming and describing an offer people would actually want to join.",
        "A bot that welcomes newcomers does not, by itself, settle what belongs in a supporter tier. Equally, a membership page does not replace anti-spam rules or staff judgement. Separating those needs makes the comparison more useful than asking which product is simply ‘better’."
      ] },
      { title: "What Dreamliner brings to the server", paragraphs: [
        "Dreamliner describes its product as a Discord management and moderation bot. Its published features include Passport verification, automated moderation, moderation case histories, server activity analytics, and a music player. Those features address the everyday work of running a server: checking new arrivals, spotting suspicious behaviour, and giving moderators context.",
        "For this club, that is valuable even before anyone pays for anything. If raids or spam are the immediate concern, the owner should evaluate those moderation tools first. This comparison does not assume Dreamliner lacks other features; it focuses on the capabilities described in its official documentation."
      ] },
      { title: "Where the membership question begins", paragraphs: [
        "Now the organisers want a supporter offer with tournament updates, an optional coaching session, and a clear launch date. DisMembership approaches that work through memberships, named tiers, descriptions, perks, and a public page the owner can share. The owner can explain the offer outside a Discord announcement and edit it as plans change.",
        "Staff can also propose upcoming membership ideas in DisMembership’s planning board, while the owner reviews them separately. For a volunteer team, that distinction matters: suggesting a coaching perk should not automatically mean promising it to paying members. The team can agree on the offer before publishing it."
      ] },
      { title: "A practical launch, not a magic switch", paragraphs: [
        "The club would keep moderation rules in Discord and use DisMembership to organise the supporter offer. Before launch, it should review the public membership page, confirm who delivers each perk, and test the intended joining and payment experience. Paid memberships require a correctly configured payment account; adding a page is not proof that a bank deposit has arrived.",
        "Any Discord role automation also needs its own setup and testing. The organisers should check permissions and verify access with a test member rather than assume that installing a bot completes every connection. Existing members need a clear explanation of what remains free and what the supporter offer adds."
      ] },
      { title: "Which approach fits?", paragraphs: [
        "Dreamliner is the relevant starting point when the club’s problem is verification, moderation, or server activity. DisMembership is worth considering when the work is designing, reviewing, and publishing a membership. A community may reasonably use both, because operational safety and membership planning are different responsibilities.",
        "The deciding question is not which dashboard has more buttons. It is which task is taking the team’s time today. Keep the server safe first, then offer only the perks the team has the capacity to deliver."
      ] }
    ],
    sources: [
      { label: "Dreamliner — official product overview", url: "https://www.dreamliner.site/" },
      { label: "Dreamliner — installation and permissions guide", url: "https://www.dreamliner.site/helpcenter/getting-started/add-dreamliner" }
    ]
  },
  {
    slug: "mee6",
    name: "MEE6",
    category: "Two approaches to Discord memberships",
    title: "DisMembership vs. MEE6: from a paid role to a membership the whole team can plan",
    description: "An illustration community is preparing a paid critique group. Compare MEE6’s subscription and role offering with DisMembership’s membership and staff-planning workflow.",
    takeaway: "MEE6 already offers Discord subscriptions and roles. Evaluate DisMembership for its membership workspace and owner-reviewed planning, not because MEE6 cannot monetise a server.",
    sections: [
      { title: "The offer starts with a promise", paragraphs: [
        "Consider an illustration community with open sketch channels and a smaller weekly critique group. The organisers want to charge for structured feedback, not for every conversation in the server. They need to explain what a member receives, keep the free community welcoming, and avoid selling more review sessions than their mentors can deliver.",
        "This is a real overlap between the two products. Both belong in a conversation about Discord memberships. The useful comparison is how the owner wants to organise the offer and its delivery, rather than pretending that only one product has paid tiers."
      ] },
      { title: "What MEE6 already offers", paragraphs: [
        "MEE6’s official membership page describes custom monthly subscriptions, named plans, prices, descriptions, perks, and a branded public Monetize page. It also describes automatically assigning Discord roles to subscribers and using roles to grant access to private channels or a paid server.",
        "For a community that primarily wants a recurring subscription tied to a Discord role, that is a directly relevant offering. An owner already using MEE6 should investigate its current membership setup before deciding to move. Payment availability, fees, and account requirements should be checked with MEE6 rather than inferred from an old comparison."
      ] },
      { title: "How the same team would work in DisMembership", paragraphs: [
        "In DisMembership, the owner can draft the critique membership, describe its tiers and perks, and publish a shareable membership page. The team can discuss the upcoming offer through collaboration and submit suggestions to the planning board. The owner reviews proposals separately before accepting them as planned work.",
        "For this illustration group, a staff member might propose a portfolio-review tier while another flags the time commitment. The board makes those ideas visible without treating them as a published promise. That is a planning workflow, not a claim that DisMembership guarantees higher revenue or better attendance."
      ] },
      { title: "What a careful comparison would test", paragraphs: [
        "The organisers should create a small trial offer and examine the entire member journey: reading the perks, choosing a tier, completing any payment, and receiving the expected access. They should also check how staff see the membership and how the owner changes an offer without confusing existing members.",
        "DisMembership’s payment and bot setup must be verified for the actual server. A public link does not prove that every Discord role has been mapped correctly. Likewise, moving to any new platform does not automatically migrate subscriptions, payment details, or access rules. Keep the current service working until the replacement flow has been tested."
      ] },
      { title: "The decision for this community", paragraphs: [
        "MEE6 makes sense to evaluate when subscription-to-role access is the central requirement, especially if the server already relies on its tools. DisMembership is worth evaluating when membership design and shared staff planning are central to the team’s work. Neither choice removes the need to deliver the critique sessions being sold.",
        "The owner should compare the actual setup effort and ongoing responsibilities, not just the appearance of a checkout page. A clear, sustainable offer on the right platform is more useful than an ambitious tier nobody has time to run."
      ] }
    ],
    sources: [{ label: "MEE6 — official memberships overview", url: "https://mee6.xyz/en/memberships" }]
  },
  {
    slug: "patreon",
    name: "Patreon",
    category: "Creator membership vs. Discord-first planning",
    title: "DisMembership vs. Patreon: when the community lives in Discord",
    description: "A creator runs a study group alongside a broader content audience. Follow the decision between Patreon tiers with Discord benefits and a DisMembership membership centred on the server.",
    takeaway: "Evaluate Patreon when the broader creator membership is the centre of the offer; consider DisMembership when the Discord community and its planned memberships are the centre.",
    sections: [
      { title: "One creator, two kinds of audience", paragraphs: [
        "Picture a creator who publishes tutorials and hosts a Discord study group. Some supporters want behind-the-scenes material, while others mostly want scheduled study sessions and a place to ask questions. The creator is considering one membership that covers everything, or a separate offer built around the Discord group.",
        "The first decision is about the audience, not the software. If the membership is mainly a relationship with the creator’s work, it may belong alongside that work. If it is mainly a community programme, the server’s schedule, perks, and staff responsibilities may deserve their own membership page."
      ] },
      { title: "Patreon can include Discord benefits", paragraphs: [
        "Patreon supports paid tiers and benefits, and its official Discord guide explains how to connect a server and assign Discord roles to Patreon tiers. That means Discord access can be part of a Patreon membership; it is not accurate to describe Patreon as unable to support a Discord community.",
        "Its documented setup includes creating member-specific roles, connecting Discord to Patreon, placing the Patreon bot appropriately in the role hierarchy, and assigning roles to tiers. Creators should check those requirements for their own server and read the current troubleshooting guidance before depending on access automation."
      ] },
      { title: "What a Discord-centred offer looks like in DisMembership", paragraphs: [
        "The study group could instead use DisMembership to describe a membership focused on its community: weekly study rooms, resource packs, and a clearly defined session schedule. The owner can create tiers, edit their perks, and share a public membership link in Discord. Launch and end dates can help frame a limited study programme.",
        "Staff planning is another part of that workflow. A tutor can propose a new revision tier and the owner can review it before the team commits. DisMembership’s AI builder can help draft an offer, but the owner still needs to review its wording and confirm that every promised session and resource is realistic."
      ] },
      { title: "Avoid making members pay twice by accident", paragraphs: [
        "If the creator already has supporters on Patreon, a new DisMembership offer needs a clear boundary. Explain whether the Discord programme is included in the existing membership, a separate purchase, or an alternative for new members. Do not imply that subscriptions or stored payment details transfer automatically between platforms.",
        "Before changing an existing arrangement, document who currently receives access and test the new joining process. Keep support available for members whose Discord accounts or roles are not connected as expected. Paid access is a continuing responsibility, not a one-time launch task."
      ] },
      { title: "Choose around the membership’s centre of gravity", paragraphs: [
        "Patreon is a relevant option when the creator’s broader membership and its benefits are the main offer, with Discord as one connected benefit. DisMembership is worth considering when the server itself is the focus and the team wants a dedicated space to design and review memberships around it.",
        "There is no universal winner in this scenario. The right choice is the one members can understand and the team can maintain. Compare current payment requirements, access behaviour, and day-to-day management before making a commitment."
      ] }
    ],
    sources: [
      { label: "Patreon — setting up Discord for members", url: "https://support.patreon.com/hc/en-us/articles/213552323-Setting-up-Discord-for-your-members" },
      { label: "Patreon — paid tiers and benefits", url: "https://support.patreon.com/hc/en-us/articles/203913559-How-to-set-up-paid-tiers-and-benefits" }
    ]
  }
];