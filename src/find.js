// [name, YouTube channel or feed, trust, home, local]
// trust: 1 = a good-news source, only blocked words matter; 0 = general news, needs a clear good sign too.
// home limits how much of a day one country fills; local = every story is from there, so it can be shown.
export const SOURCES = [
  ['Humankind', 'UC5O6NXFXe_Bn4nCsbWgONLg', 1, 'United States'], ['MDMotivator', 'UCV60-YzrBdQBKHxvgeu9sIw', 1, 'United States'],
  ['Sam Bentley', 'UCXQbZmsuSr3ndvN8NGlo7oQ', 1, 'United Kingdom'], ['The Dodo', 'UCINb0wqPz-A0dV9nARjJlOQ', 1, 'United States'],
  ['ABC News', 'UCBi2mrWuNuyYy4gbM6fU18Q', 0, 'United States'], ['Good Morning America', 'UCH1oRy1dINbMVp3UFWrKP0w', 0, 'United States'],
  ['CBS Evening News', 'UCAeWdyKJXGWmVAXFpgLNNTg', 0, 'United States'], ['NBC News', 'UCeY0bbntWzzVIaj2z3QigXg', 0, 'United States'],
  ['Brut America', 'UCFZ1Dv_jsdIIUgnJVVcbqKQ', 0, 'United States'], ['The Better India', 'UCEwKMXfktjqfaT9JoPB6r-A', 0, 'India'],
  ['BBC News India', 'UCF4QKhPMP1JybbkIJzIayww', 0, 'India'], ['Global News', 'UChLtXXpo4Ge1ReTEboVvTDg', 0, 'Canada'],
  ['CTV News', 'UCi7Zk9baY1tvdlgxIML8MXg', 0, 'Canada'], ['CBC News', 'UCuFFtHWoLl5fauMMD5Ww2jA', 0, 'Canada'],
  ['7NEWS Australia', 'UC5T7D-Dh1eDGtsAFCuwv_Sw', 0, 'Australia'], ['9 News Australia', 'UCIYLOcEUX6TbBo7HQVF2PKA', 0, 'Australia'],
  ['South China Morning Post', 'UC4SUWizzKc1tptprBkWjX2Q', 0, 'China'], ['CNA', 'UC83jt4dlz1Gjl58fzQrrKZg', 0, 'Singapore'],
  ['Associated Press', 'UC52X5wxOL_s5yw0dQk7NtgA', 0, 'United States'], ['Washington Post', 'UCHd62-u_v4DvJ8TCFtpi4GA', 0, 'United States'],
  ['Africanews', 'UC1_E8NeF5QHY2dtdLRBCCLA', 0], ['Al Jazeera', 'UCNye-wNBqNL5ZzHSJj3l8Bg', 0],
  ['DW News', 'UCknLrEdhRCp1aegoMqRaCZg', 0], ['Storyful', 'UC5ovaFtNA0Jbq7mf0vdKYjg', 0],
  // Reddit closed its own feeds, so these are read through Monid at about $0.002 each time.
  ['r/MadeMeSmile', 'reddit:MadeMeSmile:day', 1], ['r/UpliftingNews', 'reddit:UpliftingNews:day', 1], ['r/aww', 'reddit:aww:day', 1],
  ['r/HumansBeingBros', 'reddit:HumansBeingBros:week', 1], ['r/wholesome', 'reddit:wholesome:week', 1],
  ['Good Good Good', 'https://www.goodgoodgood.co/articles/rss.xml', 1, 'United States'],
  ['Good News Network', 'https://www.goodnewsnetwork.org/feed/', 1, 'United States'],
  ['Reasons to be Cheerful', 'https://reasonstobecheerful.world/feed/', 1],
  ['Optimist Daily', 'https://www.optimistdaily.com/feed/', 0, 'United States'],
  ['Global Voices', 'https://globalvoices.org/feed/', 0],
  ['UN News', 'https://news.un.org/feed/subscribe/en/news/topic/sdgs/feed/rss.xml', 0],
  ['NHK World', 'UCSPEjw8F2nQDtmUKPFNF7_A', 0, 'Japan'], ['CNA Insider', 'UC_Lnb8ZHqqgLbp-7hltuT9w', 0, 'Singapore'],
  ['ViralPress', 'UCdplnzNV9xon7y3RpV52cxQ', 0], ['TaiwanPlus', 'UCCJBSLNtozkO-NqjpPZujiQ', 0, 'Taiwan'],
  ['The Logical Indian', 'UCUld3m_rLi37zHm5XhbELPQ', 0, 'India'], ['Brut India', 'UCCgQaXjsJ6EdFPZeTFQoSyw', 0, 'India'],
  ['RTÉ News', 'UC8urSFTmQDxaPDEIZ2Fd63Q', 0, 'Ireland'], ['BBC News NI', 'UCNaWa-jK5ehH0od-KiGNeDw', 0, 'United Kingdom'],
  ['RNLI', 'UCtJyE1cNPjz35piKXXXKDEA', 0, 'United Kingdom'], ['10 News', 'UC64A-bbH15b5kN5A32CErOA', 0, 'Australia'],
  ['News24', 'UC_vRepQuzI527GtEP1pGYZw', 0, 'South Africa'], ['SABC News', 'UC8yH-uI81UUtEMDsowQyx1g', 0, 'South Africa'],
  ['BBC News Africa', 'UCvhPRRiwI1_p4OBsY0yz6mg', 0], ['DW Africa', 'UCRtIFvovmIXu9vQ69Tmcbow', 0],
  ['Reuters', 'UChqUTb7kYRX8-EiaN3XFrSQ', 0], ['AFP', 'UC86dbj-lbDks_hZ5gRKL49Q', 0],
  ['BBC Uplifting', 'https://feeds.bbci.co.uk/news/topics/cx2pk70323et/rss.xml', 1, 'United Kingdom', 1],
  ['BBC England', 'https://feeds.bbci.co.uk/news/england/rss.xml', 0, 'United Kingdom', 1],
  ['BBC Wales', 'https://feeds.bbci.co.uk/news/wales/rss.xml', 0, 'United Kingdom', 1],
  ['BBC Northern Ireland', 'https://feeds.bbci.co.uk/news/northern_ireland/rss.xml', 0, 'United Kingdom', 1],
  ['BBC Scotland', 'https://feeds.bbci.co.uk/news/scotland/rss.xml', 0, 'United Kingdom', 1],
  ['Africanews', 'https://www.africanews.com/feed/rss?themes=culture', 0], ['Mongabay', 'https://news.mongabay.com/feed/', 0],
  ['Happy Eco News', 'https://happyeconews.com/feed/', 0], ['Nice News', 'https://nicenews.com/feed/', 0],
  ['Sunny Skyz', 'https://www.sunnyskyz.com/rss_tebow.php', 1, 'United States'], ['SoraNews24', 'https://soranews24.com/feed/', 0, 'Japan'],
  ['Rewilding Europe', 'https://rewildingeurope.com/feed/', 0],
  ['GroundUp', 'https://www.groundup.org.za/sitenews/rss/', 0, 'South Africa', 1], ['Mongabay', 'https://news.mongabay.com/feed/?post_type=post&feedtype=bulletpoints&location=africa', 0],
  ['Mongabay', 'https://news.mongabay.com/feed/?location=latin-america', 0], ['Colombia One', 'https://colombiaone.com/feed/', 0, 'Colombia', 1],
  ['Mongabay India', 'https://india.mongabay.com/feed/', 0, 'India', 1], ['Village Square', 'https://www.villagesquare.in/feed/', 0, 'India', 1],
  ['Free Malaysia Today', 'https://www.freemalaysiatoday.com/category/leisure/feed/', 0, 'Malaysia', 1],
  ['SunStar', 'https://www.sunstar.com.ph/feed', 0, 'Philippines', 1], ['Egyptian Streets', 'https://egyptianstreets.com/feed/', 0, 'Egypt', 1],
  ['Notes from Poland', 'https://notesfrompoland.com/feed/', 0, 'Poland', 1], ['Islands Business', 'https://islandsbusiness.com/feed/', 0],
  ['Good News Network', 'https://www.goodnewsnetwork.org/category/news/inspiring/feed/', 1, 'United States'],
  ['KARE 11', 'UC1JAwKeDUjN2orv5t7LWODQ', 0, 'United States'],
  ['BBC Cumbria', 'https://feeds.bbci.co.uk/news/england/cumbria/rss.xml', 0, 'United Kingdom', 1],
  ['BBC Newsround', 'https://feeds.bbci.co.uk/newsround/rss.xml', 0, 'United Kingdom'],
  ['Anthropocene', 'https://www.anthropocenemagazine.org/feed/', 0],
  ['Hope For Paws', 'UCdu8QrpJd6rdHU9fHl8J01A', 1, 'United States'], ['KSL News', 'UCUKyRkZuMdNv87E8xbObN4g', 0, 'United States'],
  ['11Alive', 'UCzF4Ryn8TKn64md77gS5Q5Q', 0, 'United States'], ['The Project', 'UCorruoVYwGGyND4SZVtrVDQ', 0, 'Australia'],
  ['Dogs Trust', 'UCFJbwDv2x97qldmol1cCC6w', 0, 'United Kingdom'],
];

const BLOCK = new RegExp('\\b(' + [
  'dead(ly)?|dea(th|ths)|suicide|hatred|unemployment|the year in|die[sd]?|dying|kill\\w*|murder\\w*|shoot\\w*|shot|gun\\w*|stab\\w*|assault\\w*|attack\\w*|abus\\w*|rap(e|ed|ing|ist)|traffick\\w*|drug\\w*|smuggl\\w*',
  'crash\\w*|collaps\\w+ (build|mine|bridge)\\w*|wildfires?|bushfires?|flood\\w*|storm\\w*|earthquake|disaster|avalanche|outbreak|virus|measles|ebola|mauled|injur\\w*|wounded|missing|tragic|tragedy|funeral|mourn\\w*|grie\\w+|graves?',
  'war|wars|strikes?|airstrike\\w*|missile\\w*|troops|hezbollah|hamas|israel\\w*|gaza|ukrain\\w*|russia\\w*|iran|terror\\w*|conflict|migrants?|protest\\w*|riot\\w*|genocide',
  'trump|vance|biden|maga|epstein|congress|parliament|senat\\w*|minister|president|election\\w*|democrats?|republicans?|lawmakers?|tariffs?|politic\\w*|abortion|immigration',
  'arrest\\w*|jail\\w*|prison\\w*|court|sentenc\\w*|suspect|police chase|thie(f|ves)|robb\\w*|burglar\\w*|scam\\w*|fraud|lawsuit|sue[sd]?|guilty|accus\\w*|charged|stolen|fired|recall\\w*|warn\\w*|threat\\w*|scandal|slams?|crisis|fear\\w*|outrage|divorce\\w*|racis\\w*|hazing',
  'sponsor\\w*|giveaway|discount|deals?|gift guide|gifts to bring|how to|what to know|what we.re reading|box office|trailer|podcast|recipe|cast of|premiere|talks? (about|season|starring|if)|red carpet|horoscope|stock|bitcoin|crypto|iphone|openai|spacex',
  'donate now|please join|our supporters|your donations?|this week:|good news this week|good news from this week|good news in history|cholesterol|jawbone|good news to get you|guest essay|strippers?|sexual\\w*|stark warning|dragging',
  'shut(s|ting)? down|miss(es|ed|ing)? out|los(e|es|ing) (their )?jobs|emotional toll|dune|doomsday|movies?|film|celebrity|emmy|press tour|reveals|spills the tea|cat allergy|proud to partner|campaign|originally aired|longest day of the year|project runway|q&a|data cent(er|re)s?|patrol|poll tax|could make history|fashion|brand|sneaky trick|treats my',
  'commentary|in memoriam|remembering|notable books|stories to make you smile|facial recognition|racing schedule|electricity|expect holiday traditions|out of worlds|runs up against|lookbook|pregnancy|starbucks|final season|snakes?|asean|darts|michelin|heist|unboxing|run-out',
].join('|') + ')\\b', 'i');

const GOOD = new RegExp('\\b(' + [
  'surpris\\w+|kindness|kind (gesture|act|note|words|strangers?)|heartwarming|sweet(est|ly)?|volunteer\\w*|donat\\w+|donors?|raise[sd]? (\\$|£|€|over|more|nearly|almost)|fundrais\\w*|gifts? (to|for) (kids|children|famil|patients)|gives? (back|away|kids|children)',
  'rescu\\w+|sav(es|ed|ing) (?!money|time)|reunit\\w+|reunion|homecoming|adopt(ed|s|ion)|cancer.free|beat cancer|recover\\w+|survivor|cured?|breakthrough|first (steps|woman|deaf|blind)|world.s (first|oldest)|youngest|oldest',
  '\\d{2,3}.year.old|centenarian|veteran|grandm\\w+|grandad|grandpa|grandfather|teacher|neighbou?rs?|good samaritan|hero(es|ic)?|thank\\w*|tradition|celebrat\\w+|santas?|brings? (joy|holiday|cheer)|cheer|joy(ful)?|smiles?|dream come true|graduat\\w+',
  'restor\\w+|reforest\\w*|replant\\w*|comeback|released? (into|in|back)|hatch\\w*|conservation|clean(s|ed|ing)? (up|energy)|solar|free (meals|school|homes?|books|clinic|food)|tiny homes?|builds? (homes|houses|a school)|win(s|ning)? (long|fight|right|gold|first)',
].join('|') + ')\\b', 'i');

const ANIMAL = /\b(dogs?|puppy|puppies|cats?|kittens?|pets?|horses?|sheep|goats?|cows?|birds?|owls?|frogs?|turtles?|tortoises?|elephants?|tigers?|lions?|bears?|whales?|dolphins?|seals?|monkeys?|kangaroos?|animals?|wildlife|penguins?|camels?|pup|foxe?s?|butterfl\w+|salmon|whippet|chihuahuas?|hamster|raccoons?|bees?|paws?)\b/i;

export const isAnimal = (text, source = '') => source === 'The Dodo' || ANIMAL.test(text);
export const isGood = (text, trust) => !BLOCK.test(text.replace(/world war (ii|two|2)/gi, '')) && (!!trust || GOOD.test(text));

const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
// Sunny Skyz writes an apostrophe as "and#039;".
const decode = s => s.replace(/<!\[CDATA\[|\]\]>/g, '').replace(/and#039;/g, '’').replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) =>
  e[0] !== '#' ? ENT[e] ?? m : String.fromCodePoint(e[1] === 'x' ? parseInt(e.slice(2), 16) : +e.slice(1)));
const tag = (x, t) => decode(x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`))?.[1] ?? '').trim();
const clean = s => s.replace(/<[^>]+>|\s*\[(videos?|photos?|pics?)\]/gi, '').replace(/\s\|\s.*$/, '').replace(/[#@][\w.]+/g, '').replace(/\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}\u200d\ufe0f]/gu, '').replace(/\s+/g, ' ').replace(/ ([,.!?])/g, '$1').trim();

// A description's first sentence usually says more than a teaser title, when it is a plain sentence.
export function caption(title, desc = '') {
  // Some publishers leave their own label on the front, like "copy: 53,000 animals".
  const t = clean(title).replace(/^(copy|caption)?\s*:\s*/i, '');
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
  'United States': 'u\\.s\\.a?|usa|american?s?|new york(?:ers?)?|los angeles|chicago|texas|florida|california|minneapolis|detroit|atlanta|michigan|harlem|nypd|virginia|massachusetts|boston|seattle|oregon|ohio|pennsylvania|colorado|arizona|louisiana|tennessee|kentucky|wisconsin|missouri|maryland|new jersey|north carolina|south carolina|montana|georgia, u|brookhaven|arlington|domino.s|nfl|nhl|mlb|staten island',
  'United Kingdom': 'uk|britain|british|england|english town|scotland|scottish|wales|welsh|london|manchester|leeds|glasgow|liverpool|bristol|edinburgh|cardiff|belfast',
  India: 'indian?s?|delhi|mumbai|bengaluru|bangalore|kolkata|chennai|kerala|ranchi|uttarakhand|ladakh|himalayan', Vietnam: 'vietnamese|hanoi|ha noi|da nang|saigon|ho chi minh|hue',
  Canada: 'canadian?s?|toronto|halifax|montr[eé]al|vancouver|saskat\\w+|sask|alberta|ontario|quebec|calgary|edmonton', Australia: 'australian?s?|sydney|melbourne|brisbane|perth|queensland|victoria.s|adelaide',
  Brazil: 'brazilian|s[aã]o paulo|rio de janeiro|amazon rainforest', Czechia: 'czech|prague', Spain: 'spanish|madrid|barcelona', France: 'french|paris', Germany: 'german|berlin|munich', Italy: 'italian|rome|milan',
  Japan: 'japanese|tokyo|osaka|kyoto', 'South Korea': 'korean|seoul', China: 'chinese|beijing|shanghai', 'Hong Kong': 'hong kong', Mexico: 'mexican', Colombia: 'colombian|bogot[aá]', Kenya: 'kenyan|nairobi', Nigeria: 'nigerian|lagos',
  Ghana: 'ghanaian|accra', 'South Africa': 'south african|cape town|western cape|johannesburg', Philippines: 'filipino|manila|philippine', Indonesia: 'indonesian|jakarta|bali', Iran: 'iranian', Peru: 'peruvian|lima', Netherlands: 'dutch|amsterdam|holland', Ireland: 'irish|dublin|co cork|galway|limerick|kilkenny|co mayo|co kerry', Türkiye: 'turkey|turkish|istanbul', 'New Zealand': 'auckland|wellington|kiwis', Singapore: 'singaporean', Taiwan: 'taiwanese|taipei', Guatemala: 'guatemalan', Palestine: 'palestinian',
};
const PLACES = [...[...COUNTRIES].filter(([k]) => k !== 'georgia' && k !== 'jersey' && k !== 'chad' && k !== 'jordan').map(([k, n]) => [n.replace('Hong Kong SAR China', 'Hong Kong').replace('Palestinian Territories', 'Palestine').replace('Myanmar (Burma)', 'Myanmar'), k.replace(/[()]/g, '.').replace(/ sar china/, '')]).sort((a, b) => b[1].length - a[1].length), ...Object.entries(ALIAS)];
// One pattern for all places: 250 separate ones took most of a timed run's computing time.
const PLACE = new RegExp('(?<![\\w.])(?:' + PLACES.map(p => `(${p[1]})`).join('|') + ')(?!\\w)', 'i');
// The country named first in the text wins; longer names are tried first (French Polynesia, not France).
export function country(text) {
  const m = text.match(PLACE); return m ? PLACES[m.findIndex((g, i) => i && g) - 1][0] : null;
}

export function parseVideos(xml, [source, , trust, home, local]) {
  return (xml.match(/<entry>[\s\S]*?<\/entry>/g) ?? []).map(e => {
    const v = tag(e, 'yt:videoId'), title = tag(e, 'title'), desc = tag(e, 'media:description');
    const about = clean(title) + '. ' + clean(desc.split('\n')[0]);
    return { id: 'y' + v, kind: 'video', source, trust, title, about, home: local ? home : null, text: caption(title, desc), url: `https://www.youtube.com/shorts/${v}`, media: v, at: tag(e, 'published') };
  });
}
// Reading a picture means decoding the whole article, so it waits until one is asked for.
function picture(e) {
  const raw = decode(e), img = raw.match(/<(?:media:content|media:thumbnail|enclosure)[^>]*url="([^"]+)"/)?.[1] ?? raw.match(/<img[^>]*src="([^"]+)"/)?.[1];
  return img && !/logo/i.test(img) ? decode(img).replace(/^http:/, 'https:').replace(/(ichef\.bbci\.co\.uk\/ace\/standard)\/240\//, '$1/800/') : null;
}
export function parseArticles(xml, [source, , trust, home, local]) {
  return (xml.match(/<item>[\s\S]*?<\/item>/g) ?? []).slice(0, 25).map(e => {
    const title = tag(e, 'title'), desc = tag(e, 'description').replace(/<[^>]+>/g, ' ').trim(), url = tag(e, 'link');
    const about = clean(title) + '. ' + clean(desc.slice(0, 300));
    return { id: 'a' + hash(url), kind: 'photo', source, trust, title, about, home: local ? home : null, text: caption(title), url, get media() { return picture(e); }, at: new Date(tag(e, 'pubDate')).toISOString() };
  });
}
// Popular posts only: upright videos, and links to news stories, which keep the news site as their source.
export function parseReddit(posts, [source, , trust]) {
  return posts.filter(p => p.score >= 500 && !p.over_18 && !p.spoiler).flatMap(p => {
    const pic = p.preview?.images?.[0]?.source, video = p.url?.match(/^https:\/\/v\.redd\.it\/(\w+)/)?.[1], title = clean(p.title);
    const base = { id: 'r' + p.id, trust, title, about: title, home: null, text: title, media: pic?.url ?? null, at: new Date(p.created_utc * 1000).toISOString() };
    if (video) return pic?.height > pic?.width ? { ...base, kind: 'video', source, embed: 'rd:' + video, url: 'https://www.reddit.com' + p.permalink } : [];
    return p.post_hint === 'link' && !/redd\.?it/.test(p.domain) ? { ...base, kind: 'photo', source: p.domain.replace(/^www\./, ''), url: p.url } : [];
  });
}
async function reddit(s, key) {
  const [, subreddit, timeframe] = s[1].split(':');
  const r = await fetch('https://api.monid.ai/v1/run', { method: 'POST', headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' }, signal: AbortSignal.timeout(25000), body: JSON.stringify({ provider: 'scrapecreators', endpoint: '/reddit/subreddit-posts', input: { queryParams: { subreddit, sort: 'top', timeframe } } }) });
  const d = await r.json().catch(() => ({}));
  if (!d.output?.posts) throw new Error(`${s[0]} ${r.status} ${d.errorCode ?? d.status ?? ''}`);
  return parseReddit(d.output.posts, s);
}
export const hash = s => { let h = 5381n; for (const c of s) h = (h * 33n ^ BigInt(c.codePointAt(0))) & 0xffffffffffffn; return h.toString(36); };

export async function find(sources = SOURCES, report = () => {}, key) {
  const got = await Promise.allSettled(sources.map(async s => {
    if (s[1].startsWith('reddit:')) return reddit(s, key);
    const yt = !s[1].startsWith('http');
    let r;
    // For hours at a time, YouTube's feeds fail about half of all requests at random.
    for (let left = yt ? 3 : 1; left && !r?.ok; left--) {
      if (r) await new Promise(done => setTimeout(done, 1500));
      r = await fetch(yt ? `https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH${s[1].slice(2)}` : s[1], { headers: { 'user-agent': 'Mozilla/5.0 (good news feed reader)' }, signal: AbortSignal.timeout(15000) });
    }
    if (!r.ok) throw new Error(`${s[0]} ${r.status}`);
    return (yt ? parseVideos : parseArticles)(await r.text(), s);
  }));
  got.forEach((g, i) => report(sources[i], g.reason ? String(g.reason.message).slice(0, 120) : null));
  return got.flatMap(g => g.value ?? []);
}

// The big patterns are built on first use, which costs more than using them. Doing it while the Worker starts keeps it out of each run's 10 ms.
for (const s of ['a', '’', 'a', '’', 'a', '’']) { isGood(s, 0); country(s); isAnimal(s); caption(s, s); }
