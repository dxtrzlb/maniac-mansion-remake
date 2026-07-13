import type { Api, Item, KidDef, Room } from './game';

export const START_ROOM = 'frontyard';
export const START_ENTRY = { x: 60, y: 130 };

export const KIDS: KidDef[] = [
  {
    id: 'dave',
    name: 'Dave',
    tagline: "Sandy's boyfriend. Somebody has to lead.",
    talkColor: '#cc99ff',
    ability: 'Leader',
    layers: ['body_light', 'head_male_small_light', 'pants_navy', 'shirt_white', 'hair_bedhead_darkbrown'],
  },
  {
    id: 'syd',
    name: 'Syd',
    tagline: 'Keyboard player. Can play any piano.',
    talkColor: '#99ddff',
    ability: 'Plays music',
    layers: ['body_light', 'head_male_small_light', 'pants_black', 'shirt_black', 'hair_spiked_blonde'],
  },
  {
    id: 'michael',
    name: 'Michael',
    tagline: 'Photographer. Develops film in the dark.',
    talkColor: '#ffcc66',
    ability: 'Develops film',
    layers: ['body_brown', 'head_male_small_brown', 'pants_gray', 'shirt_maroon', 'hair_afro_black'],
  },
  {
    id: 'wendy',
    name: 'Wendy',
    tagline: 'Novelist. Reads anything, decodes everything.',
    talkColor: '#ff99cc',
    ability: 'Reads secrets',
    layers: ['body_light', 'head_male_small_light', 'pants_lavender', 'shirt_pink', 'hair_bangslong_blonde'],
  },
  {
    id: 'bernard',
    name: 'Bernard',
    tagline: 'Physics club president. Fixes any machine.',
    talkColor: '#ffffff',
    ability: 'Fixes things',
    layers: ['body_light', 'head_male_small_light', 'pants_gray', 'shirt_sky', 'hair_bangsshort_chestnut'],
  },
  {
    id: 'razor',
    name: 'Razor',
    tagline: 'Lead singer of Razor and the Scummettes.',
    talkColor: '#ff7777',
    ability: 'Plays music',
    layers: ['body_light', 'head_male_small_light', 'pants_leather', 'shirt_charcoal', 'hair_spiked_black'],
  },
  {
    id: 'jeff',
    name: 'Jeff',
    tagline: 'Surfer. Can wax open a stuck window.',
    talkColor: '#88ffaa',
    ability: 'Surfer hands',
    layers: ['body_light', 'head_male_small_light', 'pants_blue', 'shirt_teal', 'hair_bedhead_blonde'],
  },
];

export const items: Record<string, Item> = {
  key: {
    id: 'key',
    name: 'rusty key',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say('An old rusty key. It smells like doormat.');
        return true;
      }
      if (verb === 'use') {
        api.say('Try unlocking something with it.');
        return true;
      }
    },
  },
  cheese: {
    id: 'cheese',
    name: 'old cheese',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say("Ancient cheese. I think it's evolving.");
        return true;
      }
      if (verb === 'use') {
        api.say("I'm NOT eating that.");
        return true;
      }
    },
  },
  flashlight: {
    id: 'flashlight',
    name: 'flashlight',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say('A dusty old flashlight.');
        return true;
      }
      if (verb === 'use' || verb === 'turnon') {
        if (api.flag('flashlightWorks')) api.say('It works fine.');
        else if (api.has('batteries')) {
          api.setFlag('flashlightWorks');
          api.say('Click! Let there be light.');
        } else api.say('Dead batteries. Figures.');
        return true;
      }
    },
  },
  batteries: {
    id: 'batteries',
    name: 'batteries',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say('Batteries. Only slightly corroded.');
        return true;
      }
      if (verb === 'use') {
        api.say('Put them IN something.');
        return true;
      }
    },
  },
  dime: {
    id: 'dime',
    name: 'dime',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say('A dime. Arcade money!');
        return true;
      }
      if (verb === 'use') {
        if (api.room() === 'lab' && !api.flag('fredDistracted') && !api.flag('gameWon')) {
          api.setFlag('fredDistracted');
          api.say('You drop the dime in the arcade. Dr. Fred GASPS and rushes to play!');
        } else {
          api.say('I should find a slot to drop it in.');
        }
        return true;
      }
    },
  },
  labkey: {
    id: 'labkey',
    name: 'glowing key',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say('A key humming with green energy. It opened when the music played.');
        return true;
      }
      if (verb === 'use') {
        api.say("It fits something in the lab. The shutdown lock, maybe.");
        return true;
      }
    },
  },
  crowbar: {
    id: 'crowbar',
    name: 'crowbar',
    onVerb: (verb, api) => {
      if (verb === 'read' || verb === 'whatis') {
        api.say('A crowbar. The universal key.');
        return true;
      }
      if (verb === 'use') {
        if (api.room() === 'foyer' && !api.flag('stairsOpen')) {
          api.setFlag('stairsOpen');
          api.say('CRACK! The boards come loose. The stairs are open!');
        } else if (api.flag('stairsOpen')) {
          api.say('Nothing left to pry here.');
        } else {
          api.say('Nothing to pry in here.');
        }
        return true;
      }
    },
  },
};

const frontyard: Room = {
  id: 'frontyard',
  walk: { x1: 14, x2: 306, y1: 116, y2: 140 },
  draw(ctx, api) {
    // night sky
    ctx.fillStyle = '#10103a';
    ctx.fillRect(0, 0, 320, 100);
    ctx.fillStyle = '#ccccff';
    for (const [sx, sy] of [[20, 12], [50, 30], [95, 8], [230, 14], [300, 40], [180, 6], [285, 25]]) {
      ctx.fillRect(sx, sy, 1, 1);
    }
    // moon
    ctx.fillStyle = '#ffffcc';
    ctx.beginPath();
    ctx.arc(276, 22, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ddddaa';
    ctx.fillRect(272, 18, 3, 3);
    ctx.fillRect(279, 26, 2, 2);

    // ground
    ctx.fillStyle = '#26331f';
    ctx.fillRect(0, 100, 320, 44);

    // mansion
    ctx.fillStyle = '#3a3a4e';
    ctx.beginPath();
    ctx.moveTo(58, 32);
    ctx.lineTo(160, 8);
    ctx.lineTo(262, 32);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#62627a';
    ctx.fillRect(64, 32, 192, 80);
    // windows
    for (const [wx, lit] of [[84, false], [124, true], [180, false], [220, false]] as [number, boolean][]) {
      ctx.fillStyle = lit ? '#ffaa33' : '#181830';
      ctx.fillRect(wx, 44, 16, 20);
      ctx.strokeStyle = '#2a2a3a';
      ctx.lineWidth = 1;
      ctx.strokeRect(wx + 0.5, 44.5, 15, 19);
      ctx.beginPath();
      ctx.moveTo(wx + 8, 44);
      ctx.lineTo(wx + 8, 64);
      ctx.moveTo(wx, 54);
      ctx.lineTo(wx + 16, 54);
      ctx.stroke();
    }
    // door
    if (api.flag('doorOpen')) {
      ctx.fillStyle = '#0a0a08';
      ctx.fillRect(150, 72, 24, 40);
      ctx.fillStyle = '#332211';
      ctx.fillRect(148, 70, 2, 42);
      ctx.fillRect(174, 70, 2, 42);
    } else {
      ctx.fillStyle = '#6a4220';
      ctx.fillRect(150, 72, 24, 40);
      ctx.fillStyle = '#4a2e14';
      ctx.fillRect(152, 74, 9, 36);
      ctx.fillRect(163, 74, 9, 36);
      ctx.fillStyle = '#ccaa33';
      ctx.fillRect(168, 92, 2, 3);
    }
    // porch light
    ctx.fillStyle = '#ffdd88';
    ctx.fillRect(160, 64, 4, 4);

    // path
    ctx.fillStyle = '#4a453e';
    ctx.beginPath();
    ctx.moveTo(150, 112);
    ctx.lineTo(174, 112);
    ctx.lineTo(200, 144);
    ctx.lineTo(124, 144);
    ctx.closePath();
    ctx.fill();

    // doormat (+ key under it)
    if (api.flag('matMoved')) {
      if (!api.flag('keyTaken')) {
        ctx.fillStyle = '#ddcc44';
        ctx.fillRect(151, 114, 6, 2);
        ctx.fillRect(155, 113, 2, 4);
      }
      ctx.fillStyle = '#7a2e2e';
      ctx.fillRect(162, 112, 30, 8);
    } else {
      ctx.fillStyle = '#7a2e2e';
      ctx.fillRect(147, 112, 30, 8);
    }

    // bushes
    ctx.fillStyle = '#1d2e18';
    for (const [bx, by, r] of [[42, 106, 10], [30, 110, 8], [282, 106, 10], [294, 110, 8]]) {
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // mailbox
    ctx.fillStyle = '#554433';
    ctx.fillRect(20, 96, 3, 18);
    ctx.fillStyle = '#888899';
    ctx.fillRect(13, 88, 17, 9);
    ctx.fillStyle = '#cc3333';
    ctx.fillRect(30, 86, 2, 6);
  },
  objects: [
    {
      id: 'mansion',
      name: 'mansion',
      rect: { x: 64, y: 8, w: 192, h: 60 },
      onVerb: (verb, api) => {
        if (verb === 'whatis' || verb === 'read') {
          api.say("The old Edison mansion. The sign says: KEEP OUT.");
          return true;
        }
      },
    },
    {
      id: 'moon',
      name: 'moon',
      rect: { x: 264, y: 10, w: 24, h: 24 },
      onVerb: (verb, api) => {
        if (verb === 'whatis') {
          api.say('A full moon. Of course it is.');
          return true;
        }
        if (verb === 'walk') {
          api.say("It's a bit far.");
          return true;
        }
      },
    },
    {
      id: 'bushes',
      name: 'bushes',
      rect: { x: 22, y: 96, w: 30, h: 20 },
      walkTo: { x: 55, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'push' || verb === 'pull') {
          api.say('Ouch! Thorns.');
          return true;
        }
      },
    },
    {
      id: 'mailbox',
      name: 'mailbox',
      rect: { x: 13, y: 86, w: 19, h: 28 },
      walkTo: { x: 34, y: 120 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          api.say('Just spiderwebs and an old pizza coupon.');
          return true;
        }
        if (verb === 'read') {
          api.say("It says 'EDISON'.");
          return true;
        }
      },
    },
    {
      id: 'frontdoor',
      name: 'front door',
      rect: { x: 148, y: 70, w: 28, h: 42 },
      walkTo: { x: 162, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          if (api.flag('doorOpen')) api.say("It's already open.");
          else if (api.flag('doorUnlocked')) {
            api.setFlag('doorOpen');
            api.say('It creaks open... spooky.');
          } else api.say("It's locked. Figures.");
          return true;
        }
        if (verb === 'close') {
          if (api.flag('doorOpen')) {
            api.setFlag('doorOpen', false);
            api.say('Slam.');
          } else api.say("It's already closed.");
          return true;
        }
        if (verb === 'unlock') {
          if (api.flag('doorUnlocked')) api.say("It's already unlocked.");
          else if (api.has('key')) {
            api.setFlag('doorUnlocked');
            api.say('The rusty key fits!');
          } else api.say('With what? My good looks?');
          return true;
        }
        if (verb === 'walk') {
          if (api.flag('doorOpen')) api.goTo('foyer', { x: 24, y: 126 });
          else api.say('The door is closed.');
          return true;
        }
      },
    },
    {
      id: 'doormat',
      name: 'doormat',
      rect: { x: 147, y: 110, w: 32, h: 11 },
      walkTo: { x: 163, y: 126 },
      onVerb: (verb, api) => {
        if (verb === 'pull' || verb === 'push' || verb === 'pickup') {
          if (!api.flag('matMoved')) {
            api.setFlag('matMoved');
            api.say("Hey! There's a key under the mat!");
          } else api.say('There is nothing else under it.');
          return true;
        }
        if (verb === 'read') {
          api.say("It says 'GO AWAY'. Friendly.");
          return true;
        }
      },
    },
    {
      id: 'yardkey',
      name: 'key',
      rect: { x: 149, y: 111, w: 10, h: 7 },
      walkTo: { x: 156, y: 126 },
      visible: (api) => api.flag('matMoved') && !api.flag('keyTaken'),
      onVerb: (verb, api) => {
        if (verb === 'pickup') {
          api.setFlag('keyTaken');
          api.pickUp('key');
          api.say('Got it.');
          return true;
        }
      },
    },
  ],
};

const foyer: Room = {
  id: 'foyer',
  walk: { x1: 20, x2: 300, y1: 116, y2: 138 },
  draw(ctx, api) {
    // walls
    ctx.fillStyle = '#241a20';
    ctx.fillRect(0, 0, 320, 104);
    // floor
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(0, 104, 320, 40);
    ctx.strokeStyle = '#3a2718';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108.5 + i * 5);
      ctx.lineTo(320, 108.5 + i * 5);
      ctx.stroke();
    }
    // rug
    ctx.fillStyle = '#6a1e1e';
    ctx.fillRect(120, 112, 84, 22);
    ctx.strokeStyle = '#8a3a2a';
    ctx.strokeRect(123.5, 114.5, 77, 17);
    // front door (back outside)
    ctx.fillStyle = api.flag('doorOpen') ? '#10103a' : '#5a3a1c';
    ctx.fillRect(8, 56, 24, 52);
    ctx.fillStyle = '#332211';
    ctx.fillRect(6, 54, 2, 54);
    ctx.fillRect(32, 54, 2, 54);
    // interior doors (west: living room, east: kitchen)
    for (const dx of [100, 190]) {
      ctx.fillStyle = '#332211';
      ctx.fillRect(dx - 2, 54, 2, 54);
      ctx.fillRect(dx + 24, 54, 2, 54);
      ctx.fillStyle = '#4a3018';
      ctx.fillRect(dx, 56, 24, 52);
      ctx.fillStyle = '#c8a838';
      ctx.fillRect(dx + 19, 82, 2, 3);
    }
    // cellar door under the stairs
    ctx.fillStyle = '#221408';
    ctx.fillRect(288, 70, 18, 34);
    ctx.strokeStyle = '#443322';
    ctx.lineWidth = 1;
    ctx.strokeRect(288.5, 70.5, 17, 33);
    ctx.fillStyle = '#665533';
    ctx.fillRect(291, 86, 2, 2);
    // grandfather clock
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(60, 44, 20, 62);
    ctx.fillStyle = '#e8d8b0';
    ctx.beginPath();
    ctx.arc(70, 54, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#332211';
    ctx.beginPath();
    ctx.moveTo(70, 54);
    ctx.lineTo(70, 49);
    ctx.moveTo(70, 54);
    ctx.lineTo(74, 54);
    ctx.stroke();
    ctx.fillStyle = '#c8a838';
    ctx.fillRect(68, 72, 4, 4);
    // staircase
    ctx.fillStyle = '#553a22';
    for (let i = 0; i < 7; i++) {
      ctx.fillRect(230 + i * 11, 100 - i * 9, 80 - i * 11, 9);
    }
    ctx.fillStyle = '#332211';
    ctx.fillRect(228, 40, 4, 68);
    // boards on stairs
    if (!api.flag('stairsOpen')) {
      ctx.strokeStyle = '#997744';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(240, 50);
      ctx.lineTo(305, 95);
      ctx.moveTo(305, 50);
      ctx.lineTo(240, 95);
      ctx.stroke();
    }
    // chandelier
    ctx.fillStyle = '#887722';
    ctx.fillRect(158, 0, 2, 14);
    ctx.fillRect(148, 14, 22, 3);
    ctx.fillStyle = '#ffdd88';
    ctx.fillRect(148, 10, 3, 4);
    ctx.fillRect(167, 10, 3, 4);
  },
  objects: [
    {
      id: 'foyerdoor',
      name: 'front door',
      rect: { x: 6, y: 54, w: 28, h: 54 },
      walkTo: { x: 26, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.setFlag('doorOpen');
          api.goTo('frontyard', { x: 162, y: 124 });
          return true;
        }
      },
    },
    {
      id: 'clock',
      name: 'grandfather clock',
      rect: { x: 60, y: 44, w: 20, h: 62 },
      walkTo: { x: 70, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'read' || verb === 'whatis') {
          api.say('It stopped at midnight. Twenty years ago, probably.');
          return true;
        }
        if (verb === 'push') {
          api.say('BONG. ...Sorry.');
          return true;
        }
        if (verb === 'open') {
          api.say('Just a dusty pendulum in there.');
          return true;
        }
      },
    },
    {
      id: 'rug',
      name: 'rug',
      rect: { x: 120, y: 112, w: 84, h: 22 },
      onVerb: (verb, api) => {
        if (verb === 'pull') {
          api.say('Nope. Nothing hidden under THIS clichÃ©.');
          return true;
        }
      },
    },
    {
      id: 'stairs',
      name: 'stairs',
      rect: { x: 230, y: 36, w: 56, h: 72 },
      walkTo: { x: 236, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'walk') {
          if (api.flag('stairsOpen')) api.goTo('hall', { x: 292, y: 128 });
          else api.say('Boarded up tight. A crowbar would fix that.');
          return true;
        }
        if (verb === 'pull' || verb === 'open') {
          if (!api.flag('stairsOpen')) api.say("The boards won't budge bare-handed.");
          else api.say('Already pried open.');
          return true;
        }
      },
    },
    {
      id: 'livingdoor',
      name: 'living room door',
      rect: { x: 98, y: 54, w: 28, h: 54 },
      walkTo: { x: 112, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('living', { x: 282, y: 126 });
          if (!api.flag('livingLit')) api.say("It's pitch dark in here...");
          return true;
        }
      },
    },
    {
      id: 'kitchendoor',
      name: 'kitchen door',
      rect: { x: 188, y: 54, w: 28, h: 54 },
      walkTo: { x: 202, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('kitchen', { x: 34, y: 126 });
          return true;
        }
      },
    },
    {
      id: 'cellardoor',
      name: 'cellar door',
      rect: { x: 288, y: 70, w: 18, h: 34 },
      walkTo: { x: 284, y: 120 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'walk') {
          if (api.flag('flashlightWorks')) {
            api.goTo('cellar', { x: 46, y: 126 });
            if (!api.flag('cellarSeen')) {
              api.setFlag('cellarSeen');
              api.say('Down the rickety stairs we go...');
            }
          } else {
            api.say("It's pitch black down there. I need a light.");
          }
          return true;
        }
        if (verb === 'unlock') {
          api.say("It's not locked. Just very, very dark.");
          return true;
        }
      },
    },
    {
      id: 'chandelier',
      name: 'chandelier',
      rect: { x: 146, y: 0, w: 26, h: 18 },
      onVerb: (verb, api) => {
        if (verb === 'turnon') {
          api.say("There's no switch. Very safe wiring in this house.");
          return true;
        }
      },
    },
  ],
};

const living: Room = {
  id: 'living',
  walk: { x1: 16, x2: 300, y1: 114, y2: 138 },
  draw(ctx, api) {
    const lit = api.flag('livingLit');
    if (!lit) {
      ctx.fillStyle = '#050508';
      ctx.fillRect(0, 0, 320, 144);
      // faint lamp silhouette
      ctx.fillStyle = '#151518';
      ctx.fillRect(38, 66, 4, 40);
      ctx.fillRect(30, 56, 20, 12);
      // faint doorway back east
      ctx.fillStyle = '#12100c';
      ctx.fillRect(292, 56, 24, 52);
      return;
    }
    // walls
    ctx.fillStyle = '#43302c';
    ctx.fillRect(0, 0, 320, 104);
    // floor
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(0, 104, 320, 40);
    ctx.strokeStyle = '#3a2718';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108.5 + i * 5);
      ctx.lineTo(320, 108.5 + i * 5);
      ctx.stroke();
    }
    // lamp (lit)
    ctx.fillStyle = '#332211';
    ctx.fillRect(38, 66, 4, 40);
    ctx.fillStyle = '#ffdd88';
    ctx.fillRect(30, 56, 20, 12);
    ctx.fillStyle = '#66552a';
    ctx.fillRect(32, 104, 16, 4);
    // couch
    ctx.fillStyle = '#3a4a6a';
    ctx.fillRect(70, 88, 76, 30);
    ctx.fillRect(64, 80, 12, 38);
    ctx.fillRect(140, 80, 12, 38);
    ctx.fillStyle = '#4a5a7a';
    ctx.fillRect(76, 84, 32, 14);
    ctx.fillRect(110, 84, 32, 14);
    // TV on stand
    ctx.fillStyle = '#443322';
    ctx.fillRect(176, 92, 40, 20);
    ctx.fillStyle = '#222222';
    ctx.fillRect(180, 64, 32, 28);
    if (api.flag('tvOn')) {
      for (let i = 0; i < 60; i++) {
        const g = 100 + Math.floor(Math.random() * 155);
        ctx.fillStyle = `rgb(${g},${g},${g})`;
        ctx.fillRect(183 + Math.floor(Math.random() * 26), 67 + Math.floor(Math.random() * 22), 2, 2);
      }
    } else {
      ctx.fillStyle = '#181c20';
      ctx.fillRect(183, 67, 26, 22);
    }
    // painting
    ctx.fillStyle = '#886633';
    ctx.fillRect(120, 34, 34, 26);
    ctx.fillStyle = '#324a5a';
    ctx.fillRect(123, 37, 28, 20);
    ctx.fillStyle = '#88aa66';
    ctx.fillRect(126, 48, 22, 6);
    // Chuck the Plant
    ctx.fillStyle = '#8a4a22';
    ctx.fillRect(252, 96, 20, 14);
    ctx.fillStyle = '#2a5a22';
    ctx.beginPath();
    ctx.arc(262, 84, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(254, 76, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(270, 76, 8, 0, Math.PI * 2);
    ctx.fill();
    // doorway back east
    ctx.fillStyle = '#332211';
    ctx.fillRect(290, 54, 2, 54);
    ctx.fillRect(316, 54, 2, 54);
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(292, 56, 24, 52);
  },
  objects: [
    {
      id: 'lamp',
      name: 'lamp',
      rect: { x: 28, y: 54, w: 24, h: 54 },
      walkTo: { x: 52, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'turnon') {
          if (api.flag('livingLit')) api.say("It's already on.");
          else {
            api.setFlag('livingLit');
            api.say("That's better.");
          }
          return true;
        }
        if (verb === 'turnoff') {
          if (api.flag('livingLit')) {
            api.setFlag('livingLit', false);
            api.say('Spooky.');
          } else api.say("It's already off.");
          return true;
        }
      },
    },
    {
      id: 'couch',
      name: 'couch',
      rect: { x: 64, y: 80, w: 88, h: 38 },
      walkTo: { x: 108, y: 124 },
      visible: (api) => api.flag('livingLit'),
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'pull') {
          if (!api.flag('dimeTaken')) {
            api.setFlag('dimeTaken');
            api.pickUp('dime');
            api.say('A dime! Between the cushions. Classic.');
          } else api.say('Just crumbs now.');
          return true;
        }
        if (verb === 'walk') {
          api.say("No time to sit. Sandy's missing!");
          return true;
        }
      },
    },
    {
      id: 'tv',
      name: 'TV',
      rect: { x: 176, y: 64, w: 40, h: 48 },
      walkTo: { x: 196, y: 122 },
      visible: (api) => api.flag('livingLit'),
      onVerb: (verb, api) => {
        if (verb === 'turnon') {
          if (api.flag('tvOn')) api.say("It's on. Sadly.");
          else {
            api.setFlag('tvOn');
            api.say('Static. On EVERY channel. Creepy.');
          }
          return true;
        }
        if (verb === 'turnoff') {
          if (api.flag('tvOn')) {
            api.setFlag('tvOn', false);
            api.say('Phew.');
          } else api.say("It's already off.");
          return true;
        }
        if (verb === 'fix') {
          api.say("It's not broken. The BROADCAST is broken.");
          return true;
        }
      },
    },
    {
      id: 'painting',
      name: 'painting',
      rect: { x: 120, y: 34, w: 34, h: 26 },
      walkTo: { x: 137, y: 120 },
      visible: (api) => api.flag('livingLit'),
      onVerb: (verb, api) => {
        if (verb === 'pull' || verb === 'push') {
          api.say('Nothing behind it. Not even a safe. Disappointing.');
          return true;
        }
        if (verb === 'read' || verb === 'whatis') {
          api.say("A seascape. Signed 'Ed Edison'. Who knew.");
          return true;
        }
      },
    },
    {
      id: 'chuck',
      name: 'plant',
      rect: { x: 244, y: 66, w: 34, h: 44 },
      walkTo: { x: 240, y: 124 },
      visible: (api) => api.flag('livingLit'),
      onVerb: (verb, api) => {
        if (verb === 'whatis') {
          api.say("That's Chuck the Plant.");
          return true;
        }
        if (verb === 'pickup' || verb === 'pull') {
          api.say('Chuck stays.');
          return true;
        }
        if (verb === 'give') {
          api.say("Chuck doesn't want anything. Chuck is a plant.");
          return true;
        }
      },
    },
    {
      id: 'livingexit',
      name: 'doorway',
      rect: { x: 290, y: 54, w: 28, h: 54 },
      walkTo: { x: 296, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('foyer', { x: 112, y: 126 });
          return true;
        }
      },
    },
  ],
};

const kitchen: Room = {
  id: 'kitchen',
  walk: { x1: 16, x2: 300, y1: 114, y2: 138 },
  draw(ctx, api) {
    // walls
    ctx.fillStyle = '#3a4038';
    ctx.fillRect(0, 0, 320, 104);
    // tiled floor
    ctx.fillStyle = '#5a5a50';
    ctx.fillRect(0, 104, 320, 40);
    ctx.strokeStyle = '#4a4a40';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108.5 + i * 5);
      ctx.lineTo(320, 108.5 + i * 5);
      ctx.stroke();
    }
    for (let i = 0; i < 16; i++) {
      ctx.beginPath();
      ctx.moveTo(10.5 + i * 20, 104);
      ctx.lineTo(10.5 + i * 20, 144);
      ctx.stroke();
    }
    // doorway back west
    ctx.fillStyle = '#332211';
    ctx.fillRect(4, 54, 2, 54);
    ctx.fillRect(30, 54, 2, 54);
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(6, 56, 24, 52);
    // window over sink
    ctx.fillStyle = '#181830';
    ctx.fillRect(84, 36, 28, 22);
    ctx.strokeStyle = '#556655';
    ctx.strokeRect(84.5, 36.5, 27, 21);
    // counter with sink
    ctx.fillStyle = '#777768';
    ctx.fillRect(60, 82, 100, 8);
    ctx.fillStyle = '#555548';
    ctx.fillRect(60, 90, 100, 22);
    // sink basin + faucet
    ctx.fillStyle = '#999988';
    ctx.fillRect(86, 84, 24, 4);
    ctx.fillStyle = '#aaaaaa';
    ctx.fillRect(94, 74, 3, 10);
    ctx.fillRect(94, 74, 8, 3);
    if (api.flag('waterOn')) {
      ctx.fillStyle = '#7a6a4a';
      ctx.fillRect(100, 77, 2, 8);
    }
    // cupboard (above counter, left)
    ctx.fillStyle = '#4a3522';
    ctx.fillRect(58, 34, 24, 24);
    if (api.flag('cupboardOpen')) {
      ctx.fillStyle = '#241808';
      ctx.fillRect(60, 36, 20, 20);
      if (!api.flag('flashlightTaken')) {
        ctx.fillStyle = '#aa2222';
        ctx.fillRect(63, 46, 12, 5);
        ctx.fillStyle = '#dddd88';
        ctx.fillRect(75, 47, 2, 3);
      }
    } else {
      ctx.strokeStyle = '#332211';
      ctx.strokeRect(58.5, 34.5, 23, 23);
      ctx.fillStyle = '#c8a838';
      ctx.fillRect(76, 44, 2, 3);
    }
    // drawer in counter
    ctx.fillStyle = api.flag('drawerOpen') ? '#241808' : '#666655';
    ctx.fillRect(126, 92, 26, 8);
    ctx.strokeStyle = '#444438';
    ctx.strokeRect(126.5, 92.5, 25, 7);
    if (api.flag('drawerOpen') && !api.flag('batteriesTaken')) {
      ctx.fillStyle = '#cc8833';
      ctx.fillRect(132, 94, 4, 4);
      ctx.fillRect(138, 94, 4, 4);
    }
    // fridge
    ctx.fillStyle = '#c8c8c0';
    ctx.fillRect(248, 52, 34, 60);
    ctx.fillStyle = '#aaaaa2';
    ctx.fillRect(248, 76, 34, 2);
    ctx.fillStyle = '#888880';
    ctx.fillRect(276, 62, 3, 8);
    if (api.flag('fridgeOpen')) {
      ctx.fillStyle = '#eeeee2';
      ctx.fillRect(250, 54, 30, 56);
      ctx.fillStyle = '#ccccc0';
      ctx.fillRect(250, 72, 30, 2);
      ctx.fillRect(250, 90, 30, 2);
      if (!api.flag('cheeseTaken')) {
        ctx.fillStyle = '#aaa832';
        ctx.fillRect(258, 80, 12, 8);
        ctx.fillStyle = '#7a7822';
        ctx.fillRect(261, 82, 3, 3);
      }
    }
    // back door (north wall)
    ctx.fillStyle = '#332211';
    ctx.fillRect(184, 52, 2, 56);
    ctx.fillRect(210, 52, 2, 56);
    ctx.fillStyle = '#4a3018';
    ctx.fillRect(186, 54, 24, 54);
    ctx.strokeStyle = '#997744';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(188, 60);
    ctx.lineTo(208, 100);
    ctx.moveTo(208, 60);
    ctx.lineTo(188, 100);
    ctx.stroke();
  },
  objects: [
    {
      id: 'kitchenexit',
      name: 'doorway',
      rect: { x: 4, y: 54, w: 28, h: 54 },
      walkTo: { x: 24, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('foyer', { x: 202, y: 126 });
          return true;
        }
      },
    },
    {
      id: 'sink',
      name: 'sink',
      rect: { x: 84, y: 74, w: 28, h: 16 },
      walkTo: { x: 98, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'turnon') {
          api.setFlag('waterOn');
          api.say('Brown water. Nice.');
          return true;
        }
        if (verb === 'turnoff') {
          api.setFlag('waterOn', false);
          api.say('The pipes groan in protest.');
          return true;
        }
      },
    },
    {
      id: 'cupboard',
      name: 'cupboard',
      rect: { x: 58, y: 34, w: 24, h: 24 },
      walkTo: { x: 70, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          if (!api.flag('cupboardOpen')) {
            api.setFlag('cupboardOpen');
            api.say(api.flag('flashlightTaken') ? 'Empty now.' : "Hey, a flashlight!");
          } else api.say("It's already open.");
          return true;
        }
        if (verb === 'close') {
          api.setFlag('cupboardOpen', false);
          return true;
        }
      },
    },
    {
      id: 'flashlightobj',
      name: 'flashlight',
      rect: { x: 62, y: 44, w: 16, h: 8 },
      walkTo: { x: 70, y: 122 },
      visible: (api) => api.flag('cupboardOpen') && !api.flag('flashlightTaken'),
      onVerb: (verb, api) => {
        if (verb === 'pickup') {
          api.setFlag('flashlightTaken');
          api.pickUp('flashlight');
          api.say('Got the flashlight.');
          return true;
        }
      },
    },
    {
      id: 'drawer',
      name: 'drawer',
      rect: { x: 126, y: 92, w: 26, h: 8 },
      walkTo: { x: 139, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          if (!api.flag('drawerOpen')) {
            api.setFlag('drawerOpen');
            api.say(api.flag('batteriesTaken') ? 'Rubber bands and regret.' : 'Batteries! Score.');
          } else api.say("It's already open.");
          return true;
        }
        if (verb === 'close') {
          api.setFlag('drawerOpen', false);
          return true;
        }
      },
    },
    {
      id: 'batteriesobj',
      name: 'batteries',
      rect: { x: 130, y: 92, w: 14, h: 8 },
      walkTo: { x: 139, y: 122 },
      visible: (api) => api.flag('drawerOpen') && !api.flag('batteriesTaken'),
      onVerb: (verb, api) => {
        if (verb === 'pickup') {
          api.setFlag('batteriesTaken');
          api.pickUp('batteries');
          api.say('Batteries acquired.');
          return true;
        }
      },
    },
    {
      id: 'fridge',
      name: 'refrigerator',
      rect: { x: 248, y: 52, w: 34, h: 60 },
      walkTo: { x: 240, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          if (!api.flag('fridgeOpen')) {
            api.setFlag('fridgeOpen');
            api.say('The light inside flickers. Something smells... alive.');
          } else api.say("It's already open.");
          return true;
        }
        if (verb === 'close') {
          api.setFlag('fridgeOpen', false);
          return true;
        }
        if (verb === 'read') {
          api.say("A magnet says: World's Best Mad Scientist.");
          return true;
        }
      },
    },
    {
      id: 'cheeseobj',
      name: 'old cheese',
      rect: { x: 256, y: 78, w: 16, h: 12 },
      walkTo: { x: 240, y: 124 },
      visible: (api) => api.flag('fridgeOpen') && !api.flag('cheeseTaken'),
      onVerb: (verb, api) => {
        if (verb === 'pickup') {
          api.setFlag('cheeseTaken');
          api.pickUp('cheese');
          api.say('Ew. Ew. Ew. ...Might be useful.');
          return true;
        }
      },
    },
    {
      id: 'backdoor',
      name: 'back door',
      rect: { x: 184, y: 52, w: 28, h: 56 },
      walkTo: { x: 198, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'walk') {
          api.say('Boarded shut from the outside. (Chapter 3)');
          return true;
        }
      },
    },
  ],
};

const cellar: Room = {
  id: 'cellar',
  walk: { x1: 20, x2: 300, y1: 114, y2: 138 },
  draw(ctx, api) {
    const power = api.flag('powerOn');
    // stone walls
    ctx.fillStyle = power ? '#4a4a52' : '#2a2a36';
    ctx.fillRect(0, 0, 320, 104);
    ctx.strokeStyle = power ? '#3a3a42' : '#20202c';
    ctx.lineWidth = 1;
    for (let r = 0; r < 7; r++) {
      ctx.beginPath();
      ctx.moveTo(0, 14.5 + r * 14);
      ctx.lineTo(320, 14.5 + r * 14);
      ctx.stroke();
      for (let c = 0; c < 11; c++) {
        ctx.beginPath();
        ctx.moveTo(((r % 2) * 16 + c * 32 + 0.5) % 320, 0.5 + r * 14);
        ctx.lineTo(((r % 2) * 16 + c * 32 + 0.5) % 320, 14.5 + r * 14);
        ctx.stroke();
      }
    }
    // dirt floor
    ctx.fillStyle = power ? '#4a3a2a' : '#2e2418';
    ctx.fillRect(0, 104, 320, 40);
    // wooden stairs up (left)
    ctx.fillStyle = power ? '#5a4028' : '#3a2a1a';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(16, 50 + i * 10, 44 - i * 5, 8);
    }
    // hanging bulb
    ctx.fillStyle = '#333333';
    ctx.fillRect(159, 0, 2, 18);
    ctx.fillStyle = power ? '#ffee99' : '#555555';
    ctx.beginPath();
    ctx.arc(160, 22, 4, 0, Math.PI * 2);
    ctx.fill();
    // fuse box
    ctx.fillStyle = '#666670';
    ctx.fillRect(140, 44, 24, 30);
    ctx.strokeStyle = '#44444e';
    ctx.strokeRect(140.5, 44.5, 23, 29);
    ctx.fillStyle = power ? '#44dd44' : '#dd4444';
    ctx.fillRect(149, 50, 6, 4);
    ctx.fillStyle = '#222222';
    ctx.fillRect(150, 58, 4, 10);
    // crates
    ctx.fillStyle = power ? '#6a4a2a' : '#453017';
    ctx.fillRect(210, 84, 34, 28);
    ctx.fillRect(220, 62, 30, 22);
    ctx.strokeStyle = power ? '#4a3018' : '#302010';
    ctx.strokeRect(210.5, 84.5, 33, 27);
    ctx.strokeRect(220.5, 62.5, 29, 21);
    if (api.flag('cratesOpen') && !api.flag('crowbarTaken')) {
      ctx.fillStyle = '#8899aa';
      ctx.fillRect(216, 90, 20, 3);
      ctx.fillRect(233, 88, 4, 7);
    }
    // furnace
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(270, 48, 36, 64);
    ctx.fillStyle = '#222222';
    ctx.fillRect(276, 66, 24, 20);
    ctx.fillStyle = '#cc5511';
    ctx.fillRect(279, 70, 18, 12);
    ctx.fillStyle = '#ff8833';
    ctx.fillRect(283, 73, 6, 6);
    // cobwebs
    ctx.strokeStyle = power ? '#888899' : '#555566';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(24, 20);
    ctx.moveTo(12, 0);
    ctx.lineTo(24, 10);
    ctx.moveTo(0, 14);
    ctx.lineTo(14, 18);
    ctx.stroke();
  },
  objects: [
    {
      id: 'cellarexit',
      name: 'stairs up',
      rect: { x: 14, y: 46, w: 48, h: 66 },
      walkTo: { x: 46, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('foyer', { x: 284, y: 126 });
          return true;
        }
      },
    },
    {
      id: 'fusebox',
      name: 'fuse box',
      rect: { x: 140, y: 44, w: 24, h: 30 },
      walkTo: { x: 152, y: 120 },
      onVerb: (verb, api) => {
        if (verb === 'turnon') {
          if (api.flag('powerOn')) api.say("It's already humming.");
          else {
            api.setFlag('powerOn');
            api.say('KA-CHUNK. The whole house hums to life.');
          }
          return true;
        }
        if (verb === 'turnoff') {
          if (api.flag('powerOn')) {
            api.setFlag('powerOn', false);
            api.say('Why did I do that.');
          } else api.say("It's already off.");
          return true;
        }
        if (verb === 'open' || verb === 'read') {
          api.say("A label says: DON'T. Signed, Dr. Fred.");
          return true;
        }
      },
    },
    {
      id: 'crates',
      name: 'crates',
      rect: { x: 208, y: 60, w: 44, h: 52 },
      walkTo: { x: 228, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'pull') {
          if (!api.flag('cratesOpen')) {
            api.setFlag('cratesOpen');
            api.say(api.flag('crowbarTaken') ? 'Empty. Well, emptier.' : "There's a crowbar in here!");
          } else api.say('Already rummaged through.');
          return true;
        }
        if (verb === 'read') {
          api.say("Stenciled on the side: 'LAB SUPPLIES — FRAGILE — TENTACLE FOOD'.");
          return true;
        }
      },
    },
    {
      id: 'crowbarobj',
      name: 'crowbar',
      rect: { x: 214, y: 86, w: 24, h: 10 },
      walkTo: { x: 228, y: 122 },
      visible: (api) => api.flag('cratesOpen') && !api.flag('crowbarTaken'),
      onVerb: (verb, api) => {
        if (verb === 'pickup') {
          api.setFlag('crowbarTaken');
          api.pickUp('crowbar');
          api.say('One crowbar. Now we negotiate with boards.');
          return true;
        }
      },
    },
    {
      id: 'furnace',
      name: 'furnace',
      rect: { x: 270, y: 48, w: 36, h: 64 },
      walkTo: { x: 262, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          api.say('FWOOSH. Nope. Eyebrows are important to me.');
          return true;
        }
        if (verb === 'turnoff') {
          api.say("The dial only has two settings: ON and ETERNAL.");
          return true;
        }
      },
    },
    {
      id: 'cobwebs',
      name: 'cobwebs',
      rect: { x: 0, y: 0, w: 26, h: 22 },
      onVerb: (verb, api) => {
        if (verb === 'whatis') {
          api.say('Cobwebs. Something with too many legs lives there.');
          return true;
        }
        if (verb === 'pickup' || verb === 'pull') {
          api.say('The web twitched. PASS.');
          return true;
        }
      },
    },
  ],
};

const hall: Room = {
  id: 'hall',
  walk: { x1: 16, x2: 302, y1: 114, y2: 138 },
  draw(ctx) {
    // wallpaper
    ctx.fillStyle = '#3a2a3e';
    ctx.fillRect(0, 0, 320, 104);
    ctx.fillStyle = '#443248';
    for (let c = 0; c < 16; c++) {
      ctx.fillRect(c * 20 + 6, 0, 8, 104);
    }
    // floor
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(0, 104, 320, 40);
    ctx.strokeStyle = '#3a2718';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108.5 + i * 5);
      ctx.lineTo(320, 108.5 + i * 5);
      ctx.stroke();
    }
    // window with moonlight (left)
    ctx.fillStyle = '#181830';
    ctx.fillRect(20, 34, 26, 34);
    ctx.fillStyle = '#ccccee';
    ctx.beginPath();
    ctx.arc(34, 44, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#554466';
    ctx.strokeRect(20.5, 34.5, 25, 33);
    ctx.beginPath();
    ctx.moveTo(33, 34);
    ctx.lineTo(33, 68);
    ctx.moveTo(20, 51);
    ctx.lineTo(46, 51);
    ctx.stroke();
    // creepy painting
    ctx.fillStyle = '#886633';
    ctx.fillRect(120, 36, 26, 32);
    ctx.fillStyle = '#221a14';
    ctx.fillRect(123, 39, 20, 26);
    ctx.fillStyle = '#ddccaa';
    ctx.fillRect(129, 44, 8, 8);
    ctx.fillStyle = '#111111';
    ctx.fillRect(131, 46, 2, 2);
    ctx.fillRect(135, 46, 2, 2);
    // doors: bathroom, bedroom
    for (const dx of [64, 174]) {
      ctx.fillStyle = '#332211';
      ctx.fillRect(dx - 2, 54, 2, 54);
      ctx.fillRect(dx + 24, 54, 2, 54);
      ctx.fillStyle = '#4a3018';
      ctx.fillRect(dx, 56, 24, 52);
      ctx.fillStyle = '#c8a838';
      ctx.fillRect(dx + 19, 82, 2, 3);
    }
    // glowing door (far right)
    ctx.fillStyle = '#332211';
    ctx.fillRect(234, 54, 2, 54);
    ctx.fillRect(262, 54, 2, 54);
    ctx.fillStyle = '#3a4a20';
    ctx.fillRect(236, 56, 26, 52);
    ctx.fillStyle = '#88ff44';
    ctx.fillRect(236, 106, 26, 2);
    ctx.fillRect(247, 80, 3, 4);
    // stairwell down (right end)
    ctx.fillStyle = '#241810';
    ctx.fillRect(284, 56, 36, 52);
    ctx.fillStyle = '#3a2a1a';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(288 + i * 8, 96 - i * 10, 30 - i * 8, 8);
    }
  },
  objects: [
    {
      id: 'halldown',
      name: 'stairs down',
      rect: { x: 284, y: 56, w: 36, h: 52 },
      walkTo: { x: 292, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk') {
          api.goTo('foyer', { x: 240, y: 126 });
          return true;
        }
      },
    },
    {
      id: 'hallwindow',
      name: 'window',
      rect: { x: 20, y: 34, w: 26, h: 34 },
      walkTo: { x: 33, y: 120 },
      onVerb: (verb, api) => {
        if (verb === 'open') {
          api.say('Painted shut. Naturally.');
          return true;
        }
        if (verb === 'whatis') {
          api.say('A view of the front yard. Long way down.');
          return true;
        }
      },
    },
    {
      id: 'creepypainting',
      name: 'creepy painting',
      rect: { x: 120, y: 36, w: 26, h: 32 },
      walkTo: { x: 133, y: 120 },
      onVerb: (verb, api) => {
        if (verb === 'whatis' || verb === 'read') {
          api.say('The eyes follow you. Of COURSE they do.');
          return true;
        }
        if (verb === 'pull' || verb === 'push') {
          api.say("It's nailed to the wall. Someone anticipated me.");
          return true;
        }
      },
    },
    {
      id: 'bathroomdoor',
      name: 'bathroom door',
      rect: { x: 62, y: 54, w: 28, h: 54 },
      walkTo: { x: 76, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'walk') {
          api.goTo('bathroom', { x: 40, y: 128 });
          return true;
        }
      },
    },
    {
      id: 'bedroomdoor',
      name: 'bedroom door',
      rect: { x: 172, y: 54, w: 28, h: 54 },
      walkTo: { x: 186, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'walk') {
          api.goTo('bedroom', { x: 280, y: 128 });
          return true;
        }
      },
    },
    {
      id: 'greendoor',
      name: 'glowing door',
      rect: { x: 234, y: 54, w: 30, h: 54 },
      walkTo: { x: 249, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'walk' || verb === 'unlock') {
          api.goTo('lab', { x: 40, y: 128 });
          return true;
        }
        if (verb === 'read') {
          api.say("A sign says: 'LAB — KNOCK FIRST — SERIOUSLY'.");
          return true;
        }
      },
    },
  ],
};

const lab: Room = {
  id: 'lab',
  walk: { x1: 20, x2: 210, y1: 116, y2: 138 },
  draw(ctx, api) {
    const won = api.flag('gameWon');
    // lab walls
    ctx.fillStyle = '#20303a';
    ctx.fillRect(0, 0, 320, 104);
    // green ambient glow from machine
    if (!won) {
      const grad = ctx.createRadialGradient(268, 70, 4, 268, 70, 90);
      grad.addColorStop(0, 'rgba(80,255,80,0.35)');
      grad.addColorStop(1, 'rgba(80,255,80,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 320, 104);
    }
    // floor
    ctx.fillStyle = '#38424a';
    ctx.fillRect(0, 104, 320, 40);
    ctx.strokeStyle = '#2a343c';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108.5 + i * 5);
      ctx.lineTo(320, 108.5 + i * 5);
      ctx.stroke();
    }
    // door back to hall
    ctx.fillStyle = '#332211';
    ctx.fillRect(8, 54, 2, 54);
    ctx.fillRect(34, 54, 2, 54);
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(10, 56, 24, 52);
    // arcade machine (left)
    ctx.fillStyle = '#5a2a6a';
    ctx.fillRect(56, 60, 26, 52);
    ctx.fillStyle = '#111111';
    ctx.fillRect(60, 66, 18, 14);
    if (api.flag('fredDistracted')) {
      for (let i = 0; i < 40; i++) {
        const c = ['#ff4444', '#44ff44', '#4444ff', '#ffff44'][Math.floor(Math.random() * 4)];
        ctx.fillStyle = c;
        ctx.fillRect(61 + Math.floor(Math.random() * 16), 67 + Math.floor(Math.random() * 12), 2, 2);
      }
    } else {
      ctx.fillStyle = '#223022';
      ctx.fillRect(61, 67, 16, 12);
    }
    ctx.fillStyle = '#ffcc00';
    ctx.fillRect(64, 84, 10, 3);
    ctx.fillStyle = '#cc2244';
    ctx.fillRect(66, 90, 6, 6);
    // console with dials (center)
    ctx.fillStyle = '#445560';
    ctx.fillRect(150, 88, 40, 24);
    for (const [dx, dy] of [[156, 94], [166, 94], [176, 94]]) {
      ctx.fillStyle = '#88ddff';
      ctx.beginPath();
      ctx.arc(dx, dy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = won ? '#444444' : '#ff3333';
    ctx.fillRect(180, 100, 6, 6);
    // Zom-B-Matic (big machine, right)
    ctx.fillStyle = '#556066';
    ctx.fillRect(240, 34, 56, 78);
    ctx.fillStyle = '#3a4248';
    ctx.fillRect(246, 40, 44, 30);
    if (!won) {
      // energy core
      ctx.fillStyle = '#66ff66';
      ctx.beginPath();
      ctx.arc(268, 55, 10 + Math.sin(performance.now() / 120) * 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ccffcc';
      ctx.beginPath();
      ctx.arc(268, 55, 4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#223022';
      ctx.beginPath();
      ctx.arc(268, 55, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    // power cord to wall socket
    ctx.strokeStyle = '#222222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(240, 96);
    if (api.flag('plugPulled')) {
      ctx.lineTo(226, 104);
      ctx.lineTo(220, 112);
    } else {
      ctx.lineTo(224, 100);
      ctx.lineTo(214, 100);
    }
    ctx.stroke();
    // wall socket
    ctx.fillStyle = '#dddddd';
    ctx.fillRect(206, 94, 10, 14);
    ctx.fillStyle = '#333333';
    ctx.fillRect(209, 97, 1, 4);
    ctx.fillRect(212, 97, 1, 4);
    // Sandy strapped to slab beside machine
    ctx.fillStyle = '#775533';
    ctx.fillRect(224, 70, 10, 42);
    if (won) {
      // Sandy freed, standing
      ctx.fillStyle = '#ffaadd';
      ctx.fillRect(225, 74, 8, 16);
      ctx.fillStyle = '#eeb88a';
      ctx.fillRect(226, 66, 6, 7);
      ctx.fillStyle = '#cc4488';
      ctx.fillRect(225, 63, 8, 4);
    } else {
      // Sandy strapped, tilted
      ctx.fillStyle = '#ffaadd';
      ctx.fillRect(225, 76, 8, 30);
      ctx.fillStyle = '#eeb88a';
      ctx.fillRect(226, 72, 6, 6);
      ctx.fillStyle = '#cc4488';
      ctx.fillRect(225, 70, 8, 3);
      // straps
      ctx.fillStyle = '#553322';
      ctx.fillRect(224, 84, 10, 2);
      ctx.fillRect(224, 96, 10, 2);
    }
    // Dr. Fred
    if (api.flag('fredDistracted')) {
      // at the arcade, back turned, arms up
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(84, 82, 10, 18);
      ctx.fillStyle = '#eeb88a';
      ctx.fillRect(85, 74, 8, 8);
      ctx.fillStyle = '#cccccc';
      ctx.fillRect(85, 71, 8, 4);
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(82, 76, 2, 8);
      ctx.fillRect(94, 76, 2, 8);
    } else if (!won) {
      // guarding the machine
      ctx.fillStyle = '#eeeeee';
      ctx.fillRect(196, 78, 12, 22);
      ctx.fillStyle = '#eeb88a';
      ctx.fillRect(197, 68, 10, 10);
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(196, 64, 12, 5);
      ctx.fillStyle = '#dddddd';
      ctx.fillRect(206, 80, 6, 3);
    }
  },
  objects: [
    {
      id: 'labexit',
      name: 'door',
      rect: { x: 8, y: 54, w: 28, h: 54 },
      walkTo: { x: 24, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('hall', { x: 249, y: 128 });
          return true;
        }
      },
    },
    {
      id: 'drfred',
      name: 'Dr. Fred',
      rect: { x: 194, y: 62, w: 18, h: 40 },
      walkTo: { x: 180, y: 124 },
      visible: (api) => !api.flag('fredDistracted') && !api.flag('gameWon'),
      onVerb: (verb, api) => {
        if (verb === 'whatis') {
          api.say('Dr. Fred Edison. Mad as a hatter, twice as sweaty.');
          return true;
        }
        if (verb === 'give') {
          api.say('"I don\'t want your junk! I want a TEST SUBJECT!"');
          return true;
        }
        if (verb === 'push' || verb === 'pull') {
          api.say('He shoves me back. "Not so fast, meddler!"');
          return true;
        }
        api.say('"You\'re too late! The Zom-B-Matic is CHARGED!"');
        return true;
      },
    },
    {
      id: 'arcade',
      name: 'arcade machine',
      rect: { x: 56, y: 60, w: 26, h: 52 },
      walkTo: { x: 76, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'whatis' || verb === 'read') {
          api.say('"METEOR BLASTER 3000". High score: DRF. Of course.');
          return true;
        }
        if (verb === 'turnon' || verb === 'use') {
          if (api.flag('fredDistracted')) {
            api.say("Dr. Fred is hogging it. Look at him go.");
          } else if (api.has('dime')) {
            api.say('It needs a coin. I DO have a dime...');
          } else {
            api.say("It's dark. Needs a coin to boot up.");
          }
          return true;
        }
      },
    },
    {
      id: 'console',
      name: 'console',
      rect: { x: 150, y: 88, w: 40, h: 24 },
      walkTo: { x: 168, y: 124 },
      visible: (api) => !api.flag('gameWon'),
      onVerb: (verb, api) => {
        if (verb === 'unlock' || verb === 'turnoff' || verb === 'use') {
          if (api.has('labkey')) {
            api.setFlag('plugPulled');
            api.setFlag('gameWon');
            api.say('The glowing key fits the shutdown lock! You twist it and the Zom-B-Matic dies. Dr. Fred wails!');
          } else {
            api.say('The shutdown switch is locked. Dr. Fred grins. "Nice try."');
          }
          return true;
        }
        if (verb === 'push') {
          api.say('Dr. Fred slaps your hand. "Hands OFF my science!"');
          return true;
        }
        if (verb === 'read') {
          api.say('Dials read: ZOMBIFICATION 98%... 99%... uh oh.');
          return true;
        }
      },
    },
    {
      id: 'sandy',
      name: 'Sandy',
      rect: { x: 222, y: 62, w: 14, h: 50 },
      walkTo: { x: 208, y: 124 },
      onVerb: (verb, api) => {
        if (api.flag('gameWon')) {
          api.say('"My hero! Now let\'s get OUT of this creepy house."');
          return true;
        }
        if (verb === 'whatis') {
          api.say("That's Sandy! Strapped to the machine!");
          return true;
        }
        if (verb === 'pickup' || verb === 'pull' || verb === 'use') {
          api.say('The straps won\'t budge while the machine is powered.');
          return true;
        }
        api.say('"Dave! Turn off the machine! Pull the PLUG!"');
        return true;
      },
    },
    {
      id: 'plug',
      name: 'power cord',
      rect: { x: 204, y: 92, w: 16, h: 18 },
      walkTo: { x: 200, y: 124 },
      visible: (api) => !api.flag('gameWon'),
      onVerb: (verb, api) => {
        if (verb === 'pull' || verb === 'use' || verb === 'push') {
          if (api.flag('fredDistracted')) {
            api.setFlag('plugPulled');
            api.setFlag('gameWon');
            api.say('You YANK the cord! The Zom-B-Matic dies with a sad WHIRRRrrr...');
          } else {
            api.say('You reach for the plug — Dr. Fred SLAPS your hand away!');
          }
          return true;
        }
        if (verb === 'whatis') {
          api.say('The machine\'s power cord. If only I could reach it...');
          return true;
        }
      },
    },
  ],
};

const MUSIC_KIDS = ['syd', 'razor'];

const bedroom: Room = {
  id: 'bedroom',
  walk: { x1: 16, x2: 300, y1: 116, y2: 138 },
  draw(ctx, api) {
    // wall
    ctx.fillStyle = '#2e2438';
    ctx.fillRect(0, 0, 320, 104);
    ctx.fillStyle = '#372c44';
    for (let c = 0; c < 16; c++) ctx.fillRect(c * 20 + 6, 0, 8, 104);
    // floor
    ctx.fillStyle = '#4a3220';
    ctx.fillRect(0, 104, 320, 40);
    ctx.strokeStyle = '#3a2718';
    ctx.lineWidth = 1;
    for (let i = 0; i < 8; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 108.5 + i * 5);
      ctx.lineTo(320, 108.5 + i * 5);
      ctx.stroke();
    }
    // door back to hall (right)
    ctx.fillStyle = '#332211';
    ctx.fillRect(288, 54, 2, 54);
    ctx.fillRect(314, 54, 2, 54);
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(290, 56, 24, 52);
    // bed (left)
    ctx.fillStyle = '#553a22';
    ctx.fillRect(20, 86, 70, 26);
    ctx.fillStyle = '#7a2e4a';
    ctx.fillRect(20, 80, 70, 10);
    ctx.fillStyle = '#ddccdd';
    ctx.fillRect(22, 82, 18, 10);
    // piano (center)
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(130, 66, 44, 46);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillRect(126, 62, 52, 8);
    ctx.fillStyle = '#eeeeee';
    ctx.fillRect(132, 88, 40, 8);
    ctx.fillStyle = '#111111';
    for (let i = 0; i < 6; i++) ctx.fillRect(136 + i * 6, 88, 2, 5);
    if (api.flag('pianoPlayed') && !api.flag('labkeyTaken')) {
      // revealed compartment glow on the bed
      ctx.fillStyle = '#66ff88';
      ctx.fillRect(52, 84, 6, 3);
    }
    // radio on nightstand (right of piano)
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(210, 96, 20, 16);
    ctx.fillStyle = api.flag('radioFixed') ? '#88ccff' : '#554433';
    ctx.fillRect(213, 99, 10, 8);
    ctx.fillStyle = '#997744';
    ctx.fillRect(224, 99, 3, 3);
    if (api.flag('radioFixed')) {
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 ? '#88ccff' : '#3366aa';
        ctx.fillRect(215 + i, 100 - (i % 3), 1, 2 + (i % 3));
      }
    }
    // window (far right upper)
    ctx.fillStyle = '#181830';
    ctx.fillRect(250, 34, 30, 30);
    ctx.fillStyle = '#ccccee';
    ctx.beginPath();
    ctx.arc(265, 44, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#554466';
    ctx.strokeRect(250.5, 34.5, 29, 29);
    if (api.flag('windowOpen')) {
      ctx.fillStyle = '#05050f';
      ctx.fillRect(250, 50, 30, 14);
    }
    // diary on the bed
    ctx.fillStyle = '#884466';
    ctx.fillRect(70, 82, 12, 8);
    ctx.fillStyle = '#ffddaa';
    ctx.fillRect(75, 83, 2, 6);
  },
  objects: [
    {
      id: 'bedroomexit',
      name: 'door',
      rect: { x: 288, y: 54, w: 28, h: 54 },
      walkTo: { x: 296, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('hall', { x: 186, y: 128 });
          return true;
        }
      },
    },
    {
      id: 'piano',
      name: 'piano',
      rect: { x: 126, y: 62, w: 52, h: 50 },
      walkTo: { x: 152, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'turnon' || verb === 'use' || verb === 'push') {
          if (MUSIC_KIDS.includes(api.kid())) {
            if (!api.flag('pianoPlayed')) {
              api.setFlag('pianoPlayed');
              api.sfx('unlock');
              api.say('You rip into a killer riff! A hidden compartment pops open in the bed!');
            } else {
              api.say('Encore! ...but the secret compartment is already open.');
            }
          } else {
            api.say("I can't play. We need Syd or Razor for this.");
          }
          return true;
        }
        if (verb === 'read' || verb === 'whatis') {
          api.say('A dusty grand piano. Middle C is sticky.');
          return true;
        }
      },
    },
    {
      id: 'compartment',
      name: 'glowing key',
      rect: { x: 48, y: 80, w: 14, h: 10 },
      walkTo: { x: 60, y: 124 },
      visible: (api) => api.flag('pianoPlayed') && !api.flag('labkeyTaken'),
      onVerb: (verb, api) => {
        if (verb === 'pickup') {
          api.setFlag('labkeyTaken');
          api.pickUp('labkey');
          api.say('A glowing key! It practically BEGS to be used on the machine.');
          return true;
        }
      },
    },
    {
      id: 'radio',
      name: 'broken radio',
      rect: { x: 208, y: 94, w: 24, h: 18 },
      walkTo: { x: 218, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'fix') {
          if (api.kid() === 'bernard') {
            if (!api.flag('radioFixed')) {
              api.setFlag('radioFixed');
              api.sfx('switch');
              api.say('A cross of the wires and — it lives! "...meteor spotted near Edison residence..."');
            } else api.say('Working perfectly. You genius.');
          } else {
            api.say("I have no idea how this works. Bernard would.");
          }
          return true;
        }
        if (verb === 'turnon') {
          api.say(api.flag('radioFixed') ? 'It crackles with old news reports.' : "It's busted. Needs fixing.");
          return true;
        }
      },
    },
    {
      id: 'diary',
      name: 'diary',
      rect: { x: 66, y: 80, w: 18, h: 12 },
      walkTo: { x: 76, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'read') {
          if (api.kid() === 'wendy') {
            api.say('Wendy decodes the shorthand: "Fred is helpless before the arcade. A single coin undoes him."');
          } else {
            api.say("It's written in weird shorthand. Wendy could probably read it.");
          }
          return true;
        }
        if (verb === 'pickup') {
          api.say("Reading someone's diary is bad enough. I'll leave it here.");
          return true;
        }
      },
    },
    {
      id: 'bedwindow',
      name: 'window',
      rect: { x: 250, y: 34, w: 30, h: 30 },
      walkTo: { x: 262, y: 122 },
      onVerb: (verb, api) => {
        if (verb === 'open' || verb === 'use') {
          if (api.flag('windowOpen')) {
            api.say('Already open. Nice breeze.');
          } else if (api.kid() === 'jeff') {
            api.setFlag('windowOpen');
            api.sfx('switch');
            api.say('Jeff waxes the sill and — SHWOOP — it slides right open. Gnarly.');
          } else {
            api.say("Painted shut. Jeff and his surf wax could probably free it.");
          }
          return true;
        }
        if (verb === 'whatis') {
          api.say('A window over the porch roof. An escape route, maybe.');
          return true;
        }
      },
    },
  ],
};

const bathroom: Room = {
  id: 'bathroom',
  walk: { x1: 16, x2: 250, y1: 116, y2: 138 },
  draw(ctx, api) {
    const dark = !api.flag('bathLit');
    // tiled walls
    ctx.fillStyle = dark ? '#10161a' : '#2a5a5a';
    ctx.fillRect(0, 0, 320, 104);
    if (!dark) {
      ctx.strokeStyle = '#224a4a';
      ctx.lineWidth = 1;
      for (let r = 0; r < 8; r++) {
        ctx.beginPath();
        ctx.moveTo(0, 13.5 + r * 13);
        ctx.lineTo(320, 13.5 + r * 13);
        ctx.stroke();
      }
      for (let c = 0; c < 20; c++) {
        ctx.beginPath();
        ctx.moveTo(16.5 + c * 16, 0);
        ctx.lineTo(16.5 + c * 16, 104);
        ctx.stroke();
      }
    }
    // red darkroom glow
    if (api.flag('darkroomOn')) {
      const grad = ctx.createRadialGradient(200, 70, 4, 200, 70, 80);
      grad.addColorStop(0, 'rgba(255,40,40,0.4)');
      grad.addColorStop(1, 'rgba(255,40,40,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 320, 104);
    }
    // floor
    ctx.fillStyle = dark ? '#14181c' : '#3a4a4a';
    ctx.fillRect(0, 104, 320, 40);
    // door back to hall (left)
    ctx.fillStyle = '#332211';
    ctx.fillRect(8, 54, 2, 54);
    ctx.fillRect(34, 54, 2, 54);
    ctx.fillStyle = '#2a1c10';
    ctx.fillRect(10, 56, 24, 52);
    // light switch by door
    ctx.fillStyle = '#dddddd';
    ctx.fillRect(44, 74, 5, 9);
    ctx.fillStyle = dark ? '#883333' : '#33aa33';
    ctx.fillRect(45, dark ? 79 : 75, 3, 3);
    // sink + mirror
    ctx.fillStyle = '#bbcccc';
    ctx.fillRect(70, 84, 30, 10);
    ctx.fillStyle = dark ? '#223033' : '#88bbcc';
    ctx.fillRect(74, 44, 22, 26);
    ctx.strokeStyle = '#99aaaa';
    ctx.strokeRect(74.5, 44.5, 21, 25);
    // bathtub
    ctx.fillStyle = '#cfd8d8';
    ctx.fillRect(150, 92, 60, 18);
    ctx.fillStyle = dark ? '#1a2a2a' : '#5a7a7a';
    ctx.fillRect(154, 95, 52, 10);
    // developing tray on a shelf (right)
    ctx.fillStyle = '#333333';
    ctx.fillRect(224, 84, 30, 8);
    ctx.fillStyle = api.flag('photoDeveloped') ? '#442222' : '#222222';
    ctx.fillRect(226, 86, 26, 4);
    if (api.flag('photoDeveloped')) {
      // developed photo pinned above
      ctx.fillStyle = '#e8e0c8';
      ctx.fillRect(228, 60, 22, 18);
      ctx.fillStyle = '#557755';
      ctx.fillRect(230, 62, 18, 8);
      ctx.fillStyle = '#aa3333';
      ctx.fillRect(244, 70, 3, 3);
    }
  },
  objects: [
    {
      id: 'bathexit',
      name: 'door',
      rect: { x: 8, y: 54, w: 28, h: 54 },
      walkTo: { x: 24, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'walk' || verb === 'open') {
          api.goTo('hall', { x: 76, y: 128 });
          return true;
        }
      },
    },
    {
      id: 'lightswitch',
      name: 'light switch',
      rect: { x: 42, y: 72, w: 10, h: 14 },
      walkTo: { x: 44, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'turnon' || verb === 'use' || verb === 'push') {
          api.setFlag('bathLit', !api.flag('bathLit'));
          api.setFlag('darkroomOn', false);
          api.sfx('switch');
          api.say(api.flag('bathLit') ? 'Lights on.' : 'Lights off. Spooky.');
          return true;
        }
        if (verb === 'turnoff') {
          api.setFlag('bathLit', false);
          api.sfx('switch');
          api.say('Lights off.');
          return true;
        }
      },
    },
    {
      id: 'tray',
      name: 'developing tray',
      rect: { x: 222, y: 82, w: 34, h: 12 },
      walkTo: { x: 236, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'use' || verb === 'turnon') {
          if (api.kid() !== 'michael') {
            api.say("This is darkroom chemistry. Michael's the photographer.");
            return true;
          }
          if (api.flag('bathLit')) {
            api.say('Too bright! The film needs total dark. Kill the lights first.');
            return true;
          }
          if (!api.flag('photoDeveloped')) {
            api.setFlag('darkroomOn', true);
            api.setFlag('photoDeveloped');
            api.sfx('unlock');
            api.say("A photo swims into view — the lab, and Fred's OFF-switch, plain as day.");
          } else {
            api.say('Already developed. Nice shot, if I say so myself.');
          }
          return true;
        }
        if (verb === 'read' || verb === 'whatis') {
          api.say(api.flag('photoDeveloped') ? 'The photo shows the lab shutdown lock.' : 'A tray with undeveloped film soaking.');
          return true;
        }
      },
    },
    {
      id: 'mirror',
      name: 'mirror',
      rect: { x: 74, y: 44, w: 22, h: 26 },
      walkTo: { x: 84, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'whatis' || verb === 'read') {
          api.say('You look terrified. Appropriate.');
          return true;
        }
        if (verb === 'open') {
          api.say('Just aspirin and a very old toothbrush.');
          return true;
        }
      },
    },
    {
      id: 'tub',
      name: 'bathtub',
      rect: { x: 150, y: 90, w: 60, h: 20 },
      walkTo: { x: 180, y: 124 },
      onVerb: (verb, api) => {
        if (verb === 'whatis') {
          api.say('A claw-foot tub. Something green is growing in it.');
          return true;
        }
        if (verb === 'use' || verb === 'turnon') {
          api.say("I am NOT taking a bath right now.");
          return true;
        }
      },
    },
  ],
};

export const rooms: Record<string, Room> = {
  frontyard,
  foyer,
  living,
  kitchen,
  cellar,
  hall,
  lab,
  bedroom,
  bathroom,
};
