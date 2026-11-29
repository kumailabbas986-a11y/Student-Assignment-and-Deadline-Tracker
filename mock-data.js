/* This file contains mock records only. App behavior belongs in script.js. */
const MOCK_USERS = [
  {
    id: "mock-admin",
    username: "admin",
    email: "admin@tracker.local",
    password: "Admin@123",
    role: "admin",
    displayName: "Admin",
    shortName: "Admin"
  },
  {
    id: "mock-user",
    username: "user",
    email: "user@tracker.local",
    password: "User@123",
    role: "user",
    displayName: "Muhammad Kumail Abbas",
    shortName: "Kumail"
  },
  {
    id: "mock-advisor",
    username: "advisor",
    email: "advisor@tracker.local",
    password: "Advisor@123",
    role: "advisor",
    displayName: "Dr. Ayesha Khan",
    shortName: "Dr. Khan"
  }
];

const MOCK_SUBJECTS = [
  { id: "hci", code: "HCI-501", name: "Human-Computer Interaction", shortName: "Human-Computer Interaction", teacher: "Dr. Ayesha Khan", color: "purple", icon: "users", description: "Interaction design, usability testing, prototypes, and accessible experiences." },
  { id: "discrete", code: "MATH-301", name: "Discrete Structures", shortName: "Discrete Structures", teacher: "Prof. Bilal Ahmed", color: "blue", icon: "target", description: "Logic, sets, relations, graphs, proofs, and discrete mathematics." },
  { id: "calculus", code: "MATH-302", name: "Calculus", shortName: "Calculus", teacher: "Dr. Hamza Siddiqui", color: "amber", icon: "trend", description: "Limits, differentiation, integration, and their real-world applications." },
  { id: "english", code: "ENG-201", name: "English", shortName: "English", teacher: "Ms. Sara Malik", color: "green", icon: "book", description: "Academic writing, communication, literature, and critical reading." },
  { id: "pakistan-studies", code: "PST-101", name: "Pakistan Studies", shortName: "Pakistan Studies", teacher: "Dr. Usman Raza", color: "red", icon: "shield", description: "Pakistan’s history, ideology, society, institutions, and contemporary issues." },
  { id: "mobile", code: "MAD-401", name: "Mobile Application Development", shortName: "Mobile App Development", teacher: "Mr. Ali Hassan", color: "cyan", icon: "grid", description: "Mobile interfaces, application logic, APIs, storage, and deployment." },
  { id: "islamiat", code: "ISL-102", name: "Islamiat", shortName: "Islamiat", teacher: "Maulana Tariq Mehmood", color: "indigo", icon: "book", description: "Islamic studies, teachings, ethics, and their role in daily life." }
];

const MOCK_ASSIGNMENTS = [
  {
    id: "hci-usability-report",
    subjectId: "hci",
    title: "Usability Test Report",
    dueDate: "2026-11-27",
    priority: "high",
    status: "in-progress",
    notes: "Summarize participant results, SUS score, findings, and redesign decisions.",
    createdAt: "2026-11-16T09:00:00.000Z"
  },
  {
    id: "hci-prototype",
    subjectId: "hci",
    title: "Interactive Prototype Presentation",
    dueDate: "2026-12-02",
    priority: "high",
    status: "pending",
    notes: "Present the end-to-end prototype and explain your design decisions.",
    createdAt: "2026-11-17T09:00:00.000Z"
  },
  {
    id: "discrete-proofs",
    subjectId: "discrete",
    title: "Mathematical Proofs Practice",
    dueDate: "2026-11-26",
    priority: "medium",
    status: "in-progress",
    notes: "Complete the assigned induction and contradiction exercises.",
    createdAt: "2026-11-15T09:00:00.000Z"
  },
  {
    id: "discrete-graphs",
    subjectId: "discrete",
    title: "Graph Theory Problem Set",
    dueDate: "2026-12-05",
    priority: "medium",
    status: "pending",
    notes: "Solve the graph traversal and shortest-path questions.",
    createdAt: "2026-11-18T09:00:00.000Z"
  },
  {
    id: "calculus-integration",
    subjectId: "calculus",
    title: "Integration Assignment",
    dueDate: "2026-11-30",
    priority: "high",
    status: "pending",
    notes: "Complete the definite and indefinite integration worksheet.",
    createdAt: "2026-11-18T09:00:00.000Z"
  },
  {
    id: "calculus-derivatives",
    subjectId: "calculus",
    title: "Derivatives Quiz",
    dueDate: "2026-11-20",
    priority: "medium",
    status: "submitted",
    notes: "An online quiz covering product, quotient, and chain rules.",
    submittedAt: "2026-11-19T16:30:00.000Z",
    submissionNote: "Completed all 15 questions and reviewed the chain-rule solutions.",
    reviewedAt: "2026-11-20T11:10:00.000Z",
    createdAt: "2026-11-12T09:00:00.000Z"
  },
  {
    id: "english-essay",
    subjectId: "english",
    title: "Argumentative Essay Outline",
    dueDate: "2026-11-24",
    priority: "low",
    status: "completed",
    notes: "Write an introduction, three supporting arguments, and a conclusion.",
    submittedAt: "2026-11-23T14:15:00.000Z",
    submissionNote: "Submitted the outline with three arguments and supporting references.",
    reviewedAt: "2026-11-24T10:00:00.000Z",
    createdAt: "2026-11-10T09:00:00.000Z"
  },
  {
    id: "english-presentation",
    subjectId: "english",
    title: "Group Presentation Preparation",
    dueDate: "2026-12-07",
    priority: "low",
    status: "pending",
    notes: "Prepare a five-minute presentation on effective communication.",
    createdAt: "2026-11-19T09:00:00.000Z"
  },
  {
    id: "pakistan-issues",
    subjectId: "pakistan-studies",
    title: "Contemporary Issues Essay",
    dueDate: "2026-11-29",
    priority: "medium",
    status: "in-progress",
    notes: "Discuss one contemporary issue facing Pakistan in 800 words.",
    createdAt: "2026-11-14T09:00:00.000Z"
  },
  {
    id: "mobile-ui",
    subjectId: "mobile",
    title: "Mobile App UI Implementation",
    dueDate: "2026-11-28",
    priority: "high",
    status: "in-progress",
    notes: "Implement three responsive screens with accessible navigation.",
    createdAt: "2026-11-16T09:00:00.000Z"
  },
  {
    id: "mobile-api",
    subjectId: "mobile",
    title: "API Integration Task",
    dueDate: "2026-12-06",
    priority: "medium",
    status: "pending",
    notes: "Connect a mobile screen to a public API with loading and error states.",
    createdAt: "2026-11-19T09:00:00.000Z"
  },
  {
    id: "islamiat-reflection",
    subjectId: "islamiat",
    title: "Short Reflection on Social Responsibility",
    dueDate: "2026-12-01",
    priority: "low",
    status: "pending",
    notes: "Write a 500-word reflection linking Islamic ethics to social responsibility.",
    createdAt: "2026-11-18T09:00:00.000Z"
  }
];

/* The curated records above are augmented by a seeded generator so the
   workspace holds 100+ reproducible synthetic records for testing. */
const GENERATED_TITLE_PARTS = ["Reading response", "Problem set", "Lab exercise", "Worksheet", "Case study", "Quiz preparation", "Design critique", "Peer review", "Presentation outline", "Data exercise"];
const GENERATED_NOTES = [
  "Complete every question and bring your working to class.",
  "Use the rubric shared in the course folder.",
  "Submit a short reflection with the finished work.",
  "Work in pairs and note how the tasks were divided.",
  "Focus on clear structure and correct citations."
];

function createSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function generatedISODate(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function buildGeneratedAssignments() {
  const random = createSeededRandom(20261130);
  const pick = (items) => items[Math.floor(random() * items.length)];
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  const records = [];

  MOCK_SUBJECTS.forEach((subject) => {
    for (let index = 1; index <= 18; index += 1) {
      const offset = Math.round((random() - 0.48) * 84);
      const due = new Date(base);
      due.setDate(due.getDate() + offset);

      let status;
      if (offset < -2) status = random() < 0.72 ? "completed" : "submitted";
      else if (offset < 0) status = random() < 0.35 ? "completed" : random() < 0.6 ? "submitted" : "in-progress";
      else if (offset <= 7) status = random() < 0.58 ? "pending" : "in-progress";
      else status = random() < 0.82 ? "pending" : "in-progress";

      const record = {
        id: `gen-${subject.id}-${String(index).padStart(2, "0")}`,
        subjectId: subject.id,
        title: `${pick(GENERATED_TITLE_PARTS)} ${index}`,
        dueDate: generatedISODate(due),
        priority: pick(["high", "medium", "medium", "low", "low"]),
        status,
        notes: pick(GENERATED_NOTES),
        semester: "Current semester",
        createdAt: new Date(due.getTime() - 10 * 86400000).toISOString()
      };

      if (status === "submitted" || status === "completed") {
        record.submittedAt = new Date(due.getTime() - 86400000 * (1 + Math.floor(random() * 3))).toISOString();
        record.submissionNote = "Submitted through the workspace after checking the rubric.";
        if (status === "completed") record.reviewedAt = new Date(due.getTime() - 43200000).toISOString();
      }

      records.push(record);
    }
  });

  return records;
}

MOCK_ASSIGNMENTS.push(...buildGeneratedAssignments());

/* Course resources are synthetic records generated by script, so the
   resource search can be exercised without any live library service. */
const RESOURCE_TOPICS = {
  hci: ["Heuristic evaluation walkthrough", "SUS questionnaire guide", "Prototype critique", "Accessibility checklist", "Usability test script", "Consent form template", "Wireframe kit", "Contrast and colour guide", "Interview notes template"],
  discrete: ["Induction proofs", "Set theory notes", "Graph traversal", "Recurrence relations", "Truth tables", "Modular arithmetic", "Relations and functions", "Combinatorics", "Shortest-path algorithms"],
  calculus: ["Limits refresher", "Differentiation rules", "Integration techniques", "Applications of derivatives", "Sequences and series", "Partial fractions", "Improper integrals", "Optimisation problems", "Past paper solutions"],
  english: ["Academic writing guide", "Argument mapping", "Presentation skills", "Citation styles", "Reading comprehension", "Vocabulary builder", "Peer review checklist", "Essay structure", "Group discussion notes"],
  "pakistan-studies": ["Constitutional history", "Ideology notes", "Contemporary issues", "Institutions overview", "Map work", "Timeline of events", "Essay sources", "Past paper questions", "Presentation outline"],
  mobile: ["Layout basics", "Accessibility on Android", "API integration guide", "State management", "UI testing checklist", "Responsive layouts", "Storage options", "Release checklist", "Wireframe pack"],
  islamiat: ["Ethics notes", "Seerah timeline", "Social responsibility", "Hadith study guide", "Reflection template", "Past paper questions", "Arabic terms glossary", "Group discussion notes", "Reading list"]
};

const RESOURCE_TYPES = ["Lecture notes", "Reading", "Past paper", "Lab manual", "Video", "Template"];
const RESOURCE_TYPE_SUMMARIES = {
  "Lecture notes": "Slides and annotated notes from the weekly lecture.",
  "Reading": "Required reading with guiding questions.",
  "Past paper": "A previous assessment paper with marking notes.",
  "Lab manual": "Step-by-step lab tasks and safety notes.",
  "Video": "A recorded walkthrough of the key concepts.",
  "Template": "An editable template to start your submission."
};

function buildGeneratedResources() {
  const random = createSeededRandom(20261201);
  const base = new Date();
  base.setHours(0, 0, 0, 0);
  const records = [];

  MOCK_SUBJECTS.forEach((subject) => {
    const topics = RESOURCE_TOPICS[subject.id] || [];
    topics.forEach((topic, index) => {
      const type = RESOURCE_TYPES[(index + subject.id.length) % RESOURCE_TYPES.length];
      const updated = new Date(base);
      updated.setDate(updated.getDate() - Math.floor(random() * 96) - 2);
      records.push({
        id: `res-${subject.id}-${String(index + 1).padStart(2, "0")}`,
        subjectId: subject.id,
        title: topic,
        type,
        summary: RESOURCE_TYPE_SUMMARIES[type],
        updatedAt: updated.toISOString().slice(0, 10)
      });
    });
  });

  return records;
}

const MOCK_RESOURCES = buildGeneratedResources();
