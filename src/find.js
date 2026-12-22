// trust: 1 = a good-news source, only blocked words matter; 0 = general news, needs a clear good sign too.
export const SOURCES = [
  ['Humankind', 'UC5O6NXFXe_Bn4nCsbWgONLg', 1], ['MDMotivator', 'UCV60-YzrBdQBKHxvgeu9sIw', 1],
  ['Sam Bentley', 'UCXQbZmsuSr3ndvN8NGlo7oQ', 1], ['The Dodo', 'UCINb0wqPz-A0dV9nARjJlOQ', 1],
  ['ABC News', 'UCBi2mrWuNuyYy4gbM6fU18Q', 0], ['Good Morning America', 'UCH1oRy1dINbMVp3UFWrKP0w', 0],
  ['CBS Evening News', 'UCAeWdyKJXGWmVAXFpgLNNTg', 0], ['NBC News', 'UCeY0bbntWzzVIaj2z3QigXg', 0],
  ['Brut America', 'UCFZ1Dv_jsdIIUgnJVVcbqKQ', 0], ['The Better India', 'UCEwKMXfktjqfaT9JoPB6r-A', 0],
  ['BBC News India', 'UCF4QKhPMP1JybbkIJzIayww', 0], ['Global News', 'UChLtXXpo4Ge1ReTEboVvTDg', 0],
  ['CTV News', 'UCi7Zk9baY1tvdlgxIML8MXg', 0], ['CBC News', 'UCuFFtHWoLl5fauMMD5Ww2jA', 0],
  ['7NEWS Australia', 'UC5T7D-Dh1eDGtsAFCuwv_Sw', 0], ['9 News Australia', 'UCIYLOcEUX6TbBo7HQVF2PKA', 0],
  ['South China Morning Post', 'UC4SUWizzKc1tptprBkWjX2Q', 0], ['CNA', 'UC83jt4dlz1Gjl58fzQrrKZg', 0],
  ['Associated Press', 'UC52X5wxOL_s5yw0dQk7NtgA', 0], ['Washington Post', 'UCHd62-u_v4DvJ8TCFtpi4GA', 0],
  ['Africanews', 'UC1_E8NeF5QHY2dtdLRBCCLA', 0], ['Al Jazeera', 'UCNye-wNBqNL5ZzHSJj3l8Bg', 0],
  ['DW News', 'UCknLrEdhRCp1aegoMqRaCZg', 0], ['Storyful', 'UC5ovaFtNA0Jbq7mf0vdKYjg', 0],
  ['Good Good Good', 'https://www.goodgoodgood.co/articles/rss.xml', 1],
  ['Good News Network', 'https://www.goodnewsnetwork.org/feed/', 1],
  ['Reasons to be Cheerful', 'https://reasonstobecheerful.world/feed/', 1],
  ['Optimist Daily', 'https://www.optimistdaily.com/feed/', 0],
  ['Global Voices', 'https://globalvoices.org/feed/', 0],
  ['UN News', 'https://news.un.org/feed/subscribe/en/news/topic/sdgs/feed/rss.xml', 0],
];

const BLOCK = new RegExp('\\b(' + [
  'dead(ly)?|dea(th|ths)|die[sd]?|dying|kill\\w*|murder\\w*|shoot\\w*|shot|gun\\w*|stab\\w*|assault\\w*|attack\\w*|abus\\w*|rap(e|ed|ing|ist)|traffick\\w*|drug\\w*|smuggl\\w*',
  'crash\\w*|collaps\\w+ (build|mine|bridge)\\w*|wildfires?|bushfires?|flood\\w*|storm\\w*|earthquake|disaster|avalanche|outbreak|virus|measles|ebola|mauled|injur\\w*|wounded|missing|tragic|tragedy|funeral|mourn\\w*|grie\\w+|graves?',
  'war|wars|strikes?|airstrike\\w*|missile\\w*|troops|hezbollah|hamas|israel\\w*|gaza|ukrain\\w*|russia\\w*|iran|terror\\w*|conflict|migrants?|protest\\w*|riot\\w*|genocide',
  'trump|vance|biden|maga|epstein|congress|parliament|senat\\w*|minister|president|election\\w*|democrats?|republicans?|lawmakers?|tariffs?|politic\\w*|abortion|immigration',
  'arrest\\w*|jail\\w*|prison\\w*|court|sentenc\\w*|suspect|police chase|thie(f|ves)|robb\\w*|burglar\\w*|scam\\w*|fraud|lawsuit|sue[sd]?|guilty|accus\\w*|charged|stolen|fired|recall\\w*|warn\\w*|threat\\w*|scandal|slams?|crisis|fear\\w*|outrage|divorce\\w*|racis\\w*|hazing',
  'sponsor\\w*|giveaway|discount|deals?|gift guide|gifts to bring|how to|what to know|what we.re reading|box office|trailer|podcast|recipe|cast of|premiere|talks? (about|season|starring|if)|red carpet|horoscope|stock|bitcoin|crypto|iphone|openai|spacex',
  'donate now|please join|our supporters|your donations?|this week:|good news this week|good news from this week|good news in history|cholesterol|jawbone|good news to get you|guest essay|strippers?|sexual\\w*|stark warning|dragging',
  'shut(s|ting)? down|los(e|es|ing) (their )?jobs|emotional toll|dune|doomsday|movies?|film|celebrity|emmy|press tour|reveals|spills the tea|cat allergy|proud to partner|campaign|originally aired|longest day of the year|project runway|q&a|data cent(er|re)s?|patrol|poll tax|could make history|fashion|brand|sneaky trick|treats my',
].join('|') + ')\\b', 'i');

const GOOD = new RegExp('\\b(' + [
  'surpris\\w+|kindness|kind|heartwarming|sweet(est|ly)?|volunteer\\w*|donat\\w+|donors?|raise[sd]? (\\$|£|€|over|more|nearly|almost)|fundrais\\w*|gifts? (to|for) (kids|children|famil|patients)|gives? (back|away|kids|children)',
  'rescu\\w+|sav(es|ed|ing) (?!money|time)|reunit\\w+|reunion|homecoming|adopt(ed|s|ion)|cancer.free|beat cancer|recover\\w+|survivor|cured?|breakthrough|first (steps|woman|deaf|blind)|world.s (first|oldest)|youngest|oldest',
  '\\d{2,3}.year.old|centenarian|veteran|grandm\\w+|grandad|grandpa|grandfather|teacher|neighbou?rs?|good samaritan|hero(es|ic)?|thank\\w*|tradition|celebrat\\w+|santas?|brings? (joy|holiday|cheer)|cheer|joy(ful)?|smiles?|dream come true|graduat\\w+',
  'restor\\w+|reforest\\w*|replant\\w*|comeback|released? (into|in|back)|hatch\\w*|conservation|clean(s|ed|ing)? (up|energy)|solar|free (meals|school|homes?|books|clinic|food)|tiny homes?|builds? (homes|houses|a school)|win(s|ning)? (long|fight|right|gold|first)',
].join('|') + ')\\b', 'i');

const ANIMAL = /\b(dogs?|puppy|puppies|cats?|kittens?|pets?|horses?|sheep|goats?|cows?|birds?|owls?|frogs?|turtles?|tortoises?|elephants?|tigers?|lions?|bears?|whales?|dolphins?|seals?|monkeys?|kangaroos?|animals?|wildlife|penguins?|camels?|pup|foxe?s?|butterfl\w+|salmon|whippet|chihuahuas?|hamster|raccoons?|bees?|paws?)\b/i;

export const isAnimal = (text, source = '') => source === 'The Dodo' || ANIMAL.test(text);
export const isGood = (text, trust) => !BLOCK.test(text.replace(/world war (ii|two|2)/gi, '')) && (!!trust || GOOD.test(text));

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) =>
  e[0] !== '#' ? ENT[e] ?? m : String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)));
const tag = (x, t) => decode(x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? '').trim();
const clean = s => s.replace(/<[^>]+>/g, '').replace(/\s\|\s.*$/, '').replace(/[#@][\w.]+/g, '').replace(/\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\u200d\ufe0f]/gu, '').replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim();

// A description's first sentence usually says more than a teaser title, when it is a plain sentence.
export function caption(title, desc = '') {
  const t = clean(title);
  const s = clean(desc.split('\n')[0]).match(/^.*?[a-z\d)"”][.!](?=\s|$)/)?.[0] ?? '';
  const plain = s.length > 45 && s.length < 190 && s.length > t.length && !/^(imagine|what|getting|originally|")|\b(Dr|Mr|Mrs|St)\.$|\bdelivers the day|https?:|subscribe|follow|watch|click|here.s|\bwe\b|\bour\b|look(ing)? back|courtesy|copyright|credit/i.test(s);
  return plain ? s : t;
}

const names = new Intl.DisplayNames(['en'], { type: 'region' });
const COUNTRIES = new Map();
for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) {
  const c = String.fromCharCode(a, b), n = names.of(c);
  if (n !== c && !/^(EU|EZ|UN|XA|XB|ZZ|QO)$/.test(c)) COUNTRIES.set(n.toLowerCase(), n);
}
const ALIAS = {
  'United States': 'u\\.s\\.a?|usa|american?s?|new york(ers?)?|los angeles|chicago|texas|florida|california|minneapolis|detroit|atlanta|michigan|virginia|massachusetts|boston|seattle|oregon|ohio|pennsylvania|colorado|arizona|louisiana|tennessee|kentucky|wisconsin|missouri|maryland|new jersey|north carolina|south carolina|montana|georgia, u|brookhaven|arlington|domino.s|nfl|nhl|mlb|staten island',
  'United Kingdom': 'uk|britain|british|england|english town|scotland|scottish|wales|welsh|london|manchester|leeds|glasgow|liverpool|bristol|edinburgh|cardiff|belfast',
  India: 'indian?s?|delhi|mumbai|bengaluru|bangalore|kolkata|chennai|kerala|ladakh|himalayan', Vietnam: 'vietnamese|hanoi|ha noi|da nang|saigon|ho chi minh|hue',
  Canada: 'canadian?s?|toronto|halifax|montr[eé]al|vancouver|saskat\\w+|sask|alberta|ontario|quebec|calgary|edmonton', Australia: 'australian?s?|sydney|melbourne|brisbane|perth|queensland|victoria.s|adelaide',
  Brazil: 'brazilian|s[aã]o paulo|rio de janeiro|amazon rainforest', Spain: 'spanish|madrid|barcelona', France: 'french|paris', Germany: 'german|berlin|munich', Italy: 'italian|rome|milan',
  Japan: 'japanese|tokyo|osaka|kyoto', 'South Korea': 'korean|seoul', China: 'chinese|beijing|shanghai', 'Hong Kong': 'hong kong', Mexico: 'mexican', Colombia: 'colombian|bogot[aá]', Kenya: 'kenyan|nairobi', Nigeria: 'nigerian|lagos',
  Ghana: 'ghanaian|accra', 'South Africa': 'south african|cape town|johannesburg', Philippines: 'filipino|manila|philippine', Indonesia: 'indonesian|jakarta|bali', Iran: 'iranian', Peru: 'peruvian|lima', Netherlands: 'dutch|amsterdam|holland', Ireland: 'irish|dublin', Türkiye: 'turkey|turkish|istanbul', 'New Zealand': 'auckland|wellington|kiwis', Singapore: 'singaporean', Guatemala: 'guatemalan', Palestine: 'palestinian',
};
const PLACES = [...Object.entries(ALIAS), ...[...COUNTRIES].filter(([k]) => k !== 'georgia' && k !== 'jersey' && k !== 'chad' && k !== 'jordan').map(([k, n]) => [n.replace('Hong Kong SAR China', 'Hong Kong').replace('Palestinian Territories', 'Palestine').replace('Myanmar (Burma)', 'Myanmar'), k.replace(/[()]/g, '.').replace(/ sar china/, '')])]
  .map(([n, r]) => [n, new RegExp(`(?<![\\w.])(${r})(?!\\w)`, 'i')]);
// The country named first in the text wins.
export function country(text) {
  let best = null, at = Infinity;
  for (const [n, r] of PLACES) { const i = text.search(r); if (i >= 0 && i < at) { at = i; best = n; } }
  return best;
}

export function parseVideos(xml, [source, , trust]) {
  return (xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? []).map(e => {
    const v = tag(e, 'yt:videoId'), title = tag(e, 'title'), desc = tag(e, 'media:description');
    const about = clean(title + '. ' + desc.split('\n')[0]);
    return { id: 'y' + v, kind: 'video', source, trust, title, about, text: caption(title, desc), url: `https://www.youtube.com/shorts/${v}`, media: v, at: tag(e, 'published') };
  });
}
export function parseArticles(xml, [source, , trust]) {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? []).slice(0, 25).map(e => {
    const raw = decode(e), title = tag(e, 'title'), desc = tag(e, 'description').replace(/<[^>]+>/g, ' ').trim(), url = tag(e, 'link');
    const img = raw.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+)"/)?.[1] ?? raw.match(/<img[^>]*src="([^"]+)"/)?.[1];
    return { id: 'a' + hash(url), kind: 'photo', source, trust, title, about: clean(title + '. ' + desc.slice(0, 300)), text: caption(title), url, media: img && !/logo/i.test(img) ? decode(img) : null, at: new Date(tag(e, 'pubDate')).toISOString() };
  });
}
export const hash = s => { let h = 5381n; for (const c of s) h = (h * 33n ^ BigInt(c.codePointAt(0))) & 0xffffffffffffn; return h.toString(36); };

export async function find(sources = SOURCES) {
  const got = await Promise.allSettled(sources.map(async s => {
    const yt = !s[1].startsWith('http');
    const r = await fetch(yt ? `https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${s[1].slice(2)}` : s[1], { headers: { 'user-agent': 'Mozilla/5.0 (good news feed reader)' }, signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(`${s[0]} ${r.status}`);
    return (yt ? parseVideos : parseArticles)(await r.text(), s);
  }));
  got.forEach(g => g.reason && console.warn('source failed:', g.reason.message));
  return got.flatMap(g => g.value ?? []);
}
