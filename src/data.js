// Everything the site says about you lives here.

export const profile = {
  name: 'Kabish',
  word: 'KABISH',
  subtitle: 'AI & ML DEVELOPER',
  identity: ['AI & ML Developer', 'Agentic AI Enthusiast', 'Technology Explorer'],
  location: 'Coimbatore, India',
}

export const about = {
  headline: 'Learning AI by building it.',
  paragraphs: [
    'I’m Kabish, a BSc Artificial Intelligence & Machine Learning student at Rathinam University. I want to know how intelligent systems work, and the way I find out is by building them.',
    'That has meant a local assistant designed for Tamil and English, a voice agent on LiveKit, and machine learning projects on rocket launches and streaming audiences. Intelligent agents and automation are where I keep going back.',
    'Real projects and hackathons teach me the most. I try new technology early, and I’m happiest when an idea stops being a note and starts running.',
  ],
}

export const focus = [
  'Artificial Intelligence & Machine Learning',
  'Large Language Models (LLMs)',
  'Agentic AI Systems',
  'AI Automation',
  'IoT & Emerging Technologies',
]

export const experience = [{ role: 'AI Architect Intern', company: 'AIC RAISE', status: 'Current' }]

export const education = [{ degree: 'BSc Artificial Intelligence & Machine Learning', school: 'Rathinam University', years: '2025 – 2028' }]

// `technologies` lists only what is confirmed. Add a `github` URL to turn on that project's link.
// `model` picks the 3D illustration shown beside the project.
export const projects = [
  {
    name: 'OrbitAI',
    category: 'Machine Learning',
    model: 'rocket',
    summary: 'Intelligent rocket flight time prediction and launch analysis using machine learning.',
    about: 'An educational ML project exploring rocket launch conditions, weather factors and launch-time prediction.',
    technologies: ['Machine Learning'],
    github: '',
  },
  {
    name: 'Minas AI',
    category: 'Local AI Assistant',
    model: 'chip',
    summary: 'A local AI assistant powered by Ollama and Qwen.',
    about: 'Designed for local AI interactions, Tamil–English communication and personalised assistance.',
    technologies: ['Ollama', 'Qwen'],
    github: '',
  },
  {
    name: 'AI Voice Agent',
    category: 'Voice AI & Agents',
    model: 'mic',
    summary: 'An AI-powered voice assistant built using LiveKit.',
    about: 'Exploring real-time voice interactions and what an intelligent agent can do with them.',
    technologies: ['LiveKit'],
    github: '',
  },
  {
    name: 'OTT User Analytics',
    category: 'Data & Machine Learning',
    model: 'clusters',
    summary: 'Finding OTT user personas with K-Means clustering.',
    about: 'A machine learning project that groups streaming users to identify personas and behavioural patterns.',
    technologies: ['Machine Learning', 'K-Means clustering'],
    github: '',
  },
  {
    name: 'Water Filtration System',
    category: 'Engineering Concept',
    model: 'filter',
    summary: 'A three-layer water filtration concept.',
    about: 'Designed to explore practical water purification solutions.',
    technologies: [],
    github: '',
  },
  {
    name: 'Water Leakage Detection',
    category: 'Experimental Concept',
    model: 'pipe',
    summary: 'An X-ray-inspired approach to finding water leaks.',
    about: 'An experimental concept exploring an X-ray-inspired approach to identifying water leakage.',
    technologies: [],
    github: '',
  },
]

// tier: gold / silver for placements, done for completed courses (these are not certifications)
export const achievements = [
  { tier: 'gold', mark: '1st', result: 'Special Prize · 1st Place', title: 'Rathinam University Hackathon', kind: 'Hackathon' },
  { tier: 'silver', mark: '2nd', result: '2nd Place', title: 'Website Design Competition', kind: 'Competition' },
  { tier: 'done', mark: '✓', result: 'Completed', title: 'AWS Cloud Quest', kind: 'Cloud learning' },
  { tier: 'done', mark: '✓', result: 'Course completed', title: 'Microsoft Azure Administrator Associate (AZ-104) Cert Prep', kind: 'LinkedIn Learning' },
  { tier: 'done', mark: '✓', result: 'Completed', title: 'Think Program', kind: 'Programme' },
]

// `from` says where a skill shows up; leave it out if there is nothing to point to.
export const skills = [
  {
    group: 'AI & Machine Learning',
    items: [
      { name: 'Python' },
      { name: 'Machine Learning', from: 'OrbitAI, OTT User Analytics' },
      { name: 'Scikit-learn' },
      { name: 'Pandas' },
      { name: 'LLM Concepts', from: 'current focus' },
    ],
  },
  {
    group: 'AI Development',
    items: [
      { name: 'Agentic AI', from: 'current focus' },
      { name: 'AI Agents', from: 'AI Voice Agent' },
      { name: 'Ollama', from: 'Minas AI' },
      { name: 'LiveKit', from: 'AI Voice Agent' },
    ],
  },
  {
    group: 'Cloud & Technology',
    items: [
      { name: 'AWS Fundamentals', from: 'AWS Cloud Quest' },
      { name: 'Microsoft Azure Fundamentals', from: 'AZ-104 Cert Prep course' },
      { name: 'IoT Concepts', from: 'current focus' },
    ],
  },
  {
    group: 'Programming & Development',
    items: [{ name: 'Python' }, { name: 'Java' }, { name: 'HTML' }, { name: 'CSS' }, { name: 'JavaScript' }],
  },
]

export const contact = {
  email: 'kabishs0609@gmail.com',
  linkedin: 'https://www.linkedin.com/in/kabishs',
  linkedinLabel: 'linkedin.com/in/kabishs',
}

// Handwritten notes on the wall.
export const wallNotes = {
  topLeft: ['AI & ML Developer', 'Agentic AI Enthusiast', 'Technology Explorer'],
  topRight: ['AI Architect Intern', 'currently at', 'AIC RAISE'],
  bottomLeft: ['BSc AI & ML, 2025 – 2028', 'Rathinam University'],
  bottomRight: ['Based in', 'Coimbatore, India'],
}

// Screen gradient, sampled from the reference video.
export const gradientStops = [
  [0, [9, 47, 45]],
  [0.22, [6, 56, 51]],
  [0.38, [8, 80, 68]],
  [0.5, [34, 112, 92]],
  [0.65, [62, 137, 112]],
  [0.8, [106, 169, 139]],
  [1, [125, 184, 150]],
]
