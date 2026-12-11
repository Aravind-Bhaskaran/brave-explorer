/* Content for the Brave Explorer app.
   Units follow Cambridge Primary Stage 2 and the class posts (Sep–Dec 2026). */
window.APP_DATA = (function () {
  const yt = q => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

  /* ---------- MATHS UNITS (questions are generated in app.js) ---------- */
  const maths = [
    { id: 'place', title: 'Number detectives', sub: 'Tens, ones, comparing, odd and even, counting in 2s, 5s and 10s',
      status: 'class', when: 'Sep–Nov', codes: ['2Np.01', '2Np.02', '2Np.03', '2Nc.04', '2Nc.05'],
      story: [
        'Every 2-digit number is a little team: a **tens** player and a **ones** player.',
        'In 47, the 4 is worth **4 tens = 40**, and the 7 is worth **7 ones**.',
        'The hungry crocodile **>** always opens its mouth to eat the **bigger** number: 47 > 39.',
        'Even numbers end in 0, 2, 4, 6 or 8. They can be shared into pairs with nobody left out.'
      ],
      chant: ['Tens on the left, ones on the right,', 'Ten ones make a ten, hold it tight!', 'Crocodile hungry, mouth open wide,', 'Eats the bigger number on its side!'],
      videos: [
        { t: 'Place Value Song (Numberock)', u: 'https://www.youtube.com/watch?v=XtcMb0I-WrQ' },
        { t: 'Dancing 2s, skip counting (Jack Hartmann)', u: yt('Jack Hartmann Dancing 2s skip counting by 2') },
        { t: 'Count by 10s workout (Jack Hartmann)', u: yt('Jack Hartmann count by 10s counting workout') },
        { t: 'Greater than, less than crocodile song', u: yt('greater than less than crocodile song for kids') }
      ],
      wonder: ['What happens to 95 when you add 10?', 'Why is zero important in the number 40?', 'Can you give 3 clues about a secret number?'] },

    { id: 'bonds', title: 'Number bond builders', sub: 'Bonds to 10, 20 and 100, adding three numbers, bridging 10',
      status: 'class', when: 'Oct', codes: ['2Ni.03', '2Ni.04'],
      story: [
        'Number bonds are **best-friend numbers** that make 10: 1+9, 2+8, 3+7, 4+6, 5+5.',
        'If you know 3 + 7 = 10, you also know 13 + 7 = 20 and 30 + 70 = 100!',
        'Adding three numbers? **Find the friends first.** 6 + 3 + 4: 6 + 4 = 10, then 10 + 3 = 13.',
        'Bridging 10: 8 + 5. Split 5 into **2 and 3**. 8 + 2 = 10, then 10 + 3 = 13.'
      ],
      chant: ['One and nine, two and eight,', 'Three and seven, they are great!', 'Four and six, five and five,', 'Make a ten and high five!'],
      videos: [
        { t: 'Number bonds to 10 song', u: yt('number bonds to 10 song for kids') },
        { t: 'Make 10 to add (bridging 10)', u: yt('bridging through 10 addition KS1') },
        { t: 'Number bonds to 100 song', u: yt('number bonds to 100 song kids') }
      ],
      wonder: ['Why is 10 such a friendly number?', 'How many ways can you make 20?', 'Which is quicker, counting on or using a bond? Why?'] },

    { id: 'subtract', title: 'Subtraction toolkit', sub: 'Number lines, bridging back through 10, partitioning, Dienes',
      status: 'class', when: 'Nov', codes: ['2Ni.04'],
      story: [
        'Subtract means **take away**, **minus**, **count back** or **find the difference**.',
        'Number line: for 45 − 12, jump back **one ten** to 35, then **two ones** to 33.',
        'Bridging back: 14 − 7. Split 7 into **4 and 3**. 14 − 4 = 10, then 10 − 3 = 7.',
        'Partitioning: 58 − 23. Ones: 8 − 3 = 5. Tens: 50 − 20 = 30. Together: **35**.'
      ],
      chant: ['Ones first, then the tens,', 'Jump back, jump back, my friends!', 'Stop at ten, it is a friendly place,', 'Then hop the rest at a steady pace!'],
      videos: [
        { t: 'Subtraction on a number line', u: yt('subtraction on a number line for kids year 2') },
        { t: 'Subtract by partitioning tens and ones', u: yt('subtraction partitioning tens and ones year 2') },
        { t: 'Subtraction song (Kids Learning Tube)', u: yt('Kids Learning Tube subtraction song') }
      ],
      wonder: ['Why do we start with the ones?', 'What does "find the difference" mean?', 'When is a number line easier than counting?'] },

    { id: 'inverse', title: 'Fact family triangles', sub: 'Addition and subtraction undo each other; checking answers',
      status: 'class', when: 'Dec', codes: ['2Ni.02'],
      story: [
        'A number triangle has the **whole** on top and **two parts** at the bottom.',
        'With 10, 7 and 3 you get four facts: 7+3=10, 3+7=10, 10−3=7, 10−7=3.',
        'Adding and subtracting are **opposites**: one undoes the other.',
        'Check like a detective: if 15 − 6 = 9, then **9 + 6** must make 15. It does!'
      ],
      chant: ['Three numbers live in a family house,', 'Quiet and cosy as a mouse.', 'Two can add to make the whole,', 'Take one away, that is the goal!'],
      videos: [
        { t: 'Fact families song', u: yt('fact families song addition subtraction kids') },
        { t: 'Fact families within 20 (KS1)', u: yt('fact families within 20 KS1 maths') }
      ],
      wonder: ['Why do the same 3 numbers make 4 facts?', 'How can adding help you check a subtraction?', 'Can a fact family have only 2 facts?'] },

    { id: 'measure', title: 'Measuring masters', sub: 'Rulers in cm, choosing the right tool, units',
      status: 'class', when: 'Nov', codes: ['2Gg.03', '2Gg.04'],
      story: [
        'Always put the **0** of the ruler at the start of the object.',
        'Read the number where the object **ends**. Lengths are in **centimetres (cm)**.',
        'Ruler or tape for length, scales for **mass** (kg, g), a jug for **capacity** (litres), a clock for **time**.',
        'A tape measure bends, so it can go **around** a tree trunk. A ruler cannot!'
      ],
      chant: ['Start at zero, line it straight,', 'Read the end and do not wait!', 'Centimetres, cm, small and neat,', 'Measure pencils, books and feet!'],
      videos: [
        { t: 'How to measure with a ruler (cm)', u: yt('how to measure with a ruler centimetres for kids') },
        { t: 'Measuring tools for kids', u: yt('measurement tools for kids length mass capacity') }
      ],
      wonder: ['Why must we start at 0 on the ruler?', 'What could you measure with a tape but not a ruler?', 'Why do we all use cm instead of hands?'] },

    { id: 'shapes', title: 'Shape and symmetry explorers', sub: '2D shapes, sides and vertices, lines of symmetry',
      status: 'class', when: 'Nov–Dec', codes: ['2Gg.01', '2Gg.09', '2Gp.02'],
      story: [
        'A **vertex** is a corner. A triangle has 3 sides and 3 vertices.',
        'Square 4, pentagon 5, hexagon 6, octagon 8 sides.',
        'A shape is **symmetrical** if you can fold it so both halves match. The fold is the **line of symmetry**.',
        'A square has 4 lines of symmetry, a rectangle 2, a heart 1.'
      ],
      chant: ['Fold it, fold it, down the line,', 'Do both halves match? That is fine!', 'Same on this side, same on that,', 'Symmetry! Imagine that!'],
      videos: [
        { t: 'Intro to Symmetry (FreeSchool)', u: yt('FreeSchool intro to symmetry all about symmetry for kids') },
        { t: 'Symmetry Land song (Numberock)', u: yt('Numberock symmetry land lines of symmetry song') },
        { t: '2D shapes song', u: yt('2D shapes song sides and vertices for kids') }
      ],
      wonder: ['Why does a circle have so many lines of symmetry?', 'Where can you find symmetry in nature?', 'Is your face symmetrical?'] },

    { id: 'tables', title: 'Times table gym', sub: 'Groups of, arrays, sharing, 2, 5 and 10 times tables',
      status: 'next', when: 'Coming up', codes: ['2Ni.05', '2Ni.06', '2Ni.07'],
      story: [
        'Multiply means **groups of**: 3 groups of 5 = 5 + 5 + 5 = **15**, so 3 × 5 = 15.',
        'An **array** is rows and columns: 2 rows of 4 dots = 8 dots.',
        'Divide means **share equally** or **make groups**: 10 sweets shared by 2 friends = 5 each.',
        'The 2s are all even. The 5s end in 5 or 0. The 10s end in 0.'
      ],
      chant: ['Two, four, six, eight,', 'Counting in twos is really great!', 'Five, ten, fifteen, twenty,', 'Fives give us plenty!'],
      videos: [
        { t: 'Exercise and count by 5s (Jack Hartmann)', u: yt('Jack Hartmann exercise and count by 5s') },
        { t: '2 times table song', u: yt('2 times table song for kids') },
        { t: 'Arrays for kids', u: yt('arrays multiplication for kids year 2') }
      ],
      wonder: ['Why are all the 2 times answers even?', 'Is 3 × 4 the same as 4 × 3? How can you prove it?', 'How is sharing like subtracting?'] },

    { id: 'fractions', title: 'Fraction pizza party', sub: 'Halves, quarters, three-quarters',
      status: 'next', when: 'Coming up', codes: ['2Nf.01', '2Nf.02', '2Nf.04', '2Nf.05'],
      story: [
        'A **half** is one of **2 equal parts**. A **quarter** is one of **4 equal parts**.',
        'The parts must be **equal** – the same size – or it is not a fair half!',
        '**Two quarters** are the same as **one half**. Four quarters make one whole.',
        'Half of 8 is 4. A quarter of 8 is 2.'
      ],
      chant: ['Cut it fair and cut it square,', 'Equal parts for everyone there!', 'Two equal parts, a half for you,', 'Four equal parts, quarters too!'],
      videos: [
        { t: 'Halves and quarters for kids', u: yt('halves and quarters for kids year 2') },
        { t: 'Fractions song for kids', u: yt('fractions song for kids halves quarters') }
      ],
      wonder: ['Why must the parts be equal?', 'Would you rather have half or a quarter of a pizza? Why?', 'How many quarters are in 2 wholes?'] },

    { id: 'timemoney', title: 'Clocks and coins', sub: 'Telling the time, euros and cents',
      status: 'next', when: 'Coming up', codes: ['2Gt.01', '2Gt.02', '2Nm.01', '2Nm.02'],
      story: [
        'The **short hand** shows the hour. The **long hand** shows the minutes.',
        'Long hand on 12 = **o\'clock**. On 6 = **half past**. On 3 = **quarter past**. On 9 = **quarter to**.',
        'Each number on the clock means **5 minutes** for the long hand: 1 = 5, 2 = 10, 3 = 15...',
        'In Luxembourg we use **euros (€)** and **cents (c)**. 100 cents = 1 euro.'
      ],
      chant: ['Long hand minutes, short hand hours,', 'Tick-tock, telling time is our power!', 'Count by fives around the face,', 'Every number has its place!'],
      videos: [
        { t: 'Telling time song (Jack Hartmann)', u: yt('Jack Hartmann telling time song') },
        { t: 'Euro coins for kids', u: yt('euro coins for kids learning money') }
      ],
      wonder: ['Why are there 60 minutes in an hour?', 'Why do we count by 5s on a clock?', 'Which coins could make 50 cents?'] }
  ];

  /* ---------- HUMANITIES ---------- */
  const humanities = [
    { id: 'memories', title: 'Memories and the past', sub: 'Past, present and future; how we know things happened',
      status: 'class', when: 'Sep–Oct',
      story: [
        'The **past** is everything that has already happened. The **present** is now. The **future** is still to come.',
        'Memories help us remember the past. Some are happy, some funny, some sad, and all of them help us learn.',
        'How do we **know** something happened? Photos, videos, objects, diaries and people who remember it.',
        'A **timeline** shows things in the order they happened, oldest first.'
      ],
      chant: ['Yesterday is in the past,', 'Today is now, it goes so fast!', 'Tomorrow is the future, wait and see,', 'Memories live in you and me!'],
      videos: [
        { t: 'Past, present and future for kids', u: yt('past present future for kids KS1 history') },
        { t: 'Wilfrid Gordon McDonald Partridge read aloud', u: yt('Wilfrid Gordon McDonald Partridge read aloud') }
      ],
      wonder: ['What is your happiest memory? Why?', 'How did your grandparents play when they were little?', 'How can an old photo tell us about the past?'],
      bank: [
        [1, 'Your birthday party last year happened in the...', ['Past', 'Present', 'Future'], 0, 'Last year has already happened, so it is the past.'],
        [1, 'Which one is happening in the present?', ['Reading this question', 'Being a baby', 'Being a grown-up'], 0, 'You are reading right now, so it is the present.'],
        [1, 'Which of these could help you remember a holiday?', ['A photo from the trip', 'A new pencil', 'A cloud'], 0, 'A photo shows what happened, so it helps our memory.'],
        [1, 'Being a grown-up will happen in the...', ['Future', 'Past', 'Present'], 0, 'It has not happened yet, so it is the future.'],
        [1, 'Which toy is most likely OLD?', ['A wooden spinning top', 'A tablet game', 'A robot with a battery screen'], 0, 'Long ago, many toys were made of wood and had no batteries.'],
        [2, 'Put these in order. What comes FIRST in a life?', ['Baby', 'Child', 'Grown-up'], 0, 'We start as babies, then grow into children, then grown-ups.'],
        [2, 'A memory box holds...', ['Special objects that remind us of the past', 'Only new toys', 'Things for the future'], 0, 'Memory objects help us remember people and events from the past.'],
        [2, 'Which is the best way to find out how your grandma lived as a child?', ['Ask her questions', 'Guess', 'Look at a new phone'], 0, 'Asking people who were there is a great source of information.'],
        [2, 'A timeline puts events in order of...', ['When they happened', 'How big they are', 'Your favourite colour'], 0, 'Timelines show the order of time, oldest first.'],
        [2, 'Why might a memory make us feel sad?', ['It reminds us of someone or something we miss', 'Memories are always sad', 'Because it is the future'], 0, 'Memories can make us feel many feelings. Sad ones can help us understand and grow.'],
        [3, 'Which is the OLDEST event?', ['When your parents were children', 'Your last birthday', 'This morning'], 0, 'Your parents were children long before you were born.'],
        [3, 'An old black-and-white photo tells us...', ['What things looked like long ago', 'What will happen tomorrow', 'Nothing at all'], 0, 'Photos are evidence. They show us clothes, places and objects from the past.'],
        [3, 'Which question helps you find out MOST about the past?', ['How did you travel to school when you were 7?', 'Do you like blue?', 'Is it raining?'], 0, 'A "how" question about long ago gives us lots of information.'],
        [3, 'Odd one out: which is NOT a way to learn about the past?', ['Guessing what will happen next year', 'Looking at old objects', 'Reading a diary'], 0, 'Next year is the future, not the past.'],
        [3, 'Why do historians use more than one source?', ['To check the information is true', 'Because one is boring', 'To make it longer'], 0, 'Checking different sources helps us make sure we have the facts right.']
      ] },

    { id: 'archaeology', title: 'Digging through time', sub: 'Archaeologists, artefacts and layers of earth',
      status: 'class', when: 'Nov',
      story: [
        'An **archaeologist** digs carefully to find clues about people who lived long ago.',
        'The things they find are called **artefacts**: pots, tools, bones, jewellery.',
        'The ground builds up in **layers**, like a cake. New layers go on top of older ones.',
        'So objects found **deeper** down are usually **older**.'
      ],
      chant: ['Dig, dig, gently down,', 'Clues are hiding underground!', 'Deeper layers, older still,', 'Archaeologists dig with skill!'],
      videos: [
        { t: 'What is an archaeologist? (for kids)', u: yt('what is an archaeologist for kids') },
        { t: 'Layers of the earth: archaeology for kids', u: yt('archaeology layers stratigraphy for kids') }
      ],
      wonder: ['Why do archaeologists use brushes and not spades?', 'What might someone dig up from our time in 1000 years?', 'Why are deeper layers older?'],
      bank: [
        [1, 'An archaeologist is someone who...', ['Digs to find clues about the past', 'Builds houses', 'Flies planes'], 0, 'Archaeologists dig carefully to learn about people from long ago.'],
        [1, 'Something old that people made, like a pot or a tool, is called an...', ['Artefact', 'Animal', 'Alphabet'], 0, 'Artefacts are objects made and used by people in the past.'],
        [1, 'Which tool would an archaeologist use to gently clean an object?', ['A soft brush', 'A hammer', 'A saw'], 0, 'A soft brush cleans without breaking the object.'],
        [1, 'The ground is made of...', ['Layers', 'One big rock', 'Water only'], 0, 'Soil and earth build up in layers over time.'],
        [1, 'Which of these could be an artefact?', ['An old clay pot', 'A cloud', 'A rainbow'], 0, 'A clay pot was made by people, so it is an artefact.'],
        [2, 'Objects found DEEPER in the ground are usually...', ['Older', 'Newer', 'The same age'], 0, 'New layers pile on top, so deeper means older.'],
        [2, 'Why do archaeologists dig slowly?', ['So they do not break the clues', 'Because they are tired', 'To make holes'], 0, 'Careful digging keeps fragile artefacts safe.'],
        [2, 'Layers of earth are a bit like...', ['A stacked cake or sandwich', 'A single brick', 'A balloon'], 0, 'Each layer sits on top of the one before, like layers in a cake.'],
        [2, 'An archaeologist finds a coin in the top layer and a bone deep down. Which is older?', ['The bone', 'The coin', 'They are the same'], 0, 'The bone was deeper, so it is probably older.'],
        [2, 'Why do archaeologists draw and label what they find?', ['To record exactly where it was found', 'For fun only', 'To sell it'], 0, 'Recording where things are found helps work out their story.'],
        [3, 'If you found a toy car under a layer with a Stone Age tool on top, what would you think?', ['Something is odd – the layers may have been mixed up', 'The toy car is from the Stone Age', 'Nothing is strange'], 0, 'Stone Age people did not have toy cars, so the layers must have been disturbed. Good detective thinking!'],
        [3, 'Which is the BEST question for an archaeologist to ask about a pot?', ['Who used this pot and what for?', 'Is it pretty?', 'Is it mine?'], 0, 'Asking who and why helps us learn about how people lived.'],
        [3, 'Why are bones and stone found more often than clothes from long ago?', ['Hard things last longer; cloth rots away', 'People did not wear clothes', 'Clothes are hidden deeper'], 0, 'Soft materials rot over time, but bone and stone last thousands of years.'],
        [3, 'Odd one out:', ['Paintbrush for art', 'Trowel', 'Soft brush', 'Sieve'], 0, 'A trowel, brush and sieve are archaeology tools. The art paintbrush is not used for digging.'],
        [3, 'What does an artefact tell us?', ['Clues about how people lived', 'The weather today', 'What we will eat tomorrow'], 0, 'Artefacts are evidence about life in the past.'],
        [1, 'Where do archaeologists dig?', ['Places where people lived long ago', 'Only in sandpits', 'In the sea only'], 0, 'They choose places with clues about the past.'],
        [1, 'A trowel is used to…', ['Scrape soil away carefully', 'Write letters', 'Cook food'], 0, 'A small trowel removes soil a little at a time.'],
        [1, 'Old bones and pots found in the ground are…', ['Clues about the past', 'Rubbish to throw away', 'New things'], 0, 'They help us learn how people lived.'],
        [1, 'Archaeologists put the things they find in…', ['Labelled bags and boxes', 'Their pockets', 'The bin'], 0, 'Labels record where each artefact was found.'],
        [1, 'Why do archaeologists use a sieve?', ['To find tiny objects in the soil', 'To make soup', 'To catch fish'], 0, 'Small beads or seeds stay in the sieve.'],
        [2, 'Which layer is the newest?', ['The top layer', 'The bottom layer', 'The middle layer'], 0, 'New layers are added on top.'],
        [2, 'Why is it important to record WHERE an artefact was found?', ['It helps work out how old it is and how it was used', 'So it can be sold', 'It is not important'], 0, 'The position is part of the evidence.'],
        [2, 'An archaeologist finds burnt seeds. What might this tell us?', ['What people grew or ate', 'What they watched on TV', 'Nothing'], 0, 'Seeds show what plants people used for food.'],
        [2, 'Museums show artefacts so that…', ['Everyone can learn about the past', 'People can play with them', 'They can be thrown away'], 0, 'Museums look after evidence for everyone.'],
        [2, 'What is a source in history?', ['Anything that gives information about the past', 'A kind of sauce', 'A modern toy'], 0, 'Objects, pictures, diaries and memories are sources.'],
        [3, 'You find a coin and a plastic bottle in the same layer. What does that suggest?', ['The layer is quite recent, because plastic is modern', 'The coin is from the Stone Age', 'The bottle is very old'], 0, 'Plastic was invented recently, so the layer is not ancient.'],
        [3, 'Which is the strongest evidence that people cooked in a place?', ['Ash, burnt bones and a fire pit', 'A nice view', 'Green grass'], 0, 'Several clues together make strong evidence.'],
        [3, 'Is this always, sometimes or never true? "Deeper objects are older."', ['Sometimes true', 'Always true', 'Never true'], 0, 'Usually true, but digging, animals or floods can mix the layers.'],
        [3, 'Odd one out:', ['A video game', 'A clay pot', 'A flint arrowhead', 'A bone needle'], 0, 'The others could be ancient artefacts.'],
        [3, 'Why do archaeologists work as a team?', ['Each person is good at different jobs: digging, recording, studying', 'Because digging is boring', 'They do not'], 0, 'Teamwork makes sure no clue is missed.']
      ] },

    { id: 'stoneage', title: 'Stone Age life', sub: 'Tools, food, clothing, homes and cave art',
      status: 'class', when: 'Nov–Dec',
      story: [
        'The Stone Age was a **very long time ago** – before writing, metal or shops.',
        '**Tools**: people chipped hard stone called **flint** to make sharp hand axes, knives and spear points.',
        '**Food**: they were **hunter-gatherers**. They hunted animals, fished and gathered berries, nuts and roots.',
        '**Clothes** were made from **animal skins**, sewn with **bone needles**. **Homes** were caves or huts of wood, skins and even mammoth bones.',
        '**Cave art**: they painted animals and hand prints with charcoal and coloured earth called **ochre**.'
      ],
      chant: ['Flint for tools and fire for heat,', 'Hunt and gather food to eat!', 'Skins to wear and caves to share,', 'Painting mammoths everywhere!'],
      videos: [
        { t: 'Stone Age for kids (introduction)', u: yt('introduction to the Stone Age KS1 KS2 for kids') },
        { t: 'Stone Age cave art for kids', u: yt('Stone Age cave art for kids') },
        { t: 'How Stone Age people made fire', u: yt('how did Stone Age people make fire for kids') }
      ],
      wonder: ['How did people stay warm without heaters?', 'Why did they paint animals on cave walls?', 'What would you miss most if you lived in the Stone Age?'],
      bank: [
        [1, 'Stone Age tools were mostly made from...', ['Stone like flint', 'Plastic', 'Metal'], 0, 'People chipped hard stone, especially flint, to make sharp tools.'],
        [1, 'Stone Age clothes were made from...', ['Animal skins', 'Cotton T-shirts', 'Plastic'], 0, 'They used the skins and fur of animals they hunted.'],
        [1, 'Which animal lived in the Stone Age?', ['Woolly mammoth', 'Robot dog', 'Unicorn'], 0, 'Woolly mammoths lived during the last Ice Age, in the Stone Age.'],
        [1, 'Where might Stone Age people live?', ['In a cave', 'In a flat with a lift', 'In a car'], 0, 'Some lived in caves, others in huts made of wood, skins and bones.'],
        [1, 'Stone Age people painted pictures on...', ['Cave walls', 'Paper', 'Tablets'], 0, 'Cave paintings still exist today, thousands of years later.'],
        [2, 'Hunter-gatherers got food by...', ['Hunting animals and gathering plants', 'Going to the supermarket', 'Ordering online'], 0, 'They hunted, fished and collected berries, nuts and roots.'],
        [2, 'What did they use to sew skins together?', ['A needle made of bone', 'A sewing machine', 'Sticky tape'], 0, 'Bone needles and animal sinew or plant string were used to sew.'],
        [2, 'Ochre is...', ['Coloured earth used as paint', 'A kind of fish', 'A tool for digging'], 0, 'Ochre is red, yellow or brown earth that was crushed to make paint.'],
        [2, 'Why was fire so important?', ['Warmth, cooking, light and safety', 'Watching TV', 'Charging phones'], 0, 'Fire kept people warm, cooked food, gave light and scared animals away.'],
        [2, 'Why did they move from place to place?', ['To follow animals and find food', 'To go on holiday', 'To visit shops'], 0, 'Hunter-gatherers moved to where the food was.'],
        [3, 'Why do you think they painted animals they hunted?', ['They were very important to their lives', 'They had no other ideas', 'For a school project'], 0, 'Animals gave food, skins and bones, so they mattered a lot. Historians think the art had special meaning.'],
        [3, 'Which is the best "how" question about the Stone Age?', ['How did they make a fire without matches?', 'Did they exist?', 'Were they nice?'], 0, 'A "how" question helps us find out lots of new information.'],
        [3, 'How do we KNOW about Stone Age life if there was no writing?', ['From tools, bones, cave art and other artefacts', 'From their diaries', 'From old newspapers'], 0, 'Archaeologists study artefacts because Stone Age people could not write.'],
        [3, 'Odd one out:', ['Metal sword', 'Flint hand axe', 'Bone needle', 'Spear with a stone tip'], 0, 'Metal came much later. The others were Stone Age tools.'],
        [3, 'A hut made of mammoth bones tells us that people...', ['Used every part of the animal', 'Did not like mammoths', 'Had lots of metal'], 0, 'Nothing was wasted: meat for food, skins for clothes, bones for homes and tools.'],
        [1, 'Stone Age people made fire to…', ['Keep warm, cook and stay safe', 'Charge phones', 'Make ice'], 0, 'Fire gave warmth, light, cooked food and scared animals away.'],
        [1, 'Which of these did Stone Age people NOT have?', ['Cars', 'Fire', 'Stone tools'], 0, 'Cars were invented thousands of years later.'],
        [1, 'Flint is a kind of…', ['Hard stone', 'Soft fruit', 'Animal fur'], 0, 'Flint is hard and breaks with sharp edges.'],
        [1, 'People who hunt animals and collect plants are called…', ['Hunter-gatherers', 'Farmers', 'Builders'], 0, 'Hunter-gatherers moved around to find food.'],
        [1, 'Cave paintings often showed…', ['Animals like horses and bison', 'Cars and houses', 'Robots'], 0, 'They painted the animals that mattered to them.'],
        [2, 'Why did Stone Age people wear fur?', ['To keep warm in the cold Ice Age', 'Because it was fashionable', 'To swim faster'], 0, 'Thick furs protected them from the freezing cold.'],
        [2, 'How did they get colours for cave paintings?', ['Crushed coloured earth (ochre) and charcoal', 'From paint shops', 'From felt-tip pens'], 0, 'Natural materials made red, yellow, brown and black.'],
        [2, 'Which tool would scrape fat off an animal skin?', ['A flint scraper', 'A fishing net', 'A spoon'], 0, 'Scrapers cleaned skins so they could be used for clothes.'],
        [2, 'Later in the Stone Age, people learned to…', ['Farm and stay in one place', 'Fly planes', 'Use computers'], 0, 'Farming meant people could build villages.'],
        [2, 'What does "prehistoric" mean?', ['Before writing was invented', 'After the Romans', 'Last year'], 0, 'Pre means before: before written history.'],
        [3, 'A cave has animal bones, ash and flint flakes inside. What can you infer?', ['People lived, cooked and made tools there', 'It was a shop', 'Nobody ever went there'], 0, 'Each clue tells part of the story: bones (food), ash (fire), flakes (tool making).'],
        [3, 'Which question would an archaeologist ask about a hand axe?', ['How was it made and what was it used for?', 'Is it shiny?', 'How much does it cost today?'], 0, 'How and what-for questions teach us about people\'s lives.'],
        [3, 'Is this always, sometimes or never true? "Stone Age people lived in caves."', ['Sometimes true', 'Always true', 'Never true'], 0, 'Some lived in caves, but many built huts from wood, skins or bones.'],
        [3, 'Why might Stone Age people have lived near rivers?', ['Water to drink, fish to catch and animals to hunt', 'To go boating for fun', 'Rivers were warm'], 0, 'Rivers gave water and food.'],
        [3, 'Compare: how is your home different from a Stone Age hut?', ['Mine has electricity, water taps and strong walls', 'They are exactly the same', 'Stone Age huts had TVs'], 0, 'Comparing then and now is a key history skill.']
      ] }
  ];

  humanities.push({ id: 'historyskills', title: 'History detectives', sub: 'Timelines, sources, evidence, then and now',
      status: 'class', when: 'All year',
      story: [
        'Historians are **detectives**. They find clues called **sources**: objects, photos, diaries, maps and people\'s memories.',
        'A **timeline** puts events in order, from the **oldest** on the left to the **newest** on the right.',
        '**Evidence** is a clue that shows something is true. More clues make **stronger** evidence.',
        'We **compare** then and now: how were homes, toys, school and travel different long ago?',
        'Good history detectives ask **questions**: Who? What? When? Where? Why? How do we know?'
      ],
      chant: ['Who and what and when and where,', 'Find the clues, take good care!', 'Oldest first along the line,', 'History detective, you\'re doing fine!'],
      videos: [{ t: 'What is history? (for kids)', u: yt('what is history for kids KS1') }, { t: 'Timelines for kids', u: yt('timelines for kids KS1 history') }, { t: 'Then and now: toys long ago', u: yt('toys in the past for kids KS1 history') }],
      wonder: ['How do we know what happened before cameras?', 'What would a timeline of your life look like?', 'What will children in 100 years think about our toys?'],
      bank: [
        [1, 'On a timeline, the OLDEST event goes…', ['At the start (left)', 'At the end (right)', 'In the middle'], 0, 'Timelines go from oldest to newest.'],
        [1, 'Which is a source about the past?', ['An old photo', 'A wish for tomorrow', 'A cloud'], 0, 'Photos show what things looked like long ago.'],
        [1, 'Which came FIRST?', ['Stone Age', 'Cars', 'Tablets'], 0, 'The Stone Age was thousands of years ago.'],
        [1, '"Then and now" means comparing…', ['The past and the present', 'Two colours', 'Two numbers'], 0, 'We compare how things were with how they are.'],
        [1, 'A diary written long ago can tell us…', ['What someone did and felt in the past', 'Tomorrow\'s weather', 'Nothing'], 0, 'Diaries are written sources.'],
        [2, 'Put in order, oldest first: tablet, steam train, flint axe. Which is in the middle?', ['Steam train', 'Tablet', 'Flint axe'], 0, 'Flint axe (Stone Age), steam train (about 200 years ago), tablet (now).'],
        [2, 'Toys long ago were often made of…', ['Wood, metal and cloth', 'Plastic and batteries', 'Glass screens'], 0, 'Plastic toys and electronics are quite new.'],
        [2, 'Which is the best way to find out about school 50 years ago?', ['Ask a grandparent and look at old photos', 'Guess', 'Watch a cartoon'], 0, 'People who were there and photos are good sources.'],
        [2, 'Evidence means…', ['A clue that shows something is true', 'A made-up story', 'A kind of game'], 0, 'Historians use evidence to check facts.'],
        [2, 'How is travel different now from long ago?', ['Now we have cars, trains and planes; long ago people walked or rode horses', 'It is the same', 'Long ago people flew planes'], 0, 'Comparing then and now shows how life changed.'],
        [3, 'Two sources disagree about a story. What should a history detective do?', ['Look for more sources to check', 'Pick the one you like', 'Give up'], 0, 'More evidence helps find the truth.'],
        [3, 'Which question helps you learn MOST from an old toy?', ['What is it made of and how did children play with it?', 'Is it mine?', 'Is it boring?'], 0, 'How and what questions reveal a lot about the past.'],
        [3, 'Is this always, sometimes or never true? "Older things are found deeper in the ground."', ['Sometimes true', 'Always true', 'Never true'], 0, 'Usually true, but layers can get mixed up.'],
        [3, 'Odd one out (which is NOT a source)?', ['A guess with no clues', 'An old map', 'A museum object', 'A letter from long ago'], 0, 'Sources give real information; a guess does not.'],
        [3, 'Why do we put events on a timeline?', ['To see the order and how long ago things happened', 'To make it colourful', 'To hide them'], 0, 'Timelines help us understand time.']
      ] });

  /* ---------- SCIENCE ---------- */
  const science = [
    { id: 'materials', title: 'Material detectives', sub: 'Natural or manufactured, properties, reversible changes',
      status: 'class', when: 'Sep–Oct', codes: ['2Cm.01', '2Cp.01', '2Cp.02', '2Cp.03', '2Cc.01'],
      story: [
        'A **material** is what something is made of: wood, metal, plastic, glass, fabric, rock.',
        '**Natural** materials come from nature (wood, wool, stone). **Manufactured** ones are made by people (plastic, glass).',
        'A **property** describes a material: waterproof, absorbent, transparent, flexible, rigid, strong.',
        'Melting ice is a **reversible** change: it can freeze again. Toast is **irreversible**: it can never be bread again!'
      ],
      chant: ['Bendy, stretchy, hard or soft,', 'See-through windows up aloft!', 'Ice can melt and freeze once more,', 'Toast stays toast forever more!'],
      videos: [
        { t: 'Materials and their properties for kids', u: yt('materials and their properties for kids KS1') },
        { t: 'Natural and man-made materials', u: yt('natural and man made materials for kids') },
        { t: 'Reversible and irreversible changes', u: yt('reversible and irreversible changes for kids') }
      ],
      wonder: ['Why are windows made of glass and not wood?', 'Why can we not unbake a cake?', 'What would happen if umbrellas were made of paper?'],
      bank: [
        [1, 'Which material is waterproof?', ['Plastic', 'Paper towel', 'Cotton wool'], 0, 'Plastic does not let water through.'],
        [1, 'Wood comes from...', ['Trees', 'Factories only', 'Rocks'], 0, 'Wood is a natural material from trees.'],
        [1, 'Transparent means...', ['You can see through it', 'It is very heavy', 'It is soft'], 0, 'Glass is transparent: light passes through it.'],
        [1, 'Which is a manufactured material?', ['Plastic', 'Wool', 'Stone'], 0, 'Plastic is made by people in factories.'],
        [1, 'Ice melting into water is a change that is...', ['Reversible', 'Irreversible', 'Impossible'], 0, 'Water can freeze back into ice, so it is reversible.'],
        [2, 'Which material is best for a towel?', ['An absorbent fabric', 'Metal', 'Glass'], 0, 'Towels must soak up water, so they need to be absorbent.'],
        [2, 'Toasting bread is...', ['Irreversible', 'Reversible', 'Not a change'], 0, 'You cannot turn toast back into bread.'],
        [2, 'Why are spoons often made of metal?', ['Metal is strong and rigid', 'Metal is see-through', 'Metal is soft'], 0, 'A spoon must not bend or break, so strong metal is a good choice.'],
        [2, 'Which object has MORE than one property: smooth, flexible and waterproof?', ['A plastic raincoat', 'A brick', 'A paper bag'], 0, 'One material can have many properties at the same time.'],
        [2, 'Glass is made from sand. Glass is...', ['Manufactured from a natural material', 'Found in nature like that', 'A kind of wood'], 0, 'People heat sand in factories to make glass.'],
        [3, 'You test 5 materials for a playground cover. To be fair, you should...', ['Pour the same amount of water on each', 'Pour more water on the one you like', 'Test only one'], 0, 'A fair test changes only ONE thing: here, the material.'],
        [3, 'Why would a chocolate teapot be a bad idea?', ['Chocolate melts when it is hot', 'Chocolate is too heavy', 'Chocolate is transparent'], 0, 'Hot tea would melt it! We choose materials by their properties.'],
        [3, 'Odd one out:', ['Burning paper', 'Melting ice', 'Freezing juice', 'Melting chocolate'], 0, 'Burning is irreversible. The others can be changed back.'],
        [3, 'Which question would help you choose a material for a raincoat?', ['Does it let water through?', 'What colour is my bag?', 'Is it Tuesday?'], 0, 'Asking about the property you need is good scientific thinking.'],
        [3, 'Wool is natural but a wool jumper is made in a factory. What is true?', ['The material is natural; the jumper was made by people', 'Wool is plastic', 'Jumpers grow on sheep'], 0, 'Natural materials can be used to make manufactured objects.']
      ] },

    { id: 'forces', title: 'Pushes and pulls', sub: 'Forces change movement, shape, speed and direction',
      status: 'class', when: 'Nov–Dec', codes: ['2Pf.01', '2Pf.02', '2Pf.03'],
      story: [
        'A **force** is a **push** or a **pull**.',
        'Forces can make things **move**, **stop**, go **faster**, go **slower** or change **direction**.',
        'Forces can also change **shape**: squash, stretch, twist or bend playdough!',
        'Things only speed up, slow down or turn when **something** pushes or pulls them.',
        'In class, a car rolled **further** down a **higher** ramp because it went faster.'
      ],
      chant: ['Push it away, pull it near,', 'Forces, forces everywhere!', 'Squash it, stretch it, twist and bend,', 'Forces change things, my friend!'],
      videos: [
        { t: 'Push and pull forces for kids', u: yt('push and pull forces for kids science') },
        { t: 'Forces and motion (Homeschool Pop)', u: yt('Homeschool Pop forces push pull for kids') }
      ],
      wonder: ['Why does a ball stop rolling on grass?', 'What forces do you use to ride a bike?', 'Would a car go further on a carpet or a smooth floor?'],
      bank: [
        [1, 'Kicking a ball is a...', ['Push', 'Pull', 'Neither'], 0, 'Your foot pushes the ball away from you.'],
        [1, 'Opening a drawer towards you is a...', ['Pull', 'Push', 'Neither'], 0, 'A pull brings something towards you.'],
        [1, 'A force is a...', ['Push or a pull', 'Colour', 'Sound'], 0, 'Every force is a push or a pull.'],
        [1, 'Squashing playdough changes its...', ['Shape', 'Colour', 'Name'], 0, 'Forces can change the shape of things.'],
        [1, 'Which is a pull?', ['Pulling a sledge on a rope', 'Pushing a swing', 'Kicking a ball'], 0, 'The rope brings the sledge towards you, so it is a pull.'],
        [2, 'A rolling marble hits a wall and bounces back. The force changed its...', ['Direction', 'Colour', 'Size'], 0, 'The wall pushed it, so it went the other way.'],
        [2, 'A toy car is still on the floor. What makes it move?', ['A push or a pull', 'Nothing – it moves by itself', 'Looking at it'], 0, 'Things only start moving when a force acts on them.'],
        [2, 'Stretching an elastic band is...', ['A pull that changes its shape', 'Not a force', 'A push that makes it smaller'], 0, 'Pulling stretches it into a new shape.'],
        [2, 'A harder push on a swing makes it go...', ['Higher and faster', 'Slower', 'Nowhere'], 0, 'A bigger force makes a bigger change.'],
        [2, 'Pressing the brakes on a bike makes it...', ['Slow down', 'Speed up', 'Change colour'], 0, 'The brakes push on the wheels and slow them down.'],
        [3, 'In class the car went further from a higher ramp. Why?', ['It went faster down the steeper ramp', 'The car was a different colour', 'The floor got longer'], 0, 'A higher ramp gives more speed, so the car travels further.'],
        [3, 'For a fair ramp test, what must stay the SAME?', ['The car and the floor', 'The ramp height', 'Nothing'], 0, 'Change only the ramp height. Keep the same car and floor so the test is fair.'],
        [3, 'Odd one out:', ['Reading a book silently', 'Opening a door', 'Throwing a ball', 'Squeezing a sponge'], 0, 'The others all use a push or pull to make something change.'],
        [3, 'Predict: a ball rolls onto thick grass. What happens?', ['It slows down and stops', 'It speeds up forever', 'It flies up'], 0, 'Grass rubs against the ball (friction) and slows it down.'],
        [3, 'Which question could you TEST with an investigation?', ['Does a heavier car roll further?', 'Is blue the best colour?', 'Do cars feel happy?'], 0, 'A testable question can be answered by measuring.']
      ] },

    { id: 'scientists', title: 'Thinking like a scientist', sub: 'Questions, predictions, fair tests, science jobs',
      status: 'class', when: 'Oct–Dec', codes: ['2TWSp.01', '2TWSp.02', '2TWSa.01', '2SIC.03'],
      story: [
        'Scientists start with a **question**: Which material is the most waterproof?',
        'Then a **prediction**: what I think will happen, and **why**.',
        'A **fair test** changes only **one thing** and keeps everything else the same.',
        'We **record** results in a table, then ask: did it match my prediction?',
        'Lots of people use science at work: doctors, chefs, dentists, mechanics, farmers, builders.'
      ],
      chant: ['Ask a question, make a guess,', 'Test it fairly, nothing less!', 'Write it down and look again,', 'Now you are a scientist, my friend!'],
      videos: [
        { t: 'The scientific method for kids', u: yt('scientific method for kids KS1') },
        { t: 'What is a fair test? (for kids)', u: yt('what is a fair test for kids science') }
      ],
      wonder: ['How does a chef use science?', 'Why should a test be fair?', 'What question would YOU like to investigate?'],
      bank: [
        [1, 'A prediction is...', ['What you think will happen', 'A kind of plant', 'The end of the test'], 0, 'Scientists predict before testing.'],
        [1, 'Which job uses science?', ['Doctor', 'All of these', 'Chef'], 1, 'Doctors, chefs and many other jobs use science every day.'],
        [1, 'Scientists write results in a...', ['Table', 'Sandwich', 'Song'], 0, 'Tables keep results neat and easy to compare.'],
        [1, 'A good science question is...', ['Which ball bounces highest?', 'What is your name?', 'Do you like cake?'], 0, 'You can test it and measure the answer.'],
        [1, 'Before an experiment, we should...', ['Follow safety instructions', 'Run around', 'Skip the plan'], 0, 'Safety first in every investigation.'],
        [2, 'How does a dentist use science?', ['Knowing how to keep teeth healthy', 'Painting walls', 'Driving buses'], 0, 'Dentists use science about teeth, germs and materials.'],
        [2, 'In a fair test you change...', ['Only one thing', 'Everything', 'Nothing'], 0, 'Changing one thing shows what really made the difference.'],
        [2, 'Your prediction was wrong. That means...', ['You learned something new', 'You failed', 'Science is broken'], 0, 'Wrong predictions are how scientists discover things!'],
        [2, 'A mechanic uses science to...', ['Understand how engines and forces work', 'Bake bread', 'Teach music'], 0, 'Mechanics know about forces, materials and energy.'],
        [2, 'Why measure with a ruler instead of guessing?', ['To get accurate results', 'Rulers are colourful', 'Guessing is faster'], 0, 'Measuring gives results we can trust and compare.'],
        [3, 'You test which paper towel soaks up most water. What must stay the same?', ['The amount of water', 'The type of towel', 'Nothing'], 0, 'Change the towel, keep the water amount the same. That makes it fair.'],
        [3, 'Results: Towel A 5 drops, B 12 drops, C 8 drops. Which is most absorbent?', ['B', 'A', 'C'], 0, 'B soaked up the most drops.'],
        [3, 'What is the best "why" question about ice?', ['Why does ice melt faster in the sun?', 'Is ice cold?', 'Do I like ice?'], 0, 'A "why" question invites an investigation and an explanation.'],
        [3, 'Odd one out – which does NOT belong in a scientist\'s steps?', ['Copying a friend\'s answer', 'Asking a question', 'Making a prediction', 'Recording results'], 0, 'Scientists find out for themselves!'],
        [3, 'Long ago people thought the Sun moved around the Earth. Now we know...', ['The Earth moves around the Sun', 'The Sun is a planet', 'Nothing changed'], 0, 'Science ideas change when we find new evidence.']
      ] }
  ];

  /* ---------- Syllabus map for the parent page ---------- */
  const syllabus = [
    ['Maths', '2Np.01–02', 'Place value: tens and ones, making and breaking numbers', 'class', 'Sep 25, Sep 28, Oct 7', 'place'],
    ['Maths', '2Nc.05', 'Odd and even numbers', 'class', 'Sep 25', 'place'],
    ['Maths', '2Nc.03', 'Estimating amounts', 'class', 'Oct 9', 'place'],
    ['Maths', '2Np.03', 'Comparing and ordering (<, >, =)', 'class', 'Oct 9', 'place'],
    ['Maths', '2Nc.04', 'Counting in 2s, 5s and 10s from any number', 'class', 'Oct 15, Nov 10', 'place'],
    ['Maths', '2Ni.03', 'Bonds to 10, 20 and tens to 100; missing numbers', 'class', 'Oct 18, Oct 26', 'bonds'],
    ['Maths', '2Ni.04', 'Adding: bridging 10, three numbers', 'class', 'Oct 26, Nov 12', 'bonds'],
    ['Maths', '2Ni.04', 'Subtracting: number lines, bridging back, partitioning, Dienes', 'class', 'Nov 12–20', 'subtract'],
    ['Maths', '2Gg.03–04', 'Measuring and drawing lengths in cm; choosing tools', 'class', 'Nov 25–26', 'measure'],
    ['Maths', '2Gg.01', '2D shapes: sides, vertices, regular polygons', 'class', 'Nov 30', 'shapes'],
    ['Maths', '2Ni.02', 'Inverse: addition and subtraction undo each other', 'class', 'Dec 7', 'inverse'],
    ['Maths', '2Gg.09, 2Gp.02', 'Lines of symmetry and reflection', 'class', 'Dec 8', 'shapes'],
    ['Maths', '2Ni.05–07', 'Multiplication, division, 1/2/5/10 times tables', 'next', '', 'tables'],
    ['Maths', '2Nf.01–06', 'Halves, quarters and three-quarters', 'next', '', 'fractions'],
    ['Maths', '2Gt.01–03', 'Time to 5 minutes, calendars', 'next', '', 'timemoney'],
    ['Maths', '2Nm.01–02', 'Money (euros and cents)', 'next', '', 'timemoney'],
    ['Maths', '2Gg.05–08', '3D shapes, mass and capacity', 'next', '', ''],
    ['Maths', '2Gg.10–12, 2Gp.01', 'Turns, angles, scales, position and direction', 'next', '', ''],
    ['Maths', '2Ss, 2Sp', 'Tally charts, pictograms, Venn/Carroll diagrams, chance', 'next', '', ''],
    ['Maths', '2Np.04–05', 'Ordinal numbers, rounding to the nearest 10', 'next', '', ''],
    ['Science', '2Cm.01, 2Cp.01–03', 'Natural/manufactured materials, properties, testing', 'class', 'Sep 25, Oct 5, Oct 13, Oct 21', 'materials'],
    ['Science', '2Cc.01', 'Reversible and irreversible changes', 'class', 'Oct 27–28', 'materials'],
    ['Science', '2Pf.01–03', 'Forces: push, pull, shape, speed, direction', 'class', 'Nov 10, Dec 4', 'forces'],
    ['Science', '2TWS, 2SIC.03', 'Questions, predictions, fair tests; jobs that use science', 'class', 'Oct 21, Nov 30, Dec 4', 'scientists'],
    ['Science', '2Bs, 2Bp', 'Animals, teeth, health, growing up', 'next', '', ''],
    ['Science', '2Be.01–03', 'Habitats and local environments', 'next', '', ''],
    ['Science', '2Ps, 2Pe', 'Light and dark; electricity and simple circuits', 'next', '', ''],
    ['Science', '2ESp, 2ESs', 'Rocks; the Sun\'s movement in the sky', 'next', '', ''],
    ['Humanities', 'School topic', 'Memories and the past', 'class', 'Sep 28, Oct 5', 'memories'],
    ['Humanities', 'School topic', 'Archaeology: artefacts and layers', 'class', 'Nov 10', 'archaeology'],
    ['Humanities', 'School topic', 'Stone Age: tools, food, clothing, homes, cave art', 'class', 'Nov 10 – Dec 7', 'stoneage']
  ];

  return { maths, humanities, science, syllabus };
})();
