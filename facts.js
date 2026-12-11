/* Fun facts with a guessing question: [fact, question, [options], correctIndex]. Keyed by unit id. */
window.FUN_FACTS = {
  basics: [
    ['The + sign was first printed in a book over 500 years ago. Before that, people wrote words like "and".', 'What does the + sign mean?', ['Put together', 'Take away', 'Share'], 0],
    ['The ÷ sign is called an "obelus". It looks like a fraction: a dot on top, a line, and a dot below!', 'Which sign means share equally?', ['÷', '+', '−'], 0],
    ['Multiplying is super-fast adding. 10 × 10 is the same as adding ten 10s, which makes 100!', 'What is 10 × 10?', ['100', '20', '1000'], 0]
  ],
  place: [
    ['Zero was invented as a number in India more than 1,400 years ago. Without zero, we could not tell 1, 10 and 100 apart!', 'Which number has a zero as a place holder?', ['40', '44', '4'], 0],
    ['The Romans had no zero. They wrote 100 as C and 1,000 as M!', 'Which number did the Romans write as C?', ['100', '10', '1,000'], 0],
    ['A googol is a 1 followed by 100 zeros. It\'s more than all the grains of sand on every beach on Earth!', 'Is there a biggest number?', ['No, you can always add 1', 'Yes, a googol', 'Yes, 100'], 0]
  ],
  bonds: [
    ['We count in tens because we have 10 fingers! That\'s why 10 is such a friendly number.', 'Which pair makes 10?', ['6 + 4', '6 + 5', '3 + 6'], 0],
    ['Some people in history counted in twenties, using fingers AND toes. In French, 80 is "quatre-vingts": four twenties!', 'How much is four twenties?', ['80', '24', '40'], 0],
    ['If you know 3 + 7 = 10, you also know 30 + 70 = 100 and 300 + 700 = 1,000. One fact, lots of answers!', 'If 4 + 6 = 10, what is 40 + 60?', ['100', '10', '46'], 0]
  ],
  subtract: [
    ['The minus sign "−" and the plus sign "+" were first printed together in a German maths book in 1489.', 'What is another word for subtract?', ['Take away', 'Altogether', 'Groups of'], 0],
    ['Subtracting is like walking backwards on a number line. Jump back 10 and only the tens digit changes!', 'What is 57 − 10?', ['47', '56', '67'], 0],
    ['You can check any subtraction by adding! If 20 − 8 = 12, then 12 + 8 must be 20.', 'How can you check 15 − 6 = 9?', ['9 + 6 = 15', '15 + 6 = 21', '9 − 6 = 3'], 0]
  ],
  inverse: [
    ['Adding and subtracting are "inverse" operations: one undoes the other, like tying and untying a shoelace!', 'What undoes adding?', ['Subtracting', 'Adding again', 'Multiplying'], 0],
    ['Doubles like 5 + 5 = 10 only make 2 facts in their fact family, not 4!', 'How many facts does 6 + 6 = 12 make?', ['2', '4', '6'], 0]
  ],
  measure: [
    ['Long ago, people measured with their bodies: a "foot" was the length of a foot, and a "hand" is still used to measure horses!', 'Why do we use cm instead of hands?', ['Hands are different sizes', 'Hands are too long', 'Rulers are prettier'], 0],
    ['A blue whale can be about 30 metres long. That\'s about as long as three buses!', 'Which unit would you use to measure a whale?', ['Metres', 'Centimetres', 'Kilograms'], 0],
    ['Your fingernails grow about 3 millimetres every month. That\'s very slow!', 'Which is smaller: 1 millimetre or 1 centimetre?', ['1 millimetre', '1 centimetre', 'They are the same'], 0]
  ],
  shapes: [
    ['Honeybees build their honeycomb out of hexagons, because hexagons fit together with no gaps!', 'How many sides does a hexagon have?', ['6', '5', '8'], 0],
    ['Every snowflake has 6 arms, so it has lots of lines of symmetry, but no two snowflakes are exactly the same!', 'How many arms does a snowflake have?', ['6', '4', '10'], 0],
    ['A stop sign is an octagon. It has 8 sides so drivers recognise it even from behind!', 'How many sides does an octagon have?', ['8', '6', '10'], 0]
  ],
  tables: [
    ['An octopus has 8 arms. 2 octopuses have 2 × 8 = 16 arms!', 'How many legs do 3 dogs have?', ['12', '7', '9'], 0],
    ['Every number in the 10 times table ends in 0. Every number in the 5 times table ends in 5 or 0!', 'Which number is in the 5 times table?', ['35', '32', '41'], 0]
  ],
  fractions: [
    ['The word "fraction" comes from a Latin word that means "broken". A fraction is a whole broken into equal parts!', 'What is one of 2 equal parts called?', ['A half', 'A quarter', 'A whole'], 0],
    ['A football match has two halves, and each half lasts 45 minutes.', 'How long is a whole football match (without extra time)?', ['90 minutes', '45 minutes', '60 minutes'], 0]
  ],
  timemoney: [
    ['There are 86,400 seconds in one day! Your heart beats about 100,000 times a day.', 'How many minutes are in one hour?', ['60', '100', '24'], 0],
    ['The euro is used by about 350 million people in many European countries, including Luxembourg.', 'How many cents make 1 euro?', ['100', '10', '50'], 0]
  ],
  ordinal: [
    ['In a race, the winner comes 1st. In the Olympics, 1st gets gold, 2nd silver and 3rd bronze!', 'Who gets the silver medal?', ['2nd place', '1st place', '3rd place'], 0]
  ],
  shapes3d: [
    ['The Great Pyramid in Egypt is over 4,500 years old. It is a giant 3D pyramid made of about 2 million stone blocks!', 'How many faces does a square-based pyramid have?', ['5', '4', '6'], 0]
  ],
  turns: [
    ['Ballet dancers spin with "pirouettes". A full pirouette is one whole turn!', 'How many quarter turns make a whole turn?', ['4', '2', '3'], 0]
  ],
  datachance: [
    ['When you flip a coin, heads and tails are equally likely, but you could still get 3 heads in a row!', 'How many outcomes does a coin have?', ['2', '6', '1'], 0]
  ],
  memories: [
    ['Your brain stores memories in a part shaped like a seahorse, called the hippocampus. That\'s Greek for seahorse!', 'Which helps you remember a holiday?', ['A photo', 'A new pencil', 'A sneeze'], 0],
    ['Most people can\'t remember anything from before they were about 3 years old. Scientists call it "childhood amnesia".', 'What is your earliest memory? Can you remember how old you were?', ['Tell a grown-up!', 'I was 0', 'I don\'t have memories'], 0]
  ],
  archaeology: [
    ['Ötzi the Iceman lived about 5,300 years ago. He was found frozen in the mountains with his copper axe, bow and shoes stuffed with grass!', 'What do we call objects people made long ago?', ['Artefacts', 'Fossils', 'Rocks'], 0],
    ['Archaeologists sometimes find ancient rubbish heaps. Old rubbish is treasure for learning how people lived!', 'Why is old rubbish useful to archaeologists?', ['It shows what people ate and used', 'It smells nice', 'It is not useful'], 0],
    ['Some archaeologists use special radar that "sees" underground before they dig!', 'Objects found deeper are usually…', ['Older', 'Newer', 'The same age'], 0]
  ],
  stoneage: [
    ['The cave paintings at Lascaux in France are about 17,000 years old. There are almost 600 animals painted on the walls!', 'What did Stone Age artists use to paint?', ['Charcoal and coloured earth', 'Felt-tip pens', 'Spray paint'], 0],
    ['Woolly mammoths were still alive when the pyramids of Egypt were being built, on a tiny island far in the north!', 'What were mammoths covered in?', ['Thick hairy fur', 'Feathers', 'Scales'], 0],
    ['Stone Age people made flutes from bird bones. The oldest ones are about 40,000 years old: music is very, very old!', 'What did Stone Age people make tools from?', ['Stone, bone and wood', 'Plastic', 'Steel'], 0],
    ['Stonehenge in England was built in the Stone Age, over 4,500 years ago, using giant stones without any machines!', 'How do you think they moved the giant stones?', ['With logs, ropes and lots of people', 'With lorries', 'With cranes'], 0]
  ],
  historyskills: [
    ['The oldest known toy is thought to be a small stone animal, thousands of years old. Children have always loved to play!', 'Which is a source about the past?', ['An old toy', 'A wish for tomorrow', 'A dream'], 0],
    ['The first photograph was taken about 200 years ago and took hours to make. Before that, people painted pictures!', 'Before cameras, how did people record what things looked like?', ['They drew and painted', 'They used phones', 'They didn\'t'], 0],
    ['Your grandparents probably had no internet when they were 7. Many families didn\'t even have a TV!', 'What question could you ask a grandparent about long ago?', ['What games did you play when you were 7?', 'What colour is the sky?', 'Is it Monday?'], 0]
  ],
  materials: [
    ['Glass is made by melting sand at super-hot temperatures!', 'Is glass natural or manufactured?', ['Manufactured', 'Natural', 'Neither'], 0]
  ],
  forces: [
    ['A cheetah can run about 100 km an hour, but air resistance pushes back on it the whole time!', 'What slows down a falling feather?', ['Air resistance', 'Magnets', 'Light'], 0]
  ],
  phonics: [
    ['"Set" is one of the English words with the most meanings. Dictionaries list more than 400 of them!', 'Which word sounds like "tail" but means a story?', ['Tale', 'Tall', 'Tile'], 0]
  ],
  algorithms: [
    ['The first computer programmer was Ada Lovelace. She wrote an algorithm over 180 years ago, before modern computers existed!', 'What is an algorithm?', ['Steps in the right order', 'A type of animal', 'A screen'], 0]
  ]
};
