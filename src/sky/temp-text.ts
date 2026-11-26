// TEMPORARY (M1 to M3 only). Every string here is copied from reference/orbit-prototype.html and moves to
// content/ in M3.4, when this file is deleted. Keeping it in one place lets M3 remove it in one step.
// The shapes mirror the content schemas in docs/03-CONTENT.md so the components keep their props.

export interface TempSection {
	// Body id this section belongs to (also the M1 #hash)
	id: string;
	title: string;
	designation: string;
	discovered: string;
	class: string;
	subclass?: string;
	observers?: string;
	lede: string;
	// Run-in paragraphs: [heading, text]
	paragraphs: [string, string][];
	readings: { label: string; value: string }[];
	outputs: string[];
	tools?: string;
	figureCaption: string;
	hoverName: string;
	// CV only: "The full CV is [available as a PDF]."
	pdf?: { before: string; linkText: string; after: string; href: string };
}

export interface TempLogEntry {
	id: string;
	title: string;
	dates: string;
	role: string;
	text: string;
	// Present for entries with an orbiting body
	hoverName?: string;
	designation?: string;
}

export const TEMP_SITE = {
	metaTitle: "Justin Domagala-Tang",
	name: "Justin Domagala-Tang",
	taglinePrimary: "Physics & Scientific Computing Undergraduate, Western University",
	taglineSecondary: "Data Analysis, Machine Learning, Optimization & Simulation",
	navLabel: "Sections",
	navAbout: "About",
	navResearch: "Research",
	navCv: "CV",
	navLogbook: "Logbook",
	backLabel: "Back",
	labelDesignation: "Designation",
	labelDiscovered: "Discovered",
	labelClass: "Class",
	labelSubclass: "Subclass",
	labelObservers: "Observers",
	labelOutputs: "Outputs",
	labelTools: "Tools",
	figurePrefix: "Fig. 1.",
	footerPhotographyLabel: "See my photography",
	footerPhotographyUrl: "#",
	footerLinks: [
		{ label: "Email", url: "mailto:jdomaga2@uwo.ca" },
		{ label: "LinkedIn", url: "https://linkedin.com/in/justind-t" },
		{ label: "GitHub", url: "https://github.com/JustinD-T" },
	],
	themeToLight: "Light mode",
	themeToDark: "Dark mode",
	hintDesktop: "Move to perturb. Drag across empty space to throw a comet.",
	hintTouchPull: "Touch and drag to pull the system",
	hintTouchThrow: "Drag to throw a comet",
	touchGravity: "Gravity",
	touchComet: "Comet",
	canvasLabel: "Interactive orbiting system. Use the navigation to open each section.",
	touchSwitchLabel: "What a touch does",
} as const;

export const TEMP_SECTIONS: TempSection[] = [
	{
		id: "about",
		title: "About me",
		hoverName: "About me",
		designation: "(1) Domagala-Tang",
		discovered: "2006",
		class: "Central body",
		lede: "I’m a third-year Honours Physics student at Western, majoring in Scientific Computing. My research lives where observation meets computation: pulling faint meteors out of noisy camera frames, correcting wind forecasts with contrails, and now asking how much warning we get before near-Earth asteroids slip past.",
		paragraphs: [
			[
				"Where I’m headed",
				"Graduate work in planetary physics or astrodynamics, with space situational awareness and planetary defence as the long game.",
			],
			[
				"Outside the lab",
				"I direct photography for the CAISA Fashion Show, shoot film, volunteer as a Science Soph, and disappear on portaging trips when I can.",
			],
		],
		readings: [
			{ label: "Program", value: "Honours BSc Physics, Scientific Computing" },
			{ label: "Expected", value: "Spring 2028" },
			{ label: "Standing", value: "Dean’s Honour List, both years" },
		],
		outputs: [],
		figureCaption: "Photo caption goes here.",
	},
	{
		id: "wmg",
		title: "Faint meteors",
		hoverName: "Faint meteors",
		designation: "2025 GD",
		discovered: "Apr – Sep 2025",
		class: "Western Meteor Physics Group",
		subclass: "Summer Research Intern",
		observers: "Dr. Peter Brown, Dr. Denis Vida",
		lede: "Sensitive EMCCD cameras catch meteors far too faint for the eye, but reducing each one by hand was slow and limited how precisely their paths could be measured.",
		paragraphs: [
			[
				"The work",
				"I built an automated reduction pipeline that finds each meteor in the frames with computer vision, then fits its position and shape frame by frame using particle-swarm optimisation and numerical function fitting.",
			],
			[
				"Why it matters",
				"Faint meteoroids are the population most likely to strike satellites. Automating the reduction made a backlog of observations usable for physical-property and trajectory studies, and helped establish the cameras as scientifically viable for that work.",
			],
		],
		readings: [
			{ label: "Spatial accuracy", value: "4× better than manual" },
			{ label: "Uncertainty", value: "3× lower" },
			{ label: "Unlocked", value: "~200,000 trajectories" },
		],
		outputs: [
			"first-author paper in preparation for Experimental Astronomy",
			"talk at Asteroids, Comets, Meteors 2026 in Poznań, CSA-funded",
			"results presented to NASA’s Meteoroid Environment Office",
			"co-author on a new iron-meteoroid entry model (JGR Planets, in review)",
		],
		tools: "Python, OpenCV, PySwarms, NumPy, SciPy, Astropy",
		figureCaption: "Photo caption goes here.",
	},
	{
		id: "submm",
		title: "Quantum subradiance",
		hoverName: "Quantum subradiance",
		designation: "2025 RD",
		discovered: "Sep 2025 – Apr 2026",
		class: "Submillimetre Astronomy Lab",
		subclass: "Undergraduate Researcher",
		observers: "Dr. Martin Houde",
		lede: "Under the right conditions a group of molecules can radiate collectively and partly cancel its own emission. We set out to observe that steady-state subradiance in a room-temperature molecular gas, testing the mechanism proposed by Houde and Rajabi (2025).",
		paragraphs: [
			[
				"The work",
				"I designed and assembled the precision optics for the experiment, revising components as the setup evolved, and wrote the data processing tools used to analyse each run. Partway through, we moved the target gas from CO to CH₃CN near 331 GHz.",
			],
			[
				"Where it stands",
				"Gas-phase thermal emission has been detected; beam-on measurements are the next step, with publication the aim if the signal holds.",
			],
		],
		readings: [
			{ label: "Target", value: "CH₃CN, ~331.07 GHz" },
			{ label: "Status", value: "Thermal emission detected" },
		],
		outputs: [
			"2nd place, Physics Undergraduate Research Conference 2026",
			"3rd place, Western Student Research Conference 2026",
			"Scholars Electives research report",
		],
		tools: "Python, PyVISA, PySerial, optical alignment, high-vacuum systems",
		figureCaption: "Photo caption goes here.",
	},
	{
		id: "delft",
		title: "Contrail winds",
		hoverName: "Contrail winds",
		designation: "2026 GD",
		discovered: "Apr – Aug 2026",
		class: "TU Delft Aerospace Engineering",
		subclass: "Mitacs Globalink Visiting Researcher",
		observers: "Dr. Vincent Meijer, Dr. Denis Vida",
		lede: "Contrails drift with the upper-tropospheric wind, so a camera watching them is quietly measuring it. Weather reanalyses like ERA5 often get those winds wrong, and that error matters for predicting which flights form warming contrails.",
		paragraphs: [
			[
				"The work",
				"I installed a contrail detection camera at the NEOSAT Lab, tracked contrails across all-sky imagery with robust line fitting, and turned their drift into wind measurements. Those feed a Gaussian-process model that learns ERA5’s wind bias across space, altitude, and time.",
			],
			[
				"The model",
				"A separable Matérn kernel with exact Cholesky inference, GPU-accelerated, treating each observation as an average along the contrail’s path.",
			],
		],
		readings: [
			{ label: "Wind RMSE", value: "2.50 → 1.84 m/s" },
			{ label: "Error above noise floor", value: "~60% removed" },
			{ label: "Mean bias", value: "+0.65 → +0.10 m/s" },
		],
		outputs: ["presented at the London Contrail Workshop 2026"],
		tools: "Python, CuPy, xarray, pyproj, ERA5, ADS-B",
		figureCaption: "Photo caption goes here.",
	},
	{
		id: "pha",
		title: "Planetary defence",
		hoverName: "Planetary defence",
		designation: "2026 RD",
		discovered: "Sep 2026 – present",
		class: "Western Physics & Astronomy",
		subclass: "Scholars Electives Researcher",
		observers: "Prof. Paul Wiegert",
		lede: "When a new near-Earth asteroid is found, how long do we have before it passes Earth, and does the direction it approaches from decide that? Some are only spotted after closest approach.",
		paragraphs: [
			[
				"The approach",
				"Earlier studies mostly used simulated asteroid populations. I’m working from the real Minor Planet Center catalogue and JPL’s close-approach records, comparing warning time against solar elongation, size, miss distance, speed, and orbit class.",
			],
			[
				"Analyses",
				"Which objects were found before versus after closest approach; maps of where they sat relative to the Sun, coloured by days of warning; and back-propagated orbits to find when each first became plausibly visible, compared with when it was actually discovered.",
			],
		],
		readings: [
			{ label: "Data", value: "MPC catalogue, JPL CAD" },
			{ label: "Key variable", value: "Solar elongation" },
			{ label: "Status", value: "Early phase" },
		],
		outputs: [],
		tools: "Python, orbit propagation, MPC and JPL data",
		figureCaption: "Photo caption goes here.",
	},
	{
		id: "cv",
		title: "CV",
		hoverName: "CV",
		designation: "2028 CV",
		discovered: "Updated Nov 2026",
		class: "Curriculum vitae",
		lede: "A condensed version. The full document has every detail.",
		paragraphs: [
			[
				"Education",
				"Honours BSc Physics, Major in Scientific Computing, Western University, 2024 – 2028. Scholars Electives program; Dean’s Honour List 2024–25 and 2025–26.",
			],
			[
				"Research",
				"Planetary defence with Prof. Paul Wiegert (2026 – present); contrail winds at TU Delft (2026); quantum subradiance in the Submillimetre Astronomy Lab (2025 – 26); faint meteors with the Western Meteor Physics Group (2025).",
			],
			[
				"Presentations",
				"Asteroids, Comets, Meteors 2026, Poznań; London Contrail Workshop 2026; Global Meteor Network Annual Meeting 2026; PhUnC 2026 (2nd place); Western Student Research Conference 2026 (3rd place); WMG NASA Day 2025.",
			],
			[
				"Awards",
				"Rogers Family Award (2026); International Learning Award (2025); Western Scholarship of Distinction (2024).",
			],
		],
		readings: [
			{ label: "Papers", value: "1 in preparation, 2 co-authored" },
			{ label: "Languages", value: "English, French (DELF B1)" },
		],
		outputs: [],
		tools: "Python, C, C++, SQL, NumPy, SciPy, OpenCV, Qiskit, Ansys STK, Git, LaTeX, Docker",
		figureCaption: "Photo caption goes here.",
		pdf: { before: "The full CV is", linkText: "available as a PDF", after: ".", href: "#cv" },
	},
];

// Research dropdown order (content `order` field in M3)
export const TEMP_RESEARCH_ORDER = ["pha", "delft", "submm", "wmg"];

export const TEMP_LOGBOOK = {
	title: "Logbook",
	entries: [
		{
			id: "skylark",
			title: "Western Skylark CubeSat",
			role: "Orbital Dynamics Team Lead",
			dates: "Nov 2024 – Sep 2025",
			text: "Ran CSA-mandated orbital tests for a 3U CubeSat using Ansys STK and NASA DAS.",
			hoverName: "Skylark CubeSat",
			designation: "2024 VD",
		},
		{
			id: "cfs",
			title: "CAISA Fashion Show",
			role: "Director of Photography",
			dates: "Sep 2025 – present",
			text: "Leads a five-person photo team for one of Canada’s largest student-run charity fashion shows.",
			hoverName: "CAISA Photography",
			designation: "2025 RF",
		},
		{
			id: "quantum",
			title: "Western Quantum Computing Club",
			role: "Quantum Developer",
			dates: "Sep 2024 – Apr 2025",
			text: "Formulated QUBO portfolio optimisation problems with D-Wave Ocean and Qiskit.",
			hoverName: "Quantum Club",
			designation: "2024 RQ",
		},
		{
			id: "vsa",
			title: "Vietnamese Students’ Association",
			role: "VP External Affairs",
			dates: "Sep 2025 – present",
			text: "Finds and manages the association’s sponsorships.",
			hoverName: "VSA External Affairs",
			designation: "2025 RV",
		},
		{
			id: "soph",
			title: "Science Soph",
			role: "Orientation Leader",
			dates: "May 2026 – present",
			text: "Guides first-year science students through O-Week and into campus life.",
		},
		{
			id: "hack",
			title: "Hackathons",
			role: "HackWestern, NASA Space Apps, QAI GenQ Calgary",
			dates: "2025 – 2026",
			text: "Placed 5th at QAI GenQ Calgary.",
		},
	] as TempLogEntry[],
};
