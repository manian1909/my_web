// All site copy lives here. Sourced from the resume (Himank-Singhvi-Resume.pdf) — edit freely.

export const profile = {
  name: 'Himank Singhvi',
  firstName: 'Himank',
  lastName: 'Singhvi',
  email: 'himank.singhvi@students.iiit.ac.in',
  github: 'https://github.com/manian1909',
  linkedin: 'https://www.linkedin.com/in/Himank-Singhvi',
  resume: '/Himank-Singhvi-Resume.pdf',
  intro: 'CS student at IIIT Hyderabad. I build backend systems, ML models and autonomous robots.',
  offline: 'Off the clock: singing, math, physics, cooking and gardening.',
}

// Where the contact form posts. FormSubmit (formsubmit.co) forwards each message to this address, no backend needed.
// The first message ever sent triggers a one-time activation email to the address below: click the link in it.
export const contactEndpoint = `https://formsubmit.co/ajax/${profile.email}`

// The statement that opens the About section.
export const about = {
  lead: 'I’m Himank, a third-year CS student in Hyderabad.',
  rest: 'I like writing the hard parts from scratch, an autodiff engine or a file system, until I understand why they work. Then I ship them properly: tested, deployed and fast.',
}

export const status = [
  { k: 'Just finished', v: 'SDE intern at Chubb', sub: 'Jun – Jul 2026' },
  { k: 'Currently', v: 'Leading an autonomous drone project', sub: 'Jetson · ZED 2i · ROS 2' },
  { k: 'Graduating', v: 'B.Tech CSE, IIIT Hyderabad', sub: 'Class of 2027' },
]

// Diagram kinds are rendered by components/Diagrams.jsx.
export const featured = [
  {
    id: 'chubb',
    kind: 'Internship',
    org: 'Chubb',
    when: 'Jun – Jul 2026',
    title: 'Rebuilding a legacy Java app for the cloud',
    summary:
      'Chubb’s “Third Party” application was an older Java application that relied on a message queue (MQ). I rebuilt its backend as a Spring Boot microservice with plain, fully synchronous REST APIs, and set it up to deploy on Azure Kubernetes Service (AKS) behind an automated release pipeline.',
    points: [
      'Removed the MQ from the flow and converted the backend into a Spring Boot microservice with synchronous REST APIs, which made the app faster. It deploys on AKS.',
      'Built a Jenkins CI/CD pipeline that runs build, test and deploy automatically, cutting the manual work of a release.',
      'Configured Dynaflow to orchestrate the pipeline build, making data flow between services more reliable.',
      'Used Claude and the GSD workflow to get this done faster, and completed a course on each.',
    ],
    stack: ['Java', 'Spring Boot', 'REST APIs', 'Jenkins', 'Kubernetes (AKS)', 'Dynaflow', 'Claude', 'GSD'],
    diagram: { type: 'pipeline' },
  },
  {
    id: 'zigsaw',
    kind: 'Collaboration',
    org: 'Zigsaw',
    when: '2026',
    href: 'https://zigsaw.in/job/',
    title: 'Finding the top 10 in a huge pool',
    summary:
      'Recruiters can’t read every resume. I designed a retrieval-augmented pipeline that narrows a large pile of candidates down to a short list worth reading, in two passes: a fast search, then a careful one.',
    points: [
      'Semantic search over vector embeddings pulls the 100 resumes closest in meaning to a job description.',
      'An LLM reranking agent then reads that shortlist together, weighs the finer details, and picks the top 10.',
    ],
    stack: ['RAG', 'Vector embeddings', 'Semantic search', 'LLM reranking'],
    diagram: { type: 'zigsaw' },
  },
  {
    id: 'forge',
    kind: 'Project',
    org: 'Python · QLoRA · llama.cpp',
    when: '2026',
    href: 'https://github.com/manian1909/forge',
    linkText: 'See Forge on GitHub',
    title: 'Forge, an AI assistant on my laptop',
    summary:
      'Forge is Qwen3-8B, fine-tuned with QLoRA and squeezed into a 5 GB file that runs offline on a laptop with a 4 GB GPU. Around it I built Jarvis, a terminal agent that lets the model run Python and PowerShell, read and write files, search the web and take voice commands.',
    points: [
      'Trained on 9,439 examples (8.67M tokens) of chat, code, function calling and 510 tool-use runs I generated and verified with the real tools, in 7.4 hours on one free Kaggle T4.',
      'Wrote a benchmark harness that grades the outcome, not the wording: 88% on 34 held-out tasks it was never tuned on.',
      '15 tools, 364 automated tests, and commands sandboxed to one folder as a low-integrity Windows process.',
      'About 9 tokens a second on the laptop, with 22 of 36 layers on the GPU and an 8k context.',
    ],
    stack: ['Python', 'PyTorch', 'QLoRA', 'llama.cpp', 'LLM agents', 'Benchmarking'],
    diagram: { type: 'forge' },
    gallery: [
      { src: '/media/jarvis-terminal.jpg', ar: 1.754, alt: 'Jarvis terminal listing background jobs; job 78 sent two PDFs to WhatsApp', caption: 'Jarvis in the terminal: background jobs and tool calls.' },
      { src: '/media/jarvis-whatsapp.jpg', ar: 0.747, alt: 'WhatsApp chat where Jarvis queues a job and sends back two PDF files', caption: 'The same job, sent from my phone over WhatsApp.' },
    ],
  },
  {
    id: 'drone',
    kind: 'Project lead',
    org: 'under Harikumar Kandath',
    when: '2026 – now',
    title: 'A drone that chases another drone',
    summary:
      'I lead a team building a drone that finds a moving target drone and chases it on its own. It runs on a Jetson Xavier NX with a ZED 2i stereo camera: a detector finds the target, the depth inside its box gives the range, and a rule-based controller turns that into forward, climb and yaw commands.',
    points: [
      'YOLO11s at 960 px, trained on about 95,000 real images from four public datasets, then fine-tuned on our own footage. Recall on held-out frames of our video went from 0.855 to 0.974; 0.952 mAP50 on 8,053 open test images.',
      'A leakage audit cut near-duplicate test images from 11.4% to 1.9%, so the test numbers mean something.',
      'TensorRT FP16 on the Jetson GPU: 31 ms per frame (580 ms on CPU), 10–11 fps end to end. Outdoors at night the target was tracked in 81% of 6,311 frames, out to about 30 m.',
      'In a ROS 2 + Gazebo world the chaser stayed locked on 95.9–97.5% of the time and never collided; the controller passes all 18 closed-loop test scenarios.',
    ],
    stack: ['YOLO11s', 'TensorRT', 'Jetson', 'ZED 2i', 'ROS2', 'Gazebo', 'Computer vision'],
    href: 'https://github.com/manian1909/drone-chaser-rgb-depth_cam-fusion',
    linkText: 'Code on GitHub',
    media: { src: '/media/trial.mp4', poster: '/media/trial.jpg', ar: 1.778, caption: 'Best field trial so far (12 Dec 2026): live detector output with range and chase commands. Dry run, nothing sent to the flight controller.' },
    gallery: [
      { src: '/media/fig_night.jpg', ar: 1.333, alt: 'Twelve night frames, each with a red box on the target drone, its range and the chase command', caption: 'Night run: boxes, range in metres and the commands it would send.' },
      { src: '/media/gazebo.jpg', ar: 3.137, alt: 'Gazebo view from behind the chaser next to its onboard camera with a detection box', caption: 'Gazebo: view from behind the chaser and its onboard camera with detector boxes.' },
    ],
    diagram: {
      type: 'drone',
      steps: [
        { title: 'ZED 2i camera', items: ['RGB', 'Depth'] },
        { title: 'Target detection', sub: 'YOLO11s on the Jetson' },
        { title: 'Chase controller', sub: 'holds 3.0 – 3.5 m' },
        { title: 'Chaser drone', sub: 'ROS 2 + Gazebo, field-tested', accent: true },
      ],
    },
  },
  {
    id: 'transformer',
    kind: 'Project',
    org: 'Python · NumPy · PyTorch',
    when: '',
    title: 'A Transformer, built from scratch',
    summary:
      'The Transformer is the architecture behind modern language models. I wrote the core pieces by hand, including the engine that computes gradients, instead of calling a library, to understand how it really learns.',
    points: [
      'Multi-head self-attention, positional encoding and layer normalization, implemented from first principles into an encoder–decoder model.',
      'A custom automatic differentiation engine and training loop, with gradients checked for correctness.',
      'Confirmed it converges on a sequence-to-sequence task.',
    ],
    stack: ['Python', 'NumPy', 'PyTorch'],
    diagram: { type: 'attention' },
  },
  {
    id: 'nfs',
    kind: 'Project',
    org: 'C · Networking · Concurrency',
    when: '',
    title: 'A network file system',
    summary:
      'A distributed file system: many clients read and write files stored across machines. It handles file and metadata operations and is built to keep working when parts fail.',
    points: [
      'Concurrency control so only one writer touches a file at a time, using mutex locks.',
      'Tries, an LRU cache, asynchronous writes and logging.',
      'Real-time audio streaming.',
    ],
    stack: ['C', 'Networking', 'Concurrency', 'Git'],
    diagram: { type: 'nfs' },
  },
]

export const more = [
  {
    title: 'A Unix-like shell',
    meta: 'C · POSIX API',
    text: 'A command-line shell written in C: built-in commands, aliases, I/O redirection, foreground and background processes, and man pages fetched online.',
  },
  {
    title: 'BoardGameiac',
    meta: 'Internship · 2025',
    text: 'Full-stack web app: frontend, admin page, backend APIs and user permissions. Runs on AWS (EC2 server, RDS PostgreSQL) and integrates with the Pet Pooja app.',
  },
  {
    title: 'Future Leaders',
    meta: 'Internship · 2024',
    text: 'Designed the frontend (admin page, feed, gamification) and built the backend APIs and database schema for user management and content delivery.',
  },
]

export const experience = [
  {
    when: 'Jun – Jul 2026',
    org: 'Chubb',
    role: 'Software Development Engineering Intern',
    note: 'Legacy Java app with MQ → synchronous Spring Boot microservice on AKS, Jenkins CI/CD.',
    target: 'chubb',
  },
  {
    when: '2026 – now',
    org: 'Student Alumni Connect Cell',
    role: 'Head of Logistics',
    note: 'Run the logistics for talks and networking sessions between startup founders and students.',
  },
  {
    when: '2026',
    org: 'Zigsaw',
    role: 'Collaborator, under Vaibhav Chouhan',
    note: 'RAG pipeline that shortlists candidates from resumes.',
    target: 'zigsaw',
  },
  {
    when: '2025',
    org: 'BoardGameiac',
    role: 'Software Developer Intern, under Kartik Sanghavi',
    note: 'Full-stack app on AWS, integrated with Pet Pooja.',
  },
  {
    when: '2024',
    org: 'Future Leaders',
    role: 'Software Developer Intern, under Aparna Renganathan',
    note: 'Admin page, feed, gamification and backend APIs.',
  },
]

export const education = {
  school: 'IIIT Hyderabad',
  degree: 'B.Tech in Computer Science Engineering',
  when: '2023 – 2027',
  gpa: '7.58',
  courses: [
    'Operating Systems & Networks',
    'Data Structures & Algorithms',
    'Computer Systems Organization',
    'Design & Analysis of Software Systems',
    'Statistical Methods in AI',
    'Machine, Data & Learning',
    'Data & Applications',
    'Computer Programming',
  ],
}

export const awards = [
  // JEE 2023: 11,13,325 candidates appeared in JEE Main (NTA); 1,80,372 appeared in both papers of JEE Advanced.
  { prefix: 'AIR', figure: '426', label: 'JEE Main 2023', detail: 'of 11.1 lakh candidates' },
  { prefix: 'AIR', figure: '2717', label: 'JEE Advanced 2023', detail: 'of 1.8 lakh candidates' },
  { figure: '8', label: 'STSE Class 12', detail: 'Rank' },
  { figure: '95', label: 'STSE Class 10', detail: 'Rank' },
  { figure: 'Gold', label: 'NCSC', detail: 'National-level medal, National Children’s Science Congress', word: true },
  { figure: 'Dean’s List', label: 'Spring 2026', detail: 'IIIT Hyderabad', word: true },
]

export const skills = [
  { group: 'Languages', items: ['C', 'C++', 'Java', 'Python', 'JavaScript', 'Shell scripting', 'SQL', 'HTML', 'CSS'] },
  {
    group: 'Frameworks & libraries',
    items: ['Spring Boot', 'React Native', 'Next.js', 'Node.js', 'Tailwind CSS', 'Flask', 'NumPy', 'PyTorch'],
  },
  {
    group: 'Databases & tools',
    items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Kafka', 'Jenkins', 'Kubernetes', 'Git', 'n8n', 'RAG'],
  },
]

// Photos are open-licence stand-ins (credit = what the footer of the section shows). Swap in your own: { src, credit: '' }.
const ph = (file, credit) => ({ src: `/media/beyond/${file}`, credit })
export const hobbies = [
  { id: 'singing', title: 'Singing', lead: 'Voice on, world off.', text: 'Staying in tune is a feedback loop: hear the error, correct it.',
    photos: [ph('singing-tanpura-104902.jpg', 'A Lady Playing the Tanpura, Kishangarh, c. 1735, public domain'), ph('physics-pendulum-4cbe87.jpg', 'Metronome by AndonicO, CC BY 2.5'), ph('singing-vintage-microphone-631638.jpg', 'Shure SM61 by Jenkuh, CC0')] },
  { id: 'math', title: 'Math', lead: 'Clean solutions.', text: 'Patterns and proofs, and the quiet click when one finally closes.',
    photos: [ph('math-mathematical-formulas-blackboard-342258.jpg', 'Pure mathematics formulae, Wallpoper, public domain'), ph('math-mathematical-formulas-blackboard-282caf.jpg', 'Students study an equation by simpleinsomnia, CC BY 2.0'), ph('math-slide-rule-27eec7.jpg', 'MIT Slide Rule Collection by Daderot, CC0')] },
  { id: 'physics', title: 'Physics', lead: 'Why things move.', text: 'Orbits, light and the first-principles habit I bring to every build.',
    photos: [ph('physics-saturn-cassini-756414.jpg', 'Saturn, NASA/JPL/Space Science Institute, public domain'), ph('physics-saturn-cassini-232326.jpg', 'Rings of Saturn, NASA/JPL-Caltech/SSI/Cornell, public domain'), ph('physics-pendulum-721610.jpg', 'Pendulum by Chase Bohannon, CC0')] },
  { id: 'cooking', title: 'Cooking', lead: 'Ingredients in, something good out.', text: 'The same loop as engineering; debugging happens with a spoon.',
    photos: [ph('cooking-indian-spices-33e022.webp', 'Indian spices, rawpixel, CC0'), ph('cooking-indian-spices-478748.jpg', 'Indian Spices by Ajay Suresh, CC BY 2.0'), ph('cooking-lentils-864385.jpg', 'Red lentils by Fumikas Sagisavas, CC0')] },
  { id: 'gardening', title: 'Gardening', lead: 'Slow systems.', text: 'Patient work that answers back weeks later, alive.',
    photos: [ph('gardening-tomato-plant-852540.jpg', 'Tomato plant by George Chernilevsky, CC BY 4.0'), ph('gardening-tomato-plant-852447.jpg', 'Tomato plant by George Chernilevsky, CC BY 4.0'), ph('gardening-watering-can-968485.jpg', 'Watering can for bonsai by Tangopaso, public domain')] },
]
