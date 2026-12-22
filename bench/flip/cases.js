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
// Written before the short answer was tuned, never used while tuning.
const holdout = [
  ["My car is 11 years old and needs a repair for 2,800. It is worth about 3,500. I drive 9,000 km a year, mostly to work. A decent used car costs 12,000 and I have 9,000 saved.", "repair the old car", "buy the used car"],
  ["My daughter is 15 and wants to spend a school year in Canada. It costs 24,000. We have 40,000 in savings. She is good at school but shy, and her best friend is going too.", "let her go for the full year", "offer a three month exchange"],
  ["I run a cafe with 12 tables. A delivery app would take 28% of each order. My average order is 22 and ingredients cost me 30% of the price. The kitchen is idle from 2 to 5 pm.", "join the delivery app", "stay off it"],
  ["I am a freelance designer. One client makes up 65% of my income of 84,000 and offers me a permanent job for 78,000 with five weeks of holiday.", "take the permanent job", "stay freelance"],
  ["Our gym has 600 members at 49 a month. A budget gym with a price of 25 opens nearby in three months. Our lease runs for four more years.", "lower our price to 35", "keep the price and add small group classes"],
  ["I inherited 60,000. I have a mortgage of 210,000 at 3.1% interest and an emergency fund that covers one month. I am 41 with two kids.", "pay down the mortgage", "invest the money"],
  ["We are a team of six and get about 300 support emails a week, each taking 6 minutes. An AI tool for 400 a month promises to answer half of them. Our customers are mostly over 60.", "buy the AI tool", "hire a part time person for 1,900 a month"],
  ["I have been offered a talk at a big conference in five weeks. It is unpaid, travel costs me 900, and 1,200 people in my field attend. I have never spoken in front of more than 30 people.", "accept the talk", "decline and start with smaller events"],
  ["Our old dog needs an operation for 4,200. The vet says 60% chance of one to two more good years. She is 12 and otherwise healthy. We have 7,000 in savings.", "have the operation done", "go for pain relief and care"],
  ["I teach piano to 22 students at 45 an hour. I have a waiting list of 14 and have not raised prices in five years. Other teachers here charge 60 to 70.", "raise the price to 60 for everyone", "raise it only for new students"],
  ["We want to build a small extension for 85,000 to work from home. Renting a desk nearby costs 320 a month. We plan to live here for at least ten more years.", "build the extension", "rent the desk"],
  ["My co-founder wants to work only three days a week from now on because of a new baby, for the same pay and shares. We have been running for two years and just reached 15,000 in monthly revenue.", "agree to it for a year", "ask for lower pay in return"],
];
// Written before the Sanskrit methods (rules, conditions, roles, objection) were first run. Never used while tuning.
const holdout2 = [
  ["I am 29 and have been accepted to a two-year full-time master's degree. It costs 38,000 in fees. I earn 58,000 now and my employer would pay for a part-time degree that takes four years.", "do the full-time degree", "do the part-time degree"],
  ["Our bakery's oven is 15 years old and broke down three times this year. Each repair cost about 900 and we lost a day of sales worth 1,400 each time. A new oven costs 26,000 and uses 30% less energy.", "buy the new oven", "keep repairing the old one"],
  ["My mother is 81 and fell twice this winter. She lives alone two hours away and wants to stay in her house. We have a spare room, two teenagers and both of us work full time.", "ask her to move in with us", "organise help in her own home"],
  ["I run an online shop for handmade bags with 40 orders a month at 120 each. A department store wants 300 bags at 55 each, to be paid 90 days after delivery. A bag costs me 38 in material and takes three hours.", "accept the order", "decline it"],
  ["We are getting married in eight months. A 90-guest wedding costs 32,000 and my partner's parents offered to pay half. We are also saving for a flat and have 45,000.", "have the big wedding", "have a small one with 25 guests"],
  ["I manage a team of nine. My best engineer delivers twice as much as the others, but two colleagues have complained that he is rude in meetings. He asked for a promotion to team lead.", "promote him", "tell him not yet"],
  ["I have 14,000 in credit card debt at 19% interest and 11,000 in savings. My job is safe and I can put aside 700 a month.", "use the savings to pay down the debt", "keep the savings and pay it off monthly"],
  ["Our software start-up has 35 small customers who pay 60 a month. A large company offers 90,000 for a custom version that would take our three developers five months.", "take the custom project", "stay with our product"],
  ["My son is 10 and has played violin for four years. For six months he has cried before practice twice a week and says he wants to stop. His teacher says he is very talented.", "let him stop", "make him continue until summer"],
  ["We rent out a flat for 1,500 a month. The tenants have paid on time for six years. The market rent is now about 1,950 and our own mortgage payment rises by 280 a month.", "raise the rent to the market level", "raise it a little and keep the tenants"],
  ["I am 52 and was offered a severance package of ten months' salary to leave voluntarily. The company has announced two more rounds of layoffs. I have worked there for 19 years in a specialised role.", "take the package", "stay"],
  ["Our village shop makes 1,100 profit a month. The lease ends in four months and the landlord wants 400 more a month for a new five-year contract. A supermarket opened 6 km away last year and sales fell 12%.", "sign the new lease", "close the shop"],
];
const shape = (list) => list.map(([facts, a, b]) => ({ facts, a, b }));
export const sets = { dev: shape(dev), holdout: shape(holdout), holdout2: shape(holdout2) };
