// PARALLAX: Triangulate 30 Worlds — world data.
// Six star systems, thirty destinations, six hidden worlds that appear only
// when the player triangulates their signals from two different vantages.
// Every destination carries 2–3 investigable sites; every site writes one
// numbered entry of the 48-entry discovery log that tells one story.

export const SYSTEMS = [
  { id: 'helix',    name: 'The Helix Reach',    tint: '#5ee1ff', par: 14, blurb: 'Survey lanes, relay traffic, and one signal that should not exist.' },
  { id: 'cinder',   name: 'The Cinder Expanse', tint: '#ffb35e', par: 16, blurb: 'Volcanic worlds and a broken ring of stone around a dead star.' },
  { id: 'meridian', name: 'The Silent Meridian', tint: '#c99aff', par: 16, blurb: 'No traffic. No beacons. Something erased this sky on purpose.' },
  { id: 'verdant',  name: 'The Verdant Drift',  tint: '#7dff9a', par: 15, blurb: 'A green river of spores and canopy worlds that breathe in chorus.' },
  { id: 'choir',    name: 'The Frozen Choir',   tint: '#aee6ff', par: 15, blurb: 'Ice worlds that ring like bells when the signal passes through them.' },
  { id: 'deep',     name: 'The Ember Deep',     tint: '#ff7d9c', par: 18, blurb: 'The last red dark, where the Cartographer hid the final gate.' },
];

// Node kinds: relay (free refuel + upgrades), world (landable), station
// (paid refuel), hazard (costly lanes, rare finds), survey (observation
// point), hidden (revealed by triangulation). Map space: 1400 x 780.
export const NODES = [
  // ---- I. The Helix Reach ----
  { id: 'relay-zero', system: 'helix', kind: 'relay', name: 'Relay Zero', x: 90, y: 330, r: 17, hue: '#ffd76e', style: 'relay',
    tag: 'Refuel · Upgrades', desc: 'The last lit relay on the chart. Fuel, parts, and a dockmaster who has heard the signal too.',
    sites: [
      { id: 'dock', name: 'Fuel Dock', kind: 'service', desc: 'Top up the Wayfarer. Refuelling is free at a relay.' },
      { id: 'workshop', name: 'Upgrade Workshop', kind: 'service', desc: 'Spend Research and Alloy on ship systems.' },
      { id: 'listening-post', name: 'Dockmaster’s Listening Post', kind: 'find', research: 10,
        log: { no: '001', title: 'The Impossible Signal', text: 'Relay Zero’s array hears a repeating pulse from empty space — a bearing with no star behind it. The dockmaster has logged it for eleven years. Nobody came to look. We will.' } },
    ] },
  { id: 'keplers-wake', system: 'helix', kind: 'world', name: 'Kepler’s Wake', x: 180, y: 190, r: 16, hue: '#9fd8ff', style: 'ice',
    tag: 'Ice world · Observation point', desc: 'A frozen ocean world trailing a comet-bright wake of ice crystals. A fine place to take a bearing.',
    sites: [
      { id: 'ice-shelf', name: 'Ice Shelf Deposits', kind: 'find', fuel: 3, research: 8,
        log: { no: '005', title: 'Water Older Than the Chart', text: 'The ice here is older than Relay Zero’s oldest star map. Someone surveyed this system long before us — and left it blank.' } },
      { id: 'wake-buoy', name: 'Wake Buoy K-3', kind: 'find', alloy: 2, research: 6,
        log: { no: '006', title: 'A Buoy With No Owner', text: 'The buoy still blinks in a survey code retired a century ago. Its last entry is a single word: UNWRITTEN.' } },
    ] },
  { id: 'listener-ix', system: 'helix', kind: 'station', name: 'Listener IX', x: 230, y: 360, r: 15, hue: '#b7c9ff', style: 'station',
    tag: 'Derelict antenna · Observation point', desc: 'A nine-dish listening array, abandoned mid-sentence. Its dishes still track something.',
    sites: [
      { id: 'dish-array', name: 'The Nine Dishes', kind: 'find', research: 14, artifact: true,
        log: { no: '007', title: 'It Was Listening Back', text: 'Listener IX was not abandoned. Its crew log ends mid-word, and every dish points at the same empty patch of sky — the source of the impossible signal.' } },
      { id: 'crew-quarters', name: 'Crew Quarters', kind: 'find', alloy: 3,
        log: { no: '008', title: 'Nine Empty Chairs', text: 'Nine bunks, nine mugs, nine charts — each chart carefully blank where a world should be. They were erased by hand.' } },
    ] },
  { id: 'vela-shallows', system: 'helix', kind: 'world', name: 'Vela Shallows', x: 300, y: 120, r: 14, hue: '#7fe7d8', style: 'ocean',
    tag: 'Shallow seas · Fuel cache', desc: 'Warm shallows over a drowned survey grid. Fuel seeps up through the old pipes.',
    sites: [
      { id: 'survey-grid', name: 'Drowned Survey Grid', kind: 'find', research: 12,
        log: { no: '009', title: 'A Grid Under Water', text: 'The grid is a surveyor’s lattice, sunk on purpose. Its corner markers triangulate a point in empty sky — the same point the signal comes from.' } },
      { id: 'fuel-seep', name: 'Fuel Seep', kind: 'find', fuel: 4,
        log: { no: '010', title: 'The Sea Gives Fuel', text: 'Refined fuel, still rising from sealed tanks below the shallows. Someone stocked this route for a crew that never came. Until us.' } },
    ] },
  { id: 'drift-buoy', system: 'helix', kind: 'survey', name: 'Drift Buoy K-3', x: 120, y: 110, r: 9, hue: '#7fe7c4', style: 'buoy',
    tag: 'Survey point', desc: 'A drifting survey buoy. A third vantage for stubborn signals.',
    sites: [
      { id: 'buoy-cache', name: 'Buoy Cache', kind: 'find', fuel: 2,
        log: { no: '011', title: 'Spare Fuel, No Note', text: 'Someone left fuel here for whoever followed the signal. A courtesy — or a warning that we would need it.' } },
    ] },
  { id: 'orpheus', system: 'helix', kind: 'hidden', name: 'Orpheus', x: 300, y: 250, r: 20, hue: '#ffe28a', style: 'ringed', hidden: true,
    tag: 'Hidden ringed planet', desc: 'A ringed giant with an artificial beacon under its rings. It was never missing. It was hidden.',
    sites: [
      { id: 'ring-beacon', name: 'Beacon Beneath the Rings', kind: 'find', research: 40, fuel: 5, artifact: true,
        log: { no: '002', title: 'Beneath the Rings', text: 'The beacon is older than every chart we carry, and it pulses in the same rhythm as Relay Zero’s impossible signal. Orpheus was not lost. It was struck from the atlas — deliberately.' } },
      { id: 'ring-ice', name: 'Ring Ice Harvest', kind: 'find', fuel: 4, alloy: 2,
        log: { no: '012', title: 'Clean Ice, Old Scars', text: 'Mining cuts in the ring ice, centuries old, then abandoned mid-shift. Whoever hid Orpheus left in a hurry.' } },
    ] },

  // ---- II. The Cinder Expanse ----
  { id: 'emberfall', system: 'cinder', kind: 'world', name: 'Emberfall', x: 430, y: 200, r: 16, hue: '#ff9d6e', style: 'volcanic', volcanic: true,
    tag: 'Volcanic world · Observation point', desc: 'Minerals glitter under volcanic fields. Landing burns fuel without thermal plating.',
    sites: [
      { id: 'slag-fields', name: 'Slag Fields', kind: 'find', alloy: 5, research: 10,
        log: { no: '013', title: 'Glass Rain', text: 'Emberfall’s volcanoes rain black glass. Under it: refined alloy ingots, stacked neatly, stamped with a cartographer’s seal.' } },
      { id: 'ash-observatory', name: 'Ash Observatory', kind: 'find', research: 16, artifact: true,
        log: { no: '014', title: 'The Observatory That Faced Away', text: 'Every telescope here points away from the same patch of sky — as if the astronomers were ordered not to look. The signal comes from exactly there.' } },
    ] },
  { id: 'broken-crown', system: 'cinder', kind: 'hazard', name: 'The Broken Crown', x: 540, y: 110, r: 17, hue: '#ffb35e', style: 'shattered', hazardFuel: 2,
    tag: 'Asteroid field · Rare alloy', desc: 'A shattered ring world. Crossing costs extra fuel; the debris hides rare alloy.',
    sites: [
      { id: 'crown-debris', name: 'Crown Debris Field', kind: 'find', alloy: 6, research: 8,
        log: { no: '015', title: 'A World, Broken on Purpose', text: 'The Crown was not shattered by impact. The fracture lines are machined. Someone broke a world to make a wall.' } },
      { id: 'pilgrim-wreck', name: 'Pilgrim Wreck', kind: 'find', alloy: 3, research: 12,
        log: { no: '016', title: 'The Pilgrims Knew', text: 'The wreck’s pilgrims were fleeing toward the hidden signal, not away from it. Their charts show a garden world the atlas denies.' } },
    ] },
  { id: 'ashlight', system: 'cinder', kind: 'station', name: 'Ashlight Station', x: 610, y: 280, r: 15, hue: '#ffd0a0', style: 'station',
    tag: 'Derelict station · Observation point', desc: 'A station that still broadcasts a distress call — recorded two hundred years ago.',
    sites: [
      { id: 'distress-loop', name: 'The Distress Loop', kind: 'find', research: 18, artifact: true,
        log: { no: '017', title: 'Two Hundred Years of Mayday', text: 'The distress call is a recording, set to loop by the last crew before they left — a lighthouse for anyone hunting the hidden worlds. The signal triangulates from here.' } },
      { id: 'station-stores', name: 'Station Stores', kind: 'find', fuel: 4, alloy: 2,
        log: { no: '018', title: 'Stores for the Next Crew', text: 'Fuel and parts, sealed and labelled: FOR WHOEVER READS THE SKY CORRECTLY.' } },
    ] },
  { id: 'cinder-anchorage', system: 'cinder', kind: 'station', name: 'Cinder Anchorage', x: 470, y: 330, r: 13, hue: '#ffcf8a', style: 'station',
    tag: 'Refuel stop', desc: 'An automated anchorage in the ash shadow. Fuel for a price, no questions asked.',
    sites: [
      { id: 'anchorage-dock', name: 'Automated Dock', kind: 'service', desc: 'Refuel for 8 Research.' },
      { id: 'ash-market', name: 'Ash Market Stalls', kind: 'find', alloy: 3, research: 6,
        log: { no: '019', title: 'Stalls Without Merchants', text: 'Market stalls, stocked and shuttered, prices chalked in a dead hand. The last price on the board: ONE TRUE CHART.' } },
    ] },
  { id: 'slag-reef', system: 'cinder', kind: 'survey', name: 'Slag Reef', x: 430, y: 90, r: 9, hue: '#7fe7c4', style: 'buoy',
    tag: 'Survey point', desc: 'A quiet reef of fused slag. A clean vantage over the Expanse.',
    sites: [
      { id: 'reef-cache', name: 'Reef Cache', kind: 'find', alloy: 3,
        log: { no: '020', title: 'A Cartographer’s Cache', text: 'Survey stakes, spare alloy, and a note in a dead language our translator renders as: TRUST THE ANGLES.' } },
    ] },
  { id: 'vesper-6', system: 'cinder', kind: 'hidden', name: 'Vesper-6', x: 640, y: 150, r: 18, hue: '#a8ffd8', style: 'crystal', hidden: true,
    tag: 'Hidden planet · Crystalline life', desc: 'A garden of glass: crystalline organisms that sing when the signal passes.',
    sites: [
      { id: 'glass-garden', name: 'A Garden of Glass', kind: 'find', research: 60, artifact: true,
        log: { no: '003', title: 'A Garden of Glass', text: 'The crystal organisms resonate with the hidden signal — they are receivers, grown or built to listen. Vesper-6 was hidden because it hears everything.' } },
      { id: 'crystal-shore', name: 'Crystal Shore', kind: 'find', alloy: 4, research: 15,
        log: { no: '021', title: 'Shore of Singing Stone', text: 'The shore crystals repeat the signal back, delayed by exactly one heartbeat. A relay made of living stone.' } },
    ] },

  // ---- III. The Silent Meridian ----
  { id: 'nacre', system: 'meridian', kind: 'world', name: 'Nacre', x: 760, y: 200, r: 16, hue: '#9fd0ff', style: 'ocean',
    tag: 'Ocean world · Observation point', desc: 'An ocean world with geometric structures standing in the shallows.',
    sites: [
      { id: 'shallows', name: 'Geometric Shallows', kind: 'find', research: 25, artifact: true,
        log: { no: '022', title: 'Geometry in the Shallows', text: 'The structures are survey markers — enormous, precise, and pointing along the Meridian. They are not ruins. They are punctuation.' } },
      { id: 'tide-vault', name: 'Tide Vault', kind: 'find', alloy: 4, fuel: 3,
        log: { no: '023', title: 'The Tide Vault', text: 'At low tide the vault opens: fuel cells and alloy, stored by the same careful hand that erased the charts.' } },
    ] },
  { id: 'hollow-sun', system: 'meridian', kind: 'station', name: 'Hollow Sun', x: 850, y: 320, r: 17, hue: '#e8b4ff', style: 'star',
    tag: 'Artificial star · Observation point', desc: 'A star with a shell around it. The shell is a machine. The machine is waiting.',
    sites: [
      { id: 'shell-gantry', name: 'Shell Gantry', kind: 'find', research: 30, artifact: true,
        log: { no: '024', title: 'The Star That Was Built', text: 'Hollow Sun is an artificial star — a lighthouse built to be seen from one direction only: from the gate it guards. Its beam is the final signal.' } },
      { id: 'gantry-stores', name: 'Gantry Stores', kind: 'find', fuel: 5, alloy: 3,
        log: { no: '025', title: 'Stores of the Lighthouse Keepers', text: 'The keepers left supplies for the crew that would one day read the sky correctly. That crew, apparently, is us.' } },
    ] },
  { id: 'meridian-toll', system: 'meridian', kind: 'hazard', name: 'The Meridian Toll', x: 800, y: 90, r: 13, hue: '#d8b4ff', style: 'gate', hazardFuel: 1,
    tag: 'Toll gate · Shortcut', desc: 'An ancient toll arch. Passing costs fuel, but it is the short road across the Meridian.',
    sites: [
      { id: 'toll-arch', name: 'The Toll Arch', kind: 'find', research: 14,
        log: { no: '026', title: 'Pay in Angles', text: 'The arch does not want currency. Its inscription, translated, reads: PAY IN ANGLES. Every bearing we carry makes the passage cheaper in spirit, if not in fuel.' } },
      { id: 'toll-vault', name: 'Toll Vault', kind: 'find', alloy: 4,
        log: { no: '027', title: 'What the Toll Collected', text: 'Centuries of tolls: alloy, charts, and one brass key shaped like a triangle. The vault keeper is long gone; the lock remembers us kindly.' } },
    ] },
  { id: 'archivist', system: 'meridian', kind: 'world', name: 'The Archivist', x: 940, y: 150, r: 16, hue: '#ffd76e', style: 'vault',
    tag: 'Ancient record', desc: 'A vault-world holding the record of why the worlds were hidden.',
    sites: [
      { id: 'great-record', name: 'The Great Record', kind: 'find', research: 100, artifact: true,
        log: { no: '004', title: 'The Last Cartographer', text: 'The record names her: the Last Cartographer, who hid the listening worlds from a fleet that hunted by star chart. She erased the atlas to save it — and left the signals so the right crew could draw it again.' } },
      { id: 'vault-annex', name: 'Vault Annex', kind: 'find', alloy: 5, research: 20,
        log: { no: '028', title: 'Tools of the Erasure', text: 'Chart-scrapers, seal stamps, and a decoder key — the Meridian Decoder’s missing half was always here, waiting to be earned.' } },
    ] },
  { id: 'echo-shoal', system: 'meridian', kind: 'survey', name: 'Echo Shoal', x: 730, y: 330, r: 9, hue: '#7fe7c4', style: 'buoy',
    tag: 'Survey point', desc: 'A shoal of dark matter that echoes every signal twice.',
    sites: [
      { id: 'shoal-echo', name: 'The Double Echo', kind: 'find', research: 12,
        log: { no: '029', title: 'Every Signal Twice', text: 'The shoal repeats each signal once, delayed. Two echoes, two bearings — the Meridian itself teaches triangulation.' } },
    ] },
  { id: 'terminus', system: 'meridian', kind: 'hidden', name: 'Terminus', x: 980, y: 280, r: 18, hue: '#ffffff', style: 'gate', hidden: true, needsDecoder: true,
    tag: 'Hidden gate world', desc: 'The gate the Cartographer hid third. It opens for a decoded signal — and points deeper.',
    sites: [
      { id: 'the-gate', name: 'The Terminus Gate', kind: 'find', research: 50, artifact: true,
        log: { no: '030', title: 'The Gate That Points Onward', text: 'Terminus is not the end. Its gate reads our atlas and opens a road the charts never drew — toward green drifts, frozen choirs, and the ember dark beyond.' } },
    ] },

  // ---- IV. The Verdant Drift ----
  { id: 'root-relay', system: 'verdant', kind: 'relay', name: 'Root Relay', x: 110, y: 560, r: 15, hue: '#a8ff9e', style: 'relay',
    tag: 'Refuel · Upgrades', desc: 'A relay grown through with luminous vines. The vines hum when a signal passes.',
    sites: [
      { id: 'root-dock', name: 'Vine Dock', kind: 'service', desc: 'Refuelling is free at a relay.' },
      { id: 'root-workshop', name: 'Root Workshop', kind: 'service', desc: 'Spend Research and Alloy on ship systems.' },
      { id: 'vine-listening', name: 'The Listening Vines', kind: 'find', research: 12,
        log: { no: '031', title: 'The Vines Hear It Too', text: 'The relay’s vines lean toward empty sky in unison, tracking a signal no instrument aboard can hear. The Drift is full of listeners.' } },
    ] },
  { id: 'sylva-prime', system: 'verdant', kind: 'world', name: 'Sylva Prime', x: 220, y: 470, r: 17, hue: '#6effa0', style: 'jungle',
    tag: 'Canopy world · Observation point', desc: 'A world wrapped in one continuous forest. The canopy breathes in slow green waves.',
    sites: [
      { id: 'canopy-observatory', name: 'Canopy Observatory', kind: 'find', research: 20, artifact: true,
        log: { no: '032', title: 'An Observatory Grown, Not Built', text: 'The observatory is a tree trained into a telescope mount over centuries. Its sightline ends at a point of sky the atlas calls empty.' } },
      { id: 'spore-harvest', name: 'Spore Harvest', kind: 'find', fuel: 4, research: 8,
        log: { no: '033', title: 'Fuel From the Forest', text: 'The spores refine into clean fuel in our tanks. The forest provides, as if it was planted for travellers exactly like us.' } },
    ] },
  { id: 'canopy-station', system: 'verdant', kind: 'station', name: 'Canopy Station', x: 320, y: 580, r: 14, hue: '#c8ffb0', style: 'station',
    tag: 'Orbital arboretum · Observation point', desc: 'A station built as a ring of greenhouses. Its crew of gardeners left a century ago.',
    sites: [
      { id: 'arboretum', name: 'The Great Arboretum', kind: 'find', research: 18,
        log: { no: '034', title: 'Gardens That Watch', text: 'Every greenhouse window faces the same empty bearing. The gardeners were not growing food. They were growing receivers.' } },
      { id: 'seed-vault', name: 'Seed Vault', kind: 'find', alloy: 3, fuel: 3,
        log: { no: '035', title: 'Seeds for a Hidden World', text: 'Seed packets labelled in the Cartographer’s hand, addressed to a world that is not on any chart. We carry them onward.' } },
    ] },
  { id: 'spore-reef', system: 'verdant', kind: 'hazard', name: 'The Spore Reef', x: 260, y: 660, r: 15, hue: '#9dffc8', style: 'nebula', hazardFuel: 2,
    tag: 'Spore clouds · Slow lanes', desc: 'Drifting spore clouds clog intakes and slow every lane through the reef.',
    sites: [
      { id: 'reef-heart', name: 'Heart of the Reef', kind: 'find', research: 16, artifact: true,
        log: { no: '036', title: 'The Reef Remembers Ships', text: 'Spore fossils of hulls that passed centuries ago, preserved mid-voyage. One hull bears the Cartographer’s seal — she came this way, hiding worlds as she went.' } },
      { id: 'spore-cache', name: 'Spore Cache', kind: 'find', fuel: 5,
        log: { no: '037', title: 'A Cache in the Clouds', text: 'Fuel drums nested in the spores like eggs. The reef keeps what the Cartographer left for us.' } },
    ] },
  { id: 'pollen-buoy', system: 'verdant', kind: 'survey', name: 'Pollen Buoy', x: 130, y: 660, r: 9, hue: '#7fe7c4', style: 'buoy',
    tag: 'Survey point', desc: 'A buoy dusted gold with pollen. Its optics are still clean.',
    sites: [
      { id: 'pollen-cache', name: 'Pollen Cache', kind: 'find', alloy: 2, research: 8,
        log: { no: '038', title: 'Gold Dust, Clear Optics', text: 'The buoy’s last recorded bearing matches ours to the arc-second. The Cartographer’s instruments never lied.' } },
    ] },
  { id: 'chloris', system: 'verdant', kind: 'hidden', name: 'Chloris', x: 360, y: 480, r: 19, hue: '#b8ffd0', style: 'jungle', hidden: true,
    tag: 'Hidden living world', desc: 'A world that is one organism, listening with a billion leaves.',
    sites: [
      { id: 'world-tree', name: 'The World-Tree', kind: 'find', research: 70, artifact: true,
        log: { no: '039', title: 'The World That Listens', text: 'Chloris is a single organism the size of a planet, and every leaf is an ear. The Cartographer hid it because a world that hears everything must never be found by the fleet that hunted by chart.' } },
      { id: 'root-heart', name: 'Root Heart', kind: 'find', fuel: 6, alloy: 3,
        log: { no: '040', title: 'The Root Heart Provides', text: 'At the root heart, sap runs like fuel and the ground itself offers alloy. Chloris knows why we came. It approves.' } },
    ] },

  // ---- V. The Frozen Choir ----
  { id: 'aurora-relay', system: 'choir', kind: 'relay', name: 'Aurora Relay', x: 470, y: 560, r: 15, hue: '#b8f0ff', style: 'relay',
    tag: 'Refuel · Upgrades', desc: 'A relay beneath permanent auroras. Its lights keep time with a distant bell.',
    sites: [
      { id: 'aurora-dock', name: 'Aurora Dock', kind: 'service', desc: 'Refuelling is free at a relay.' },
      { id: 'aurora-workshop', name: 'Aurora Workshop', kind: 'service', desc: 'Spend Research and Alloy on ship systems.' },
      { id: 'bell-log', name: 'The Bell Log', kind: 'find', research: 12,
        log: { no: '041', title: 'A Bell in the Logbook', text: 'The relay log records a bell tone arriving with the aurora, once a year, from a bearing with no star. The keepers wrote it down for ninety years.' } },
    ] },
  { id: 'cryo-cathedral', system: 'choir', kind: 'world', name: 'Cryo Cathedral', x: 580, y: 470, r: 17, hue: '#d8f4ff', style: 'ice',
    tag: 'Ice world · Observation point', desc: 'Cathedral spires of blue ice that hum when the wind — or a signal — moves through them.',
    sites: [
      { id: 'spire-choir', name: 'The Spire Choir', kind: 'find', research: 22, artifact: true,
        log: { no: '042', title: 'Ice That Sings in Tune', text: 'Each spire rings a different note, and together they spell the signal’s rhythm. The Cartographer tuned a cathedral into a receiver.' } },
      { id: 'frozen-vault', name: 'Frozen Vault', kind: 'find', alloy: 4, fuel: 3,
        log: { no: '043', title: 'Kept Cold for Us', text: 'Fuel and alloy preserved in ice for a crew reading the sky correctly. The Choir keeps its gifts frozen and its secrets colder.' } },
    ] },
  { id: 'icefall-anchorage', system: 'choir', kind: 'station', name: 'Icefall Anchorage', x: 660, y: 590, r: 14, hue: '#c8ecff', style: 'station',
    tag: 'Refuel stop · Observation point', desc: 'An anchorage carved into a falling glacier’s shadow. Ice ticks against the hull like a clock.',
    sites: [
      { id: 'icefall-dock', name: 'Icefall Dock', kind: 'service', desc: 'Refuel for 8 Research.' },
      { id: 'glacier-archive', name: 'Glacier Archive', kind: 'find', research: 16,
        log: { no: '044', title: 'Charts in the Ice', text: 'Star charts frozen layer by layer, each layer a year of erasures. We can read the hiding of the Choir worlds like rings in a tree.' } },
    ] },
  { id: 'shard-belt', system: 'choir', kind: 'hazard', name: 'The Shard Belt', x: 540, y: 660, r: 15, hue: '#a8dcff', style: 'shattered', hazardFuel: 2,
    tag: 'Ice shard field · Rare alloy', desc: 'A belt of singing ice shards. Beautiful, musical, and hard on hulls.',
    sites: [
      { id: 'shard-heart', name: 'Heart Shard', kind: 'find', alloy: 6, research: 10,
        log: { no: '045', title: 'The Shard That Rings True', text: 'One shard rings at exactly the signal’s pitch. Struck gently, it answers with the bearing we already carry. The belt is an instrument.' } },
      { id: 'wreck-choir', name: 'The Frozen Wreck', kind: 'find', alloy: 3, research: 12,
        log: { no: '046', title: 'A Ship That Stopped to Listen', text: 'The wreck’s crew parked here and listened until their fuel froze. Their final log is one line: IT IS WORTH HEARING. We take their alloy with respect.' } },
    ] },
  { id: 'frost-buoy', system: 'choir', kind: 'survey', name: 'Frost Buoy', x: 450, y: 660, r: 9, hue: '#7fe7c4', style: 'buoy',
    tag: 'Survey point', desc: 'A buoy rimed with frost, its antenna still true.',
    sites: [
      { id: 'frost-cache', name: 'Frost Cache', kind: 'find', fuel: 3,
        log: { no: '047', title: 'Cold Stores', text: 'Fuel cached against the cold, labelled in the Cartographer’s hand: FOR THE CREW THAT HEARS THE BELL.' } },
    ] },
  { id: 'silent-bell', system: 'choir', kind: 'hidden', name: 'The Silent Bell', x: 700, y: 480, r: 19, hue: '#eafcff', style: 'ice', hidden: true,
    tag: 'Hidden resonant world', desc: 'An ice world hollow as a bell. When the signal strikes it, the whole Choir answers.',
    sites: [
      { id: 'bell-chamber', name: 'The Bell Chamber', kind: 'find', research: 70, artifact: true,
        log: { no: '048', title: 'The Bell That Never Rang Aloud', text: 'The Silent Bell is hollow, and its chamber is tuned to the hidden signal. It has been ringing silently for centuries, waiting for ears that navigate by angle instead of by chart.' } },
      { id: 'ice-harvest', name: 'Bell Ice Harvest', kind: 'find', fuel: 5, alloy: 3,
        log: { no: '049', title: 'Ice That Remembers Sound', text: 'Bell ice holds sound the way amber holds insects. Melted in the lab, it plays back the signal — and, faintly, a woman’s voice counting bearings.' } },
    ] },

  // ---- VI. The Ember Deep ----
  { id: 'cinder-relay', system: 'deep', kind: 'relay', name: 'Cinder Relay', x: 800, y: 560, r: 15, hue: '#ffb0c8', style: 'relay',
    tag: 'Refuel · Upgrades', desc: 'The last relay before the red dark. Its dockmaster trades in warnings.',
    sites: [
      { id: 'cinder-dock', name: 'Cinder Dock', kind: 'service', desc: 'Refuelling is free at a relay.' },
      { id: 'cinder-workshop', name: 'Cinder Workshop', kind: 'service', desc: 'Spend Research and Alloy on ship systems.' },
      { id: 'last-warning', name: 'The Dockmaster’s Warning', kind: 'find', research: 12,
        log: { no: '050', title: 'Warnings in the Ash', text: 'The dockmaster’s family has kept this relay for six generations, all of them listening. “The Deep is where she hid the last one,” she says. “Bring a complete atlas, or don’t come back.”' } },
    ] },
  { id: 'magma-throne', system: 'deep', kind: 'world', name: 'Magma Throne', x: 920, y: 470, r: 17, hue: '#ff8a7d', style: 'volcanic', volcanic: true,
    tag: 'Volcanic world · Observation point', desc: 'A throne of cooling lava above a sea of fire. The signal here arrives scorched.',
    sites: [
      { id: 'throne-observatory', name: 'Throne Observatory', kind: 'find', research: 24, artifact: true,
        log: { no: '051', title: 'Watching From the Fire', text: 'The observatory’s mirrors are polished obsidian, aimed at empty sky. Even here, at the edge of the red dark, someone kept watch over a hidden world.' } },
      { id: 'magma-forge', name: 'Magma Forge', kind: 'find', alloy: 6,
        log: { no: '052', title: 'The Forge That Never Cooled', text: 'A forge fed by the planet’s own fire, still warm, its last work unfinished: a gate key, half-cast, in the shape of a triangle.' } },
    ] },
  { id: 'foundry-nine', system: 'deep', kind: 'station', name: 'Foundry Nine', x: 1020, y: 590, r: 14, hue: '#ffc8a8', style: 'station',
    tag: 'Refuel stop · Observation point', desc: 'The ninth foundry of a chain that built gates. Eight are dark. This one smoulders.',
    sites: [
      { id: 'foundry-dock', name: 'Foundry Dock', kind: 'service', desc: 'Refuel for 8 Research.' },
      { id: 'gate-moulds', name: 'The Gate Moulds', kind: 'find', research: 20, artifact: true,
        log: { no: '053', title: 'Moulds for Gates', text: 'Nine moulds, nine gates cast for nine hidden roads. Only the last mould is worn smooth — the Pyre Heart gate was opened many times, by someone who knew the way.' } },
    ] },
  { id: 'ashen-veil', system: 'deep', kind: 'hazard', name: 'The Ashen Veil', x: 900, y: 670, r: 15, hue: '#ff9db8', style: 'nebula', hazardFuel: 2,
    tag: 'Ash nebula · Slow lanes', desc: 'A veil of ash and ember-dust. Sensors drown in it; bearings must be taken by patience.',
    sites: [
      { id: 'veil-heart', name: 'Heart of the Veil', kind: 'find', research: 18,
        log: { no: '054', title: 'Ash That Falls Upward', text: 'In the Veil’s heart the ash falls upward, toward the hidden signal, as if drawn. The Cartographer hid the last world behind a curtain that points at it.' } },
      { id: 'veil-cache', name: 'Veil Cache', kind: 'find', fuel: 5, alloy: 2,
        log: { no: '055', title: 'Supplies in the Ash', text: 'A cache anchored against the ashfall, stocked for the final approach. She planned for us to arrive tired, and provided accordingly.' } },
    ] },
  { id: 'ember-buoy', system: 'deep', kind: 'survey', name: 'Ember Buoy', x: 780, y: 670, r: 9, hue: '#7fe7c4', style: 'buoy',
    tag: 'Survey point', desc: 'A buoy glowing dull red, still holding its bearing after centuries.',
    sites: [
      { id: 'ember-cache', name: 'Ember Cache', kind: 'find', alloy: 3, research: 8,
        log: { no: '056', title: 'Still Holding True', text: 'The buoy’s bearing has not drifted in three hundred years. Neither, in the end, did hers.' } },
    ] },
  { id: 'pyre-heart', system: 'deep', kind: 'hidden', name: 'Pyre Heart', x: 1080, y: 480, r: 20, hue: '#fff0f4', style: 'gate', hidden: true, needsDecoder: true, finalGate: true,
    tag: 'Hidden final gate', desc: 'The last gate, hidden deepest. It opens for a complete atlas — all thirty worlds, drawn by hand.',
    sites: [
      { id: 'final-gate', name: 'The Pyre Heart Gate', kind: 'find', research: 80, artifact: true,
        log: { no: '057', title: 'The Unwritten Sky, Written', text: 'The gate reads our atlas — thirty worlds found by angle and patience, six of them hidden from every chart — and opens. Beyond it: the listening worlds, safe at last, and a sky that is finally ours to write.' } },
    ] },
];

export const EDGES = [
  // Helix Reach
  ['relay-zero', 'keplers-wake'], ['relay-zero', 'drift-buoy'], ['keplers-wake', 'listener-ix'],
  ['keplers-wake', 'drift-buoy'], ['keplers-wake', 'vela-shallows'], ['vela-shallows', 'orpheus'],
  ['listener-ix', 'orpheus'], ['keplers-wake', 'orpheus'], ['drift-buoy', 'orpheus'],
  ['listener-ix', 'emberfall'], ['vela-shallows', 'emberfall'],
  // Cinder Expanse
  ['emberfall', 'broken-crown'], ['emberfall', 'slag-reef'], ['emberfall', 'cinder-anchorage'],
  ['broken-crown', 'ashlight'], ['slag-reef', 'ashlight'], ['cinder-anchorage', 'ashlight'],
  ['ashlight', 'vesper-6'], ['broken-crown', 'vesper-6'], ['slag-reef', 'vesper-6'],
  ['ashlight', 'nacre'], ['vesper-6', 'nacre'],
  // Silent Meridian
  ['nacre', 'hollow-sun'], ['nacre', 'echo-shoal'], ['nacre', 'meridian-toll'],
  ['echo-shoal', 'archivist'], ['hollow-sun', 'archivist'], ['meridian-toll', 'archivist'],
  ['hollow-sun', 'terminus'], ['archivist', 'terminus'], ['echo-shoal', 'terminus'],
  ['terminus', 'root-relay'], ['hollow-sun', 'root-relay'],
  // Verdant Drift
  ['root-relay', 'sylva-prime'], ['root-relay', 'pollen-buoy'], ['sylva-prime', 'canopy-station'],
  ['sylva-prime', 'pollen-buoy'], ['canopy-station', 'spore-reef'], ['sylva-prime', 'chloris'],
  ['canopy-station', 'chloris'], ['pollen-buoy', 'chloris'], ['spore-reef', 'chloris'],
  ['canopy-station', 'aurora-relay'], ['chloris', 'cryo-cathedral'],
  // Frozen Choir
  ['aurora-relay', 'cryo-cathedral'], ['aurora-relay', 'frost-buoy'], ['cryo-cathedral', 'icefall-anchorage'],
  ['cryo-cathedral', 'frost-buoy'], ['icefall-anchorage', 'shard-belt'], ['cryo-cathedral', 'silent-bell'],
  ['icefall-anchorage', 'silent-bell'], ['frost-buoy', 'silent-bell'], ['shard-belt', 'silent-bell'],
  ['icefall-anchorage', 'cinder-relay'], ['silent-bell', 'magma-throne'],
  // Ember Deep
  ['cinder-relay', 'magma-throne'], ['cinder-relay', 'ember-buoy'], ['magma-throne', 'foundry-nine'],
  ['magma-throne', 'ember-buoy'], ['foundry-nine', 'ashen-veil'], ['magma-throne', 'pyre-heart'],
  ['foundry-nine', 'pyre-heart'], ['ember-buoy', 'pyre-heart'], ['ashen-veil', 'pyre-heart'],
];

// Hidden worlds and the observation points whose bearings can reveal them.
export const SIGNALS = [
  { target: 'orpheus', from: ['keplers-wake', 'listener-ix', 'drift-buoy', 'vela-shallows'], label: 'Impossible Signal' },
  { target: 'vesper-6', from: ['emberfall', 'ashlight', 'slag-reef', 'cinder-anchorage'], label: 'Garden Signal' },
  { target: 'terminus', from: ['nacre', 'hollow-sun', 'echo-shoal', 'meridian-toll'], label: 'Gate Signal' },
  { target: 'chloris', from: ['sylva-prime', 'canopy-station', 'pollen-buoy', 'root-relay'], label: 'Canopy Signal' },
  { target: 'silent-bell', from: ['cryo-cathedral', 'icefall-anchorage', 'frost-buoy', 'aurora-relay'], label: 'Bell Signal' },
  { target: 'pyre-heart', from: ['magma-throne', 'foundry-nine', 'ember-buoy', 'cinder-relay'], label: 'Pyre Signal' },
];

export const UPGRADES = [
  { id: 'ion-drive', name: 'Ion Drive Mk. II', research: 40, alloy: 3, effect: 'Every jump costs 1 less fuel (minimum 1).', icon: '◈' },
  { id: 'fuel-cells', name: 'Extended Fuel Cells', research: 30, alloy: 4, effect: 'Fuel capacity 14 → 20.', icon: '⬢' },
  { id: 'deep-array', name: 'Deep-Spectrum Array', research: 60, alloy: 5, effect: 'Scan cones narrow sharply; fixes need less luck.', icon: '◎' },
  { id: 'thermal', name: 'Thermal Plating', research: 45, alloy: 4, effect: 'Removes the volcanic landing penalty.', icon: '⬣' },
  { id: 'salvage', name: 'Salvage Drone', research: 35, alloy: 3, effect: '+2 Alloy from every debris and wreck site.', icon: '✦' },
  { id: 'lane-charts', name: 'Lane Charts', research: 50, alloy: 4, effect: 'Lanes you have charted cost 1 less fuel again.', icon: '➤' },
  { id: 'stabilizer', name: 'Signal Stabilizer', research: 55, alloy: 4, effect: 'Bearings decay at half rate as days pass.', icon: '◍' },
  { id: 'decoder', name: 'Meridian Decoder', research: 120, alloy: 8, effect: 'Decodes gate transmissions. Required to enter Terminus and Pyre Heart.', icon: '⬟' },
];

export const MEDALS = [
  { id: 'first-contact', name: 'First Contact', desc: 'Reveal your first hidden world.', icon: '✧' },
  { id: 'cartographer', name: 'Cartographer', desc: 'Chart all 30 destinations.', icon: '✦' },
  { id: 'fuel-whisperer', name: 'Fuel Whisperer', desc: 'Complete a system with no emergency recovery.', icon: '◍' },
  { id: 'relic-hunter', name: 'Relic Hunter', desc: 'Recover 8 major artifacts.', icon: '⬢' },
  { id: 'ghost-signal', name: 'Ghost Signal', desc: 'Reveal all 6 hidden worlds.', icon: '◎' },
  { id: 'deep-listener', name: 'Deep Listener', desc: 'Fix a hidden world with 90%+ confidence.', icon: '◉' },
  { id: 'swift-surveyor', name: 'Swift Surveyor', desc: 'Complete a system within its par days.', icon: '➤' },
  { id: 'storm-runner', name: 'Storm Runner', desc: 'Cross hazard lanes 5 times.', icon: '⬣' },
  { id: 'heir', name: 'Cartographer’s Heir', desc: 'Recover all 57 discovery-log entries.', icon: '✎' },
  { id: 'beyond-map', name: 'Beyond the Map', desc: 'Open the Pyre Heart gate with a complete atlas.', icon: '⬟' },
];

export const DESTINATIONS = NODES.filter((n) => ['relay', 'world', 'station', 'hazard', 'hidden'].includes(n.kind));
export const nodeById = (id) => NODES.find((n) => n.id === id);
export const signalFor = (nodeId) => SIGNALS.find((s) => s.from.includes(nodeId));
export const signalTarget = (targetId) => SIGNALS.find((s) => s.target === targetId);
export const systemOf = (node) => SYSTEMS.find((s) => s.id === node.system);
export const TOTAL_LOG = NODES.reduce((sum, n) => sum + n.sites.filter((s) => s.log).length, 0);
export const TOTAL_SITES = NODES.reduce((sum, n) => sum + n.sites.filter((s) => s.kind === 'find').length, 0);
