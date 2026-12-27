/**
 * WHAT AN OFFERING-MADE CARD OFTEN NEEDS (owner, 2026-12-27 06:56 UTC+2: "Do online research for possible activities, resources, etc. that may required for each
 * category, and group of service... depending on the offering place them in their related i"; 06:58: "Similarly ... for the other offering types"): the Resources
 * and the Team "i" of each card an Offering makes, by its Type and kind. Read from the US Department of Labor's O*NET task and technology lists for the work
 * nearest each kind (the code beside each); the cards around the making carry the lists of their own work. Names only: no price, rate or hours.
 */

interface MadeCardHelp {
    resources: readonly string[];
    team: readonly string[];
}

/** A Service, by What do they have at the end? (O34). */
const SERVICE: Readonly<Record<string, MadeCardHelp>> = {
    // (Self-enrichment teachers 25-3021, Exercise trainers and group fitness instructors 39-9031.)
    skill: {
        resources: ["The equipment you teach with (such as weights and mats, looms, instruments or tools)", "Kits, materials and handouts for each learner", "A laptop with a screen or projector", "Booking and scheduling software", "A course platform for online lessons"],
        team: ["A venue (Site Hire)", "An assistant tutor or instructor"]
    },
    // (Massage therapists 31-9011, Hairdressers, hairstylists and cosmetologists 39-5012.)
    experience: {
        resources: ["A treatment table, couch or chair", "Hand tools and the products you use on clients", "Towels and linen", "Cleaning and sanitising kit", "Booking software and client records"],
        team: ["The product suppliers", "A laundry service", "A venue or a room to rent (Site Hire)"]
    },
    // (Web and digital interface designers 15-1255, Graphic designers 27-1024.)
    work: {
        resources: ["A laptop with the design or development software you build with", "Cloud storage and file sharing", "A project tracker", "Templates and a component library"],
        team: ["A freelance developer or designer", "A copywriter"]
    },
    // (Management analysts 13-1111.)
    advice: {
        resources: ["A laptop with office, spreadsheet and data analysis software", "Report and presentation templates", "A video call plan", "Survey or interview tools"],
        team: ["A specialist adviser for the parts outside your field"]
    },
    // (Maids and housekeeping cleaners 37-2012, Janitors and cleaners 37-2011.)
    task: {
        resources: ["The work equipment (such as vacuum cleaners, mops, carts or powered machines)", "Supplies used on each job", "A vehicle or travel to each job", "A scheduling app"],
        team: ["The suppliers of the supplies", "A subcontractor for busy weeks"]
    }
};

/** A Digital product, by What kind is it? (O31), and Which? (O32) for something to read, watch or listen to. */
const DIGITAL: Readonly<Record<string, MadeCardHelp>> = {
    // (Software developers 15-1252.)
    software: {
        resources: ["A laptop and the devices you test on", "A code repository (such as GitHub or GitLab)", "Hosting or a cloud plan", "A bug and task tracker", "App store developer accounts"],
        team: ["A freelance developer", "A designer for the screens"]
    },
    // (Writers and authors 27-3043.)
    book: { resources: ["Word processing software", "Design and layout software", "Images and their licences"], team: ["An editor", "A cover designer"] },
    course: { resources: ["A camera and microphone", "Video editing software", "A course platform", "Slides and workbooks"], team: ["A video editor"] },
    newsletter: { resources: ["An email marketing tool", "Images and their licences"], team: ["A copy editor"] },
    // (Film and video editors 27-4032.)
    music: { resources: ["A microphone and audio interface", "Music or sound editing software", "Instruments"], team: ["A mixing or mastering engineer", "Session musicians"] },
    video: { resources: ["A camera, lights and microphone", "Video editing software", "Music and footage licences"], team: ["A video editor"] },
    // (Graphic designers 27-1024.)
    files: { resources: ["Design software", "Fonts and images with their licences", "File hosting for downloads"], team: ["An illustrator or designer"] }
};

/** A Physical product you make, by What kind is it? (O31). */
const PHYSICAL: Readonly<Record<string, MadeCardHelp>> = {
    // (Tailors, dressmakers and custom sewers 51-6052.)
    clothing: { resources: ["A sewing machine and overlocker", "A cutting table, shears and tape measures", "An iron or pressing machine", "Fabric, thread and trims", "Pattern or design software"], team: ["The fabric suppliers", "A pattern cutter"] },
    // (Jewellers and precious stone and metal workers 51-9071.)
    jewellery: { resources: ["A jeweller's bench and hand tools", "A polishing wheel", "Soldering kit", "A magnifier and measuring tools", "Metals, stones and findings", "Jewellery design (CAD) software"], team: ["The metal and stone suppliers", "A casting service"] },
    // (Cabinetmakers and bench carpenters 51-7011.)
    home: { resources: ["Hand and power tools", "A workbench and clamps", "Sanding and finishing kit", "The materials you make with"], team: ["The material suppliers"] },
    // (Fine artists 27-1013.)
    art: { resources: ["Drawing and painting materials", "A printer, or a print studio's time", "Paper and card", "A camera for reference photos"], team: ["A print service", "A framer"] },
    // (Electrical and electronic equipment assemblers 51-2022.)
    electronics: { resources: ["A soldering station", "A multimeter and test kit", "Hand tools (drills, cutters, calipers)", "Parts and components"], team: ["The component suppliers", "A circuit board maker"] }
};
/** The kinds with no list of their own: the making's common tools and materials. */
const PHYSICAL_COMMON: MadeCardHelp = { resources: ["The tools and machines you make with", "A workbench and storage", "The materials and parts each one uses"], team: ["The material suppliers"] };

/** The Resources and Team "i" of each card an Offering makes, by its Type and answers; undefined where it has none. */
export function madeCardHelp(cardId: string, type: string, answers: Readonly<Record<string, readonly string[] | undefined>>): MadeCardHelp | undefined {
    const first = (id: string) => answers[id]?.[0] ?? "";
    switch (cardId) {
        case "prepare": return SERVICE[first("o34")];
        case "make": return type === "Physical product" ? PHYSICAL[first("o31")] ?? PHYSICAL_COMMON : undefined;
        case "build": return DIGITAL.software;
        case "write": return DIGITAL[first("o32")];
        case "design": return DIGITAL.files;
        case "workshop": return { resources: ["Machinery and tools", "Workbenches, shelving and storage", "Power points, lighting and ventilation"], team: ["An electrician", "The machine supplier or installer"] };
        case "suppliers": return { resources: ["Samples and a first small order"], team: ["The suppliers, makers or contractors you compare"] };
        case "stock": return { resources: ["Shelving and storage boxes", "Scales or counting tools", "Stock-keeping software"], team: ["The suppliers or the maker"] };
        case "update": return { resources: ["Hosting or a cloud plan", "A bug and task tracker", "The devices you test on"], team: ["A freelance developer"] };
        case "sessions": return { resources: ["Tables and chairs", "Each participant's kit and materials", "Cleaning kit"], team: ["A venue (Site Hire)"] };
        case "quote": return { resources: ["Proposal and contract templates", "An e-signature tool", "A video call plan"], team: ["A lawyer for your terms"] };
    }
    return undefined;
}
