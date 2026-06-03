export const POKEMON_LINES = [
  {
    area: 'Personal Goals',
    emoji: '🔥',
    type: 'fire',
    color: '#ff5f40',
    defaultTask: 'Set one personal goal and work on it today',
    daily: {
      stages: [
        { id: 255, name: 'Torchic', xpRequired: 300, task: 'Start your daily personal routine' },
        { id: 256, name: 'Combusken', xpRequired: 800, task: 'Complete all daily personal chores' },
        { id: 257, name: 'Blaziken', xpRequired: 2000, task: 'Daily personal routine established' },
        { id: 10050, name: 'Mega Blaziken', xpRequired: 99999, task: 'Ultimate daily discipline master' },
      ],
    },
    weekly: {
      stages: [
        { id: 155, name: 'Cyndaquil', xpRequired: 500, task: 'Achieve your weekly personal milestone' },
        { id: 156, name: 'Quilava', xpRequired: 1200, task: 'Stay consistent for 5 days this week' },
        { id: 157, name: 'Typhlosion', xpRequired: 99999, task: 'Weekly personal master' },
      ],
    },
    longterm: {
      stages: [
        { id: 4, name: 'Charmander', xpRequired: 1000, task: 'Begin working on a major life goal' },
        { id: 5, name: 'Charmeleon', xpRequired: 2500, task: 'Complete 50% of your long term goal' },
        { id: 6, name: 'Charizard', xpRequired: 6000, task: 'Long term vision achieved' },
        { id: 10034, name: 'Mega Charizard X', xpRequired: 12000, task: 'Master full personal milestone' },
        { id: 10196, name: 'G-Max Charizard', xpRequired: 99999, task: 'Unstoppable personal power achieved' },
      ],
    },
  },
  {
    area: 'Study & Learning',
    emoji: '📚',
    type: 'water',
    color: '#4dc3ff',
    defaultTask: 'Study for at least 1 focused hour today',
    daily: {
      stages: [
        { id: 393, name: 'Piplup', xpRequired: 300, task: 'Study focused for 30 minutes today' },
        { id: 394, name: 'Prinplup', xpRequired: 800, task: 'Complete daily lectures or revisions' },
        { id: 395, name: 'Empoleon', xpRequired: 99999, task: 'Study routine locked in' },
      ],
    },
    weekly: {
      stages: [
        { id: 158, name: 'Totodile', xpRequired: 500, task: 'Log 5 hours of studying this week' },
        { id: 159, name: 'Croconaw', xpRequired: 1200, task: 'Pass a weekly practice quiz or review' },
        { id: 160, name: 'Feraligatr', xpRequired: 99999, task: 'Weekly learning master' },
      ],
    },
    longterm: {
      stages: [
        { id: 7, name: 'Squirtle', xpRequired: 1000, task: 'Begin a major certification or topic' },
        { id: 8, name: 'Wartortle', xpRequired: 2500, task: 'Complete half of the syllabus modules' },
        { id: 9, name: 'Blastoise', xpRequired: 6000, task: 'Full learning master' },
        { id: 10036, name: 'Mega Blastoise', xpRequired: 12000, task: 'Full study and learning milestone achieved' },
        { id: 10197, name: 'G-Max Blastoise', xpRequired: 99999, task: 'Ultimate dynamic knowledge scholar' },
      ],
    },
  },
  {
    area: 'Reading & Knowledge',
    emoji: '📖',
    type: 'grass',
    color: '#2ecc71',
    defaultTask: 'Read at least 20 pages or one article today',
    daily: {
      stages: [
        { id: 722, name: 'Rowlet', xpRequired: 300, task: 'Read for 15 minutes today' },
        { id: 723, name: 'Dartrix', xpRequired: 800, task: 'Finish today\'s reading target' },
        { id: 724, name: 'Decidueye', xpRequired: 99999, task: 'Daily reading routine perfect' },
      ],
    },
    weekly: {
      stages: [
        { id: 252, name: 'Treecko', xpRequired: 500, task: 'Read a full book chapter this week' },
        { id: 253, name: 'Grovyle', xpRequired: 1200, task: 'Read 100 pages total this week' },
        { id: 254, name: 'Sceptile', xpRequired: 3000, task: 'Weekly reading master' },
        { id: 10065, name: 'Mega Sceptile', xpRequired: 99999, task: 'Read 500 pages total weekly master' },
      ],
    },
    longterm: {
      stages: [
        { id: 1, name: 'Bulbasaur', xpRequired: 1000, task: 'Start a major technical textbook' },
        { id: 2, name: 'Ivysaur', xpRequired: 2500, task: 'Complete half of the book chapters' },
        { id: 3, name: 'Venusaur', xpRequired: 6000, task: 'Wisdom master form' },
        { id: 10033, name: 'Mega Venusaur', xpRequired: 12000, task: 'Finish an entire textbook cover to cover' },
        { id: 10195, name: 'G-Max Venusaur', xpRequired: 99999, task: 'Ultimate botanical knowledge master' },
      ],
    },
  },
  {
    area: 'Coding & Projects',
    emoji: '💻',
    type: 'electric',
    color: '#e5b73b',
    defaultTask: 'Write code or work on your project for 1 hour',
    daily: {
      stages: [
        { id: 403, name: 'Shinx', xpRequired: 300, task: 'Write 30 lines of code today' },
        { id: 404, name: 'Luxio', xpRequired: 800, task: 'Resolve one daily bug or task' },
        { id: 405, name: 'Luxray', xpRequired: 99999, task: 'Daily code session locked' },
      ],
    },
    weekly: {
      stages: [
        { id: 239, name: 'Elekid', xpRequired: 500, task: 'Implement a new project feature' },
        { id: 125, name: 'Electabuzz', xpRequired: 1200, task: 'Push 3 major commits this week' },
        { id: 466, name: 'Electivire', xpRequired: 99999, task: 'Weekly sprint complete' },
      ],
    },
    longterm: {
      stages: [
        { id: 172, name: 'Pichu', xpRequired: 1000, task: 'Initialize a new application' },
        { id: 25, name: 'Pikachu', xpRequired: 2500, task: 'Ship a full working beta version' },
        { id: 10199, name: 'G-Max Pikachu', xpRequired: 99999, task: 'Deploy full enterprise production system' },
      ],
    },
  },
  {
    area: 'Cold & Resilience',
    emoji: '❄️',
    type: 'ice',
    color: '#67e8f9',
    defaultTask: 'Take a cold shower or practice deep resilience',
    daily: {
      stages: [
        { id: 361, name: 'Snorunt', xpRequired: 300, task: 'Take a 2-minute cold shower today' },
        { id: 362, name: 'Glalie', xpRequired: 800, task: 'Overcome a daily physical discomfort' },
        { id: 10074, name: 'Mega Glalie', xpRequired: 99999, task: 'Daily cold routine perfect' },
      ],
    },
    weekly: {
      stages: [
        { id: 363, name: 'Spheal', xpRequired: 500, task: 'Complete 3 cold exposure sessions' },
        { id: 364, name: 'Sealeo', xpRequired: 1200, task: 'Maintain mental focus in stress' },
        { id: 365, name: 'Walrein', xpRequired: 99999, task: 'Weekly resilience complete' },
      ],
    },
    longterm: {
      stages: [
        { id: 220, name: 'Swinub', xpRequired: 1000, task: 'Build a solid habit of cold showers' },
        { id: 221, name: 'Piloswine', xpRequired: 2500, task: 'Complete a full month of discipline' },
        { id: 473, name: 'Mamoswine', xpRequired: 99999, task: 'Unbreakable mental armor' },
      ],
    },
  },
  {
    area: 'Health & Fitness',
    emoji: '🏃',
    type: 'fighting',
    color: '#34d399',
    defaultTask: 'Move your body for at least 20 minutes today',
    daily: {
      stages: [
        { id: 66, name: 'Machop', xpRequired: 300, task: 'Walk 6,000 steps today' },
        { id: 67, name: 'Machoke', xpRequired: 800, task: 'Do a 20-minute daily bodyweight circuit' },
        { id: 68, name: 'Machamp', xpRequired: 2000, task: 'Daily workout complete' },
        { id: 10201, name: 'G-Max Machamp', xpRequired: 99999, task: 'Ultimate dynamic daily workout master' },
      ],
    },
    weekly: {
      stages: [
        { id: 56, name: 'Mankey', xpRequired: 500, task: 'Complete 3 heavy gym sessions' },
        { id: 57, name: 'Primeape', xpRequired: 1200, task: 'Log 50,000 steps total this week' },
        { id: 979, name: 'Annihilape', xpRequired: 99999, task: 'Weekly fitness peak achieved' },
      ],
    },
    longterm: {
      stages: [
        { id: 447, name: 'Riolu', xpRequired: 1000, task: 'Start a major body transformation program' },
        { id: 448, name: 'Lucario', xpRequired: 2500, task: 'Train consistently for 3 months straight' },
        { id: 10059, name: 'Mega Lucario', xpRequired: 99999, task: 'Achieve ultimate athletic mastery' },
      ],
    },
  },
  {
    area: 'Detox & Nutrition',
    emoji: '🥗',
    type: 'poison',
    color: '#10b981',
    defaultTask: 'Eat raw vegetables and avoid toxic junk food',
    daily: {
      stages: [
        { id: 41, name: 'Zubat', xpRequired: 300, task: 'Drink 3 liters of water today' },
        { id: 42, name: 'Golbat', xpRequired: 800, task: 'Avoid sugar or processed snacks today' },
        { id: 169, name: 'Crobat', xpRequired: 99999, task: 'Daily clean detox accomplished' },
      ],
    },
    weekly: {
      stages: [
        { id: 69, name: 'Bellsprout', xpRequired: 500, task: 'Eat fresh green meals for 5 days' },
        { id: 70, name: 'Weepinbell', xpRequired: 1200, task: 'Maintain a clean caloric deficit or surplus' },
        { id: 71, name: 'Victreebel', xpRequired: 99999, task: 'Weekly nutrition target met' },
      ],
    },
    longterm: {
      stages: [
        { id: 32, name: 'Nidoran♂', xpRequired: 1000, task: 'Overhaul your entire diet plan' },
        { id: 33, name: 'Nidorino', xpRequired: 2500, task: 'Eliminate inflammatory foods completely' },
        { id: 34, name: 'Nidoking', xpRequired: 99999, task: 'Ultimate dietary standard' },
      ],
    },
  },
  {
    area: 'Outdoor & Nature',
    emoji: '🌱',
    type: 'ground',
    color: '#fb923c',
    defaultTask: 'Spend 20 minutes outdoors breathing fresh air',
    daily: {
      stages: [
        { id: 111, name: 'Rhyhorn', xpRequired: 300, task: 'Get 15 minutes of direct sunlight today' },
        { id: 112, name: 'Rhydon', xpRequired: 800, task: 'Take a daily screen-free nature walk' },
        { id: 464, name: 'Rhyperior', xpRequired: 99999, task: 'Daily nature connection locked' },
      ],
    },
    weekly: {
      stages: [
        { id: 328, name: 'Trapinch', xpRequired: 500, task: 'Hike or visit a green park this week' },
        { id: 329, name: 'Vibrava', xpRequired: 1200, task: 'Help with gardening or outdoor tasks' },
        { id: 330, name: 'Flygon', xpRequired: 99999, task: 'Weekly outdoor target met' },
      ],
    },
    longterm: {
      stages: [
        { id: 246, name: 'Larvitar', xpRequired: 1000, task: 'Explore a new national forest or trail' },
        { id: 247, name: 'Pupitar', xpRequired: 2500, task: 'Complete a major multi-day camping trip' },
        { id: 248, name: 'Tyranitar', xpRequired: 6000, task: 'Outdoor wilderness master' },
        { id: 10049, name: 'Mega Tyranitar', xpRequired: 99999, task: 'Ultimate geological guardian' },
      ],
    },
  },
  {
    area: 'Travel & Explore',
    emoji: '✈️',
    type: 'flying',
    color: '#38bdf8',
    defaultTask: 'Explore a new neighborhood or plan a trip',
    daily: {
      stages: [
        { id: 821, name: 'Rookidee', xpRequired: 300, task: 'Visit a street you have never walked on' },
        { id: 822, name: 'Corvisquire', xpRequired: 800, task: 'Take a daily photo of a unique landmark' },
        { id: 823, name: 'Corviknight', xpRequired: 2000, task: 'Daily micro-exploration completed' },
        { id: 10213, name: 'G-Max Corviknight', xpRequired: 99999, task: 'Ultimate aerial explorer master' },
      ],
    },
    weekly: {
      stages: [
        { id: 396, name: 'Starly', xpRequired: 500, task: 'Take a weekend trip to a nearby city' },
        { id: 397, name: 'Staravia', xpRequired: 1200, task: 'Try 3 different local restaurants this week' },
        { id: 398, name: 'Staraptor', xpRequired: 99999, task: 'Weekly travel goal met' },
      ],
    },
    longterm: {
      stages: [
        { id: 16, name: 'Pidgey', xpRequired: 1000, task: 'Plan a major international vacation' },
        { id: 17, name: 'Pidgeotto', xpRequired: 2500, task: 'Fully book the travel tickets and schedule' },
        { id: 18, name: 'Pidgeot', xpRequired: 6000, task: 'Explore the world successfully' },
        { id: 10073, name: 'Mega Pidgeot', xpRequired: 99999, task: 'Ultimate high-altitude global aviator' },
      ],
    },
  },
  {
    area: 'Mental Wellness',
    emoji: '🧘',
    type: 'psychic',
    color: '#c084fc',
    defaultTask: 'Take 10 minutes for yourself — breathe and reflect',
    daily: {
      stages: [
        { id: 577, name: 'Solosis', xpRequired: 300, task: 'Do a 5-minute silent breathing block today' },
        { id: 578, name: 'Duosion', xpRequired: 800, task: 'Write in your personal journal today' },
        { id: 579, name: 'Reuniclus', xpRequired: 99999, task: 'Daily inner peace secured' },
      ],
    },
    weekly: {
      stages: [
        { id: 63, name: 'Abra', xpRequired: 500, task: 'Complete 3 guided breathing meditations' },
        { id: 64, name: 'Kadabra', xpRequired: 1200, task: 'Maintain positive thoughts for a full week' },
        { id: 65, name: 'Alakazam', xpRequired: 3000, task: 'Weekly wellness champion' },
        { id: 10037, name: 'Mega Alakazam', xpRequired: 99999, task: 'Achieve absolute mental mindfulness mastery' },
      ],
    },
    longterm: {
      stages: [
        { id: 280, name: 'Ralts', xpRequired: 1000, task: 'Establish a solid morning zen routine' },
        { id: 281, name: 'Kirlia', xpRequired: 2500, task: 'Practice emotional mastery for a month' },
        { id: 282, name: 'Gardevoir', xpRequired: 6000, task: 'Full zen mind form' },
        { id: 10051, name: 'Mega Gardevoir', xpRequired: 99999, task: 'Achieve complete zen mind control' },
      ],
    },
  },
  {
    area: 'Organization & Chore',
    emoji: '🧹',
    type: 'bug',
    color: '#cbd5e1',
    defaultTask: 'Clean your desk or complete a quick housework chore',
    daily: {
      stages: [
        { id: 10, name: 'Caterpie', xpRequired: 300, task: 'Make your bed immediately this morning' },
        { id: 11, name: 'Metapod', xpRequired: 800, task: 'Wash the dishes and wipe down counters' },
        { id: 12, name: 'Butterfree', xpRequired: 2000, task: 'Daily clean room checked' },
        { id: 10198, name: 'G-Max Butterfree', xpRequired: 99999, task: 'Ultimate tidiness master' },
      ],
    },
    weekly: {
      stages: [
        { id: 13, name: 'Weedle', xpRequired: 500, task: 'Deep clean your entire bedroom this week' },
        { id: 14, name: 'Kakuna', xpRequired: 1200, task: 'Wash and fold all your laundry weekly' },
        { id: 15, name: 'Beedrill', xpRequired: 3000, task: 'Weekly clean sweep completed' },
        { id: 10070, name: 'Mega Beedrill', xpRequired: 99999, task: 'Ultimate hygienic weekly sweep completed' },
      ],
    },
    longterm: {
      stages: [
        { id: 736, name: 'Grubbin', xpRequired: 1000, task: 'Completely declutter your whole home' },
        { id: 737, name: 'Charjabug', xpRequired: 2500, task: 'Establish a perfect organization system' },
        { id: 738, name: 'Vikavolt', xpRequired: 99999, task: 'Minimalist living standard' },
      ],
    },
  },
  {
    area: 'Savings & Finance',
    emoji: '💰',
    type: 'rock',
    color: '#a1a1aa',
    defaultTask: 'Track your expenses or save a dollar today',
    daily: {
      stages: [
        { id: 74, name: 'Geodude', xpRequired: 300, task: 'Log all expenses in your tracker today' },
        { id: 75, name: 'Graveler', xpRequired: 800, task: 'Avoid non-essential impulsive buying' },
        { id: 76, name: 'Golem', xpRequired: 99999, task: 'Daily savings target met' },
      ],
    },
    weekly: {
      stages: [
        { id: 524, name: 'Roggenrola', xpRequired: 500, task: 'Put $50 into your savings account' },
        { id: 525, name: 'Boldore', xpRequired: 1200, task: 'Create and review your weekly budget plan' },
        { id: 526, name: 'Gigalith', xpRequired: 99999, task: 'Weekly budget adhered perfectly' },
      ],
    },
    longterm: {
      stages: [
        { id: 304, name: 'Aron', xpRequired: 1000, task: 'Pay off a major outstanding bill or debt' },
        { id: 305, name: 'Lairon', xpRequired: 2500, task: 'Reach a target emergency fund balance' },
        { id: 306, name: 'Aggron', xpRequired: 6000, task: 'Absolute financial stability' },
        { id: 10054, name: 'Mega Aggron', xpRequired: 99999, task: 'Achieve absolute financial independence' },
      ],
    },
  },
  {
    area: 'Creativity & Art',
    emoji: '🎨',
    type: 'ghost',
    color: '#c084fc',
    defaultTask: 'Create something today — draw, write, design, build',
    daily: {
      stages: [
        { id: 353, name: 'Shuppet', xpRequired: 300, task: 'Sketch or write creatively for 15 minutes' },
        { id: 354, name: 'Banette', xpRequired: 800, task: 'Generate 3 new creative project ideas' },
        { id: 10056, name: 'Mega Banette', xpRequired: 99999, task: 'Daily creative spark checked' },
      ],
    },
    weekly: {
      stages: [
        { id: 355, name: 'Duskull', xpRequired: 500, task: 'Complete one small painting or design' },
        { id: 356, name: 'Dusclops', xpRequired: 1200, task: 'Draft a full outline for a novel or screenplay' },
        { id: 477, name: 'Dusknoir', xpRequired: 99999, task: 'Weekly creative project finished' },
      ],
    },
    longterm: {
      stages: [
        { id: 92, name: 'Gastly', xpRequired: 1000, task: 'Start a major creative portfolio piece' },
        { id: 93, name: 'Haunter', xpRequired: 2500, task: 'Spend 50 hours developing your masterpiece' },
        { id: 94, name: 'Gengar', xpRequired: 6000, task: 'Ultimate portfolio piece finished' },
        { id: 10038, name: 'Mega Gengar', xpRequired: 12000, task: 'Exhibit your creative project to the public' },
        { id: 10202, name: 'G-Max Gengar', xpRequired: 99999, task: 'Ultimate creative vision master status' },
      ],
    },
  },
  {
    area: 'Discipline & Habits',
    emoji: '🎯',
    type: 'dragon',
    color: '#818cf8',
    defaultTask: 'Stick to your planned routine without skipping',
    daily: {
      stages: [
        { id: 610, name: 'Axew', xpRequired: 300, task: 'Do your hardest morning task first' },
        { id: 611, name: 'Fraxure', xpRequired: 800, task: 'Do not check social media until noon today' },
        { id: 612, name: 'Haxorus', xpRequired: 99999, task: 'Daily routine flawlessly executed' },
      ],
    },
    weekly: {
      stages: [
        { id: 371, name: 'Bagon', xpRequired: 500, task: 'Maintain your habits perfectly for 5 days' },
        { id: 372, name: 'Shelgon', xpRequired: 1200, task: 'Avoid all habits snooze or skip days this week' },
        { id: 373, name: 'Salamence', xpRequired: 3000, task: 'Weekly habit streak complete' },
        { id: 10090, name: 'Mega Salamence', xpRequired: 99999, task: 'Maintain perfect habit routine for 60 straight days' },
      ],
    },
    longterm: {
      stages: [
        { id: 147, name: 'Dratini', xpRequired: 1000, task: 'Build a solid habit tracker sheet' },
        { id: 148, name: 'Dragonair', xpRequired: 2500, task: 'Maintain a 30-day consistent routine streak' },
        { id: 149, name: 'Dragonite', xpRequired: 99999, task: 'Unbreakable routine habits established' },
      ],
    },
  },
  {
    area: 'Overcoming Obstacles',
    emoji: '⚔️',
    type: 'dark',
    color: '#64748b',
    defaultTask: 'Face a fear or complete a highly uncomfortable task',
    daily: {
      stages: [
        { id: 228, name: 'Houndour', xpRequired: 300, task: 'Speak up in an uncomfortable meeting' },
        { id: 229, name: 'Houndoom', xpRequired: 800, task: 'Do the one task you are dreading most today' },
        { id: 10048, name: 'Mega Houndoom', xpRequired: 99999, task: 'Daily obstacle smashed' },
      ],
    },
    weekly: {
      stages: [
        { id: 624, name: 'Pawniard', xpRequired: 500, task: 'Have a difficult conversation you avoided' },
        { id: 625, name: 'Bisharp', xpRequired: 1200, task: 'Submit a proposal or pitch that scares you' },
        { id: 983, name: 'Kingambit', xpRequired: 99999, task: 'Weekly breakthrough achieved' },
      ],
    },
    longterm: {
      stages: [
        { id: 633, name: 'Deino', xpRequired: 1000, task: 'Identify your biggest life block' },
        { id: 634, name: 'Zweilous', xpRequired: 2500, task: 'Take solid steps to completely remove it' },
        { id: 635, name: 'Hydreigon', xpRequired: 99999, task: 'Fearless obstacle crusher' },
      ],
    },
  },
  {
    area: 'Willpower & Focus',
    emoji: '🛡️',
    type: 'steel',
    color: '#94a3b8',
    defaultTask: 'Maintain 100% deep focus block without switching tabs',
    daily: {
      stages: [
        { id: 81, name: 'Magnemite', xpRequired: 300, task: 'Deep focus work for 45 minutes today' },
        { id: 82, name: 'Magneton', xpRequired: 800, task: 'Decline 3 non-priority dynamic requests' },
        { id: 462, name: 'Magnezone', xpRequired: 99999, task: 'Daily focus target complete' },
      ],
    },
    weekly: {
      stages: [
        { id: 677, name: 'Honedge', xpRequired: 500, task: 'Log 15 hours of deep focused work' },
        { id: 678, name: 'Doublade', xpRequired: 1200, task: 'Perform a full day of offline coding/working' },
        { id: 679, name: 'Aegislash', xpRequired: 99999, task: 'Weekly deep focus champion' },
      ],
    },
    longterm: {
      stages: [
        { id: 374, name: 'Beldum', xpRequired: 1000, task: 'Eliminate one major source of distractions' },
        { id: 375, name: 'Metang', xpRequired: 2500, task: 'Build a solid deep work calendar structure' },
        { id: 376, name: 'Metagross', xpRequired: 6000, task: 'Iron willpower master' },
        { id: 10076, name: 'Mega Metagross', xpRequired: 99999, task: 'Ultimate focus guardian' },
      ],
    },
  },
  {
    area: 'Sleep & Recovery',
    emoji: '🌙',
    type: 'fairy',
    color: '#ec4899',
    defaultTask: 'Sleep before 11 PM and wake up on time',
    daily: {
      stages: [
        { id: 669, name: 'Flabébé', xpRequired: 300, task: 'Sleep 8 hours tonight' },
        { id: 670, name: 'Floette', xpRequired: 800, task: 'No phone screen after 10:00 PM tonight' },
        { id: 671, name: 'Florges', xpRequired: 99999, task: 'Daily sleep routine perfect' },
      ],
    },
    weekly: {
      stages: [
        { id: 859, name: 'Impidimp', xpRequired: 500, task: 'Go to sleep on time for 5 nights this week' },
        { id: 860, name: 'Morgrem', xpRequired: 1200, task: 'Wake up consistently at the exact same hour daily' },
        { id: 861, name: 'Grimmsnarl', xpRequired: 2000, task: 'Weekly recovery fully optimized' },
        { id: 10222, name: 'G-Max Grimmsnarl', xpRequired: 99999, task: 'Circadian sync master form achieved' },
      ],
    },
    longterm: {
      stages: [
        { id: 175, name: 'Togepi', xpRequired: 1000, task: 'Align your circadian rhythm successfully' },
        { id: 176, name: 'Togetic', xpRequired: 2500, task: 'Perform 30 days of consistent sleep hygiene' },
        { id: 468, name: 'Togekiss', xpRequired: 99999, task: 'Circadian health master' },
      ],
    },
  },
  {
    area: 'Social & Connect',
    emoji: '🤝',
    type: 'normal',
    color: '#6b7280',
    defaultTask: 'Have one meaningful conversation today',
    daily: {
      stages: [
        { id: 506, name: 'Lilipup', xpRequired: 300, task: 'Send a friendly text check-in to a close peer' },
        { id: 507, name: 'Herdier', xpRequired: 800, task: 'Have a pleasant conversation with a cashier or neighbor' },
        { id: 508, name: 'Stoutland', xpRequired: 99999, task: 'Daily social target met' },
      ],
    },
    weekly: {
      stages: [
        { id: 287, name: 'Slakoth', xpRequired: 500, task: 'Have coffee or lunch with a good friend' },
        { id: 288, name: 'Vigoroth', xpRequired: 1200, task: 'Engage in a productive group meetup or class' },
        { id: 289, name: 'Slaking', xpRequired: 99999, task: 'Weekly connections fully nurtured' },
      ],
    },
    longterm: {
      stages: [
        { id: 446, name: 'Munchlax', xpRequired: 1000, task: 'Organize a large group social gathering' },
        { id: 143, name: 'Snorlax', xpRequired: 2500, task: 'Rebuild a past friendship or build new deep network' },
        { id: 10206, name: 'G-Max Snorlax', xpRequired: 99999, task: 'Ultimate social network harmonizer' },
      ],
    },
  },
];

export const LEGENDARY_POKEMON = [
  {
    id: 245,
    name: 'Suicune',
    description: 'Maintain perfect sleep routine for 21 days straight',
    task: 'Sleep before 11 PM every single night for 21 days',
    color: '#67e8f9',
    xpRequired: 3000,
    rarity: 'Legendary',
  },
  {
    id: 243,
    name: 'Raikou',
    description: 'Complete 50 coding sessions',
    task: 'Code every day for 50 days — build something real',
    color: '#fbbf24',
    xpRequired: 4000,
    rarity: 'Legendary',
  },
  {
    id: 244,
    name: 'Entei',
    description: 'Never miss a workout for 30 days',
    task: 'Show up to every single workout for 30 days straight',
    color: '#f97316',
    xpRequired: 4000,
    rarity: 'Legendary',
  },
  {
    id: 149,
    name: 'Dragonite',
    description: 'Complete a major life milestone',
    task: 'Define your biggest goal and fully complete it',
    color: '#fb923c',
    xpRequired: 5000,
    rarity: 'Legendary',
  },
  {
    id: 248,
    name: 'Tyranitar',
    description: 'Build unbreakable discipline for 60 days',
    task: 'Follow your exact routine for 60 days with zero skip days',
    color: '#6b7280',
    xpRequired: 6000,
    rarity: 'Legendary',
  },
  {
    id: 376,
    name: 'Metagross',
    description: 'Master a completely new skill',
    task: 'Learn something entirely new and reach intermediate level',
    color: '#94a3b8',
    xpRequired: 6000,
    rarity: 'Legendary',
  },
  {
    id: 130,
    name: 'Gyarados',
    description: 'Complete 100 total goals',
    task: 'Stack 100 completed goals — one at a time',
    color: '#3b82f6',
    xpRequired: 5000,
    rarity: 'Epic',
  },
  {
    id: 143,
    name: 'Snorlax',
    description: 'Perfect recovery routine for 14 days',
    task: 'Sleep well, eat well, and rest properly for 2 full weeks',
    color: '#a78bfa',
    xpRequired: 2000,
    rarity: 'Rare',
  },
  {
    id: 197,
    name: 'Umbreon',
    description: 'Journal every single day for 30 days',
    task: 'Write in your journal every day for a full month',
    color: '#fbbf24',
    xpRequired: 3000,
    rarity: 'Rare',
  },
  {
    id: 196,
    name: 'Espeon',
    description: 'Read 10 full books',
    task: 'Finish 10 books cover to cover — any genre counts',
    color: '#c084fc',
    xpRequired: 4000,
    rarity: 'Rare',
  },
  {
    id: 144,
    name: 'Articuno',
    description: 'Master mental wellness for 30 days',
    task: 'Meditate, journal, and sleep properly every day for 30 days',
    color: '#93c5fd',
    xpRequired: 8000,
    rarity: 'Legendary',
  },
  {
    id: 145,
    name: 'Zapdos',
    description: 'Study consistently for 60 days',
    task: 'Study at least 1 hour every day for 60 days straight',
    color: '#fbbf24',
    xpRequired: 8000,
    rarity: 'Legendary',
  },
  {
    id: 146,
    name: 'Moltres',
    description: 'Never miss a workout for 45 days',
    task: 'Train your body every single day for 45 days',
    color: '#f97316',
    xpRequired: 8000,
    rarity: 'Legendary',
  },
  {
    id: 384,
    name: 'Rayquaza',
    description: 'Reach the top of your field',
    task: 'Achieve something in your domain that very few people have',
    color: '#4ade80',
    xpRequired: 12000,
    rarity: 'Mythic',
  },
  {
    id: 150,
    name: 'Mewtwo',
    description: 'Complete your single biggest life goal',
    task: 'That one goal you have been afraid to chase — finish it',
    color: '#c084fc',
    xpRequired: 10000,
    rarity: 'Mythic',
  },
  {
    id: 249,
    name: 'Lugia',
    description: 'Complete all 18 life areas',
    task: 'Have at least one completed goal in every single life area',
    color: '#e0e7ff',
    xpRequired: 15000,
    rarity: 'Mythic',
  },
  {
    id: 250,
    name: 'Ho-Oh',
    description: 'One full year of daily consistency',
    task: 'Complete at least one goal every single day for 365 days',
    color: '#fcd34d',
    xpRequired: 20000,
    rarity: 'Mythic',
  },
  {
    id: 251,
    name: 'Celebi',
    description: 'Look back at your journey with pride',
    task: 'One year from now — review everything you built and smile',
    color: '#4ade80',
    xpRequired: 25000,
    rarity: 'Mythic',
  },
  {
    id: 151,
    name: 'Mew',
    description: 'Spread positive vibes and joy everywhere you go',
    task: 'Complete 15 total daily social goals to spread goodwill',
    color: '#ec4899',
    xpRequired: 3000,
    rarity: 'Mythic',
  },
  {
    id: 382,
    name: 'Kyogre',
    description: 'Log deep study or reading blocks that expand your oceans of knowledge',
    task: 'Earn 15,000 total XP to expand your learning horizons',
    color: '#3b82f6',
    xpRequired: 8000,
    rarity: 'Legendary',
  },
  {
    id: 383,
    name: 'Groudon',
    description: 'Build robust physical resilience and strong endurance roots',
    task: 'Earn 15,000 total XP to construct your absolute physical foundation',
    color: '#ef4444',
    xpRequired: 8000,
    rarity: 'Legendary',
  },
  {
    id: 385,
    name: 'Jirachi',
    description: 'Manifest successful savings and excellent financial habits',
    task: 'Complete 75 total goals to make your future wishes come true',
    color: '#fcd34d',
    xpRequired: 5000,
    rarity: 'Mythic',
  },
  {
    id: 386,
    name: 'Deoxys',
    description: 'Optimize dynamic goal variations across different life areas',
    task: 'Complete 120 total goals to align your productivity configurations',
    color: '#f97316',
    xpRequired: 6000,
    rarity: 'Mythic',
  },
  {
    id: 483,
    name: 'Dialga',
    description: 'Govern your schedules and time routines with clockwork consistency',
    task: 'Maintain a 25 day streak to master the flow of your time',
    color: '#38bdf8',
    xpRequired: 10000,
    rarity: 'Legendary',
  },
  {
    id: 484,
    name: 'Palkia',
    description: 'Explore the boundaries of space and outdoor nature around you',
    task: 'Earn 25,000 total XP to map your ultimate exploration space',
    color: '#ec4899',
    xpRequired: 10000,
    rarity: 'Legendary',
  },
  {
    id: 487,
    name: 'Giratina',
    description: 'Overcome your greatest personal fears and highly uncomfortable obstacles',
    task: 'Earn 30,000 total XP and keep a 15 day streak to control your personal shadow',
    color: '#6b7280',
    xpRequired: 12000,
    rarity: 'Legendary',
  },
  {
    id: 491,
    name: 'Darkrai',
    description: 'Achieve perfect sleep recovery and nocturnal body restoration',
    task: 'Maintain a 40 day streak to master your nightly recovery cycle',
    color: '#4b5563',
    xpRequired: 8000,
    rarity: 'Mythic',
  },
  {
    id: 793,
    name: 'Nihilego',
    description: 'Execute clean nutritional habits and complete toxins detox',
    task: 'Complete 80 total goals to purify your daily lifestyle routines',
    color: '#93c5fd',
    xpRequired: 6000,
    rarity: 'Mythic',
  },
  {
    id: 794,
    name: 'Buzzwole',
    description: 'Build extreme raw physical strength and powerful athletic form',
    task: 'Earn 20,000 total XP to inflate your dynamic physical attributes',
    color: '#ef4444',
    xpRequired: 7000,
    rarity: 'Legendary',
  },
  {
    id: 800,
    name: 'Necrozma',
    description: 'Absorb immense light through complex coding and project challenges',
    task: 'Earn 35,000 total XP to fuel your core creative prism light',
    color: '#111827',
    xpRequired: 15000,
    rarity: 'Legendary',
  },
  {
    id: 493,
    name: 'Arceus',
    description: 'Ascend to absolute completion and master the PokeGrow cosmos',
    task: 'Complete 400 total goals and log a best streak of 100 days to awaken the creator',
    color: '#e2e8f0',
    xpRequired: 30000,
    rarity: 'Mythic',
  },
];

export const SPRITE_URL = (id) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;

export const XP_REWARDS = { easy: 10, medium: 25, hard: 50 };
export const STREAK_BONUS = { 3: 15, 7: 30, 14: 50, 30: 100 };
export const RARITY_COLORS = {
  Rare: '#60a5fa',
  Epic: '#a78bfa',
  Legendary: '#fbbf24',
  Mythic: '#f472b6',
};
