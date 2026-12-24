// Each handoff supplies the next parcel and a clue to its destination.
window.PostVoices = (() => {
  const milo = {
    start: [
      "First stop, the red mailbox!",
      "Let's get this festival rolling."
    ],
    pickup: [
      "A tin of cinnamon for Baker Bear!",
      "Follow the gold trail to the bakery."
    ],
    bike: [
      "My wheels! Hold Shift to pedal.",
      "Ring twice for fresh bread!"
    ],
    dock: [
      "All aboard for Songbird Isle!",
      "Keep those letters dry."
    ],
    returnTrip: [
      "Back to the market!",
      "Just one more stamp to go."
    ],
    town: [
      "First parcel on board!",
      "Follow the gold trail to Baker Bear."
    ],
    shell: [
      "Twelve shells!",
      "A whole pocketful of ocean."
    ]
  }

  const bear = {
    name: "Baker Bear",
    place: "Bakery",
    item: "Cinnamon tin",
    hint: "Look for the striped awning.",
    before: [
      "There's a tin waiting at the post.",
      "My buns need a pinch of spice!"
    ],
    delivery: [
      "Cinnamon! Just in time for the buns.",
      "Take this warm batch to Cat Fisher."
    ],
    after: [
      "One bun for the road, Milo?",
      "Mind the crumbs in your bag!"
    ],
    festival: "The first bun is yours!"
  }

  const cat = {
    name: "Cat Fisher",
    place: "Harbor",
    item: "Cinnamon buns",
    hint: "Find the ferry pier.",
    before: [
      "Smell that sea breeze?",
      "I wish it smelled more like buns."
    ],
    delivery: [
      "Warm buns for my hungry crew!",
      "Bring these sea peas to Rabbit."
    ],
    after: [
      "The little ferry goes to the stage.",
      "Look for its golden pennant."
    ],
    festival: "Even the gulls are dancing!"
  }

  const rabbit = {
    name: "Rabbit Gardener",
    place: "Garden",
    item: "Sea peas",
    hint: "Head for the flower beds.",
    before: [
      "I'm planting a seaside patch.",
      "All I need now are seeds."
    ],
    delivery: [
      "Sea peas! They'll climb the fence.",
      "Take these blooms to the keeper."
    ],
    after: [
      "Come back in spring.",
      "We'll have peas up to our ears!"
    ],
    festival: "A daisy for your cap!"
  }

  const penguin = {
    name: "Penguin Keeper",
    place: "Lighthouse",
    item: "Sunflowers",
    hint: "Look for the red stripes.",
    before: [
      "A hundred steps to the lantern.",
      "It's lonely up there."
    ],
    delivery: [
      "Sunshine for my window!",
      "Ferry this horn to Frog at the stage."
    ],
    after: [
      "The ferry leaves from the harbor.",
      "I'll wave from the lantern room."
    ],
    festival: "I can see our lights from miles away!"
  }

  const frog = {
    name: "Frog Musician",
    place: "Music Stage",
    item: "Brass horn",
    hint: "Board the harbor ferry.",
    before: [
      "I've got a stage and an audience.",
      "Now where's my horn?"
    ],
    delivery: [
      "My horn! Let the show begin!",
      "Ferry the festival flag to Market."
    ],
    after: [
      "I'll follow in the next boat.",
      "Save a dance for me!"
    ],
    festival: "Three cheers for our post fox!"
  }

  const market = {
    name: "Festival",
    place: "Market Square",
    item: "Festival flag",
    hint: "Return to the market stall.",
    before: [
      "We're waiting for the flag.",
      "Frog has it on Songbird Isle."
    ],
    delivery: [
      "The flag is flying!",
      "Everyone made it to the square."
    ],
    after: [
      "Six parcels signed and sealed.",
      "See you next summer!"
    ],
    festival: "Happy Harbor Day!"
  }

  const quests = [
    bear,
    cat,
    rabbit,
    penguin,
    frog,
    market
  ]

  const festival = [
    "Harbor Day!",
    "Special delivery complete",
    "Six stamps for Milo",
    "The whole town says thanks!"
  ]

  // Dialogue is selected from quest progress so visits out of order are safe.
  function visit(index, current, carrying) {
    const friend = quests[index]
    let lines = friend.before
    if (index < current) lines = friend.after
    if (index === current && carrying) lines = friend.delivery
    return {
      name: friend.name,
      lines
    }
  }

  function say(key) {
    return {
      name: "Milo",
      lines: milo[key]
    }
  }

  function tip(index, carrying) {
    if (!carrying) return "Pick up mail at the Post Office"
    const task = quests[index]
    if (!task) return festival[1]
    return task.item + " • " + task.hint
  }

  function cheers() {
    return quests.map(friend => friend.festival)
  }

  return {
    quests,
    festival,
    visit,
    say,
    tip,
    cheers
  }
})()
