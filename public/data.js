/*
 * Banque d'exercices TOEFL Coach.
 * Ce fichier ne contient QUE des données : il expose window.APP_DATA.
 *
 * Format d'une question à choix multiple :
 *   [consigne, [choix...], indexBonneRéponse, { explanation, skill }]
 * Format d'un mot à compléter :
 *   { prefix: "début visible", missing: "lettres à trouver", explanation }
 */
window.APP_DATA = {
  readingCloze: [
    {
      title: "Sleep and memory",
      text: "Scientists have long {{0}} that sleep plays an important role in learning. During the night, the brain {{1}} information gathered during the day. Some {{2}} suggest that this process strengthens connections between neurons. Students who {{3}} enough rest often perform better on tests than those who stay up late. However, the {{4}} amount of sleep varies from one person to {{5}}.",
      blanks: [
        { prefix: "kn", missing: "own", explanation: "Participe passé de know après « have long » : have long known = savent depuis longtemps." },
        { prefix: "proc", missing: "esses", explanation: "Verbe au présent, 3e personne du singulier (the brain) : process → processes." },
        { prefix: "stu", missing: "dies", explanation: "Nom pluriel après « Some », sujet du verbe suggest." },
        { prefix: "g", missing: "et", explanation: "Collocation « get enough rest » = se reposer suffisamment." },
        { prefix: "id", missing: "eal", explanation: "Adjectif placé devant amount : the ideal amount = la quantité idéale." },
        { prefix: "anot", missing: "her", explanation: "Expression figée : from one person to another." }
      ]
    },
    {
      title: "Coral reefs",
      text: "Coral reefs cover less {{0}} one percent of the ocean floor, yet they {{1}} about a quarter of all marine species. When water temperatures rise, corals {{2}} the algae that give them color and food. This {{3}}, known as bleaching, can kill entire reefs. Some corals, {{4}}, appear to tolerate heat better than others, which gives researchers {{5}} for the future.",
      blanks: [
        { prefix: "th", missing: "an", explanation: "Comparatif : less than = moins de." },
        { prefix: "sup", missing: "port", explanation: "Verbe principal après they : support = abriter, faire vivre." },
        { prefix: "exp", missing: "el", explanation: "Présent pluriel (corals) : expel = expulser." },
        { prefix: "proc", missing: "ess", explanation: "Nom singulier après This, repris ensuite par « known as »." },
        { prefix: "how", missing: "ever", explanation: "Connecteur d’opposition placé entre deux virgules." },
        { prefix: "ho", missing: "pe", explanation: "Nom indénombrable : give someone hope = donner de l’espoir." }
      ]
    },
    {
      title: "Early writing",
      text: "The {{0}} writing systems appeared in Mesopotamia more than five thousand years ago. At first, people used simple {{1}} to record goods such as grain and animals. Over time, these symbols became more {{2}} and could represent sounds as well as objects. Writing {{3}} rulers to keep records, collect taxes, and {{4}} laws. It also allowed knowledge to be passed {{5}} one generation to the next.",
      blanks: [
        { prefix: "earl", missing: "iest", explanation: "Superlatif de early : the earliest = les plus anciens." },
        { prefix: "si", missing: "gns", explanation: "Nom pluriel après simple, repris ensuite par « these symbols »." },
        { prefix: "abst", missing: "ract", explanation: "Adjectif après more : more abstract = plus abstraits." },
        { prefix: "hel", missing: "ped", explanation: "Prétérit du récit historique : helped rulers to keep..." },
        { prefix: "publ", missing: "ish", explanation: "Infinitif parallèle à keep et collect : publish laws." },
        { prefix: "fr", missing: "om", explanation: "Structure from one ... to the next." }
      ]
    },
    {
      title: "Remote work",
      text: "Many companies {{0}} remote work during the pandemic. Employees saved time because they no longer had to {{1}} to the office. Managers, however, worried about {{2}} and team communication. Recent surveys show that most workers {{3}} a hybrid model, spending part of the week at home and part in the office. This {{4}} may allow organizations to combine flexibility {{5}} collaboration.",
      blanks: [
        { prefix: "ado", missing: "pted", explanation: "Prétérit : action passée datée (during the pandemic)." },
        { prefix: "comm", missing: "ute", explanation: "Infinitif après had to : commute = faire le trajet domicile-travail." },
        { prefix: "product", missing: "ivity", explanation: "Nom après la préposition about." },
        { prefix: "pre", missing: "fer", explanation: "Présent pluriel après « most workers »." },
        { prefix: "arran", missing: "gement", explanation: "Nom singulier après This : arrangement = organisation." },
        { prefix: "wi", missing: "th", explanation: "combine X with Y = associer X à Y." }
      ]
    },
    {
      title: "Bees and crops",
      text: "Bees are {{0}} pollinators for many crops. As they move from flower to flower, they {{1}} pollen, which allows plants to produce fruit and seeds. In recent decades, bee populations have {{2}} in many regions. Scientists point to several {{3}}, including pesticides, disease, and the loss of natural habitats. Planting wild flowers in cities can {{4}} provide food for bees and help {{5}} populations.",
      blanks: [
        { prefix: "esse", missing: "ntial", explanation: "Adjectif placé devant pollinators." },
        { prefix: "car", missing: "ry", explanation: "Présent pluriel (they) : carry pollen = transporter le pollen." },
        { prefix: "decl", missing: "ined", explanation: "Participe passé après have (present perfect)." },
        { prefix: "cau", missing: "ses", explanation: "Nom pluriel après several, détaillé par « including »." },
        { prefix: "al", missing: "so", explanation: "Adverbe placé entre le modal et le verbe : can also provide." },
        { prefix: "rest", missing: "ore", explanation: "help + base verbale : help restore populations." }
      ]
    },
    {
      title: "Learning a second language",
      text: "Children often learn a second language more {{0}} than adults, especially when it comes to pronunciation. Adults, {{1}}, can rely on strong reading skills and a better {{2}} of grammar rules. Research suggests that regular {{3}} matters more than age alone. Learners who speak, listen, and read every day usually make faster {{4}} than those who study only before {{5}}.",
      blanks: [
        { prefix: "eas", missing: "ily", explanation: "Adverbe après « learn ... more » : more easily." },
        { prefix: "howe", missing: "ver", explanation: "Connecteur d’opposition entre virgules." },
        { prefix: "underst", missing: "anding", explanation: "Nom après « a better » : a better understanding of." },
        { prefix: "prac", missing: "tice", explanation: "Nom (orthographe américaine) : regular practice." },
        { prefix: "prog", missing: "ress", explanation: "Collocation « make progress », nom indénombrable." },
        { prefix: "ex", missing: "ams", explanation: "Nom pluriel après la préposition before." }
      ]
    }
  ],

  readingDaily: [
    {
      type: "Notice",
      title: "Library hours",
      heading: "Library Hours During Exam Week",
      text: "From December 10 to December 20, the main library will stay open until 2 a.m. Monday through Friday. Weekend hours will not change. Group study rooms must be booked online at least 24 hours in advance, and each booking is limited to three hours. Food is not permitted on the second floor.",
      questions: [
        ["What is true about weekend hours?", ["They are extended until 2 a.m.", "They remain the same", "They are reduced during exams", "They require an online booking"], 1, { explanation: "Le texte dit « Weekend hours will not change ».", skill: "Repérer un détail" }],
        ["What must students do to use a group study room?", ["Book it at least a day ahead", "Arrive before 2 a.m.", "Bring a card to the second floor", "Limit their group to three people"], 0, { explanation: "« at least 24 hours in advance » = au moins la veille. Le chiffre trois concerne la durée, pas le nombre de personnes.", skill: "Reformulation" }]
      ]
    },
    {
      type: "Email",
      title: "Lab session moved",
      heading: "Subject: Thursday lab session",
      text: "Hi everyone, Thursday's lab session will take place in Room B12 instead of the usual lab, because the ventilation system is being repaired. Please bring your own safety glasses, as the department cannot lend any this week. The quiz originally planned for Thursday will be moved to the following Monday. — Dr. Patel",
      questions: [
        ["Why has the lab session been moved?", ["The professor is unavailable", "Repairs are being made", "There is a quiz on Thursday", "Room B12 is larger"], 1, { explanation: "« because the ventilation system is being repaired ».", skill: "Cause et conséquence" }],
        ["What are students asked to do?", ["Borrow glasses from the department", "Take the quiz on Thursday", "Bring their own safety glasses", "Contact Dr. Patel before Monday"], 2, { explanation: "Le département ne peut pas en prêter : chacun apporte les siennes.", skill: "Repérer une consigne" }]
      ]
    },
    {
      type: "Advertisement",
      title: "Bike repair workshop",
      heading: "Bike Repair Workshop: Free for Students",
      text: "Learn to fix a flat tire, adjust your brakes, and maintain your chain. The workshop runs every Saturday at 10 a.m. behind the sports center. Tools are provided, but participants should bring their own bike. Places are limited to twelve people per session; sign up at the front desk of the sports center.",
      questions: [
        ["What is the main purpose of this notice?", ["To sell new bicycles", "To advertise a practical workshop", "To announce a cycling race", "To recruit sports center staff"], 1, { explanation: "Le texte décrit ce qu’on apprend, quand et comment s’inscrire : c’est la promotion d’un atelier.", skill: "But du document" }],
        ["What should participants bring?", ["Their own tools", "A bicycle", "A registration fee", "A new tire"], 1, { explanation: "« Tools are provided, but participants should bring their own bike ».", skill: "Repérer un détail" }]
      ]
    },
    {
      type: "Schedule",
      title: "Campus shuttle",
      heading: "Campus Shuttle: Winter Schedule",
      text: "Route A (Main Gate to Science Park): every 15 minutes, 7:00 to 19:00. Route B (Main Gate to Residence Halls): every 20 minutes, 7:00 to 23:00. After 23:00, a night shuttle can be requested by phone. Note: Route A does not run on Sundays.",
      questions: [
        ["A student needs to reach the Science Park on Sunday morning. What can be inferred?", ["Route A is the best option", "Route B goes to the Science Park", "Route A cannot be used", "The night shuttle runs all day"], 2, { explanation: "« Route A does not run on Sundays » : la ligne A est exclue.", skill: "Inférence" }],
        ["How can a student travel to the residence halls at midnight?", ["Take Route A", "Take Route B", "Call to request the night shuttle", "Wait until 7:00"], 2, { explanation: "Après 23 h, il faut demander la navette de nuit par téléphone.", skill: "Croiser deux informations" }]
      ]
    },
    {
      type: "Text message",
      title: "Message from Sam",
      heading: "Sam",
      text: "Hey! I can't make it to our project meeting at 4, my shift at the café got extended. Could we meet at 6 instead? If that doesn't work, I can send you my slides tonight and you can add your part tomorrow morning.",
      questions: [
        ["Why does Sam write the message?", ["To cancel the project", "To change the meeting time", "To ask for a job at the café", "To complain about the slides"], 1, { explanation: "Sam propose 6 h au lieu de 4 h.", skill: "But du message" }],
        ["What does Sam offer as an alternative?", ["To work at the café", "To meet tomorrow at 4", "To share the slides tonight", "To present alone"], 2, { explanation: "« I can send you my slides tonight ».", skill: "Repérer une proposition" }]
      ]
    },
    {
      type: "Menu",
      title: "Café specials",
      heading: "Green Café: Weekly Specials",
      text: "Monday: lentil soup ($4). Wednesday: vegetable curry ($6). Friday: grilled fish ($8). All specials come with free bread. Students with a meal card receive a 10% discount on specials, except on Fridays.",
      questions: [
        ["Which special is the cheapest with a meal card?", ["Lentil soup", "Vegetable curry", "Grilled fish", "They all cost the same"], 0, { explanation: "La soupe coûte déjà le moins cher (4 $) et bénéficie de la réduction.", skill: "Comparer des données" }],
        ["What is true about Friday's special?", ["It is free with a meal card", "The meal card discount does not apply", "It does not come with bread", "It is vegetarian"], 1, { explanation: "« except on Fridays » : pas de réduction le vendredi.", skill: "Exception" }]
      ]
    }
  ],

  reading: [
    {
      title: "Mangrove restoration",
      text: "Mangrove forests protect coastlines, store carbon, and provide nurseries for fish. Restoration projects once focused mainly on planting large numbers of seedlings. However, many seedlings died because the original water flow had not been restored. Newer projects first map tides, sediment movement, and former channels. In some locations, reopening a blocked channel allows mangroves to return naturally. This approach can be slower to advertise than a mass planting event, but it often produces a more resilient forest.",
      questions: [
        ["What is the main idea of the passage?", ["Mangroves grow only when planted", "Restoring ecological conditions can matter more than planting numbers", "All channels should be blocked", "Advertising improves forests"], 1, { explanation: "Le texte oppose l’ancienne méthode (planter beaucoup) à la nouvelle (restaurer l’écoulement de l’eau).", skill: "Idée principale" }],
        ["Why did many earlier seedlings die?", ["The water conditions remained unsuitable", "Fish ate them", "The projects were too slow", "Carbon levels were low"], 0, { explanation: "« because the original water flow had not been restored ».", skill: "Détail factuel" }],
        ["Why does the author mention a mass planting event?", ["To contrast a visible approach with a more effective one", "To recommend planting more seedlings", "To describe how channels are mapped", "To criticize fish nurseries"], 0, { explanation: "L’auteur oppose une action spectaculaire à une méthode plus lente mais plus solide.", skill: "Fonction rhétorique" }]
      ]
    },
    {
      title: "Public clocks",
      text: "Before mechanical clocks became common, communities organized daily activity using bells, sunlight, and customary routines. Public clocks did more than display time. They created a shared schedule for markets, work, meetings, and religious services. The earliest devices were not especially accurate, but their public visibility made standardized time increasingly important. Later improvements in accuracy changed scientific observation and navigation, yet the social effect of a common schedule began well before precision became possible.",
      questions: [
        ["What does the passage emphasize?", ["Early clocks were perfectly accurate", "Public clocks helped create shared schedules", "Navigation caused religious services", "Sunlight disappeared from cities"], 1, { explanation: "« They created a shared schedule » est l’idée centrale.", skill: "Idée principale" }],
        ["What can be inferred about precision?", ["Social change began before high precision", "It was never important", "It prevented public use", "It mattered only to markets"], 0, { explanation: "« the social effect ... began well before precision became possible ».", skill: "Inférence" }],
        ["The word \"customary\" in the passage is closest in meaning to", ["traditional", "expensive", "scientific", "religious"], 0, { explanation: "customary = habituel, fondé sur la coutume.", skill: "Vocabulaire en contexte" }]
      ]
    },
    {
      title: "How birds navigate",
      text: "Many migratory birds travel thousands of kilometers and return to the same nesting sites each year. For decades, scientists debated how they navigate. Experiments with caged birds showed that, during migration season, the birds tried to fly in a consistent direction even without seeing the sun or stars. When researchers altered the magnetic field around the cages, the birds changed direction. These results suggest that birds can sense Earth's magnetic field. However, magnetism is probably not the only cue: young birds also seem to learn landmarks, and many species use the position of the sun during the day.",
      questions: [
        ["What is the main idea of the passage?", ["Birds rely on a single navigation method", "Evidence shows birds sense magnetism, among other cues", "Caged birds cannot migrate", "Young birds never learn landmarks"], 1, { explanation: "Le magnétisme est démontré, mais « not the only cue ».", skill: "Idée principale" }],
        ["What happened when the magnetic field was altered?", ["The birds stopped moving", "The birds changed direction", "The birds looked at the stars", "The birds returned to their nests"], 1, { explanation: "« the birds changed direction ».", skill: "Détail factuel" }],
        ["Why does the author mention landmarks?", ["To show that birds use several sources of information", "To prove that magnetism is irrelevant", "To describe the cages", "To explain why birds build nests"], 0, { explanation: "Les repères visuels illustrent que le magnétisme n’est pas le seul indice.", skill: "Fonction rhétorique" }]
      ]
    },
    {
      title: "The rise of paper money",
      text: "For most of history, trade depended on coins made of valuable metals. Coins were heavy, however, and transporting large amounts was risky. In eleventh-century China, merchants began depositing coins with trusted agents in exchange for written receipts. These receipts could be traded, and they gradually functioned as money. The government later took control of the system and issued official notes. The change was significant because the value of paper money depended not on its material but on trust in the institution behind it. When governments printed too many notes, that trust weakened and prices rose.",
      questions: [
        ["What is the passage mainly about?", ["Why metal coins were easy to transport", "How paper money developed from receipts and relied on trust", "Why merchants refused paper notes", "How governments avoided controlling money"], 1, { explanation: "Le texte retrace l’évolution des reçus vers la monnaie papier fondée sur la confiance.", skill: "Idée principale" }],
        ["According to the passage, why were receipts first used?", ["Coins were heavy and risky to carry", "Paper was cheaper than metal", "The government required them", "Prices were rising"], 0, { explanation: "« Coins were heavy ... transporting large amounts was risky ».", skill: "Détail factuel" }],
        ["What can be inferred about printing too many notes?", ["It increased trust in the government", "It could reduce the value of money", "It made coins lighter", "It was requested by merchants"], 1, { explanation: "La confiance baisse et les prix montent : la monnaie perd de la valeur.", skill: "Inférence" }]
      ]
    },
    {
      title: "Life at hydrothermal vents",
      text: "In 1977, scientists exploring the floor of the Pacific Ocean discovered hydrothermal vents, openings where heated, mineral-rich water flows out of the Earth's crust. To their surprise, the vents were surrounded by dense communities of animals, including giant tube worms and clams. Because sunlight does not reach these depths, the ecosystems cannot depend on photosynthesis. Instead, bacteria convert chemicals from the vent water, such as hydrogen sulfide, into energy, a process called chemosynthesis. The discovery changed ideas about where life can exist and has encouraged researchers to search for life on icy moons that may have similar vents.",
      questions: [
        ["What is the main idea of the passage?", ["Vents prove that life exists on other moons", "Vent ecosystems rely on chemical energy instead of sunlight", "Tube worms need sunlight", "Vents are found in every ocean"], 1, { explanation: "Le cœur du texte : la chimiosynthèse remplace la photosynthèse.", skill: "Idée principale" }],
        ["The word \"dense\" in the passage is closest in meaning to", ["crowded", "dark", "hot", "dangerous"], 0, { explanation: "dense communities = des communautés très peuplées.", skill: "Vocabulaire en contexte" }],
        ["Why does the author mention icy moons?", ["To show the discovery's influence on the search for life", "To explain how vents form", "To describe tube worms", "To compare ocean temperatures"], 0, { explanation: "La découverte a élargi les endroits où l’on cherche la vie.", skill: "Fonction rhétorique" }]
      ]
    }
  ],

  listening: {
    short: [
      ["When is the chemistry assignment due?", ["By Friday afternoon.", "In the science building.", "It was quite difficult.", "I studied chemistry."], 0, { explanation: "« When » appelle un moment.", skill: "Question en WH" }],
      ["Could you help me reserve a study room?", ["The room was quiet.", "Sure, what time do you need it?", "I studied yesterday.", "The library has books."], 1, { explanation: "Une demande d’aide appelle une acceptation ou un refus.", skill: "Demande" }],
      ["Why was the lecture moved online?", ["Because the professor is traveling.", "At two o'clock.", "On the course website.", "I moved last year."], 0, { explanation: "« Why » appelle une cause (because).", skill: "Question en WH" }],
      ["Didn't Maya submit the form yesterday?", ["Yes, the form is blue.", "No, she plans to do it today.", "Yesterday was Monday.", "Maya studies biology."], 1, { explanation: "Question négative : on répond sur le fait lui-même.", skill: "Question négative" }],
      ["Would you mind closing the window?", ["Not at all.", "The view is beautiful.", "It closes at six.", "I lost my keys."], 0, { explanation: "« Not at all » = ça ne me dérange pas, j’accepte.", skill: "Formule de politesse" }],
      ["How did the presentation go?", ["It starts at noon.", "Better than I expected.", "In the main hall.", "With three slides."], 1, { explanation: "On demande une impression sur un événement passé.", skill: "Question en WH" }],
      ["Where can I pick up my student card?", ["At the registration desk.", "It costs ten dollars.", "I picked a course.", "Tomorrow is fine."], 0, { explanation: "« Where » appelle un lieu.", skill: "Question en WH" }],
      ["Are you still planning to join the field trip?", ["Yes, unless the weather gets worse.", "The field is large.", "I joined the club.", "Planning takes time."], 0, { explanation: "Réponse oui + condition. Les autres reprennent seulement des mots entendus.", skill: "Éviter les échos" }],
      ["I can't find my calculator anywhere.", ["You can borrow mine.", "It calculates quickly.", "Anywhere you like.", "The exam was long."], 0, { explanation: "Un problème exprimé appelle une solution.", skill: "Réagir à une affirmation" }],
      ["Shouldn't we start writing the report soon?", ["I report to the manager.", "Yes, let's begin this afternoon.", "It was written last year.", "Start the car."], 1, { explanation: "Suggestion indirecte : on accepte en proposant un moment.", skill: "Suggestion" }],
      ["Who's giving the keynote speech tomorrow?", ["In the auditorium.", "A professor from Tokyo.", "It lasts an hour.", "I gave it back."], 1, { explanation: "« Who » appelle une personne.", skill: "Question en WH" }],
      ["Is the cafeteria still serving lunch?", ["Only until one thirty.", "I had a sandwich yesterday.", "The servers wear uniforms.", "It's on the second floor."], 0, { explanation: "Oui/non implicite avec une précision d’horaire.", skill: "Question fermée" }]
    ],
    conversations: [
      {
        title: "Library reservation",
        script: [
          ["Student", "Hi, I reserved a study room for four, but one member cannot come."],
          ["Staff", "That's fine. Rooms for four can still be used by three people. Just keep the confirmation email."],
          ["Student", "Great. Do we need to check in?"],
          ["Staff", "Yes, scan the code near the entrance within fifteen minutes of your start time."]
        ],
        questions: [
          ["Why does the student speak to the staff member?", ["To cancel a class", "To ask about a smaller group using a room", "To report a broken scanner", "To change the reservation time"], 1, { explanation: "Le problème : un membre du groupe ne peut pas venir.", skill: "But de la conversation" }],
          ["What must the group do?", ["Print an email", "Pay a fee", "Scan a code on time", "Bring four people"], 2, { explanation: "« scan the code ... within fifteen minutes ».", skill: "Prochaine action" }]
        ]
      },
      {
        title: "Course registration",
        script: [
          ["Student", "My economics course disappeared from my schedule this morning."],
          ["Advisor", "The system removed students who had not completed the statistics prerequisite."],
          ["Student", "But I completed it at another college last summer."],
          ["Advisor", "Then send us the transcript today. I can hold your place until Friday."]
        ],
        questions: [
          ["What caused the problem?", ["An unpaid fee", "A missing prerequisite record", "A full class", "A schedule conflict"], 1, { explanation: "Le système ne voyait pas le prérequis de statistiques.", skill: "Cause" }],
          ["What will the student probably do next?", ["Change majors", "Wait until next term", "Send a transcript", "Retake statistics"], 2, { explanation: "« send us the transcript today ».", skill: "Prochaine action" }]
        ]
      },
      {
        title: "Equipment return",
        script: [
          ["Student", "I need to return this camera, but the media desk closes before my lab ends."],
          ["Staff", "You can use the secure return box beside the west entrance."],
          ["Student", "Will it count as returned today?"],
          ["Staff", "Yes, as long as you scan your card before midnight."]
        ],
        questions: [
          ["What problem does the student have?", ["The camera is broken", "The desk closes too early", "The card is missing", "The lab was cancelled"], 1, { explanation: "Le comptoir ferme avant la fin de son TP.", skill: "Problème" }],
          ["How can the student avoid a late return?", ["Email the instructor", "Return it tomorrow", "Use the secure box and scan a card", "Leave it in the lab"], 2, { explanation: "Boîte sécurisée + carte scannée avant minuit.", skill: "Solution" }]
        ]
      }
    ],
    announcements: [
      {
        title: "Shuttle change",
        text: "Attention students. Beginning Monday, the north-campus shuttle will leave every thirty minutes instead of every twenty minutes because of road construction. The first departure remains at seven thirty. Students with eight o'clock classes should use the stop beside the recreation center.",
        questions: [
          ["What is changing?", ["The first departure", "The frequency of the shuttle", "The ticket price", "The final stop"], 1, { explanation: "Toutes les 30 minutes au lieu de 20.", skill: "Changement annoncé" }],
          ["Who receives specific advice?", ["Students with early classes", "Shuttle drivers", "Recreation staff", "New employees"], 0, { explanation: "« Students with eight o'clock classes ».", skill: "Public visé" }]
        ]
      },
      {
        title: "Library workshop",
        text: "The library's citation workshop scheduled for Wednesday has moved from Room 204 to the computer lab on the first floor. The starting time remains four p.m. Participants should bring a laptop or borrow one at the service desk before three forty-five.",
        questions: [
          ["What has changed?", ["The date", "The instructor", "The room", "The topic"], 2, { explanation: "De la salle 204 au labo informatique.", skill: "Changement annoncé" }],
          ["What should participants do before 3:45?", ["Submit an assignment", "Borrow a laptop if needed", "Register online", "Meet the instructor"], 1, { explanation: "« borrow one at the service desk before three forty-five ».", skill: "Consigne" }]
        ]
      },
      {
        title: "Fire drill",
        text: "Good morning. A fire drill will take place in the Hamilton Building tomorrow at ten fifteen. When the alarm sounds, leave by the nearest stairway. Do not use the elevators. Gather in the parking lot across the street, where instructors will take attendance. Classes will resume after the all-clear signal, at about ten forty.",
        questions: [
          ["What is the purpose of the announcement?", ["To cancel classes", "To inform people about a planned drill", "To report a real fire", "To announce new elevators"], 1, { explanation: "Il s’agit d’un exercice prévu (« will take place »).", skill: "But de l’annonce" }],
          ["Where should people gather?", ["In the stairway", "In the parking lot across the street", "Near the elevators", "In their classroom"], 1, { explanation: "« Gather in the parking lot across the street ».", skill: "Détail" }]
        ]
      }
    ],
    talks: [
      {
        title: "Urban heat islands",
        text: "Cities are often warmer than nearby rural areas, a pattern known as the urban heat island effect. Dark roofs and pavement absorb solar energy during the day and release it slowly at night. Buildings can also block airflow, while vehicles and air conditioners add waste heat. Researchers compare temperatures across neighborhoods to identify where residents face the greatest risk during heat waves. Trees help by providing shade and releasing water vapor, but their effect depends on species, soil, and maintenance. Reflective roofs can lower surface temperatures quickly, although they do not replace wider planning. The key point is that cities need several coordinated measures rather than a single universal solution.",
        questions: [
          ["What is the talk mainly about?", ["Why rural areas attract residents", "Causes of and responses to urban heat islands", "How air conditioners are manufactured", "Why all trees cool cities equally"], 1, { explanation: "Causes (toits sombres, chaleur perdue) puis solutions.", skill: "Idée principale" }],
          ["Why does the speaker mention reflective roofs?", ["As one useful but incomplete measure", "To criticize city architecture", "As the most expensive option", "To explain rural temperatures"], 0, { explanation: "« although they do not replace wider planning ».", skill: "Fonction d’un exemple" }],
          ["What can be inferred about tree planting?", ["It always produces the same result", "It requires attention to local conditions", "It works only at night", "It eliminates waste heat"], 1, { explanation: "L’effet dépend de l’espèce, du sol et de l’entretien.", skill: "Inférence" }]
        ]
      },
      {
        title: "Memory retrieval",
        text: "Students often assume that rereading is the best way to remember information. Yet research on retrieval practice suggests that trying to recall an idea can strengthen memory more effectively than simply seeing it again. In one common experiment, learners study a short text. One group rereads it, while another closes the text and writes what they remember. The second group may feel less confident immediately, but often remembers more a week later. Feedback is important because it corrects errors before they become stable. Retrieval practice is not a magic technique; learners still need clear explanations and spaced review. Its value lies in making memory active and revealing what a student does not yet know.",
        questions: [
          ["What is the main idea?", ["Rereading should be avoided entirely", "Active recall can improve long-term memory", "Confidence accurately predicts memory", "Feedback reduces learning"], 1, { explanation: "Se rappeler activement renforce la mémoire.", skill: "Idée principale" }],
          ["Why might the retrieval group feel less confident?", ["The task exposes gaps in memory", "They receive no text at all", "They study for less time", "The experiment is longer"], 0, { explanation: "L’effort de rappel révèle ce qu’on ne sait pas encore.", skill: "Inférence" }],
          ["What role does feedback play?", ["It replaces review", "It corrects mistakes", "It increases confidence only", "It shortens the text"], 1, { explanation: "« it corrects errors before they become stable ».", skill: "Détail" }]
        ]
      },
      {
        title: "The placebo effect",
        text: "In medical research, a placebo is a treatment with no active ingredient, such as a sugar pill. Surprisingly, patients who receive placebos sometimes report real improvements, especially for symptoms like pain or fatigue. This is called the placebo effect. Researchers believe expectations play a central role: when patients expect to feel better, the brain may release chemicals that reduce pain. Because of this effect, new drugs are tested against placebos rather than against no treatment at all. If a drug performs only as well as the placebo, scientists conclude that its benefits come from expectations, not from the drug itself.",
        questions: [
          ["What is the talk mainly about?", ["How sugar pills are manufactured", "What the placebo effect is and why it matters in drug testing", "Why patients dislike medical research", "How to cure fatigue"], 1, { explanation: "Définition de l’effet placebo puis conséquence pour les essais.", skill: "Idée principale" }],
          ["Why are new drugs compared with placebos?", ["Placebos are cheaper", "To separate the drug's effect from expectations", "Patients prefer pills", "To reduce pain faster"], 1, { explanation: "Il faut isoler l’effet réel du médicament.", skill: "Raisonnement" }],
          ["What can be inferred about a drug that performs only as well as a placebo?", ["It has strong chemical benefits", "Its active ingredient adds little", "It should replace placebos", "It cures fatigue"], 1, { explanation: "Le bénéfice vient des attentes, pas du principe actif.", skill: "Inférence" }]
        ]
      }
    ]
  },

  writing: {
    build: [
      { prompt: "Did you enjoy the guest lecture yesterday?", starter: "Yes,", tiles: ["I found", "the part about", "climate policy", "especially", "interesting"], answer: "Yes, I found the part about climate policy especially interesting.", analysis: { structure: "find + complément + adjectif", focus: "L’adverbe especially se place juste devant l’adjectif qu’il renforce." } },
      { prompt: "Why weren't you at the study group?", starter: "", tiles: ["I had to", "finish", "my lab report", "before", "the deadline"], answer: "I had to finish my lab report before the deadline.", analysis: { structure: "had to + base verbale + complément de temps", focus: "Have to au prétérit exprime une obligation passée." } },
      { prompt: "Do you know when the library closes tonight?", starter: "I'm not sure,", tiles: ["but", "I think", "it stays", "open", "until midnight"], answer: "I'm not sure, but I think it stays open until midnight.", analysis: { structure: "Connecteur + proposition affirmative", focus: "Après I think, on garde l’ordre sujet + verbe (pas d’inversion)." } },
      { prompt: "Can you tell me where the registration office is?", starter: "", tiles: ["It is", "located", "next to", "the main", "cafeteria"], answer: "It is located next to the main cafeteria.", analysis: { structure: "Sujet + be + participe passé + lieu", focus: "be located next to = se trouver à côté de." } },
      { prompt: "What did the professor say about the exam?", starter: "She asked", tiles: ["whether", "we had", "reviewed", "the last", "two chapters"], answer: "She asked whether we had reviewed the last two chapters.", analysis: { structure: "Question indirecte", focus: "whether + sujet + verbe, sans inversion ; plus-que-parfait par concordance des temps." } },
      { prompt: "Have you decided which course to take next term?", starter: "Not yet,", tiles: ["I am", "still", "comparing", "the two", "options"], answer: "Not yet, I am still comparing the two options.", analysis: { structure: "Présent continu", focus: "still se place entre l’auxiliaire be et le verbe en -ing." } },
      { prompt: "How was your internship this summer?", starter: "It was great", tiles: ["because", "I learned", "how to", "analyze", "real data"], answer: "It was great because I learned how to analyze real data.", analysis: { structure: "Proposition principale + because + cause", focus: "how to + base verbale = comment faire quelque chose." } },
      { prompt: "Could you send me the notes from today's class?", starter: "Sure,", tiles: ["I will", "email them", "to you", "as soon as", "I get home"], answer: "Sure, I will email them to you as soon as I get home.", analysis: { structure: "Futur + subordonnée de temps", focus: "Après as soon as, on utilise le présent même pour parler du futur." } }
    ],
    emails: [
      { to: "Customer Service", context: "You ordered headphones from an online store, but they arrived damaged.", tasks: ["Explain what is wrong", "State when the order arrived", "Request a replacement or refund"] },
      { to: "Academic Advisor", context: "A required course is full, but you need it to graduate this term.", tasks: ["Explain your situation", "Describe the steps you already took", "Request permission to join the course"] },
      { to: "Housing Office", context: "Your residence hall has had no hot water for two days.", tasks: ["Describe the problem", "Explain how residents are affected", "Ask when it will be repaired"] },
      { to: "Course Professor", context: "You cannot attend a scheduled group presentation because of a medical appointment.", tasks: ["Explain the conflict", "Propose an alternative", "Ask what documentation is needed"] },
      { to: "Student Club President", context: "You would like to join a photography club, but its meetings conflict with your work schedule.", tasks: ["Introduce yourself", "Explain the scheduling problem", "Suggest a way you could still take part"] }
    ],
    discussions: [
      {
        prompt: "This week we're discussing community engagement. Some universities require every student to complete a set number of community service hours before graduating. Should universities make community service mandatory? Why or why not?",
        students: [
          ["Claire", "Yes. Students gain real-world skills and learn about their local community. Without a requirement, many would never try it."],
          ["Paul", "I disagree. Volunteering should be a personal choice. If it's mandatory, students may just do the minimum and gain very little."]
        ]
      },
      {
        prompt: "Many professors now record their lectures and post them online. Should lectures be recorded and made available to all students?",
        students: [
          ["Andrew", "Definitely. Recordings help students review difficult points and support those who are sick or work part-time."],
          ["Kelly", "Recordings are useful, but they may encourage students to skip class, and in-person discussion is where real learning happens."]
        ]
      },
      {
        prompt: "Cities and campuses are trying to reduce traffic. Should universities limit the number of private cars allowed on campus?",
        students: [
          ["Lena", "Yes. Fewer cars mean safer, quieter campuses and less pollution. Universities can invest in shuttles instead."],
          ["Omar", "That's unfair to students who live far away or have family responsibilities. Public transport isn't always reliable."]
        ]
      },
      {
        prompt: "Some educators believe that students learn more from group projects than from individual assignments. Which do you think is more valuable, and why?",
        students: [
          ["Mei", "Group projects teach teamwork and communication, which employers value highly."],
          ["Daniel", "Individual assignments are fairer. In groups, one or two people often end up doing most of the work."]
        ]
      }
    ]
  },

  speaking: {
    repeat: [
      "The student center closes at eight tonight.",
      "Please submit the laboratory report before Friday afternoon.",
      "The museum offers free admission to university students.",
      "Our discussion group will meet in the library after class.",
      "The professor posted the revised schedule on the course website.",
      "You can collect your equipment from the service desk tomorrow.",
      "Researchers compared the results from three different regions.",
      "The workshop has been moved to a larger room on the second floor."
    ],
    interviews: [
      { topic: "Campus services", questions: ["Which campus service is most useful to students?", "Describe a time when you used this service.", "What improvement would you suggest?", "Why would that change benefit students?"] },
      { topic: "Learning habits", questions: ["Where do you study most effectively?", "What usually distracts you while studying?", "Describe one strategy that helps you focus.", "Would this strategy work for every student? Why or why not?"] },
      { topic: "Technology", questions: ["What digital tool do you use for learning?", "How does it help you?", "What is one disadvantage of this tool?", "How should universities guide students in using it?"] }
    ]
  }
};
