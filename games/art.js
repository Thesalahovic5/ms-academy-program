/* art.js — light-weight word art for MS Academy Games.
   Emoji + inline SVG only: nothing to download, sharp on cheap Android phones. */
(function () {
  'use strict';

  var M = {
    /* alphabet keywords + everyday nouns */
    apple: '🍎', ball: '⚽', cat: '🐱', dog: '🐶', egg: '🥚', fish: '🐟', goat: '🐐',
    hat: '🎩', insect: '🐞', kite: '🪁', lion: '🦁', milk: '🥛', nose: '👃',
    orange: '🍊', pen: '🖊️', queen: '👑', rabbit: '🐰', sun: '☀️', tree: '🌳',
    umbrella: '☂️', van: '🚐', water: '💧', box: '📦', bat: '🦇', rat: '🐀', bag: '🎒', bed: '🛏️', hen: '🐔', ten: '🔟',
    pig: '🐷', hot: '🔥', pot: '🍲', bus: '🚌', cup: '☕', log: '🪵', mop: '🧹',
    ship: '🚢', shop: '🏪', chair: '🪑', three: '3️⃣',
    black: '⬛', blue: '🟦', flag: '🚩', green: '🟩', grass: '🌿', plane: '✈️',
    star: '⭐', spoon: '🥄', snake: '🐍', drum: '🥁', train: '🚆', frog: '🐸',
    /* colours */
    red: '🟥', yellow: '🟨', purple: '🟪', pink: '🩷', brown: '🟫', white: '⬜', grey: '🩶',
    gray: '🩶', colour: '🎨', color: '🎨',
    /* numbers */
    one: '1️⃣', two: '2️⃣', four: '4️⃣', five: '5️⃣', six: '6️⃣', seven: '7️⃣',
    eight: '8️⃣', nine: '9️⃣', zero: '0️⃣', number: '🔢',
    /* animals */
    cow: '🐄', duck: '🦆', horse: '🐴', sheep: '🐑', bird: '🐦', elephant: '🐘',
    monkey: '🐵', bear: '🐻', bee: '🐝', mouse: '🐭', tiger: '🐯', camel: '🐪',
    giraffe: '🦒', butterfly: '🦋', ant: '🐜', spider: '🕷️',
    /* body */
    eye: '👁️', ear: '👂', mouth: '👄', hand: '✋', arm: '💪', leg: '🦵',
    foot: '🦶', teeth: '🦷', finger: '👆', face: '😊',
    heart: '❤️', brain: '🧠',
    /* food */
    banana: '🍌', bread: '🍞', rice: '🍚', cheese: '🧀', carrot: '🥕', cake: '🎂',
    tomato: '🍅', juice: '🧃', tea: '🍵', coffee: '☕', sugar: '🍬', salt: '🧂',
    meat: '🥩', salad: '🥗', sandwich: '🥪', pizza: '🍕', grape: '🍇', lemon: '🍋',
    potato: '🥔', onion: '🧅', strawberry: '🍓', watermelon: '🍉', honey: '🍯',
    /* family */
    mother: '👩', father: '👨', sister: '👧', brother: '👦', baby: '👶',
    grandma: '👵', grandpa: '👴', family: '👨‍👩‍👧', son: '🧒', name: '🏷️',
    teacher: '🧑‍🏫', doctor: '🧑‍⚕️', farmer: '🧑‍🌾',
    /* classroom */
    book: '📖', pencil: '✏️', door: '🚪', window: '🪟', crayon: '🖍️',
    ruler: '📐', school: '🏫', class: '🏫', homework: '📝',
    notebook: '📓', paper: '📄', question: '❓', answer: '✅', word: '🔤', letter: '🔠',
    /* clothes */
    shirt: '👕', trousers: '👖', shoes: '👟', socks: '🧦', dress: '👗', jacket: '🧥',
    scarf: '🧣', cap: '🧢', gloves: '🧤', belt: '🥋',
    /* toys */
    doll: '🪆', car: '🚗', teddy: '🧸', blocks: '🧱', bike: '🚲', balloon: '🎈',
    puzzle: '🧩', robot: '🤖', game: '🎮', toy: '🪀',
    /* actions */
    run: '🏃', jump: '🤸', eat: '🍽️', drink: '🥤', sleep: '😴', stand: '🧍',
    clap: '👏', wash: '🧼', open: '🔓', sing: '🎤', read: '📖', write: '✍️',
    swim: '🏊', walk: '🚶', draw: '🎨', listen: '👂', speak: '💬',
    smile: '😄', cry: '😢', help: '🤝', work: '🛠️', study: '📚', /* time / places / misc */
    time: '⏰', day: '🌞', night: '🌙', week: '📅', month: '🗓️', year: '📆',
    home: '🏠', house: '🏠', city: '🏙️', street: '🛣️', sea: '🌊', river: '🏞️', mountain: '⛰️', sky: '🌤️', rain: '🌧️', snow: '❄️',
    wind: '🌬️', fire: '🔥', light: '💡', doorbell: '🔔', key: '🔑', money: '💰',
    phone: '📱', computer: '💻', internet: '🌐', email: '📧', photo: '📷',
    film: '🎬', music: '🎵', song: '🎶', story: '📖', news: '📰', map: '🗺️'
  };

  var CAT = {
    letters: '🔤', vowels: '🅰️', blends: '🧩', sight: '👀', reading: '📖',
    colours: '🎨', colors: '🎨', numbers: '🔢', animals: '🐾', body: '🖐️',
    food: '🍎', family: '👨‍👩‍👧', school: '🎒', clothes: '👕', toys: '🧸',
    actions: '🏃', n: '📗', v: '🏃', adj: '🎨', x: '💬'
  };

  var GR = {
    found: '🧱', omar: '🎈', prim3: '3️⃣', prim4: '4️⃣', prim5: '5️⃣', prim6: '6️⃣',
    prep1: '1️⃣', prep2: '2️⃣', prep3: '3️⃣', sec1: '🎓', sec2: '🎓', sec3: '🏆'
  };

  function key(w) {
    var s = String(w == null ? '' : w).toLowerCase().trim();
    var dash = s.lastIndexOf('–');
    if (dash < 0) dash = s.lastIndexOf(' - ');
    if (dash >= 0) s = s.slice(dash + 1).trim();
    s = s.replace(/[.!?,;:"']/g, '').trim();
    if (s.indexOf(' ') >= 0) {
      var parts = s.split(' ');
      for (var i = parts.length - 1; i >= 0; i--) {
        if (M[parts[i]]) return M[parts[i]];
      }
      return '';
    }
    return M[s] || '';
  }

  function direct(w) {
    var s = String(w == null ? '' : w).toLowerCase().trim().replace(/[.!?,;:"']/g, '');
    if (s.indexOf(' ') >= 0) return '';
    return M[s] || '';
  }

  window.ART = {
    emoji: key,
    direct: direct,
    cat: function (k) { return CAT[k] || '📚'; },
    grade: function (id) { return GR[id] || '📚'; }
  };
})();
