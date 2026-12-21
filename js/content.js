/*
  Pre-KG Activities — content
  ---------------------------
  Most questions (letters, numbers, shapes, patterns) are made up fresh every day
  by the app from the lists below, so there is always something new.
  Stories are written by hand. RULE: in every story question the FIRST option is
  the correct answer (the app mixes the order). Add new items at the END of a list.
*/

const CONTENT = {
  /* Picture words for each letter. The first word is used most. */
  letters: {
    A: [["🍎", "apple"], ["🐜", "ant"], ["🚑", "ambulance"]],
    B: [["🍌", "banana"], ["🐻", "bear"], ["⚽", "ball"]],
    C: [["🐱", "cat"], ["🚗", "car"], ["🥕", "carrot"]],
    D: [["🐶", "dog"], ["🦆", "duck"], ["🥁", "drum"]],
    E: [["🥚", "egg"], ["🐘", "elephant"]],
    F: [["🐟", "fish"], ["🐸", "frog"], ["🦶", "foot"]],
    G: [["🍇", "grapes"], ["🐐", "goat"], ["🎁", "gift"]],
    H: [["🏠", "house"], ["🎩", "hat"], ["🐴", "horse"]],
    I: [["🍦", "ice cream"], ["🦎", "iguana"]],
    J: [["🧃", "juice"], ["🤹", "juggler"], ["🕹️", "joystick"]],
    K: [["🪁", "kite"], ["🔑", "key"], ["🦘", "kangaroo"]],
    L: [["🦁", "lion"], ["🍋", "lemon"], ["🍃", "leaf"]],
    M: [["🌙", "moon"], ["🐒", "monkey"], ["🍄", "mushroom"]],
    N: [["👃", "nose"], ["🥜", "nuts"], ["🪺", "nest"]],
    O: [["🐙", "octopus"], ["🦉", "owl"], ["🍊", "orange"]],
    P: [["🐷", "pig"], ["🐧", "penguin"], ["🍕", "pizza"]],
    Q: [["👑", "queen"]],
    R: [["🌈", "rainbow"], ["🐇", "rabbit"], ["🚀", "rocket"]],
    S: [["☀️", "sun"], ["⭐", "star"], ["🐍", "snake"]],
    T: [["🐯", "tiger"], ["🌳", "tree"], ["🍅", "tomato"]],
    U: [["☂️", "umbrella"], ["🦄", "unicorn"]],
    V: [["🎻", "violin"], ["🚐", "van"], ["🌋", "volcano"]],
    W: [["🍉", "watermelon"], ["🐋", "whale"], ["⌚", "watch"]],
    X: [["🩻", "x-ray"]],
    Y: [["🪀", "yo-yo"], ["🧶", "yarn"]],
    Z: [["🦓", "zebra"], ["0️⃣", "zero"]],
  },

  /* Short words with a picture, for "what is the first letter?" (level 3) */
  cvc: [
    ["🐱", "cat"], ["🐶", "dog"], ["☀️", "sun"], ["🎩", "hat"], ["🐷", "pig"], ["🚌", "bus"],
    ["🛏️", "bed"], ["🦊", "fox"], ["🐔", "hen"], ["📦", "box"], ["🦇", "bat"], ["🗺️", "map"],
    ["🚐", "van"], ["🖊️", "pen"], ["☕", "cup"], ["🐛", "bug"], ["🥅", "net"], ["🐀", "rat"],
  ],

  /* Things to count, and a word for them */
  countables: [
    ["🍎", "apples"], ["⭐", "stars"], ["🐟", "fish"], ["🎈", "balloons"], ["🚗", "cars"], ["🐥", "chicks"],
    ["🍓", "strawberries"], ["🌸", "flowers"], ["⚽", "balls"], ["🐞", "ladybirds"], ["🍪", "cookies"], ["🦋", "butterflies"],
  ],

  colours: [
    { id: "red", name: "red", hex: "#e53935" },
    { id: "blue", name: "blue", hex: "#1e88e5" },
    { id: "yellow", name: "yellow", hex: "#fdd835" },
    { id: "green", name: "green", hex: "#43a047" },
    { id: "orange", name: "orange", hex: "#fb8c00" },
    { id: "purple", name: "purple", hex: "#8e24aa" },
    { id: "pink", name: "pink", hex: "#f06292" },
    { id: "brown", name: "brown", hex: "#795548" },
    { id: "black", name: "black", hex: "#263238" },
  ],

  /* Shapes. level = the first level where the shape appears. */
  shapes: [
    { id: "circle", name: "circle", level: 1, sides: 0 },
    { id: "square", name: "square", level: 1, sides: 4 },
    { id: "triangle", name: "triangle", level: 1, sides: 3 },
    { id: "star", name: "star", level: 1 },
    { id: "heart", name: "heart", level: 1 },
    { id: "rectangle", name: "rectangle", level: 2, sides: 4 },
    { id: "oval", name: "oval", level: 2, sides: 0 },
    { id: "diamond", name: "diamond", level: 2, sides: 4 },
    { id: "hexagon", name: "hexagon", level: 3, sides: 6 },
  ],

  /* Real things that look like a shape (level 3) */
  shapeThings: [
    ["circle", "🍩", "doughnut"], ["circle", "🕐", "clock"], ["circle", "🍪", "cookie"],
    ["triangle", "🍕", "pizza slice"], ["triangle", "⛺", "tent"],
    ["square", "🎁", "present"], ["square", "🖼️", "picture"],
    ["rectangle", "🚪", "door"], ["rectangle", "📱", "phone"],
    ["star", "⭐", "star"], ["heart", "❤️", "heart"], ["oval", "🥚", "egg"],
  ],

  /* Groups for "which one does not belong?" */
  groups: [
    { name: "fruit", items: ["🍎", "🍌", "🍇", "🍓", "🍊", "🍉", "🍒", "🍍"] },
    { name: "animals", items: ["🐶", "🐱", "🐰", "🐻", "🦁", "🐯", "🐮", "🐷"] },
    { name: "things that go", items: ["🚗", "🚌", "🚲", "✈️", "🚂", "🚀", "🚁", "⛵"] },
    { name: "clothes", items: ["👕", "👖", "🧦", "🧢", "👗", "🧥", "🧤", "👟"] },
    { name: "vegetables", items: ["🥕", "🥦", "🌽", "🥒", "🍅", "🧅", "🥔", "🫑"] },
    { name: "toys", items: ["🧸", "🪀", "🪁", "⚽", "🎈", "🧩", "🎲", "🪅"] },
    { name: "sea animals", items: ["🐟", "🐙", "🦀", "🐬", "🐳", "🦈", "🐢", "🦑"] },
    { name: "weather", items: ["☀️", "🌧️", "❄️", "🌈", "⛅", "⚡", "🌪️", "🌙"] },
  ],

  /* Things that go together, for "which one goes with…?" (level 3) */
  pairs: [
    ["🔑", "key", "🔒", "lock"], ["🧦", "sock", "👟", "shoe"], ["🪥", "toothbrush", "🦷", "tooth"],
    ["🐝", "bee", "🍯", "honey"], ["🐶", "dog", "🦴", "bone"], ["🐒", "monkey", "🍌", "banana"],
    ["✏️", "pencil", "📄", "paper"], ["🌧️", "rain", "☂️", "umbrella"], ["🍳", "pan", "🥚", "egg"],
    ["⚽", "ball", "🥅", "goal"], ["🐟", "fish", "💧", "water"], ["🛏️", "bed", "😴", "sleep"],
    ["🥣", "bowl", "🥄", "spoon"], ["🧁", "cupcake", "🕯️", "candle"], ["🐔", "hen", "🥚", "egg"],
  ],

  /* Wiggle break moves */
  moves: [
    { pic: "🐸", say: "Jump like a frog! Jump 5 times.", count: 5 },
    { pic: "🦩", say: "Stand on one leg like a flamingo. Count to 5.", count: 5 },
    { pic: "🐘", say: "Swing your arm like an elephant's trunk.", count: 6 },
    { pic: "🦘", say: "Hop like a kangaroo! Hop 4 times.", count: 4 },
    { pic: "🐻", say: "Stomp like a big bear! Stomp 6 times.", count: 6 },
    { pic: "🦋", say: "Flap your arms like a butterfly.", count: 8 },
    { pic: "🐍", say: "Wiggle like a snake! Wiggle, wiggle, wiggle.", count: 5 },
    { pic: "🌟", say: "Do 5 star jumps!", count: 5 },
    { pic: "🐢", say: "Walk slowly like a turtle.", count: 5 },
    { pic: "🙆", say: "Reach up high to the sky, then touch your toes.", count: 3 },
    { pic: "👏", say: "Clap your hands 5 times!", count: 5 },
    { pic: "🌀", say: "Turn around in a slow circle.", count: 2 },
  ],

  /* Stickers he can win */
  stickers: [
    "🦖", "🦕", "🚀", "🦄", "🐬", "🦁", "🚒", "🏎️", "🐼", "🦜", "🐙", "🐢", "🐝", "🌈", "⚡", "🍩",
    "🎸", "🚜", "🐳", "🦒", "🐧", "🦊", "🛸", "🏰", "🐯", "🍉", "🎈", "🧸", "🐉", "🦓", "🚁", "🐸",
  ],

  /* ---------------- STORIES (read aloud) ---------------- */
  stories: [
    // Level 1: very short, one character, simple questions
    {
      id: "s1", level: 1, title: "Max Finds His Ball",
      pages: [
        { pic: "🐶⚽", text: "Max is a little brown dog. Max loves his red ball." },
        { pic: "🐶❓", text: "One day, Max cannot find his ball. He looks under the bed. No ball!" },
        { pic: "🌳⚽", text: "He looks in the garden. There it is, under the tree!" },
        { pic: "🐶😊", text: "Max is so happy. He wags his tail and plays all day." },
      ],
      questions: [
        { q: "Who is the story about?", o: [["🐶", "a dog"], ["🐱", "a cat"], ["🐰", "a rabbit"]] },
        { q: "What colour is Max's ball?", o: [["🔴", "red"], ["🔵", "blue"], ["🟢", "green"]] },
        { q: "Where did Max find his ball?", o: [["🌳", "under the tree"], ["🛏️", "under the bed"], ["🚗", "in the car"]] },
      ],
    },
    {
      id: "s2", level: 1, title: "Lily and the Rain",
      pages: [
        { pic: "👧🌧️", text: "It is raining. Lily wants to go outside." },
        { pic: "🥾☂️", text: "Mum gives Lily her yellow boots and a big umbrella." },
        { pic: "👧💦", text: "Lily jumps in the puddles. Splash! Splash!" },
        { pic: "🌈", text: "Then the rain stops, and Lily sees a rainbow." },
      ],
      questions: [
        { q: "What is the weather?", o: [["🌧️", "rainy"], ["☀️", "sunny"], ["❄️", "snowy"]] },
        { q: "What does Lily jump in?", o: [["💦", "puddles"], ["🍂", "leaves"], ["🏖️", "sand"]] },
        { q: "What does Lily see at the end?", o: [["🌈", "a rainbow"], ["🌙", "the moon"], ["✈️", "a plane"]] },
      ],
    },
    {
      id: "s3", level: 1, title: "The Hungry Bunny",
      pages: [
        { pic: "🐰", text: "Bun the bunny is very hungry." },
        { pic: "🍎❌", text: "He tries an apple. Too hard!" },
        { pic: "🍋❌", text: "He tries a lemon. Too sour! Yuck!" },
        { pic: "🥕😋", text: "Then he finds a carrot. Crunch, crunch. Just right!" },
      ],
      questions: [
        { q: "Who is hungry?", o: [["🐰", "a bunny"], ["🐻", "a bear"], ["🐦", "a bird"]] },
        { q: "Which food was too sour?", o: [["🍋", "lemon"], ["🥕", "carrot"], ["🍎", "apple"]] },
        { q: "What food did Bun like best?", o: [["🥕", "carrot"], ["🍎", "apple"], ["🍋", "lemon"]] },
      ],
    },
    {
      id: "s10", level: 1, title: "Sam's Sandcastle",
      pages: [
        { pic: "👦🏖️", text: "Sam goes to the beach with Dad." },
        { pic: "🪣🏰", text: "Sam fills his bucket with sand. He makes a big sandcastle." },
        { pic: "🌊", text: "A big wave comes. Whoosh! The castle falls down." },
        { pic: "👦😄", text: "Sam laughs. \"I will make another one!\"" },
      ],
      questions: [
        { q: "Where does Sam go?", o: [["🏖️", "the beach"], ["🏫", "school"], ["🛒", "the shop"]] },
        { q: "What does Sam make?", o: [["🏰", "a sandcastle"], ["⛄", "a snowman"], ["🎂", "a cake"]] },
        { q: "What made the castle fall down?", o: [["🌊", "a wave"], ["🐕", "a dog"], ["💨", "the wind"]] },
      ],
    },

    // Level 2: a bit longer, order of events and feelings
    {
      id: "s4", level: 2, title: "Tiny Turtle's Race",
      pages: [
        { pic: "🐢🐇", text: "Tiny Turtle and Rocky Rabbit have a race to the big tree." },
        { pic: "🐇💨", text: "Rocky runs very fast. He is far, far ahead." },
        { pic: "🐇😴", text: "Rocky thinks, \"I have lots of time.\" He lies down and takes a nap." },
        { pic: "🐢🐢", text: "Tiny walks slowly, step by step. She does not stop." },
        { pic: "🐢🏆", text: "When Rocky wakes up, Tiny is already at the tree. Tiny wins!" },
      ],
      questions: [
        { q: "Who is the fastest runner?", o: [["🐇", "Rocky Rabbit"], ["🐢", "Tiny Turtle"], ["🦊", "a fox"]] },
        { q: "What did Rocky do in the middle of the race?", o: [["😴", "took a nap"], ["🍔", "ate lunch"], ["🏊", "went swimming"]] },
        { q: "Who won the race?", o: [["🐢", "Tiny Turtle"], ["🐇", "Rocky Rabbit"], ["🐻", "a bear"]] },
        { q: "Why did Tiny win?", o: [["👣", "she never stopped"], ["🚗", "she drove a car"], ["🦘", "she jumped"]] },
      ],
    },
    {
      id: "s5", level: 2, title: "The Birthday Cake",
      pages: [
        { pic: "👵🎂", text: "It is Grandma's birthday. Zaid and Dad want to make her a cake." },
        { pic: "🥚🥛", text: "First they mix eggs, milk and flour in a big bowl." },
        { pic: "🔥⏰", text: "Next, they bake the cake in the oven. It smells yummy!" },
        { pic: "🍓🕯️", text: "Then they put strawberries and candles on top." },
        { pic: "👵😊", text: "Grandma blows out the candles. She gives Zaid a big hug." },
      ],
      questions: [
        { q: "Whose birthday is it?", o: [["👵", "Grandma"], ["👦", "Zaid"], ["🐶", "the dog"]] },
        { q: "What did they do FIRST?", o: [["🥣", "mixed in a bowl"], ["🕯️", "put on candles"], ["🔥", "baked it"]] },
        { q: "What fruit is on the cake?", o: [["🍓", "strawberries"], ["🍌", "bananas"], ["🍇", "grapes"]] },
        { q: "How did Grandma feel?", o: [["😊", "happy"], ["😢", "sad"], ["😠", "angry"]] },
      ],
    },
    {
      id: "s6", level: 2, title: "Ollie Owl Can't Sleep",
      pages: [
        { pic: "🦉☀️", text: "Ollie is a little owl. Owls sleep in the day and wake up at night." },
        { pic: "🦉🐦", text: "But today the birds are singing so loudly. Tweet! Tweet! Ollie cannot sleep." },
        { pic: "🦉🍂", text: "Ollie flies to a quiet tree far away. He finds a soft nest of leaves." },
        { pic: "🦉😴", text: "Ollie closes his eyes and sleeps until the moon comes out." },
        { pic: "🌙🦉", text: "At night, Ollie wakes up and says, \"Hoo-hoo! Good morning, moon!\"" },
      ],
      questions: [
        { q: "When do owls sleep?", o: [["☀️", "in the day"], ["🌙", "at night"], ["🌧️", "in the rain"]] },
        { q: "Why can't Ollie sleep?", o: [["🐦", "the birds are loud"], ["🌧️", "it is raining"], ["😋", "he is hungry"]] },
        { q: "What did Ollie sleep on?", o: [["🍂", "a nest of leaves"], ["🛏️", "a bed"], ["🪨", "a rock"]] },
        { q: "What did Ollie say to the moon?", o: [["🌙", "Good morning"], ["👋", "Goodbye"], ["🎂", "Happy birthday"]] },
      ],
    },
    {
      id: "s11", level: 2, title: "The Little Seed",
      pages: [
        { pic: "👧🌱", text: "Mia plants a little seed in a pot of soil." },
        { pic: "💧☀️", text: "Every day she gives it water and puts it in the sun." },
        { pic: "🌱", text: "After a few days, a tiny green shoot comes up." },
        { pic: "🌿", text: "It grows taller and taller. Mia is so excited!" },
        { pic: "🌻", text: "One morning, there is a big yellow sunflower. Hello, sunflower!" },
      ],
      questions: [
        { q: "What did Mia plant?", o: [["🌱", "a seed"], ["🪨", "a stone"], ["🍎", "an apple"]] },
        { q: "What does a plant need to grow?", o: [["💧", "water and sun"], ["🍬", "sweets"], ["📺", "television"]] },
        { q: "What came up FIRST?", o: [["🌱", "a tiny green shoot"], ["🌻", "a big flower"], ["🍎", "an apple"]] },
        { q: "What colour is the sunflower?", o: [["🟡", "yellow"], ["🔵", "blue"], ["🟣", "purple"]] },
      ],
    },

    // Level 3: thinking questions (why, what next, how do they feel)
    {
      id: "s7", level: 3, title: "Rosie Shares Her Crayons",
      pages: [
        { pic: "👧🖍️", text: "At school, Rosie has a big box of crayons. She is drawing a rainbow." },
        { pic: "👦😟", text: "A new boy, Leo, sits next to her. Leo has no crayons. He looks at the floor." },
        { pic: "👧🤔", text: "Rosie thinks, \"How would I feel if I had no crayons?\"" },
        { pic: "🖍️🤝", text: "Rosie pushes the box to the middle. \"We can share,\" she says." },
        { pic: "👦😄", text: "Leo smiles a big smile. Together they draw a rainbow with a dragon flying over it." },
      ],
      questions: [
        { q: "How did Leo feel at the start?", o: [["😟", "sad and shy"], ["😄", "very happy"], ["😠", "angry"]] },
        { q: "Why did Leo look sad?", o: [["🖍️", "he had no crayons"], ["🌧️", "it was raining"], ["🍎", "he lost his lunch"]] },
        { q: "What kind thing did Rosie do?", o: [["🤝", "she shared"], ["🏃", "she ran away"], ["🙈", "she hid her crayons"]] },
        { q: "What do you think Leo and Rosie will be now?", o: [["👫", "friends"], ["😠", "angry"], ["😴", "asleep"]] },
      ],
    },
    {
      id: "s8", level: 3, title: "The Snowman Who Melted",
      pages: [
        { pic: "⛄❄️", text: "In winter, Noah and his sister made a snowman. They gave him a carrot nose and a scarf." },
        { pic: "⛄😊", text: "Every morning, Noah said hello to the snowman before school." },
        { pic: "☀️☀️", text: "Then the days got warmer and the sun was hot." },
        { pic: "💧🥕", text: "One morning, Noah found only a puddle, a carrot and a scarf." },
        { pic: "👦🤔", text: "Noah was sad at first. Then he had an idea. He put the scarf and carrot in a box for next winter." },
      ],
      questions: [
        { q: "What did they use for the snowman's nose?", o: [["🥕", "a carrot"], ["🍌", "a banana"], ["🪨", "a stone"]] },
        { q: "Why did the snowman melt?", o: [["☀️", "the sun was hot"], ["🐶", "a dog ate it"], ["🌧️", "it was windy"]] },
        { q: "What was left of the snowman?", o: [["💧", "a puddle, carrot and scarf"], ["⛄", "a big snowman"], ["🧊", "a block of ice"]] },
        { q: "Why did Noah keep the scarf and carrot?", o: [["📦", "to make a new snowman next winter"], ["🍽️", "to eat them"], ["🗑️", "to throw them away"]] },
      ],
    },
    {
      id: "s9", level: 3, title: "Pip the Brave Penguin",
      pages: [
        { pic: "🐧🧊", text: "Pip was a small penguin who lived on the ice. All the big penguins loved to swim." },
        { pic: "🐧😨", text: "But Pip was scared of the water. \"It looks so cold and deep,\" he said." },
        { pic: "🐧🐧", text: "His mum held his flipper. \"Let's try together, one small step at a time.\"" },
        { pic: "🐧💦", text: "Pip put in one foot. Then two feet. Then, splash, he was swimming!" },
        { pic: "🐧🐟", text: "Pip swam with the fish and laughed. \"I was scared, but I did it!\"" },
      ],
      questions: [
        { q: "What was Pip scared of?", o: [["💧", "the water"], ["🐟", "the fish"], ["🌙", "the dark"]] },
        { q: "Who helped Pip?", o: [["🐧", "his mum"], ["🐻", "a polar bear"], ["🐟", "a fish"]] },
        { q: "How did Pip get into the water?", o: [["👣", "one small step at a time"], ["🚀", "with a big jump"], ["🛶", "in a boat"]] },
        { q: "How did Pip feel at the end?", o: [["😄", "proud and happy"], ["😨", "still scared"], ["😴", "sleepy"]] },
      ],
    },
    {
      id: "s12", level: 3, title: "The Lost Teddy at the Park",
      pages: [
        { pic: "👦🧸", text: "Omar took his teddy, Mr Buttons, to the park." },
        { pic: "🛝🧸", text: "He put Mr Buttons on the bench and went down the slide again and again." },
        { pic: "🌇👦", text: "When it was time to go home, Omar held Dad's hand and walked to the car." },
        { pic: "👦😢", text: "At bedtime, Omar cried. \"Where is Mr Buttons?\"" },
        { pic: "🔦🧸", text: "Dad and Omar went back with a torch. Mr Buttons was waiting on the bench!" },
      ],
      questions: [
        { q: "What is the teddy's name?", o: [["🧸", "Mr Buttons"], ["🐻", "Big Bear"], ["🐶", "Max"]] },
        { q: "Where did Omar leave his teddy?", o: [["🪑", "on the bench"], ["🛝", "on the slide"], ["🚗", "in the car"]] },
        { q: "Why did Omar cry at bedtime?", o: [["🧸", "his teddy was lost"], ["🌙", "it was dark"], ["🤕", "he was hurt"]] },
        { q: "What could Omar do next time?", o: [["🤗", "keep his teddy with him"], ["🛝", "go on the slide more"], ["🍦", "eat ice cream"]] },
      ],
    },
  ],
};
