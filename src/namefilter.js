// Username filter. ANY = blocked anywhere in the name. WORD = blocked only as its own word,
// so names like Dickson, Peacock, Cassie or Grape are not caught.
const ANY = "fuck fuk phuck bitch biatch cunt pussy penis vagina porn whore slut dildo boob blowjob handjob nigger nigga faggot wank hentai orgasm horny asshole dumbass jackass titties boner jizz clitoris masturbat molest pedophile rapist hitler deeznuts ligma sugma bullshit shithead".split(" ")
  // romanised swears from other languages (names are A-Z only)
  .concat("bhosdi bhosad madarchod maderchod behenchod bhenchod chutiya chutiye myiru pundachi poorimone thayoli thevidiya thevdiya othapunda lanjakodaka dengey pendejo cabron chinga verga mierda putain salope encule connard fotze arschloch wichser hurensohn vaffanculo cazzo stronzo puttana caralho foda buceta kurwa pierdol jebac spierdalaj blyat cyka pizda ebat orospu siktir amcik kontol memek ngentot bangsat putangina tangina gagoka sharmuta kosomak kusoyaro yarichin shibal ssibal gaesaekki caonima shabi kanker klootzak hoerzoon knulla".split(" "));
const WORD = "ass arse sex sexy cum tit tits dick cock shit anal anus rape nude nudes milf fag nig hoe piss crap damn bastard nazi kkk semen balls nuts thot simp kys".split(" ")
  .concat("chod lauda lavda gand gaand chut bsdk mkc bkl mcbc kunna poori pooru punda thendi kundi pundai sunni modda puku puta puto merde bite pute fick figa minchia porra merda huj chuj suka hui nahui amk pepek tite puki zebi kusomak bakayaro nmsl caoni jiba fitta kuk lul hoer".split(" "));
const SAFE = /scunthorpe|swank/g;

const loose = (w) => w.split("").map((c) => c + "+").join("");
const anyRe = new RegExp(ANY.map(loose).join("|"));
const wordRe = new RegExp("^(" + WORD.map(loose).join("|") + ")$");
const leet = (s) => s.replace(/[01345789]/g, (d) => ({ 0: "o", 1: "i", 3: "e", 4: "a", 5: "s", 7: "t", 8: "b", 9: "g" })[d]);

export function isOffensive(name) {
  const lower = String(name).toLowerCase();
  const joined = lower.replace(/_/g, "");
  if ([joined, leet(joined), joined.replace(/\d/g, "")].some((s) => anyRe.test(s.replace(SAFE, "")))) return true;
  const words = String(name).replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().split(/[^a-z]+/);
  if ([...words, ...leet(lower).split("_"), joined].some((w) => wordRe.test(w))) return true;
  return (lower.match(/\d+/g) || []).includes("69");
}
