const dev = [
  ["I run a bakery with two staff. A second shop costs 90k, I have 110k saved. The first shop makes 60k profit a year and is stable. The new location has more foot traffic and a rent of 5k a month.", "open the second shop now", "wait a year and save more"],
  ["I have a job offer with 20% more pay at a 30 person startup with 14 months of runway. My current employer is stable, I like the team, and I was promised a promotion within a year, not in writing.", "take the startup offer", "stay in the current job"],
  ["Our app has 4,000 users, 3% pay. Churn is 7% a month. We are three engineers. Users ask for a mobile app, and support tickets are mostly about slow loading.", "build the mobile app", "fix speed first"],
  ["Our web shop runs on an eight year old monolith. Releases take a day, there are two outages a year. Revenue is 2 million. A rewrite is estimated at nine months for our team of four.", "rewrite it from scratch", "refactor it step by step"],
  ["I am 34 with 80k saved and want to buy a flat for 600k with help from my parents. Renting the same flat costs 1,900 a month, owning about 2,300. I may move city in four or five years.", "buy the flat", "keep renting"],
  ["We sell software to dentists for 99 a month. 140 customers, nobody has complained about the price, the closest competitor charges 179. Sales are flat for half a year.", "raise the price to 149 for new customers", "keep the price and spend on marketing"],
  ["My best salesperson brings 40% of revenue and is rude to colleagues. Two people have asked to change teams. I talked to them once, and it was better for a month.", "let the salesperson go", "give a final written warning with clear terms"],
  ["I want to learn programming to change careers. I have 12 hours a week and 6k. A bootcamp costs 6k for six months, a self-taught path with a mentor costs 1.5k and may take longer.", "do the bootcamp", "go self-taught with a mentor"],
  ["We are two founders with a prototype and three pilot customers who pay a little. An investor offers 400k for 20%. We can live on savings for eight months.", "take the investment", "keep going without it for now"],
  ["Our team of nine works remotely. Output is fine, but two new hires say they feel lost. An office for two days a week would cost 3k a month, and three people live over an hour away.", "introduce two office days", "stay fully remote and improve onboarding"],
  ["I have written a novel. A small publisher offers a contract with a 2k advance and 8% royalties. I have a newsletter with 9,000 readers in the genre.", "sign with the small publisher", "publish it myself"],
  ["Our nonprofit got an unexpected 50k. Our reserve covers two months. A program with a long waiting list could take 40 more children for a year with the money.", "expand the program", "put it into the reserve"],
];
const shape = (list) => list.map(([facts, a, b]) => ({ facts, a, b }));
export const sets = { dev: shape(dev) };
