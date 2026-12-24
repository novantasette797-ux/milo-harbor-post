window.PostVoices = (() => {
  const milo = {
    ready: [
      "The morning mail is in!",
      "Pick up the bundle by the blue door."
    ],
    loaded: [
      "First parcel on board!",
      "Follow the gold trail to Baker Bear."
    ],
    bike: [
      "Two wheels and a shiny little bell!",
      "Hold Shift to pedal faster."
    ],
    shell: [
      "Another treasure from the tide.",
      "It sounds just like Songbird Bay."
    ],
    collection: [
      "Twelve shells, twelve different stripes!",
      "Just enough for a festival necklace."
    ],
    sailing: [
      "All aboard the Merry Minnow!",
      "Next stop, the island stage."
    ],
    homeward: [
      "Cast off for the mainland!",
      "I can see the harbor flags already."
    ],
    walking: [
      "A sea breeze and an open road.",
      "Let's see who needs the post today."
    ],
    wrong: [
      "Let me check the address.",
      "The next stop is marked in gold."
    ],
    shore: [
      "My paws aren't made for paddling.",
      "The ferry leaves from the long pier."
    ],
    ending: [
      "That's the last invitation!",
      "Meet everyone at the market."
    ]
  }

  const stops = [
    {
      name: "Baker Bear",
      quest: "Baker Bear",
      place: "Bakery",
      kind: "bear",
      gift: "A parcel of cinnamon",
      hello: [
        "Smell those buns, Milo?",
        "There's one ingredient missing."
      ],
      thanks: [
        "Cinnamon! Now they're festival buns.",
        "Take the next parcel to Cat Fisher."
      ],
      later: [
        "The buns are cooling on the sill.",
        "I saved the biggest one for you."
      ],
      cheer: "Warm buns for the whole bay!"
    },
    {
      name: "Cat Fisher",
      quest: "Cat Fisher",
      place: "Harbor",
      kind: "cat",
      gift: "A spool of golden thread",
      hello: [
        "Ahoy, Milo! Mind the ropes.",
        "Is that my golden thread?"
      ],
      thanks: [
        "Just right for sewing our flags!",
        "Rabbit's waiting in the garden."
      ],
      later: [
        "One more stitch and up they go.",
        "Watch the flags catch the wind!"
      ],
      cheer: "Three cheers for the flag crew!"
    },
    {
      name: "Rabbit Gardener",
      quest: "Rabbit Gardener",
      place: "Garden",
      kind: "rabbit",
      gift: "A roll of sky blue ribbon",
      hello: [
        "A bouquet for every table!",
        "Now to tie them all together."
      ],
      thanks: [
        "Ribbon as blue as the bay!",
        "Penguin needs you at the lighthouse."
      ],
      later: [
        "The bees did half the work.",
        "They'll get a thank-you bouquet too."
      ],
      cheer: "Daisies for your cap, Milo!"
    },
    {
      name: "Penguin Keeper",
      quest: "Penguin Keeper",
      place: "Lighthouse",
      kind: "penguin",
      gift: "A box of lantern glass",
      hello: [
        "Welcome up to the point!",
        "See the island over there?"
      ],
      thanks: [
        "Our lantern will shine for miles!",
        "Ride the ferry to Frog Musician."
      ],
      later: [
        "Look for the red ferry roof.",
        "Cat can show you the way."
      ],
      cheer: "Let the lights shine!"
    },
    {
      name: "Frog Musician",
      quest: "Frog Musician",
      place: "Music Stage",
      kind: "frog",
      gift: "A silver tuning fork",
      hello: [
        "You made it across the bay!",
        "Ready for our sound check?"
      ],
      thanks: [
        "A perfect pitch! I'll bring the band.",
        "Ferry back to the Market for the party!"
      ],
      later: [
        "Our instruments are all packed.",
        "See you by the market stalls!"
      ],
      cheer: "One, two, three, hop!"
    },
    {
      name: "Harbor Day",
      quest: "Market Festival",
      place: "Market",
      kind: "party",
      gift: "The final stamp",
      hello: [
        "The tables are set.",
        "Bring the postbag to the market!"
      ],
      thanks: [
        "Every friend is here at last.",
        "Happy Harbor Day, Milo!"
      ],
      later: [
        "The flags are flying.",
        "The whole bay is celebrating!"
      ],
      cheer: "To our favorite fox!"
    }
  ]

  const festival = {
    banner: "HARBOR DAY FESTIVAL",
    welcome: "Everyone made it!",
    toasts: stops.map(stop => stop.cheer),
    farewell: "See you on the morning round!"
  }

  function speak(name, lines) {
    return { name, lines }
  }

  function fox(key) {
    return speak("Milo", milo[key])
  }

  function visit(index, moment = "hello") {
    const host = stops[index]
    return speak(host.name, host[moment])
  }

  function address(index) {
    const host = stops[index]
    return host.name + " • " + host.place
  }

  function receipt(index) {
    return visit(index, "thanks")
  }

  function greeting(index, completed) {
    return visit(index, completed > index ? "later" : "hello")
  }

  return {
    milo,
    stops,
    festival,
    fox,
    visit,
    greeting,
    receipt,
    address
  }
})()
