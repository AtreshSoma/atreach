/**
 * Explore At Reach: the Product Overview's content, as plain data.
 *
 * No DOM access, so it can be imported by tests. Everything here describes
 * behaviour the product has.
 *
 * The example posting, company and resume lines are illustrative. They are
 * labelled as such wherever they are shown.
 */

/** How a feature is offered. */
export const STATUS = Object.freeze({
  shipped: { label: 'Implemented', note: 'Works out of the box, no extra setup.' },
  optional: { label: 'Optional', note: 'Off until you turn it on or add a key.' },
});

/**
 * The opening statement, set on a departures board. The headline is the
 * product's rule in four words; `lines` are the three places the rule
 * applies, which the board turns to in order. Every pair is the same
 * sentence: what At Reach does, then what stays with the person.
 */
export const HERO = Object.freeze({
  lines: [
    ['All the work.', 'Your call.'],
    ['It searches.', 'You decide.'],
    ['It tailors.', 'You approve.'],
    ['It fills.', 'You submit.'],
  ],
  lede: 'At Reach reads the job boards, scores every posting against your profile, tailors your resume and types the application. All on your own computer. Nothing goes out until you say so.',
  primary: 'Follow one application',
  columns: { via: 'Via', role: 'Role', employer: 'Employer', fit: 'Fit', status: 'Status' },
  note: 'Example postings.',
  /** Said only where there is a pointer to do it with: a row of the board can be followed. */
  pick: 'Pick a posting to follow it down the page.',
  /** The line under the board: the five stages, and the two signals, as the way in to each. */
  line: 'The five stages',
});

/**
 * The departures board under the headline: one morning of postings, and what
 * At Reach did with each. A row follows one of the people below
 * (`persona`), shows an example score (example-scores.js, by role), or shows
 * an outcome recorded without scoring (`outcome`). Software, security
 * and regulatory work lead; every other kind of work follows.
 */
export const HERO_BOARD = Object.freeze([
  { persona: 'software' },
  { via: 'Lever', role: 'Full Stack Engineer', employer: 'Litware' },
  { persona: 'security', employer: 'Blue Yonder' },
  { via: 'Ashby', role: 'Machine Learning Engineer', employer: 'Proseware', outcome: 'merged' },
  { persona: 'regulatory', role: 'Regulatory Affairs, CMC', employer: 'Contoso Pharma' },
  { via: 'iCIMS', role: 'SOC Analyst', employer: 'Woodgrove Bank', outcome: 'old' },
  { persona: 'engineer', employer: 'Northwind' },
  { via: 'Workday', role: 'DevOps Engineer', employer: 'Fabrikam' },
  { persona: 'nurse' },
  { via: 'Greenhouse', role: 'Site Reliability Engineer', employer: 'Tailspin Defense', outcome: 'excluded' },
  { persona: 'designer' },
  { via: 'Oracle', role: 'Clinical Trial Associate', employer: 'Trey Research', outcome: 'held' },
  { persona: 'marketer', role: 'Lifecycle Marketing Lead' },
  { persona: 'accountant' },
  { via: 'Rippling', role: 'Drug Safety Associate', employer: 'Adatum' },
  { persona: 'teacher', role: 'Biology Teacher' },
  { persona: 'sales', role: 'Account Executive' },
]);

/** What the board prints for a posting that was set aside before scoring. Each is an outcome discovery records. */
export const BOARD_OUTCOMES = Object.freeze({
  merged: 'Merged 3 to 1',
  old: 'Too old',
  excluded: 'Excluded',
  held: 'Held: no date',
});

/**
 * The problem the product answers, said the way people say it. `lines` are
 * lit one after another as the reader scrolls, and each brings its own piece
 * of evidence onto the desk (`pile`, drawn in scenes.js). `turn` clears the
 * desk. `contrast` sets At Reach beside the two things people already use,
 * with the last line as the answer.
 */
export const PROBLEM = Object.freeze({
  title: 'Job hunting is a second job.',
  lines: [
    'The same tabs, every morning.',
    'Upload your resume. Now retype it.',
    'resume_final_v7.docx, at midnight.',
    'A tracker you stopped trusting.',
  ],
  turn: ['At Reach works that shift.', 'You make the calls.'],
  pile: {
    tabs: ['Careers at Litware', 'Open roles, Contoso', 'Jobs, Fabrikam', 'Proseware careers', 'Join Northwind', 'Work at Relecloud', 'Tailspin jobs', 'Woodgrove careers', 'Adatum, open roles'],
    form: { title: 'Application, step 3', done: 'Resume uploaded', ask: 'Please re-enter your work history', fields: ['Employer', 'Job title', 'Start date', 'Responsibilities'] },
    files: [['resume_final.docx', '11:14 pm'], ['resume_final_v2.docx', '11:41 pm'], ['resume_FINAL_backend.docx', '12:07 am'], ['resume_final_v7.docx', '12:52 am']],
    tracker: {
      name: 'applications.xlsx',
      head: ['Company', 'Role', 'Status'],
      rows: [['Litware', 'Backend Engineer', 'Applied'], ['Contoso', 'Security Engineer', 'Applied?'], ['Fabrikam', 'Platform Engineer', 'follow up??'], ['Proseware', '', '']],
    },
  },
  contrast: [
    { who: 'A job board', what: 'hands you a list. Everything after that is still yours to type.' },
    { who: 'An auto-apply bot', what: 'sends applications in your name that you never read.' },
    { who: 'At Reach', what: 'prepares each application, shows its reasoning, and waits for you.', ours: true },
  ],
  who: 'Built for anyone who applies to a lot of jobs and still wants to read what goes out under their name.',
});

/**
 * Every profession. `reel` names roles At Reach knows, `facts` are true
 * counts, and `board` is a set of posting titles whose verdict for each
 * persona below is the one At Reach gives.
 */
export const CAST = Object.freeze({
  title: 'Whatever you do for a living.',
  lede: 'Software, security, regulatory affairs, nursing, teaching. At Reach reads every posting in the language of your field: its titles, its licences, its degrees and its skills.',
  reel: [
    ['Software engineer', 'Security engineer', 'Regulatory affairs specialist', 'Data engineer', 'Registered nurse', 'Product designer', 'Machine learning engineer', 'Pharmacist', 'Accountant'],
    ['Cloud security engineer', 'Full stack engineer', 'Clinical research associate', 'Marketing manager', 'Teacher', 'Electrician', 'Account executive', 'Paralegal', 'Chef'],
  ],
  facts: [
    { figure: '26', text: 'career fields it understands, from software to the skilled trades.' },
    { figure: '8', text: 'licences it reads in a posting and checks against yours: RN, nurse practitioner, CPA, CFA, PE, pharmacist, DEA and the bar.' },
    { figure: '0', text: 'fields treated as the default. A posting is set aside only when it is clearly another field from yours.' },
  ],
  /** The licences and registrations it checks. */
  credentials: ['a nurse practitioner license', 'a CPA license', 'a professional engineer (PE) license', 'a pharmacist license', 'a DEA registration', 'an RN license', 'admission to the bar', 'a CFA charter'],
  pick: 'Whose search shall we follow?',
  boardTitle: 'Ten postings. Who are they for?',
  boardLede: 'The same ten titles, read for the person you picked.',
  verdicts: {
    accept: { label: 'Your field', note: 'Kept and scored.' },
    defer: { label: 'Read the description', note: 'The title alone cannot tell. Kept, and judged on its text.' },
    reject: { label: 'Another field', note: 'Clearly not yours. Set aside.' },
  },
  board: [
    'Backend Engineer', 'Cloud Security Engineer', 'Regulatory Affairs Associate', 'Analytics Engineer', 'Charge Nurse, ICU',
    'UX Designer', 'Brand Manager', 'Payroll Specialist', 'Middle School Science Teacher', 'Account Executive',
  ],
  note: 'The people and postings on this page are illustrative. What happens to them is what At Reach does.',
});

/**
 * The people a reader can follow through the page, one per field. Each is an
 * illustrative person with one illustrative posting, and everything the
 * chapters show is built from it: the board in Discover, the posting text
 * and score in Score, the two resume sheets in Tailor, the form in Fill.
 *
 * The shape is the same for everyone, because the product's behaviour is:
 *   `profile`   target titles and skills.
 *   `discover`  five postings in a fixed order of outcome: kept, merged,
 *               dropped, excluded, held. Every reason is one At Reach
 *               records (freshness, de-duplication, exclusions, unknown date).
 *   `score`     posting text with {braces} round a profile skill: four under
 *               the requirements, one under "nice to have", which is what the
 *               model's default five-of-eight-skills input describes. The
 *               unmarked term in `prefers` is the gap Tailor reports.
 *   `tailor`    four master bullets, `rank` their tailored order; the three
 *               found terms are {braced} where the person already wrote them.
 *   `fill`      five fields; the last has no saved answer, so it is left.
 */
const PEOPLE = [
  {
    id: 'software',
    label: 'Software engineer',
    who: 'Software engineer',
    field: 'software-engineering',
    hook: 'Finds your stack in the posting’s own words, and shows every point it earned.',
    profile: { targetTitles: ['Senior Software Engineer', 'Backend Engineer'], skills: ['TypeScript', 'Node.js', 'PostgreSQL', 'AWS', 'Kubernetes'] },
    job: { company: 'Relecloud', title: 'Senior Software Engineer', location: 'Remote, US', source: 'Greenhouse', posted: 'yesterday' },
    discover: [
      { company: 'Relecloud', title: 'Senior Software Engineer', meta: 'Greenhouse, Remote, posted yesterday', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Litware', title: 'Backend Engineer', meta: 'Lever, listed in 3 cities', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Proseware', title: 'Staff Software Engineer', meta: 'Ashby, posted 61 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Fabrikam Federal', title: 'Software Engineer', meta: 'Workday, says it cannot sponsor a visa', outcome: 'excluded', label: 'Excluded: will not sponsor, and you need it' },
      { company: 'Trey Research', title: 'Full Stack Engineer', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Build services in {TypeScript} and {Node.js}, model data in {PostgreSQL} and run it all on {AWS}.',
      prefers: '{Kubernetes} in production, Rust.',
    },
    tailor: {
      role: 'Software Engineer, Fourth Coffee',
      wanted: ['TypeScript', 'PostgreSQL', 'AWS', 'Rust'],
      gap: 'Rust',
      bullets: [
        { id: 'b1', rank: 3, text: 'Mentored three engineers and ran the weekly on-call review.' },
        { id: 'b2', rank: 1, text: 'Rebuilt the checkout API in {TypeScript}, cutting median response time by a third.' },
        { id: 'b3', rank: 4, text: 'Organized the team’s internal hack week.' },
        { id: 'b4', rank: 2, text: 'Moved billing to {PostgreSQL} on {AWS} with no downtime.' },
      ],
      skills: { master: ['Git', 'GraphQL', 'Kubernetes', 'AWS', 'PostgreSQL', 'TypeScript'], tailored: ['TypeScript', 'PostgreSQL', 'AWS', 'Kubernetes', 'GraphQL', 'Git'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Devon', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'devon@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Relecloud_Senior-Software-Engineer.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Will you now or in the future require sponsorship?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Why do you want to work at Relecloud?', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'security',
    label: 'Security engineer',
    who: 'Security engineer',
    field: 'security',
    hook: 'Reads “active clearance required” and sets the posting aside for you.',
    profile: { targetTitles: ['Cloud Security Engineer', 'Security Engineer'], skills: ['AWS', 'IAM', 'Terraform', 'SIEM', 'Python'] },
    job: { company: 'Blue Yonder Airlines', title: 'Cloud Security Engineer', location: 'Seattle, WA, hybrid', source: 'Workday', posted: '3 days ago' },
    discover: [
      { company: 'Blue Yonder Airlines', title: 'Cloud Security Engineer', meta: 'Workday, Seattle, 3 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Woodgrove Bank', title: 'Security Engineer II', meta: 'Greenhouse, listed in 3 offices', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Humongous Insurance', title: 'Application Security Engineer', meta: 'Lever, posted 57 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Tailspin Defense', title: 'Security Engineer', meta: 'iCIMS, active Secret clearance required', outcome: 'excluded', label: 'Excluded: requires a security clearance' },
      { company: 'Litware', title: 'Detection Engineer', meta: 'Ashby, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Harden {AWS} accounts, design {IAM} guardrails, codify controls in {Terraform} and tune {SIEM} detections.',
      prefers: '{Python} automation, CISSP.',
    },
    tailor: {
      role: 'Security Engineer, Trey Research',
      wanted: ['AWS', 'IAM', 'SIEM', 'CISSP'],
      gap: 'CISSP',
      bullets: [
        { id: 'b1', rank: 3, text: 'Ran quarterly phishing exercises for the whole company.' },
        { id: 'b2', rank: 1, text: 'Rebuilt {IAM} across forty {AWS} accounts around least privilege.' },
        { id: 'b3', rank: 4, text: 'Wrote the security chapter of the new-hire handbook.' },
        { id: 'b4', rank: 2, text: 'Tuned {SIEM} detections until alert noise fell by half.' },
      ],
      skills: { master: ['Python', 'Incident response', 'Terraform', 'SIEM', 'IAM', 'AWS'], tailored: ['AWS', 'IAM', 'SIEM', 'Terraform', 'Python', 'Incident response'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Quinn', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'quinn@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'BlueYonder_Cloud-Security-Engineer.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Are you legally authorized to work in the United States?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Describe an incident you led the response to.', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'regulatory',
    label: 'Regulatory affairs',
    who: 'Regulatory affairs specialist',
    field: 'regulatory-quality',
    hook: 'Reads each posting’s sponsorship stance as Confirmed, Likely, Unconfirmed or Denied, with the sentence that decided it.',
    profile: { targetTitles: ['Regulatory Affairs Specialist', 'Regulatory Affairs Associate'], skills: ['CMC', 'eCTD', 'IND', 'FDA submissions', 'GMP'] },
    job: { company: 'Contoso Pharmaceuticals', title: 'Regulatory Affairs Specialist, CMC', location: 'Boston, MA, hybrid', source: 'Workday', posted: '4 days ago' },
    discover: [
      { company: 'Contoso Pharmaceuticals', title: 'Regulatory Affairs Specialist, CMC', meta: 'Workday, Boston, 4 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Lamna Healthcare', title: 'Regulatory Affairs Associate', meta: 'iCIMS, listed at 3 sites', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Fabrikam Biologics', title: 'Senior Regulatory Affairs Specialist', meta: 'Greenhouse, posted 64 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'VanArsdel Labs', title: 'Regulatory Affairs Intern', meta: 'Lever, summer internship', outcome: 'excluded', label: 'Excluded: an internship, below the level you set' },
      { company: 'Trey Research', title: 'CMC Regulatory Specialist', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Author {CMC} sections, compile {eCTD} sequences, support {IND} amendments and lead {FDA submissions}.',
      prefers: '{GMP} experience, RAC certification.',
    },
    tailor: {
      role: 'Regulatory Affairs Associate, Adatum Biosciences',
      wanted: ['CMC', 'eCTD', 'IND', 'RAC certification'],
      gap: 'RAC certification',
      bullets: [
        { id: 'b1', rank: 3, text: 'Trained four new associates on document control.' },
        { id: 'b2', rank: 1, text: 'Authored Module 3 {CMC} sections for two {IND} amendments.' },
        { id: 'b3', rank: 4, text: 'Coordinated the department’s annual offsite.' },
        { id: 'b4', rank: 2, text: 'Compiled and published {eCTD} sequences with no technical rejections.' },
      ],
      skills: { master: ['Veeva Vault', 'Change control', 'GMP', 'IND', 'eCTD', 'CMC'], tailored: ['CMC', 'eCTD', 'IND', 'GMP', 'Change control', 'Veeva Vault'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Rowan', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'rowan@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Contoso_Regulatory-Affairs-Specialist.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Will you now or in the future require sponsorship?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Which health authority submissions have you supported?', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'nurse',
    label: 'Nurse',
    who: 'Registered nurse',
    field: 'healthcare-clinical',
    hook: 'Reads “active RN license required” and checks it against yours.',
    profile: { targetTitles: ['ICU Registered Nurse', 'Registered Nurse'], skills: ['Critical care', 'ACLS', 'BLS', 'Epic', 'Telemetry'] },
    job: { company: 'Lamna Healthcare', title: 'ICU Registered Nurse', location: 'Denver, CO, on site', source: 'Workday', posted: 'yesterday' },
    discover: [
      { company: 'Lamna Healthcare', title: 'ICU Registered Nurse', meta: 'Workday, Denver, posted yesterday', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Contoso Health', title: 'Critical Care RN', meta: 'iCIMS, listed at 3 hospitals', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Fabrikam Medical Group', title: 'Charge Nurse, ICU', meta: 'Oracle Recruiting, posted 58 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Alpine Clinics', title: 'Travel Nurse, ICU', meta: 'Careers page, 13-week contract', outcome: 'excluded', label: 'Excluded: “travel” is a title word you ruled out' },
      { company: 'Northwind Medical Center', title: 'RN, Cardiac ICU', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Two years of {critical care} nursing, current {BLS} and {ACLS}, and charting in {Epic}.',
      prefers: '{Telemetry} experience, PALS.',
    },
    tailor: {
      role: 'Staff Nurse, Medical ICU, Relecloud Medical Center',
      wanted: ['critical care', 'Epic', 'ACLS', 'PALS'],
      gap: 'PALS',
      bullets: [
        { id: 'b1', rank: 3, text: 'Precepted six new graduate nurses through their first ninety days.' },
        { id: 'b2', rank: 1, text: 'Cared for two or three {critical care} patients a shift on ventilators and drips.' },
        { id: 'b3', rank: 4, text: 'Led the unit’s falls-prevention huddle for a year.' },
        { id: 'b4', rank: 2, text: 'Charted every titration in {Epic} and answered codes as an {ACLS} provider.' },
      ],
      skills: { master: ['Patient education', 'BLS', 'Telemetry', 'Epic', 'ACLS', 'Critical care'], tailored: ['Critical care', 'Epic', 'ACLS', 'BLS', 'Telemetry', 'Patient education'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Riley', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'riley@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Lamna_ICU-Registered-Nurse.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Do you hold an active RN license in Colorado or a compact state?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Why do you want to join Lamna Healthcare?', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'teacher',
    label: 'Teacher',
    who: 'High school teacher',
    field: 'education-training',
    hook: 'Reads a stated degree or years-of-experience floor, and says plainly when you fall short.',
    profile: { targetTitles: ['Biology Teacher', 'Science Teacher'], skills: ['AP Biology', 'NGSS', 'Google Classroom', 'Lab safety'] },
    job: { company: 'Bellows Academy', title: 'High School Biology Teacher', location: 'Austin, TX, on site', source: 'Lever', posted: '4 days ago' },
    discover: [
      { company: 'Bellows Academy', title: 'High School Biology Teacher', meta: 'Lever, Austin, 4 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Lakeview Charter Schools', title: 'Science Teacher, Grades 9 to 12', meta: 'Greenhouse, listed at 3 campuses', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Riverside Prep', title: 'Biology Teacher', meta: 'Workday, posted 66 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Northwind Learning', title: 'Science Tutor, Part Time', meta: 'Ashby, evenings', outcome: 'excluded', label: 'Excluded: “tutor” is a title word you ruled out' },
      { company: 'Fourth Street Academy', title: 'Life Science Teacher', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Teach {biology} and {AP Biology}, plan to {NGSS} standards and run the class in {Google Classroom}.',
      prefers: '{Lab safety} training, an ESL endorsement.',
    },
    tailor: {
      role: 'Science Teacher, Alpine Middle School',
      wanted: ['AP Biology', 'NGSS', 'Google Classroom', 'ESL endorsement'],
      gap: 'ESL endorsement',
      bullets: [
        { id: 'b1', rank: 3, text: 'Coached the robotics club to its first regional final.' },
        { id: 'b2', rank: 1, text: 'Taught {AP Biology} to four sections a year and rebuilt its lab sequence.' },
        { id: 'b3', rank: 4, text: 'Served on the school’s attendance committee.' },
        { id: 'b4', rank: 2, text: 'Wrote a unit library aligned to {NGSS} and shared it in {Google Classroom}.' },
      ],
      skills: { master: ['Classroom management', 'Differentiated instruction', 'Google Classroom', 'NGSS', 'AP Biology', 'Lab safety'], tailored: ['AP Biology', 'NGSS', 'Google Classroom', 'Lab safety', 'Differentiated instruction', 'Classroom management'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Avery', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'avery@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Bellows_Biology-Teacher.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Do you hold a Texas teaching certificate in Life Science?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Describe your approach to classroom management.', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'accountant',
    label: 'Accountant',
    who: 'Accountant',
    field: 'finance-accounting',
    hook: 'Knows a CPA requirement when it reads one, and whether you hold it.',
    profile: { targetTitles: ['Senior Accountant', 'Staff Accountant'], skills: ['GAAP', 'Month-end close', 'NetSuite', 'Excel'] },
    job: { company: 'Woodgrove Bank', title: 'Senior Accountant', location: 'Chicago, IL, hybrid', source: 'Greenhouse', posted: '3 days ago' },
    discover: [
      { company: 'Woodgrove Bank', title: 'Senior Accountant', meta: 'Greenhouse, Chicago, 3 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Humongous Insurance', title: 'Staff Accountant II', meta: 'Workday, listed in 3 offices', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Coho Winery', title: 'Accounting Manager', meta: 'Lever, posted 71 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Proseware', title: 'Senior Accountant', meta: 'Ashby, says it cannot sponsor a visa', outcome: 'excluded', label: 'Excluded: will not sponsor, and you need it' },
      { company: 'Litware', title: 'General Ledger Accountant', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Own the {month-end close}, {reconciliations} and {journal entries} under {US GAAP}.',
      prefers: '{NetSuite}, SOX testing.',
    },
    tailor: {
      role: 'Staff Accountant, Fourth Coffee',
      wanted: ['month-end close', 'GAAP', 'NetSuite', 'SOX testing'],
      gap: 'SOX testing',
      bullets: [
        { id: 'b1', rank: 3, text: 'Trained two new staff accountants on the close checklist.' },
        { id: 'b2', rank: 1, text: 'Shortened the {month-end close} from eight days to five by automating accruals.' },
        { id: 'b3', rank: 4, text: 'Gathered the annual audit request list for the external auditors.' },
        { id: 'b4', rank: 2, text: 'Prepared {GAAP} statements and account reconciliations in {NetSuite}.' },
      ],
      skills: { master: ['Excel', 'Accounts payable', 'NetSuite', 'GAAP', 'Month-end close', 'Audit support'], tailored: ['Month-end close', 'GAAP', 'NetSuite', 'Excel', 'Audit support', 'Accounts payable'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Sam', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'sam@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Woodgrove_Senior-Accountant.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Will you now or in the future require sponsorship?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Why do you want to work at Woodgrove Bank?', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'marketer',
    label: 'Marketer',
    who: 'Marketing manager',
    field: 'marketing-growth',
    hook: 'Searches the titles your field uses, not only the one you typed.',
    profile: { targetTitles: ['Lifecycle Marketing Manager', 'CRM Marketing Manager'], skills: ['HubSpot', 'A/B testing', 'Lifecycle marketing', 'SQL'] },
    job: { company: 'Adventure Works', title: 'Lifecycle Marketing Manager', location: 'Remote, US', source: 'Ashby', posted: '2 days ago' },
    discover: [
      { company: 'Adventure Works', title: 'Lifecycle Marketing Manager', meta: 'Ashby, Remote, 2 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Fourth Coffee', title: 'CRM Marketing Manager', meta: 'Greenhouse, listed in 3 cities', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Tailspin Toys', title: 'Email Marketing Lead', meta: 'Lever, posted 49 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Wingtip Toys', title: 'Marketing Intern', meta: 'Workday, summer internship', outcome: 'excluded', label: 'Excluded: an internship, below the level you set' },
      { company: 'Relecloud', title: 'Retention Marketing Manager', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Own {lifecycle} journeys in {HubSpot}, run {A/B tests} and report on {retention}.',
      prefers: '{SQL} for segmentation, Braze.',
    },
    tailor: {
      role: 'Email Marketing Specialist, Lucerne Publishing',
      wanted: ['lifecycle', 'HubSpot', 'A/B tests', 'Braze'],
      gap: 'Braze',
      bullets: [
        { id: 'b1', rank: 3, text: 'Managed a freelance copywriter and two agencies.' },
        { id: 'b2', rank: 1, text: 'Rebuilt the onboarding {lifecycle} in {HubSpot}, lifting trial-to-paid conversion.' },
        { id: 'b3', rank: 4, text: 'Ran the company’s booth at two trade shows.' },
        { id: 'b4', rank: 2, text: 'Ran weekly {A/B tests} on subject lines and send times.' },
      ],
      skills: { master: ['Copywriting', 'Event marketing', 'SQL', 'A/B testing', 'HubSpot', 'Lifecycle marketing'], tailored: ['Lifecycle marketing', 'HubSpot', 'A/B testing', 'SQL', 'Copywriting', 'Event marketing'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Morgan', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'morgan@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'AdventureWorks_Lifecycle-Marketing-Manager.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Are you legally authorized to work in the United States?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Share a campaign you are proud of, and why.', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'designer',
    label: 'Designer',
    who: 'Product designer',
    field: 'design-ux',
    hook: 'Answers a question once, then reuses your answer on every form that asks it.',
    profile: { targetTitles: ['Senior Product Designer', 'Product Designer'], skills: ['Figma', 'Design systems', 'Usability testing', 'Accessibility'] },
    job: { company: 'Litware', title: 'Senior Product Designer', location: 'Remote, US', source: 'Lever', posted: 'yesterday' },
    discover: [
      { company: 'Litware', title: 'Senior Product Designer', meta: 'Lever, Remote, posted yesterday', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Proseware', title: 'Product Designer II', meta: 'Ashby, listed in 3 cities', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Blue Yonder Airlines', title: 'UX Designer', meta: 'Greenhouse, posted 52 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Graphic Design Institute', title: 'Print Production Designer', meta: 'Workday, on site', outcome: 'excluded', label: 'Excluded: “print” is a title word you ruled out' },
      { company: 'Trey Research', title: 'Interaction Designer', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Design end to end in {Figma}, extend the {design system}, {prototype} new flows and run {usability tests}.',
      prefers: '{Accessibility} reviews, motion design.',
    },
    tailor: {
      role: 'Product Designer, Margie’s Travel',
      wanted: ['Figma', 'usability tests', 'design system', 'motion design'],
      gap: 'motion design',
      bullets: [
        { id: 'b1', rank: 3, text: 'Ran a weekly design critique for eight designers.' },
        { id: 'b2', rank: 1, text: 'Led the checkout redesign in {Figma}, checked in five rounds of {usability tests}.' },
        { id: 'b3', rank: 4, text: 'Illustrated the brand’s holiday campaign.' },
        { id: 'b4', rank: 2, text: 'Built and documented the {design system} four product teams share.' },
      ],
      skills: { master: ['Illustration', 'User research', 'Accessibility', 'Design systems', 'Figma', 'Usability testing'], tailored: ['Figma', 'Usability testing', 'Design systems', 'Accessibility', 'User research', 'Illustration'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Alex', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'alex@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Litware_Senior-Product-Designer.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Will you now or in the future require sponsorship?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Walk us through one project from your portfolio.', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'sales',
    label: 'Sales',
    who: 'Account executive',
    field: 'sales-business-development',
    hook: 'Reads a posted pay range and tells you when it tops out below your target.',
    profile: { targetTitles: ['Mid-Market Account Executive', 'Account Executive'], skills: ['Salesforce', 'Full-cycle sales', 'Negotiation', 'SaaS'] },
    job: { company: 'Contoso Software', title: 'Mid-Market Account Executive', location: 'Remote, US', source: 'Greenhouse', posted: '2 days ago' },
    discover: [
      { company: 'Contoso Software', title: 'Mid-Market Account Executive', meta: 'Greenhouse, Remote, 2 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Adatum', title: 'Account Executive, Mid-Market', meta: 'Ashby, listed in 3 cities', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'VanArsdel', title: 'Senior Account Executive', meta: 'Lever, posted 54 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Wingtip Toys', title: 'Sales Development Representative', meta: 'Workday, outbound only', outcome: 'excluded', label: 'Excluded: “development representative” is a title phrase you ruled out' },
      { company: 'Southridge Video', title: 'Account Executive', meta: 'SmartRecruiters, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Run deals from {discovery} to close, keep {Salesforce} current, carry a {quota} and lead {negotiation}.',
      prefers: '{SaaS} experience, MEDDICC.',
    },
    tailor: {
      role: 'Account Executive, Small Business, Alpine Ski House',
      wanted: ['quota', 'Salesforce', 'discovery', 'MEDDICC'],
      gap: 'MEDDICC',
      bullets: [
        { id: 'b1', rank: 3, text: 'Mentored three new sales development reps.' },
        { id: 'b2', rank: 1, text: 'Closed 118% of {quota} two years running, every deal tracked in {Salesforce}.' },
        { id: 'b3', rank: 4, text: 'Represented the team at the annual partner summit.' },
        { id: 'b4', rank: 2, text: 'Ran {discovery} on forty inbound demos a month and wrote the team’s call guide.' },
      ],
      skills: { master: ['Cold outreach', 'Partner selling', 'SaaS', 'Negotiation', 'Salesforce', 'Full-cycle sales'], tailored: ['Salesforce', 'Full-cycle sales', 'Negotiation', 'SaaS', 'Cold outreach', 'Partner selling'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Taylor', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'taylor@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Contoso_Mid-Market-Account-Executive.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Are you legally authorized to work in the United States?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Tell us about the deal you are proudest of.', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
  {
    id: 'engineer',
    label: 'Data engineer',
    who: 'Data engineer',
    field: 'data-analytics',
    hook: 'Folds the same role, listed in three cities, into one row.',
    profile: { targetTitles: ['Senior Data Engineer', 'Data Engineer'], skills: ['Spark', 'Airflow', 'dbt', 'SQL', 'Python'] },
    job: { company: 'Northwind Analytics', title: 'Senior Data Engineer', location: 'Remote, US', source: 'Greenhouse', posted: '2 days ago' },
    discover: [
      { company: 'Northwind Analytics', title: 'Senior Data Engineer', meta: 'Greenhouse, Remote, 2 days ago', outcome: 'kept', label: 'Kept for scoring' },
      { company: 'Contoso Health', title: 'Data Engineer II', meta: 'Workday, listed in 3 cities', outcome: 'merged', label: '3 copies merged into 1' },
      { company: 'Fabrikam Systems', title: 'Lead Data Engineer', meta: 'Lever, posted 62 days ago', outcome: 'dropped', label: 'Set aside: older than your window' },
      { company: 'Tailspin Defense', title: 'Data Engineer', meta: 'iCIMS, active clearance required', outcome: 'excluded', label: 'Excluded: requires a security clearance' },
      { company: 'Adventure Works', title: 'Analytics Engineer', meta: 'Ashby, no posting date', outcome: 'held', label: 'Held for review: date unknown' },
    ],
    score: {
      requires: 'Build batch pipelines in {Spark}, orchestrate them with {Airflow}, and model marts in {dbt} and {SQL}.',
      prefers: '{Python} services, Kafka.',
    },
    tailor: {
      role: 'Data Engineer, Contoso Health',
      wanted: ['Spark', 'Airflow', 'dbt', 'Kafka'],
      gap: 'Kafka',
      bullets: [
        { id: 'b1', rank: 3, text: 'Mentored four engineers and ran the on-call rotation.' },
        { id: 'b2', rank: 1, text: 'Rebuilt nightly batch jobs as {Spark} pipelines orchestrated in {Airflow}.' },
        { id: 'b3', rank: 4, text: 'Cut warehouse spend by retiring unused tables.' },
        { id: 'b4', rank: 2, text: 'Modelled the finance marts in {dbt} with tests on every model.' },
      ],
      skills: { master: ['SQL', 'Python', 'Power BI', 'Spark', 'Airflow', 'dbt'], tailored: ['Spark', 'Airflow', 'dbt', 'SQL', 'Python', 'Power BI'] },
    },
    fill: [
      { label: 'First name', kind: 'Text field', value: 'Jordan', from: 'Profile', state: 'filled' },
      { label: 'Email', kind: 'Email field', value: 'jordan@example.com', from: 'Profile', state: 'filled' },
      { label: 'Resume', kind: 'File upload', value: 'Northwind_Senior-Data-Engineer.pdf', from: 'Tailored for this job', state: 'filled' },
      { label: 'Will you now or in the future require sponsorship?', kind: 'Yes or no', value: 'Yes', from: 'Your saved answer', state: 'filled' },
      { label: 'Why do you want to work at Northwind?', kind: 'Long answer', value: '', from: 'No saved answer, so it asks you', state: 'ask' },
    ],
  },
];

/**
 * The order the people are offered in: software, security and regulatory
 * work first, then every other kind of work.
 */
const ORDER = ['software', 'security', 'regulatory', 'engineer', 'nurse', 'designer', 'marketer', 'accountant', 'teacher', 'sales'];
export const PERSONAS = Object.freeze(ORDER.map((id) => PEOPLE.find((p) => p.id === id)));

/** The person the page follows until the reader picks another. */
export const DEFAULT_PERSONA = 'software';

/**
 * The verdict for each board title and persona, in CAST.board order.
 */
export const TITLE_VERDICTS = Object.freeze({
  software: ['accept', 'reject', 'reject', 'reject', 'defer', 'reject', 'reject', 'reject', 'reject', 'reject'],
  security: ['reject', 'accept', 'reject', 'reject', 'defer', 'reject', 'reject', 'reject', 'reject', 'reject'],
  regulatory: ['reject', 'reject', 'accept', 'reject', 'defer', 'reject', 'reject', 'reject', 'reject', 'reject'],
  engineer: ['reject', 'reject', 'reject', 'accept', 'defer', 'reject', 'reject', 'reject', 'reject', 'reject'],
  nurse: ['reject', 'reject', 'reject', 'reject', 'accept', 'reject', 'reject', 'reject', 'reject', 'reject'],
  designer: ['reject', 'reject', 'reject', 'reject', 'defer', 'accept', 'reject', 'reject', 'reject', 'reject'],
  marketer: ['reject', 'reject', 'reject', 'reject', 'defer', 'reject', 'accept', 'reject', 'reject', 'reject'],
  accountant: ['reject', 'reject', 'reject', 'reject', 'defer', 'reject', 'reject', 'accept', 'reject', 'reject'],
  teacher: ['reject', 'reject', 'reject', 'reject', 'defer', 'reject', 'reject', 'reject', 'accept', 'reject'],
  sales: ['reject', 'reject', 'reject', 'reject', 'defer', 'reject', 'reject', 'reject', 'reject', 'accept'],
});

/**
 * The five stages of the journey, in the order work moves through them:
 * Discover, Match, Tailor, Apply, Track. `id` is the stage's key in links
 * (`score` and `fill` are named Match and Apply on the page). `fact` is the
 * line printed under its stop on the route, `beats` are the moments of the
 * stage's scene, `yours` is what stays under the reader's control, and
 * `also` names other features that belong to it.
 */
export const JOURNEY = Object.freeze([
  {
    id: 'discover',
    fact: 'Every source you choose',
    name: 'Discover',
    title: 'Every job board, read for you',
    body: 'One run asks every source you switched on, in the words your field uses. It folds the copies of a role into one and sets aside what you ruled out, and every decision keeps its reason.',
    beats: [
      { name: 'Arrive', text: 'Postings come in from employer feeds, a cross-company search and links you paste.' },
      { name: 'Merge', text: 'The same role listed three times becomes one row.' },
      { name: 'Filter', text: 'Stale and excluded postings step back. Each keeps its reason.' },
      { name: 'Organize', text: 'What is left is one clean list, ready to score.' },
    ],
    yours: 'Which sources are on, how fresh a posting must be, what counts as a mismatch.',
    also: ['Watch mode', 'Closed-posting sweep', 'Add a job by URL'],
  },
  {
    id: 'score',
    fact: 'Every point explained',
    name: 'Match',
    title: 'Know your fit before you apply',
    body: 'A number you can read point by point. The same posting and the same profile always give the same score, and every point has its reason.',
    beats: [
      { name: 'Find', text: 'Your skills are looked up in the posting’s own words.' },
      { name: 'Weigh', text: 'What the posting asks for is weighed against your profile, and each part earns points.' },
      { name: 'Decide', text: 'The total sorts the job into Priority, Apply, Queue, Near miss or Discard.' },
      { name: 'Second opinion', text: 'A second, labelled rank can sit beside the score. It never changes it.', status: 'optional' },
    ],
    yours: 'What counts, and how much, is yours to adjust.',
    also: ['Eligibility checks', 'Sponsorship reading', 'Conditions in the posting'],
  },
  {
    id: 'tailor',
    fact: 'Your words, reordered',
    name: 'Tailor',
    title: 'Your resume, reordered for this job. Never invented.',
    body: 'A per-job copy of your master resume puts your most relevant evidence first. Nothing is invented. Wording changes only where you accepted a rewording checked against your own lines, and a bullet left out to fit two pages is listed, so Compare with master shows it.',
    beats: [
      { name: 'Read', text: 'The posting’s keywords are sorted by how much it wants them.' },
      { name: 'Reorder', text: 'Your strongest bullets and skills for this job move to the top.' },
      { name: 'Emphasize', text: 'Terms the posting asks for are set in bold, only where you already wrote them.' },
      { name: 'Report', text: 'A skill you do not have is listed as a gap. It is never added.' },
    ],
    yours: 'The master resume is opened read-only and never modified.',
    also: ['Evidence from your resume', 'ATS readiness report', 'Document versions'],
  },
  {
    id: 'fill',
    fact: 'Fields filled, files attached',
    name: 'Apply',
    title: 'It types the form. Then it stops.',
    body: 'After you approve, At Reach opens the application in a real browser window and does the typing. The last click stays yours.',
    beats: [
      { name: 'Recognize', text: 'It scans the live form and works out what each field is.' },
      { name: 'Map', text: 'Each field is matched to your profile, your documents or an answer you saved.' },
      { name: 'Fill and check', text: 'It types, attaches, then reads each field back to confirm it.' },
      { name: 'Stop', text: 'It stops before Submit, and at once for a CAPTCHA, a login, a verification code or a bot check.' },
    ],
    yours: 'You read the form and you click Submit.',
    also: ['Answer once, reuse everywhere', 'Sign in once, retry all', 'Browser extension'],
  },
  {
    id: 'track',
    fact: 'Outcomes and follow-ups',
    name: 'Track',
    title: 'Never lose track of an application',
    body: 'Once you confirm a submission, every event is kept: outcomes, follow-up reminders and replies.',
    beats: [
      { name: 'Record', text: 'Each step lands in a history that is only ever added to.' },
      { name: 'Reply', text: 'Connect an inbox and replies are read, never changed, and suggested as outcomes.', status: 'optional' },
      { name: 'Confirm', text: 'You confirm the outcome, and the application moves to its stage.' },
    ],
    yours: 'Outcomes are recorded only when you say so.',
    also: ['Exports', 'Email replies', 'Follow-up desktop alerts'],
  },
]);

/** The two points on the journey where only a person can move things forward. */
export const GATES = Object.freeze([
  { after: 'tailor', label: 'You approve', fact: 'You check the packet', detail: 'Nothing is filled until you approve the packet. If the resume, letter or your saved answers change afterwards, the approval is withdrawn.' },
  { after: 'fill', label: 'You submit', fact: 'The click is yours', detail: 'Auto-fill ends at a filled form. The final click is yours.' },
]);

/**
 * Illustrative history for the Track stage. `beat` is the moment of the scene
 * the event belongs to (see JOURNEY's track beats).
 */
export const TRACK_DEMO = Object.freeze([
  { when: 'Mon', what: 'Auto-fill stopped at Submit', who: 'At Reach', beat: 0 },
  { when: 'Mon', what: 'You submitted and confirmed it', who: 'You', beat: 0 },
  { when: 'Mon', what: 'Follow-up reminder set', who: 'You', beat: 0 },
  { when: 'Thu', what: 'Reply read from your inbox: interview invitation', who: 'At Reach, as a suggestion', beat: 1 },
  { when: 'Thu', what: 'Outcome recorded: Interviewing', who: 'You', beat: 2 },
]);

/** The stages an application can be recorded at, in order, and where the example ends up. */
export const TRACK_STAGES = Object.freeze({ names: ['Awaiting response', 'Interviewing', 'Offer', 'Hired'], from: 0, to: 1 });

/** The privacy promise. */
export const HOOD = Object.freeze({
  title: 'No account. No cloud. Your machine.',
  body: 'There is no At Reach service to sign in to. It runs on your computer, and your jobs, resume and history stay there.',
});

/** What the product does on its own, and what it refuses to do. */
export const BOUNDARIES = Object.freeze({
  does: [
    'Runs entirely on your computer.',
    'Keeps your jobs, resume, answers and history on your computer.',
    'Shows the reason for every score, every discard and every stop.',
    'Builds resumes and letters only from what your master resume and profile already say.',
    'Stops and hands the browser to you the moment a page needs a human.',
  ],
  never: [
    'Submits an application without you. No command and no dashboard button does it.',
    'Solves, bypasses or works around a CAPTCHA, login, verification code or bot check.',
    'Guesses an answer to a screening question it has no saved answer for.',
    'States that you do not need sponsorship when your profile says you do.',
    'Adds a skill, number or title to your resume that is not already yours.',
    'Logs in to a job board or scrapes behind a login.',
  ],
});

/** A few of the places one run asks, as the Discover scene names them. */
export const FEEDERS = Object.freeze(['Greenhouse', 'Lever', 'Ashby', 'Workday', 'SmartRecruiters', 'iCIMS']);
