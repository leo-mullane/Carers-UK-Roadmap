/* ==========================================================================
   data.js — content and configuration for the Carers UK prototypes.

   Page titles, campaign names, report findings and carers' first names are
   taken from carersuk.org (December 2026). Summaries, counts, dates marked
   "sample", constituencies, organisations and activities are SAMPLE data,
   written to be realistic in shape. No sample organisation is a real
   supporter of any campaign.
   ========================================================================== */
(function () {
  'use strict';

  /* --- Prototype 1: Am I a carer? (R10–R16) --------------------------- */
  var CHECKER = {
    who: [
      ['parent', 'My mum, dad or another older relative'],
      ['partner', 'My husband, wife or partner'],
      ['child', 'My son or daughter (of any age)'],
      ['relative', 'A brother, sister or other relative'],
      ['friend', 'A friend or neighbour'],
      ['several', 'More than one person']
    ],
    why: [
      ['older', 'They are getting older and need more help'],
      ['condition', 'A long-term illness or condition'],
      ['disability', 'A physical or learning disability'],
      ['memory', 'Dementia or memory problems'],
      ['mental', 'Their mental health'],
      ['hospital', 'They have been in hospital or are recovering'],
      ['addiction', 'Drink or drug use'],
      ['terminal', 'A terminal illness'],
      ['unsure', 'I\'m not sure, they just need more help']
    ],
    tasks: [
      ['shopping', 'Shopping, cooking or bringing meals'],
      ['lifts', 'Lifts to appointments, or going with them'],
      ['meds', 'Sorting out or reminding them about medication'],
      ['paperwork', 'Bills, forms, benefits or phone calls'],
      ['personal', 'Help with washing, dressing or the toilet'],
      ['checking', 'Checking in by phone or popping round'],
      ['emotional', 'Keeping their spirits up, being someone to talk to'],
      ['house', 'Cleaning, laundry or jobs around the house'],
      ['care', 'Arranging or managing paid care'],
      ['nights', 'Being there at night or on call']
    ],
    hours: [
      ['under5', 'Less than 5 hours'],
      ['5to19', '5 to 19 hours'],
      ['20to34', '20 to 34 hours'],
      ['35plus', '35 hours or more'],
      ['varies', 'It varies a lot']
    ],
    life: [
      ['work', 'I work or I\'m looking for work'],
      ['study', 'I\'m at school, college or university'],
      ['neither', 'Neither of these']
    ],
    nations: ['England', 'Scotland', 'Wales', 'Northern Ireland']
  };

  /* --- Prototype 2: situations (R20–R24) ------------------------------- */
  var SITUATIONS = [
    { id: 'parent', label: 'My mum or dad needs more help', short: 'Helping a parent',
      intro: 'Doing the shopping, sorting out the bills, making sure they\'ve taken their tablets. Lots of people do this for years before anyone calls it caring.',
      signs: ['You do their shopping or cook for them', 'You go with them to appointments', 'You deal with their post, bills or benefits', 'You phone or pop round most days to check they\'re OK', 'You worry about them when you\'re not there'],
      steps: [['Check what this means for you', 'Two minutes, five questions, and you\'ll see the rights and support that apply.', 'am-i-a-carer.html?who=parent'], ['Tell your GP practice', 'Ask them to record you as a carer. It can mean flexible appointments and a free flu jab.', '#'], ['Ask for a carer\'s assessment', 'Your council looks at what would make caring easier for you.', '#']],
      guides: ['Arranging care and support for someone', 'Managing someone\'s affairs', 'Coming out of hospital'],
      story: { name: 'Anne', photo: 'anne', text: '"It was many years before I accepted that I was a carer – I was sure I wasn\'t one."', note: 'Anne cared for her mother, Mary, who had dementia. Her GP surgery helped her see it.' } },
    { id: 'partner', label: 'My partner is ill or disabled', short: 'Supporting a partner',
      intro: 'When it\'s your husband, wife or partner, it can feel like part of being together. But if you\'re doing more because of their illness or disability, you\'re also a carer.',
      signs: ['You\'ve taken on jobs they used to do', 'You help them wash, dress or move around', 'You manage their medication', 'You\'ve cut back on work or seeing friends', 'You\'re the one who speaks to doctors'],
      steps: [['Check what this means for you', 'See the rights and support that apply to you.', 'am-i-a-carer.html?who=partner'], ['Look at money', 'Carer\'s Allowance and other help, with a benefits check.', '#'], ['Talk to someone', 'Our helpline advisers can talk it through.', '#']],
      guides: ['Carer\'s Allowance', 'Taking a break', 'Your rights as a carer'],
      story: { name: '[Carer\'s name]', photo: 'partner', text: '[Short quote from a carer who supports their partner]', note: '[One line on their situation, from an existing Carers UK story]' } },
    { id: 'child', label: 'My child has extra needs', short: 'Parent carers',
      intro: 'If your child needs much more support than other children their age because of a disability or condition, you\'re a parent carer, and that comes with its own rights.',
      signs: ['You go to lots of appointments and meetings', 'You manage therapies, equipment or medication', 'You\'re up at night more than other parents', 'You\'ve changed how or whether you work', 'Your child is now an adult and you still provide care'],
      steps: [['Check what this means for you', 'See the rights and support that apply to parent carers.', 'am-i-a-carer.html?who=child'], ['Ask for a parent carer\'s assessment', 'Your council looks at what support your family needs.', '#'], ['Meet other parent carers', 'Online meetups and our forum.', '#']],
      guides: ['Disability Living Allowance', 'Online meetups', 'Requesting flexible working'],
      story: { name: 'Adam', photo: 'adam', text: '[Quote from Adam\'s story]', note: 'Adam cares for his daughter Evie.' } },
    { id: 'memory', label: 'Someone I love has dementia or memory problems', short: 'Dementia and memory',
      intro: 'Reminding, reassuring, keeping them safe. As memory problems grow, the help you give grows too, often so gradually you don\'t notice.',
      signs: ['You remind them about meals, appointments or tablets', 'You keep an eye on their safety', 'You\'ve taken over their money or paperwork', 'You can\'t leave them alone for long', 'You\'re thinking about power of attorney'],
      steps: [['Check what this means for you', 'See the rights and support that apply.', 'am-i-a-carer.html?why=memory'], ['Plan ahead', 'Power of attorney and managing their affairs.', '#'], ['Take a break', 'What breaks are available and how to get one.', '#']],
      guides: ['Managing someone\'s affairs', 'Taking a break', 'Getting enough sleep'],
      story: { name: 'Anne', photo: 'anne', text: '"Accepting the carer label meant I got support that I hadn\'t known existed."', note: 'Anne looked after her mother through vascular dementia and Alzheimer\'s.' } },
    { id: 'hospital', label: 'Someone is coming out of hospital', short: 'After hospital',
      intro: 'If you\'re going to help someone when they get home, you have a right to be involved in planning their discharge. This is often the moment people first become carers.',
      signs: ['The hospital is talking about discharge', 'You\'ll be helping them at home', 'You\'re not sure what support they\'ll get', 'You\'re worried about managing', 'Nobody has asked what you can do'],
      steps: [['Tell the ward you\'ll be caring', 'You should be consulted before they come home.', '#'], ['Check what this means for you', 'See the rights and support that apply.', 'am-i-a-carer.html?why=hospital'], ['Get our hospital factsheet', 'What to ask before discharge.', '#']],
      guides: ['Coming out of hospital', 'Having a needs assessment', 'Arranging care and support for someone'],
      story: { name: '[Carer\'s name]', photo: 'hospital', text: '[Short quote about a hospital discharge]', note: '[One line on their situation]' } },
    { id: 'work', label: 'I\'m juggling work and helping someone', short: 'Working carers',
      intro: 'Lots of people at work are also looking after someone. You have rights at work as a carer, including time off and flexible working.',
      signs: ['You take leave to go to appointments', 'You make calls about someone\'s care at work', 'You\'ve thought about reducing hours or leaving', 'You\'re tired from caring before or after work', 'Your manager doesn\'t know'],
      steps: [['Check what this means for you', 'See your rights at work as a carer.', 'am-i-a-carer.html?life=work'], ['Know your rights at work', 'Carer\'s Leave and flexible working.', '#'], ['Talk to your employer', 'How to start the conversation.', '#']],
      guides: ['Your rights in work', 'Requesting flexible working', 'Taking time off'],
      story: { name: '[Carer\'s name]', photo: 'work', text: '[Short quote from a working carer]', note: '[One line on their situation]' } }
  ];

  /* --- Search (R25–R29): one index, CONFIG below ------------------------ */
  /* [id, category, title, summary, topics[], who[], nations[], date, body] */
  var INDEX = [
    ['am-i-a-carer', 'help', 'Am I a carer?', 'Five quick questions about the help you give, and what it means for you.', ['Recognising you\'re a carer'], ['Anyone'], ['All'], '', 'carer definition unpaid looking after family friend neighbour check'],
    ['carers-allowance', 'help', 'Carer\'s Allowance', 'The main benefit for carers: who can get it, how much it is and how to claim.', ['Financial support'], ['Anyone'], ['England', 'Wales', 'Northern Ireland'], '', 'benefit money 35 hours earnings limit claim'],
    ['carer-support-payment', 'help', 'Carer Support Payment', 'The benefit for carers in Scotland, which replaces Carer\'s Allowance there.', ['Financial support'], ['Anyone'], ['Scotland'], '', 'benefit money scotland social security'],
    ['benefits-calculator', 'help', 'Benefits calculator', 'Check which benefits you and the person you care for could get.', ['Financial support'], ['Anyone'], ['All'], '', 'money benefits check entitlement'],
    ['carers-assessment', 'help', 'Having a carer\'s assessment', 'How your council looks at the support you need as a carer, and how to ask for one.', ['Practical support', 'Rights'], ['Anyone'], ['All'], '', 'assessment council local authority adult carer support plan'],
    ['your-rights', 'help', 'Your rights as a carer', 'The rights you have as a carer: assessments, work, health and discrimination.', ['Rights'], ['Anyone'], ['All'], '', 'rights law protection'],
    ['coming-out-of-hospital', 'help', 'Coming out of hospital', 'Being involved when someone you care for is discharged from hospital.', ['Practical support'], ['Anyone'], ['All'], '', 'hospital discharge ward home'],
    ['taking-a-break', 'help', 'Taking a break', 'Ways to get a break from caring, including respite care and replacement care.', ['Health and wellbeing'], ['Anyone'], ['All'], '', 'respite break rest replacement care'],
    ['flexible-working', 'help', 'Requesting flexible working', 'Your right to ask your employer for flexible working, from your first day.', ['Work and career', 'Rights'], ['Anyone'], ['England', 'Scotland', 'Wales'], '', 'work job employer hours'],
    ['carers-leave', 'help', 'Taking time off: Carer\'s Leave', 'Unpaid leave from work to care for someone, and how to request it.', ['Work and career', 'Rights'], ['Anyone'], ['England', 'Scotland', 'Wales'], '', 'leave work job employer time off'],
    ['talking-to-gp', 'help', 'Talking to your GP', 'Ask your GP practice to record you as a carer, and what that can mean for you.', ['Health and wellbeing', 'Recognising you\'re a carer'], ['Anyone'], ['All'], '', 'gp doctor surgery register health check'],
    ['flu-jabs', 'help', 'Flu jabs for carers', 'Carers can ask for a free flu jab. How to get yours.', ['Health and wellbeing'], ['Anyone'], ['All'], '', 'flu vaccine jab nhs'],
    ['managing-affairs', 'help', 'Managing someone\'s affairs', 'Power of attorney and other ways to manage money and decisions for someone.', ['Practical support'], ['Parent', 'Partner'], ['All'], '', 'power of attorney lpa money bank decisions'],
    ['helpline', 'help', 'Helpline and other support', 'Talk to an adviser about your situation by phone or email.', ['Practical support'], ['Anyone'], ['All'], '', 'helpline advice phone email talk'],
    ['dla', 'help', 'Disability Living Allowance', 'Help with the extra costs of a child\'s disability.', ['Financial support'], ['Child'], ['All'], '', 'child disability benefit money'],
    ['looking-after-someone', 'guides', 'Looking after someone guide', 'Our guide to rights and support for carers, updated every year.', ['Recognising you\'re a carer', 'Rights'], ['Anyone'], ['All'], '', 'guide rights support handbook'],
    ['being-heard', 'guides', 'Being Heard', 'A self-advocacy guide for carers: how to get your voice heard by services.', ['Rights'], ['Anyone'], ['All'], '', 'advocacy guide services voice'],
    ['jointly', 'guides', 'Jointly app for carers', 'Share caring tasks, appointments and notes with family and friends.', ['Practical support'], ['Anyone'], ['All'], '', 'app technology organise share'],
    ['laura', 'stories', '"I didn\'t know I was a carer": Laura\'s story', 'Laura looked after her grandmother for years before she realised she was a carer.', ['Recognising you\'re a carer'], ['Relative'], ['All'], '', 'grandmother grandparent story'],
    ['anne', 'stories', 'Anne\'s story', 'How Anne\'s GP surgery helped her recognise she was caring for her mother.', ['Recognising you\'re a carer', 'Health and wellbeing'], ['Parent'], ['All'], '2026-11-19', 'mother mum dementia gp surgery story'],
    ['kausar', 'stories', '"As their carer, I became a mother to my brothers": Kausar\'s story', 'Kausar cared for her brothers from a young age.', ['Recognising you\'re a carer'], ['Relative'], ['All'], '', 'brothers siblings young carer story'],
    ['bamidele', 'stories', 'Bamidele\'s story', '[Summary of Bamidele\'s Carers Rights Day story]', ['Recognising you\'re a carer'], ['Anyone'], ['All'], '2026-11-19', 'story'],
    ['rachel', 'stories', 'Rachel\'s story', '[Summary of Rachel\'s Carers Rights Day story]', ['Recognising you\'re a carer'], ['Anyone'], ['All'], '2026-11-19', 'story'],
    ['health-bill', 'campaigns', 'Put unpaid carers at the heart of the NHS', 'Our campaign for amendments to the Health Bill so the NHS identifies and supports carers.', ['Campaigns'], ['Anyone'], ['England'], '2026-11-01', 'nhs health bill amendments icb mp'],
    ['crd', 'campaigns', 'Carers Rights Day', 'Helping people recognise sooner that they\'re a carer.', ['Campaigns', 'Recognising you\'re a carer'], ['Anyone'], ['All'], '2026-11-19', 'rights day awareness'],
    ['paid-leave', 'campaigns', 'Right to paid Carer\'s Leave', 'Calling for ten days of paid Carer\'s Leave a year.', ['Campaigns', 'Work and career'], ['Anyone'], ['England', 'Scotland', 'Wales'], '', 'leave work paid'],
    ['carer-poverty', 'campaigns', 'Working to end carer poverty', 'Our work on carers\' finances, Carer\'s Allowance and the cost of living.', ['Campaigns', 'Financial support'], ['Anyone'], ['All'], '', 'poverty money cost of living overpayments'],
    ['protected', 'campaigns', 'Making caring the 10th protected characteristic', 'Why caring should be protected under the Equality Act.', ['Campaigns', 'Rights'], ['Anyone'], ['All'], '', 'equality act discrimination'],
    ['news-crd', 'news', 'Carers Rights Day 2026', 'Our Chief Executive on helping people recognise sooner that they\'re a carer.', ['Recognising you\'re a carer'], ['Anyone'], ['All'], '2026-11-19', 'news chief executive'],
    ['news-pip', 'news', 'Timms PIP Review: more reassurance needed for unpaid carers', 'Government must consider the impact of the PIP Review on unpaid carers.', ['Financial support', 'Campaigns'], ['Anyone'], ['All'], '2026-11-24', 'pip personal independence payment press release'],
    ['news-wales', 'news', 'Carers Wales responds to the Welsh Government Strategy for Unpaid Carers', 'Our response to the new strategy, which runs to 2031.', ['Campaigns'], ['Anyone'], ['Wales'], '2026-11-19', 'wales strategy government'],
    ['news-leaflets', 'news', 'New trifold leaflets to identify carers in Wales', 'A leaflet to help carers recognise their role and the support available.', ['Recognising you\'re a carer'], ['Anyone'], ['Wales'], '2026-11-19', 'leaflet wales identify'],
    ['local', 'help', 'Support where you live', 'Find carers\' organisations and support near you.', ['Practical support'], ['Anyone'], ['All'], '', 'local near me directory carers centre']
  ];
  /* PDFs: [id, title, date, topics[], pages, [[page, text]], summary] */
  var DOCUMENTS = [
    ['pdf-identifying', 'Identifying unpaid carers: opportunities for recognition and support', '2026-11-19', ['Recognising you\'re a carer', 'Campaigns'], 32,
      [[4, 'It can take several years for someone to identify as an unpaid carer.'], [9, 'Nearly half of carers (47%) say their local authority is not aware of their caring responsibilities.'], [11, 'A third of carers (32%) say their GP is not aware they are a carer.'], [18, '47% of carers who had told their line manager had used flexible working, compared with 28% who had not.']],
      'Report for Carers Rights Day 2026.'],
    ['pdf-soc', 'State of Caring 2026', '2026-11-01', ['Campaigns', 'Financial support', 'Health and wellbeing'], 64,
      [[6, '[Sample page text: key findings from the State of Caring survey.]'], [22, '[Sample page text: carers\' finances and the cost of living.]'], [40, '[Sample page text: carers\' health and wellbeing.]']],
      'Our annual survey of carers across the UK.'],
    ['pdf-track', 'Track The Act 8', '2026-11-01', ['Campaigns'], 28,
      [[5, '[Sample page text: how the Social Services and Well-being (Wales) Act was implemented for carers.]']],
      'How the Social Services and Well-being (Wales) Act worked for carers, April 2025 to March 2026.']
  ];

  var CONFIG = {
    categories: [
      { key: 'help', label: 'Help and advice' },
      { key: 'guides', label: 'Guides and tools' },
      { key: 'stories', label: 'Carers\' stories' },
      { key: 'campaigns', label: 'Campaigns' },
      { key: 'news', label: 'News' },
      { key: 'documents', label: 'Reports (PDF)' }
    ],
    /* Score multiplier by type: help first, PDFs last (R25) */
    tiers: { help: 6, guides: 3, campaigns: 2, stories: 1.5, news: 1, documents: 0.8 },
    weights: { title: 10, tags: 4, summary: 2, body: 1, exactTitle: 60, titlePrefix: 12 },
    /* Any member finds the others. Longest phrases are parsed first (R27). */
    synonyms: [
      ['carer', 'caring', 'looking after', 'care for', 'caring for', 'unpaid carer', 'carers'],
      ['mum', 'mother', 'mom', 'dad', 'father', 'parent', 'parents', 'mam'],
      ['partner', 'husband', 'wife', 'spouse'],
      ['dementia', 'alzheimers', 'memory problems', 'memory loss'],
      ['money', 'benefits', 'benefit', 'allowance', 'financial help'],
      ['break', 'respite', 'rest'],
      ['hospital', 'discharge'],
      ['work', 'job', 'employer', 'employment'],
      ['power of attorney', 'lasting power of attorney', 'lpa', 'managing affairs'],
      ['assessment', 'carers assessment', 'adult carer support plan'],
      ['gp', 'doctor', 'surgery'],
      ['brother', 'sister', 'sibling', 'siblings', 'brothers']
    ],
    facets: [
      { key: 'topic', label: 'Topic' },
      { key: 'who', label: 'Who you care for' },
      { key: 'nation', label: 'Nation' },
      { key: 'year', label: 'Year' }
    ],
    /* Editor-chosen best bets (later phase; one working example) */
    bestBets: { 'am i a carer': 'am-i-a-carer', 'carer': 'am-i-a-carer', 'looking after my mum': 'am-i-a-carer', 'looking after my dad': 'am-i-a-carer', 'caring for my mum': 'am-i-a-carer', 'allowance': 'carers-allowance' },
    /* Curated, never automatic */
    suggested: ['Am I a carer?', 'Carer\'s Allowance', 'Taking a break', 'Coming out of hospital']
  };

  /* --- Prototype 3: help someone recognise it (R30–R36) ----------------- */
  var NOTICED = [
    ['visits', 'goes round to their mum or dad\'s most days'],
    ['appointments', 'takes someone to lots of appointments'],
    ['tired', 'seems tired or stretched'],
    ['work', 'has had to change their hours at work'],
    ['worried', 'often talks about being worried about someone'],
    ['partner', 'looks after their partner']
  ];
  var SETTINGS = [
    { id: 'gp', label: 'GP practice', prompts: ['Is there anyone who helps you at home?', 'Do you help look after anyone because of their health or age?', 'Who would look after them if you were unwell?'], record: 'Add the carer code to their record and offer a carer\'s health check and flu jab.', refer: 'Local carers\' organisation and the Carers UK helpline.' },
    { id: 'pharmacy', label: 'Pharmacy', prompts: ['Are you collecting this for someone you look after?', 'Do you help them take their medication?', 'Would a reminder chart help?'], record: 'Note them as a carer on the patient\'s record with consent.', refer: 'Their GP practice, and the Am I a carer? check.' },
    { id: 'hospital', label: 'Hospital ward', prompts: ['Who will be helping them when they go home?', 'Have you been asked what you can and can\'t do?', 'Do you have what you need before discharge?'], record: 'Record the carer and involve them in discharge planning.', refer: 'Hospital carer support and the local council.' },
    { id: 'employer', label: 'Employer or HR', prompts: ['Do you look after anyone outside work?', 'Would flexible hours make that easier?', 'Did you know about Carer\'s Leave?'], record: 'Offer a carer passport or a confidential note of the arrangement.', refer: 'Your carers\' policy, Employers for Carers and Carers UK.' },
    { id: 'school', label: 'School or college', prompts: ['Do you help look after anyone at home?', 'Does that make it hard to get here on time or do homework?', 'Is there someone at home who is ill?'], record: 'Record them as a young carer and tell the named lead.', refer: 'Local young carers\' service.' },
    { id: 'community', label: 'Council or community group', prompts: ['Are you looking after anyone at the moment?', 'Do you get any help with that?', 'Have you heard of a carer\'s assessment?'], record: 'Offer a carer\'s assessment, with consent.', refer: 'Local carers\' organisation.' }
  ];

  /* --- Prototype 4: campaigns (R40–R48) --------------------------------- */
  /* status: live | coming | ended ; actions: email, org, story, share, signup */
  var CAMPAIGNS = [
    { id: 'health-bill', title: 'Put unpaid carers at the heart of the NHS', status: 'live', stage: 'Report stage, House of Commons', line: 'Amendments to the Health Bill so the NHS identifies carers, looks after their health and gives them a right to a break.', actions: ['email', 'org', 'story', 'share'], count: 3412, photo: 'nhs' },
    { id: 'paid-leave', title: 'Right to paid Carer\'s Leave', status: 'live', stage: 'Building support', line: 'Ten days of paid Carer\'s Leave a year for employees who care. Over 1,500 people leave their jobs every day to provide unpaid care.', actions: ['email', 'org', 'story'], count: 2108, photo: 'work' },
    { id: 'poverty', title: 'Working to end carer poverty', status: 'live', stage: 'Ongoing', line: 'Carer\'s Allowance, the earnings limit and overpayments, and targeted help with the cost of living.', actions: ['story', 'signup', 'share'], count: 0, photo: 'poverty' },
    { id: 'pip', title: 'Disability and health benefits', status: 'live', stage: 'Responding to the PIP Review', line: 'Making sure changes to disability benefits take account of unpaid carers.', actions: ['story', 'share', 'signup'], count: 0, photo: 'pip' },
    { id: 'protected', title: 'Making caring the 10th protected characteristic', status: 'live', stage: 'Building support', line: 'Caring added to the Equality Act alongside the nine protected characteristics.', actions: ['org', 'story', 'share'], count: 486, photo: 'equality' },
    { id: 'crd', title: 'Carers Rights Day', status: 'ended', stage: 'Took place on 19 November 2026', line: 'Helping people recognise sooner that they\'re a carer. Read what happened and get ready for next year.', actions: ['share', 'signup'], count: 0, photo: 'crd' },
    { id: 'week', title: 'Carers Week', status: 'coming', stage: 'June 2027 [dates to confirm]', line: 'The annual week to raise awareness of caring. Sign up to hear when the theme and resources are ready.', actions: ['signup'], count: 0, photo: 'week' },
    { id: 'conversation', title: 'The Big Conversation on Care', status: 'live', stage: '[Status to confirm]', line: 'Sharing experiences, ideas and priorities for the future of social care in England.', actions: ['story', 'share'], count: 0, photo: 'conversation' }
  ];
  var ACTION_LABELS = { email: 'Email your MP', org: 'Add your organisation', story: 'Share your experience', share: 'Spread the word', signup: 'Get updates' };
  /* Sample postcode lookup. Constituencies are illustrative; MP names are
     placeholders. */
  var POSTCODES = {
    'SE1': { constituency: 'Bermondsey and Old Southwark', nation: 'England' },
    'M1': { constituency: 'Manchester Central', nation: 'England' },
    'B1': { constituency: 'Birmingham Ladywood', nation: 'England' },
    'LS1': { constituency: 'Leeds Central and Headingley', nation: 'England' },
    'CF10': { constituency: 'Cardiff South and Penarth', nation: 'Wales' },
    'EH1': { constituency: 'Edinburgh East and Musselburgh', nation: 'Scotland' },
    'BT1': { constituency: 'Belfast South and Mid Down', nation: 'Northern Ireland' }
  };
  var BILL_STAGES = [
    ['First reading', 'done'], ['Second reading', 'done'], ['Committee stage', 'done'],
    ['Report stage', 'now'], ['Third reading', 'next'], ['House of Lords', 'next'], ['Royal Assent', 'next']
  ];
  var ASKS = [
    ['Clarity on carers\' access to the Single Patient Record', 'won', 'Government committed to include carers, with the right permissions.'],
    ['A duty on Integrated Care Boards to identify and record carers', 'push', 'Not accepted at Committee. We\'re pushing again at Report stage.'],
    ['A duty on Integrated Care Boards to promote carers\' health and wellbeing', 'push', 'Not accepted at Committee. We\'re pushing again at Report stage.'],
    ['A duty on health bodies to give carers information and advice', 'push', 'Not accepted at Committee. We\'re pushing again at Report stage.'],
    ['A right to a break for unpaid carers', 'push', 'Not accepted at Committee. We\'re pushing again at Report stage.']
  ];
  var SUPPORTERS = ['[Local carers\' centre]', '[National health charity]', '[Hospice]', '[Young carers\' service]', '[Disability charity]', '[Older people\'s charity]', '[Trade union branch]', '[GP federation]'];

  /* --- Prototype 5: campaign moments (R50–R56) ------------------------- */
  /* [title, type, nations[], languages[], format, size] */
  var RESOURCES = [
    ['"Someone you know is a carer" social graphics', 'Social media', ['UK'], ['English', 'Welsh'], 'PNG pack', '4.2 MB'],
    ['Social media pack with template posts', 'Social media', ['UK'], ['English', 'Welsh'], 'PDF', '1.1 MB'],
    ['Carers Rights Day logo', 'Logos', ['UK'], ['English', 'Welsh'], 'PNG and EPS', '0.8 MB'],
    ['"Carers have a right to…" posters (England)', 'Posters', ['England'], ['English'], 'PDF, A4 and A3', '2.6 MB'],
    ['"Carers have a right to…" posters (Scotland)', 'Posters', ['Scotland'], ['English'], 'PDF, A4 and A3', '2.6 MB'],
    ['"Carers have a right to…" posters (Northern Ireland)', 'Posters', ['Northern Ireland'], ['English'], 'PDF, A4 and A3', '2.6 MB'],
    ['"Carers have a right to…" posters (Wales)', 'Posters', ['Wales'], ['English', 'Welsh'], 'PDF, A4 and A3', '2.7 MB'],
    ['Event poster template', 'Posters', ['UK'], ['English', 'Welsh'], 'Editable PDF', '0.6 MB'],
    ['Handout: knowing your rights as a carer', 'Handouts', ['UK'], ['English', 'Welsh'], 'PDF, A5', '0.4 MB'],
    ['Trifold leaflet to identify carers', 'Handouts', ['Wales'], ['English', 'Welsh'], 'PDF', '0.9 MB'],
    ['"Are you looking after someone?" conversation card', 'Handouts', ['UK'], ['English'], 'PDF, print at home', '0.3 MB'],
    ['Identifying unpaid carers: report summary', 'Reports', ['UK'], ['English'], 'PDF', '0.7 MB']
  ];
  /* [organiser, type, town, nation, format] — sample */
  var ACTIVITIES = [
    ['[Carers\' centre]', 'Drop-in advice session', 'Leeds', 'England', 'In person'],
    ['[GP practice]', 'Carers\' health check day', 'Swansea', 'Wales', 'In person'],
    ['[Employer]', 'Lunchtime talk for staff', 'Glasgow', 'Scotland', 'Online'],
    ['[Library]', 'Information stand', 'Belfast', 'Northern Ireland', 'In person'],
    ['[Hospital trust]', 'Ward information day', 'Birmingham', 'England', 'In person'],
    ['[Community group]', 'Coffee morning', 'Bristol', 'England', 'In person']
  ];

  window.CUK = {
    CHECKER: CHECKER, SITUATIONS: SITUATIONS, INDEX: INDEX, DOCUMENTS: DOCUMENTS, CONFIG: CONFIG,
    NOTICED: NOTICED, SETTINGS: SETTINGS, CAMPAIGNS: CAMPAIGNS, ACTION_LABELS: ACTION_LABELS,
    POSTCODES: POSTCODES, BILL_STAGES: BILL_STAGES, ASKS: ASKS, SUPPORTERS: SUPPORTERS,
    RESOURCES: RESOURCES, ACTIVITIES: ACTIVITIES
  };
})();
