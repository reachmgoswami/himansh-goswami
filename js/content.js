/*
  Pre-KG Activities — content
  ---------------------------
  The questions (letters, numbers, shapes, puzzles) are built from the lists below
  (see DECKS in app.js). None comes again until all of them have been used.
  Stories are written by hand. RULE: in every story question the FIRST option is
  the correct answer (the app mixes the order). Add new items at the END of a list.
*/

const CONTENT = {
  /* Picture words for each letter. The first word is used most.
     Vowels use their short sound (insect, not ice cream), as children learn those first. */
  letters: {
    A: [["🍎", "apple"], ["🐜", "ant"], ["🚑", "ambulance"]],
    B: [["🍌", "banana"], ["🐻", "bear"], ["⚽", "ball"]],
    C: [["🐱", "cat"], ["🚗", "car"], ["🥕", "carrot"]],
    D: [["🐶", "dog"], ["🦆", "duck"], ["🥁", "drum"]],
    E: [["🥚", "egg"], ["🐘", "elephant"]],
    F: [["🐟", "fish"], ["🐸", "frog"], ["🦶", "foot"]],
    G: [["🍇", "grapes"], ["🐐", "goat"], ["🎁", "gift"]],
    H: [["🏠", "house"], ["🎩", "hat"], ["🐴", "horse"]],
    I: [["🪲", "insect"], ["🤒", "ill"]],
    J: [["🧃", "juice"], ["👖", "jeans"], ["🫙", "jar"]],
    K: [["🪁", "kite"], ["🔑", "key"], ["🦘", "kangaroo"]],
    L: [["🦁", "lion"], ["🍋", "lemon"], ["🍃", "leaf"]],
    M: [["🌙", "moon"], ["🐒", "monkey"], ["🍄", "mushroom"]],
    N: [["👃", "nose"], ["🥜", "nuts"], ["🪺", "nest"]],
    O: [["🐙", "octopus"], ["🍊", "orange"], ["🦦", "otter"]],
    P: [["🐷", "pig"], ["🐧", "penguin"], ["🍕", "pizza"]],
    Q: [["👑", "queen"]],
    R: [["🌈", "rainbow"], ["🐇", "rabbit"], ["🚀", "rocket"]],
    S: [["☀️", "sun"], ["⭐", "star"], ["🐍", "snake"]],
    T: [["🐯", "tiger"], ["🌳", "tree"], ["🍅", "tomato"]],
    U: [["☂️", "umbrella"], ["⬆️", "up"]],
    V: [["🎻", "violin"], ["🚐", "van"], ["🌋", "volcano"]],
    W: [["🍉", "watermelon"], ["🐋", "whale"], ["⌚", "watch"]],
    X: [["🩻", "x-ray"]],
    Y: [["🪀", "yo-yo"], ["🥱", "yawn"], ["🟡", "yellow"]],
    Z: [["🦓", "zebra"], ["0️⃣", "zero"]],
  },

  /* Short words with a picture, for "what is the first letter?" and "read this word" (level 3) */
  cvc: [
    ["🐱", "cat"], ["🐶", "dog"], ["☀️", "sun"], ["🎩", "hat"], ["🐷", "pig"], ["🚌", "bus"],
    ["🛏️", "bed"], ["🦊", "fox"], ["🐔", "hen"], ["📦", "box"], ["🦇", "bat"], ["🗺️", "map"],
    ["🚐", "van"], ["🖊️", "pen"], ["☕", "cup"], ["🐛", "bug"], ["🥅", "net"], ["🐀", "rat"],
    ["🪵", "log"], ["🦵", "leg"], ["🕸️", "web"], ["🥜", "nut"], ["🗑️", "bin"], ["🐜", "ant"],
  ],

  /* Words that rhyme: every word in a row rhymes with the others in that row */
  rhymes: [
    [["🐱", "cat"], ["🎩", "hat"], ["🦇", "bat"], ["🐀", "rat"]],
    [["🐶", "dog"], ["🐸", "frog"], ["🪵", "log"]],
    [["🐝", "bee"], ["🌳", "tree"], ["🔑", "key"]],
    [["🚗", "car"], ["⭐", "star"], ["🫙", "jar"]],
    [["🐐", "goat"], ["⛵", "boat"], ["🧥", "coat"]],
    [["🌙", "moon"], ["🥄", "spoon"], ["🎈", "balloon"]],
    [["🦊", "fox"], ["📦", "box"], ["🧦", "socks"]],
    [["🐍", "snake"], ["🎂", "cake"]],
    [["🐻", "bear"], ["🪑", "chair"], ["🍐", "pear"]],
    [["🏠", "house"], ["🐭", "mouse"]],
    [["🛏️", "bed"], ["🍞", "bread"], ["🔴", "red"]],
    [["🐔", "hen"], ["🖊️", "pen"]],
    [["🤴", "king"], ["💍", "ring"]],
    [["🐛", "bug"], ["☕", "mug"]],
    [["🦆", "duck"], ["🚚", "truck"]],
    [["👃", "nose"], ["🌹", "rose"]],
  ],

  /* Opposites. Each pair is asked both ways round. */
  opposites: [
    [["🔥", "hot"], ["🧊", "cold"]], [["☀️", "day"], ["🌙", "night"]], [["😊", "happy"], ["😢", "sad"]],
    [["⬆️", "up"], ["⬇️", "down"]], [["🐘", "big"], ["🐭", "small"]], [["🐇", "fast"], ["🐢", "slow"]],
    [["👶", "young"], ["👴", "old"]], [["📢", "loud"], ["🤫", "quiet"]], [["🟢", "go"], ["🛑", "stop"]],
    [["👍", "yes"], ["👎", "no"]], [["⬅️", "left"], ["➡️", "right"]], [["🔓", "open"], ["🔒", "closed"]],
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
    { id: "hexagon", name: "hexagon", level: 3 },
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
    { name: "vegetables", items: ["🥕", "🥦", "🌽", "🥒", "🥬", "🧅", "🥔", "🫑"] },
    { name: "toys", items: ["🧸", "🪀", "🪁", "⚽", "🎈", "🧩", "🎲", "🪅"] },
    { name: "sea animals", items: ["🐟", "🐙", "🦀", "🐬", "🐳", "🦈", "🐢", "🦑"] },
    { name: "weather", items: ["☀️", "🌧️", "❄️", "🌈", "⛅", "⚡", "🌪️", "☁️"] },
  ],

  /* Things that go together, for "which one goes with…?" (level 3) */
  pairs: [
    ["🔑", "key", "🔒", "lock"], ["🧦", "sock", "👟", "shoe"], ["🪥", "toothbrush", "🦷", "tooth"],
    ["🐝", "bee", "🍯", "honey"], ["🐶", "dog", "🦴", "bone"], ["🐒", "monkey", "🍌", "banana"],
    ["✏️", "pencil", "📄", "paper"], ["🌧️", "rain", "☂️", "umbrella"], ["🍳", "pan", "🥚", "egg"],
    ["⚽", "ball", "🥅", "goal"], ["🐟", "fish", "💧", "water"], ["🛏️", "bed", "😴", "sleep"],
    ["🥣", "bowl", "🥄", "spoon"], ["🧁", "cupcake", "🕯️", "candle"], ["🐔", "hen", "🥚", "egg"],
  ],

  /* Match It: draw a line from each picture on the left to its partner on the right.
     Every board has a level and pairs: [left picture, word, right picture, word]. In one board, each left picture
     must fit only ONE picture on the right. (Boards with letters, numbers, rhymes... are made in app.js.) */
  matches: [
    { id: "g1", level: 1, pairs: [["🐔", "hen", "🥚", "egg"], ["🐶", "dog", "🦴", "bone"], ["🐝", "bee", "🍯", "honey"]] },
    { id: "g2", level: 1, pairs: [["🧦", "sock", "👟", "shoe"], ["🔑", "key", "🔒", "lock"], ["🪥", "toothbrush", "🦷", "tooth"]] },
    { id: "g3", level: 1, pairs: [["🌧️", "rain", "☂️", "umbrella"], ["🛏️", "bed", "😴", "sleep"], ["🥄", "spoon", "🥣", "bowl"]] },
    { id: "g4", level: 1, pairs: [["🐒", "monkey", "🍌", "banana"], ["🐰", "rabbit", "🥕", "carrot"], ["🐭", "mouse", "🧀", "cheese"]] },
    { id: "g5", level: 1, pairs: [["⚽", "ball", "🥅", "goal"], ["✏️", "pencil", "📄", "paper"], ["🕯️", "candle", "🎂", "cake"]] },
    { id: "g6", level: 1, pairs: [["👶", "baby", "🍼", "bottle"], ["🐟", "fish", "💧", "water"], ["🐦", "bird", "🪺", "nest"]] },
    { id: "c1", level: 1, title: "Match the same colour", pairs: [["🔴", "red", "🍎", "apple"], ["🟡", "yellow", "🍌", "banana"], ["🟢", "green", "🐸", "frog"]] },
    { id: "c2", level: 1, title: "Match the same colour", pairs: [["🔵", "blue", "🐳", "whale"], ["🟠", "orange", "🥕", "carrot"], ["🟣", "purple", "🍇", "grapes"]] },
    { id: "c3", level: 1, title: "Match the same colour", pairs: [["🟤", "brown", "🧸", "teddy"], ["⚪", "white", "🐑", "sheep"], ["🔴", "red", "🍓", "strawberry"]] },
    { id: "h1", level: 2, title: "Where do they live?", pairs: [["🐦", "bird", "🪺", "nest"], ["🕷️", "spider", "🕸️", "web"], ["🐧", "penguin", "🧊", "ice"], ["🐪", "camel", "🏜️", "desert"]] },
    { id: "p1", level: 2, title: "What do they need?", pairs: [["👨‍🚒", "firefighter", "🚒", "fire engine"], ["👩‍🍳", "cook", "🍳", "pan"], ["👩‍⚕️", "doctor", "💊", "medicine"], ["👨‍🌾", "farmer", "🚜", "tractor"]] },
    { id: "p2", level: 2, title: "What do they need?", pairs: [["👩‍🚀", "astronaut", "🚀", "rocket"], ["👮", "police officer", "🚓", "police car"], ["👩‍🎨", "artist", "🎨", "paints"], ["👩‍🏫", "teacher", "📚", "books"]] },
    { id: "f1", level: 2, title: "Where does it come from?", pairs: [["🥛", "milk", "🐄", "cow"], ["🍯", "honey", "🐝", "bee"], ["🥚", "egg", "🐔", "hen"], ["🧶", "wool", "🐑", "sheep"]] },
    { id: "w1", level: 2, title: "What do you need today?", pairs: [["☀️", "sunny", "🕶️", "sunglasses"], ["🌧️", "rainy", "☂️", "umbrella"], ["❄️", "snowy", "🧣", "scarf"], ["💨", "windy", "🪁", "kite"]] },
    { id: "b1", level: 2, title: "Where does it go?", pairs: [["👓", "glasses", "👀", "eyes"], ["🎧", "headphones", "👂", "ear"], ["🧤", "gloves", "✋", "hand"], ["👟", "shoe", "🦶", "foot"]] },
  ],

  /* Wiggle break moves. art: the animation in js/moves.js; every: how long one count takes (ms);
     loop: how many counts one loop of the animation shows. */
  moves: [
    { pic: "🐸", say: "Jump like a frog! Jump 5 times.", count: 5, art: "frog", every: 1500, loop: 1 },
    { pic: "🦩", say: "Stand on one leg like a flamingo. Count to 5.", count: 5, art: "flamingo", every: 1300, loop: 2 },
    { pic: "🐘", say: "Swing your arm like an elephant's trunk.", count: 6, art: "trunk", every: 1400, loop: 1 },
    { pic: "🦘", say: "Hop like a kangaroo! Hop 4 times.", count: 4, art: "kangaroo", every: 1300, loop: 1 },
    { pic: "🐻", say: "Stomp like a big bear! Stomp 6 times.", count: 6, art: "bear", every: 1300, loop: 2 },
    { pic: "🦋", say: "Flap your arms like a butterfly.", count: 8, art: "butterfly", every: 1200, loop: 1 },
    { pic: "🐍", say: "Wiggle like a snake! Wiggle, wiggle, wiggle.", count: 5, art: "snake", every: 1300, loop: 1 },
    { pic: "🌟", say: "Do 5 star jumps!", count: 5, art: "star", every: 1600, loop: 1 },
    { pic: "🐢", say: "Walk slowly like a turtle.", count: 5, art: "turtle", every: 1500, loop: 2 },
    { pic: "🙆", say: "Reach up high to the sky, then touch your toes.", count: 3, art: "reach", every: 3600, loop: 1 },
    { pic: "👏", say: "Clap your hands 5 times!", count: 5, art: "clap", every: 1200, loop: 1 },
    { pic: "🌀", say: "Turn around in a slow circle.", count: 2, art: "circle", every: 4000, loop: 1 },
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
        { q: "Why did the snowman melt?", o: [["☀️", "the sun was hot"], ["🐶", "a dog ate it"], ["💨", "it was windy"]] },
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
    // More stories (level 1)
    {
      id: "s13", level: 1, title: "Kitty and the Box",
      pages: [
        { pic: "📦", text: "A big box comes to the house." },
        { pic: "🐱📦", text: "Kitty jumps in the box. She likes it!" },
        { pic: "🐱😴", text: "Kitty goes to sleep in the box. Purr, purr." },
        { pic: "👧🐱", text: "\"Where is Kitty?\" says Sara. Peekaboo! Kitty pops out!" },
      ],
      questions: [
        { q: "What does Kitty jump in?", o: [["📦", "a box"], ["🛁", "a bath"], ["🚗", "a car"]] },
        { q: "What does Kitty do in the box?", o: [["😴", "she sleeps"], ["🍽️", "she eats"], ["🎤", "she sings"]] },
        { q: "Who looks for Kitty?", o: [["👧", "Sara"], ["👵", "Grandma"], ["🐶", "a dog"]] },
      ],
    },
    {
      id: "s14", level: 1, title: "The Red Bus",
      pages: [
        { pic: "👦🚌", text: "Adam and Mum get on a big red bus." },
        { pic: "🚌🐪", text: "Adam looks out of the window. He sees a camel!" },
        { pic: "🚌🏗️", text: "Then he sees a very tall crane." },
        { pic: "🦁👦", text: "The bus stops at the zoo. \"Hooray!\" says Adam." },
      ],
      questions: [
        { q: "What does Adam ride on?", o: [["🚌", "a bus"], ["🚲", "a bike"], ["✈️", "a plane"]] },
        { q: "Which animal does Adam see from the window?", o: [["🐪", "a camel"], ["🐘", "an elephant"], ["🐟", "a fish"]] },
        { q: "Where does the bus stop?", o: [["🦁", "at the zoo"], ["🏖️", "at the beach"], ["🏫", "at school"]] },
      ],
    },
    {
      id: "s15", level: 1, title: "Good Night, Farm",
      pages: [
        { pic: "🌙🚜", text: "It is night on the farm. The moon is out." },
        { pic: "🐮😴", text: "The cow says moo and goes to sleep." },
        { pic: "🐑😴", text: "The sheep says baa and goes to sleep." },
        { pic: "🦆🎶", text: "But the little duck says, \"Quack! One more song, please!\"" },
      ],
      questions: [
        { q: "What time is it on the farm?", o: [["🌙", "night"], ["☀️", "morning"], ["🍽️", "lunch time"]] },
        { q: "Who says moo?", o: [["🐮", "the cow"], ["🐑", "the sheep"], ["🦆", "the duck"]] },
        { q: "What does the duck want?", o: [["🎶", "one more song"], ["🍞", "some bread"], ["🏊", "a swim"]] },
      ],
    },
    {
      id: "s16", level: 1, title: "Ben's Blue Balloon",
      pages: [
        { pic: "👦🎈", text: "Ben has a big blue balloon." },
        { pic: "💨🎈", text: "The wind blows. Whoosh! The balloon flies away." },
        { pic: "🐦🎈", text: "Up, up, up it goes, past a bird." },
        { pic: "🌳🎈", text: "It stops in a small tree. Dad gets it down. Thank you, Dad!" },
      ],
      questions: [
        { q: "What does Ben have?", o: [["🎈", "a balloon"], ["🪁", "a kite"], ["⚽", "a ball"]] },
        { q: "What makes the balloon fly away?", o: [["💨", "the wind"], ["🐶", "a dog"], ["🌧️", "the rain"]] },
        { q: "Who gets the balloon down?", o: [["👨", "Dad"], ["🐦", "a bird"], ["👶", "a baby"]] },
      ],
    },

    // More stories (level 2)
    {
      id: "s17", level: 2, title: "Hana Builds a Tower",
      pages: [
        { pic: "👧🧱", text: "Hana wants to build a tower as tall as her." },
        { pic: "🧱🧱", text: "First she puts the small blocks at the bottom and the big blocks on top." },
        { pic: "💥", text: "Crash! The tower falls down. Hana feels cross." },
        { pic: "👧💡", text: "She takes a deep breath. \"I will put the big blocks at the bottom,\" she says." },
        { pic: "🧱👏", text: "This time the tower stays up. It is as tall as Hana!" },
      ],
      questions: [
        { q: "What does Hana build?", o: [["🧱", "a tower"], ["🚗", "a car"], ["🚤", "a boat"]] },
        { q: "How did Hana feel when the tower fell?", o: [["😠", "cross"], ["😄", "happy"], ["😴", "sleepy"]] },
        { q: "What did she do FIRST when she felt cross?", o: [["🌬️", "took a deep breath"], ["🏃", "ran away"], ["🗑️", "threw the blocks away"]] },
        { q: "Where did she put the big blocks the second time?", o: [["⬇️", "at the bottom"], ["⬆️", "on top"], ["📦", "in a box"]] },
      ],
    },
    {
      id: "s18", level: 2, title: "The Caterpillar's Surprise",
      pages: [
        { pic: "🐛🍃", text: "A little green caterpillar eats leaves all day. Munch, munch, munch." },
        { pic: "🐛😋", text: "She gets bigger and bigger." },
        { pic: "🌿😴", text: "Next, she makes a cosy little case around herself and rests inside." },
        { pic: "⏳", text: "Many days go by. Everything is quiet." },
        { pic: "🦋", text: "Then the case opens. Out comes a beautiful butterfly!" },
      ],
      questions: [
        { q: "What does the caterpillar eat?", o: [["🍃", "leaves"], ["🍕", "pizza"], ["🐟", "fish"]] },
        { q: "What did she do FIRST?", o: [["🍃", "ate leaves"], ["😴", "rested in the case"], ["🦋", "flew away"]] },
        { q: "What comes out at the end?", o: [["🦋", "a butterfly"], ["🐝", "a bee"], ["🐦", "a bird"]] },
        { q: "What can she do now that she could not do before?", o: [["☁️", "fly"], ["🍃", "eat"], ["😴", "sleep"]] },
      ],
    },
    {
      id: "s19", level: 2, title: "Yusuf's First Day at School",
      pages: [
        { pic: "👦🎒", text: "Today is Yusuf's first day at school. His tummy feels funny." },
        { pic: "👩👋", text: "Mum gives him a hug. \"I will be back after lunch,\" she says." },
        { pic: "👩‍🏫🎨", text: "The teacher shows Yusuf the paints. He paints a big yellow sun." },
        { pic: "👦👧", text: "At playtime, a girl called Maya says, \"Do you want to play?\"" },
        { pic: "👩😊", text: "When Mum comes back, Yusuf says, \"Can I come again tomorrow?\"" },
      ],
      questions: [
        { q: "How did Yusuf feel in the morning?", o: [["😟", "worried"], ["😠", "angry"], ["😴", "sleepy"]] },
        { q: "What did Yusuf paint?", o: [["☀️", "a sun"], ["🐱", "a cat"], ["🏠", "a house"]] },
        { q: "Who asked Yusuf to play?", o: [["👧", "Maya"], ["👩‍🏫", "the teacher"], ["👩", "Mum"]] },
        { q: "How did Yusuf feel at the end?", o: [["😄", "happy"], ["😢", "sad"], ["😨", "scared"]] },
      ],
    },
    {
      id: "s20", level: 2, title: "Beep the Little Robot",
      pages: [
        { pic: "🤖🧹", text: "Beep is a little robot. He helps to tidy the house." },
        { pic: "🤖🧸", text: "First, Beep puts the teddy in the toy box." },
        { pic: "🤖🧦", text: "Then he puts the sock in the teapot. Oh no, Beep!" },
        { pic: "👧😂", text: "Lina laughs and laughs. \"Socks go in the drawer, Beep!\"" },
        { pic: "🤖👍", text: "Now Beep puts the sock in the drawer. \"Beep beep! I am learning!\"" },
      ],
      questions: [
        { q: "What is Beep?", o: [["🤖", "a robot"], ["🐶", "a dog"], ["👦", "a boy"]] },
        { q: "What did Beep put away FIRST?", o: [["🧸", "the teddy"], ["🧦", "the sock"], ["📚", "the books"]] },
        { q: "What was the funny mistake?", o: [["🫖", "a sock in the teapot"], ["🧸", "a teddy in the toy box"], ["🛁", "a hat in the bath"]] },
        { q: "Where should socks go?", o: [["🗄️", "in the drawer"], ["🫖", "in the teapot"], ["🌳", "in a tree"]] },
      ],
    },

    // More stories (level 3)
    {
      id: "s21", level: 3, title: "The Two Kites",
      pages: [
        { pic: "👦👧🪁", text: "Zaid and Noor made two kites. Zaid's kite was very big. Noor's kite was small and light." },
        { pic: "👦😄", text: "\"Mine is the biggest, so it will fly the highest,\" said Zaid." },
        { pic: "🪁🌱", text: "But there was only a little wind. The big kite was too heavy. It bumped along the grass." },
        { pic: "🪁☁️", text: "Noor's little kite went up and up, all the way to the clouds." },
        { pic: "👧🤝👦", text: "\"Come and hold the string with me,\" said Noor. They flew the little kite together." },
      ],
      questions: [
        { q: "Whose kite flew high?", o: [["👧", "Noor's little kite"], ["👦", "Zaid's big kite"], ["🚫", "no kite"]] },
        { q: "Why did the big kite not fly?", o: [["🏋️", "it was too heavy"], ["🌧️", "it was raining"], ["✂️", "the string was cut"]] },
        { q: "What kind thing did Noor do?", o: [["🤝", "she shared her kite"], ["😂", "she laughed at Zaid"], ["🏠", "she went home"]] },
        { q: "What does Zaid know now?", o: [["🪁", "the biggest is not always the best"], ["🌳", "kites grow on trees"], ["🌙", "kites fly only at night"]] },
      ],
    },
    {
      id: "s22", level: 3, title: "The Thirsty Bird",
      pages: [
        { pic: "🐦☀️", text: "It was a very hot day. A little bird was thirsty." },
        { pic: "🐦🫙", text: "She found a tall jar with some water in it. But the water was too low. She could not reach it." },
        { pic: "🐦🤔", text: "She did not give up. She looked around and saw some small stones." },
        { pic: "🪨🫙", text: "She dropped the stones in the jar, one by one. Plop! Plop! The water came up and up." },
        { pic: "🐦💧", text: "At last she could reach the water. She had a long, cool drink." },
      ],
      questions: [
        { q: "What did the bird want?", o: [["💧", "a drink"], ["🍞", "some bread"], ["😴", "a nap"]] },
        { q: "Why could she not drink at first?", o: [["🫙", "the water was too low"], ["🔥", "the water was too hot"], ["🐱", "a cat was there"]] },
        { q: "What made the water come up?", o: [["🪨", "the stones"], ["🌧️", "the rain"], ["💨", "the wind"]] },
        { q: "What kind of bird was she?", o: [["💡", "clever"], ["🦥", "lazy"], ["😠", "angry"]] },
      ],
    },
    {
      id: "s23", level: 3, title: "Tara Tells the Truth",
      pages: [
        { pic: "👧⚽", text: "Tara was playing with a ball inside the house. Mum had said, \"Only play ball outside.\"" },
        { pic: "🪴💥", text: "Bump! The ball hit Mum's plant. The pot broke." },
        { pic: "👧🤔", text: "Nobody saw. Tara thought, \"I could say the cat did it.\"" },
        { pic: "👧👩", text: "But Tara went to Mum and said, \"It was me. I am sorry.\"" },
        { pic: "👩🤗", text: "Mum gave her a hug. \"Thank you for telling the truth. Let's find a new pot together.\"" },
      ],
      questions: [
        { q: "What broke the pot?", o: [["⚽", "the ball"], ["🐱", "the cat"], ["💨", "the wind"]] },
        { q: "Where should Tara play ball?", o: [["🌳", "outside"], ["🛏️", "in the bedroom"], ["🍳", "in the kitchen"]] },
        { q: "What did Tara tell Mum?", o: [["🙋", "\"It was me\""], ["🐱", "\"The cat did it\""], ["🤐", "nothing"]] },
        { q: "Why did Mum give Tara a hug?", o: [["💛", "she told the truth"], ["🎂", "it was her birthday"], ["🏆", "she won a game"]] },
      ],
    },
    {
      id: "s24", level: 3, title: "Rocket to the Moon",
      pages: [
        { pic: "👦👧📦", text: "On a rainy day, Sami and Layla could not go to the park." },
        { pic: "📦🖍️", text: "They found a big box. They drew buttons and windows on it. Now it was a rocket!" },
        { pic: "🚀", text: "\"Five, four, three, two, one, blast off!\" They closed their eyes and flew to the moon." },
        { pic: "🌙👽", text: "On the moon, a friendly alien gave them moon biscuits. They tasted just like Dad's biscuits." },
        { pic: "👨🍪", text: "\"Who wants more?\" said Dad. Sami and Layla opened their eyes and laughed." },
      ],
      questions: [
        { q: "Why did they stay at home?", o: [["🌧️", "it was raining"], ["🌙", "it was night"], ["🤒", "they were ill"]] },
        { q: "What was the rocket made from?", o: [["📦", "a big box"], ["🪨", "stones"], ["🛏️", "a bed"]] },
        { q: "Did they really go to the moon?", o: [["💭", "no, they were pretending"], ["🚀", "yes, in a real rocket"], ["✈️", "yes, in a plane"]] },
        { q: "Who gave them the biscuits, really?", o: [["👨", "Dad"], ["👽", "an alien"], ["🐶", "the dog"]] },
      ],
    },
  ],
};
