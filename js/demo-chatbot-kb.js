/* Blue Flame Heating & Air demo assistant. Rule-based widget, no LLM,
   never guesses. Knowledge base: fictional demo company facts only.
   Engine pattern copied from the AgentX site bot (js/chatbot.js):
   normalize, word-boundary match for patterns of 3 chars or fewer,
   bestIntent scoring, first miss clarifies, second miss hands over.
   Demo size: Premium (about 60 intents, English + Roman Urdu core).
   Copy rule: short sentences, plain words, no em-dashes. */
(function () {
  "use strict";

  var PHONE = "(713) 555-0148";
  var EMAIL = "hello@blueflame-demo.example";

  var INTENTS = [
    { id: "greeting", patterns: ["hello", "hi", "hey", "salam", "assalam", "good morning", "good afternoon", "good evening", "who are you", "what is blue flame", "about your company", "blue flame"],
      en: "Hi, I am the Blue Flame assistant. We fix and install heating and cooling systems in Houston and nearby areas. Ask me about prices, hours, or booking a visit. What do you need?",
      ur: "Assalam-o-Alaikum. Main Blue Flame ka assistant hun. Hum Houston or aas paas ke areas me heating or cooling systems theek karte hain or naye lagate hain. Prices, hours ya visit ki booking, jo chahiye pooch len. Aap ko kya chahiye?",
      chips: ["What services do you offer?", "How much is a visit?", "Book a visit"] },
    { id: "services", patterns: ["services", "what do you do", "what services", "do you repair", "do you install", "ac repair", "furnace repair", "what can you fix"],
      en: "We repair and install AC units and furnaces. We also do tune-ups, thermostat installs, duct cleaning, and indoor air quality checks. Tell me what is wrong and I will point you to the right visit.",
      ur: "Hum AC units or furnaces ki repair or installation karte hain. Tune-ups, thermostat installs, duct cleaning or indoor air quality checks bhi karte hain. Bas ye bataen ke masla kya hai, main sahi visit ki taraf guide kar dunga.",
      chips: ["How much is a diagnostic visit?", "Do you do emergency calls?", "Book a visit"] },
    { id: "hours", patterns: ["hours", "open", "what time", "when are you open", "opening hours", "are you open today", "what time do you close"],
      en: "We are open Monday to Saturday, 7am to 7pm. Our emergency line runs 24/7 for no-heat and no-cool problems.",
      ur: "Hum Monday se Saturday, subah 7 se shaam 7 baje tak khule hote hain. No-heat ya no-cool problems ke liye hamari emergency line 24/7 chalti hai.",
      chips: ["Do you do emergency calls?", "Book a visit"] },
    { id: "areas", patterns: ["areas", "where do you serve", "do you serve", "do you cover", "service area", "come to my area", "locations"],
      en: "We serve Houston, Katy, Cypress, Sugar Land, and The Woodlands. If you are just outside these areas, call us and we will check.",
      ur: "Hum Houston, Katy, Cypress, Sugar Land or The Woodlands me service dete hain. Agar aap in areas se thora bahar hain to call kar len, hum check kar lenge.",
      chips: ["Do you serve Katy?", "Book a visit"] },
    { id: "emergency", patterns: ["emergency", "urgent", "broken down", "no heat", "no cool", "no cooling", "no heating", "emergency call", "after hours", "night", "weekend"],
      en: "Yes, we take emergency calls 24/7 for no-heat and no-cool problems. Call (713) 555-0148 any time. A technician will be sent out as soon as one is free.",
      ur: "Ji, no-heat ya no-cool problems ke liye hum 24/7 emergency calls lete hain. Kisi bhi waqt (713) 555-0148 par call karen. Jo technician pehle free hoga, use bhej diya jayega.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "diagnostic_price", patterns: ["diagnostic", "diagnstic", "diagnosis", "how much is a visit", "visit cost", "call out fee", "callout", "inspection cost", "how much to come out", "check up cost", "service call", "charge for a service call", "diagnostic fee", "come out fee"],
      en: "A diagnostic visit is $79. If you go ahead with the repair, the $79 is waived. The visit covers finding the fault and giving you a fixed quote before any work starts.",
      ur: "Diagnostic visit $79 ki hai. Agar aap repair karwa len to ye $79 maaf ho jata hai. Is visit me fault dhoonda jata hai or kaam shuru hone se pehle fixed quote diya jata hai.",
      chips: ["How much is a tune-up?", "Book a visit"] },
    { id: "ac_tuneup", patterns: ["ac tune-up", "ac tune up", "air conditioner tune-up", "air conditioner tune up", "tune up", "tuneup", "tuneup cost", "ac service cost", "ac maintenance cost", "how much is a tune-up", "how much is a tune up", "kitne ka tune up", "tune up kitne"],
      en: "An AC tune-up is $89. It covers a full check, cleaning, and a filter check. It takes about an hour. Book one before summer and your unit runs better all season.",
      ur: "AC tune-up $89 ka hai. Furnace tune-up $99 ka hai. Tune-up me full check, safai or filter check shamil hai. Takreeban ek ghanta lagta hai.",
      chips: ["What is the maintenance plan?", "Book a visit"] },
    { id: "furnace_tuneup", patterns: ["furnace tune-up", "furnace tune up", "furnace service", "heater tune-up", "heater tune up", "heating tune-up", "heating tune up", "furnace check", "furnace maintenance cost"],
      en: "A furnace tune-up is $99. It covers a safety check, cleaning, and a full system test. It takes about an hour. Best done before winter starts.",
      ur: "Furnace tune-up $99 ka hai. Is me safety check, safai or full system test shamil hai. Takreeban ek ghanta lagta hai. Winter se pehle karwana sab se behtar hai.",
      chips: ["What is the maintenance plan?", "Book a visit"] },
    { id: "new_install", patterns: ["new ac", "install ac", "replace ac", "replacement", "new unit", "new system", "install a new", "how much is a new ac", "new furnace install"],
      en: "New installs and replacements start with a free estimate. The price depends on the size of your home and the unit you pick. Share your name and number and we will book a free estimate visit.",
      ur: "Naye installs or replacements free estimate se shuru hote hain. Price aap ke ghar ke size or unit par depend karti hai. Apna naam or number de den, hum free estimate visit book kar denge.",
      chips: ["Do you offer financing?", "Book a free estimate"] },
    { id: "maintenance_plan", patterns: ["maintenance plan", "service plan", "membership", "plan", "monthly plan", "yearly plan", "care plan"],
      en: "Our maintenance plan is $19 a month. It covers one AC tune-up and one furnace tune-up a year, plus priority booking and no diagnostic fee on plan visits.",
      ur: "Hamara maintenance plan $19 per month hai. Is me saal me ek AC tune-up or ek furnace tune-up shamil hai. Sath me priority booking milti hai or plan visits par diagnostic fee nahi lagti.",
      chips: ["How much is a tune-up?", "Book a visit"] },
    { id: "booking", patterns: ["book", "booking", "booking karni", "schedule", "make an appointment", "appointment", "book a visit", "arrange a visit", "how do i book"],
      en: "Booking is simple. Tell me your name and phone number here, and the day and time that suit you. We will call you back within business hours to confirm. Or call us direct on (713) 555-0148.",
      ur: "Booking bohat asaan hai. Yahan apna naam or phone number bata den, or wo din or waqt jo aap ko suit kare. Hum business hours me call karke confirm kar denge. Ya direct (713) 555-0148 par call kar len.",
      chips: ["What are your hours?", "How much is a diagnostic visit?"] },
    { id: "speed", patterns: ["how fast", "same day", "same day appointments", "how soon", "when can you come", "can you come", "come today", "come tomorrow", "come tonight", "come out today", "come out tomorrow", "next available", "availability", "urgent booking"],
      en: "Same day visits are often possible if you book before noon. Emergency calls go first. Tell me your area and the problem and I will check the next free slot.",
      ur: "Agar aap dopeher se pehle book karen to same day visit aksar mumkin hoti hai. Emergency calls ko pehle rakha jata hai. Apna area or masla bataen, main agla free slot check kar dunga.",
      chips: ["Do you do emergency calls?", "Book a visit"] },
    { id: "warranty", patterns: ["warranty", "guarantee", "guaranteed", "how long is the warranty", "warranty on repair", "warranty on install"],
      en: "Repairs carry a 1-year labour warranty. New installs carry the manufacturer parts warranty for your unit, plus our 1-year labour warranty. The exact terms are written on your quote.",
      ur: "Repairs par 1 saal ki labour warranty hai. Naye installs par aap ke unit ki manufacturer parts warranty milti hai, sath me hamari 1 saal ki labour warranty. Exact terms aap ke quote par likhi hoti hain.",
      chips: ["How much is a new AC?", "Book a visit"] },
    { id: "payment", patterns: ["payment", "pay", "how do i pay", "do you take card", "cash", "credit card", "deposit", "payment methods", "pay after"],
      en: "We take card or cash. For repairs you pay after the work is done. For installs we take 50% to start and the rest when the job is finished.",
      ur: "Hum card ya cash lete hain. Repairs me payment kaam ho jane ke baad hoti hai. Installs me 50% shuru me or baqi kaam mukammal hone par.",
      chips: ["Do you offer financing?", "Book a visit"] },
    { id: "financing", patterns: ["financing", "finance", "payment plan", "pay monthly", "instalments", "installments", "loan", "credit"],
      en: "We do not offer financing. You can pay by card or cash. For installs we take 50% to start and the rest when the job is finished. Call us if you want to talk through the cost.",
      ur: "Hum financing offer nahi karte. Aap card ya cash se pay kar sakte hain. Installs me 50% shuru me or baqi kaam khatam hone par. Cost par baat karni ho to call kar len.",
      chips: ["How much is a new AC?", "Book a free estimate"] },
    { id: "suburb", patterns: ["katy", "cypress", "sugar land", "woodlands", "do you serve katy", "do you serve cypress", "do you serve sugar land", "do you serve the woodlands", "do you serve houston", "my area", "my town", "my suburb"],
      en: "Yes, we serve Katy, Cypress, Sugar Land, and The Woodlands, as well as Houston itself. If you are just outside these areas, call us and we will check.",
      ur: "Ji, hum Katy, Cypress, Sugar Land or The Woodlands me service dete hain, Houston ke sath sath. Agar aap in se thora bahar hain to call kar len, hum check kar lenge.",
      chips: ["What are your hours?", "Book a visit"] },
    { id: "warm_air", patterns: ["warm air", "blowing warm", "ac not cooling", "not cold", "not cooling", "ac not working", "ac is not working", "ac broken", "ac stopped", "warm air from ac", "thandi hawa", "hawa nahi", "garam hawa"],
      en: "Warm air often means a dirty filter, low refrigerant, or a faulty part. First check your thermostat is set to cool and the filter is clean. If it still blows warm, book a diagnostic visit and we will find the fault.",
      ur: "Garam hawa ka matlab aksar dirty filter, kam refrigerant ya koi faulty part hota hai. Pehle check karen ke thermostat cool par set hai or filter saaf hai. Phir bhi garam hawa aaye to diagnostic visit book karen, hum fault dhoond lenge.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "furnace_no_heat", patterns: ["furnace not heating", "furnace is not heating", "furnace is not working", "heater not working", "heater is not working", "heater stopped working", "heating not working", "furnace broken", "cold house", "furnace stopped"],
      en: "No heat often means a tripped breaker, a pilot or ignition fault, or a dirty filter. Check the thermostat and the breaker first. If it still does not heat, call our 24/7 emergency line on (713) 555-0148.",
      ur: "Heat na aane ki wajah aksar tripped breaker, pilot ya ignition fault, ya dirty filter hoti hai. Pehle thermostat or breaker check karen. Phir bhi heat na aaye to hamari 24/7 emergency line (713) 555-0148 par call karen.",
      chips: ["Do you do emergency calls?", "Book a visit"] },
    { id: "visit_duration", patterns: ["how long", "how long does it take", "duration", "time it takes", "how long is a tune-up", "how long is a tune up", "how long is a repair"],
      en: "A tune-up takes about an hour. A diagnostic visit takes about an hour too. Repairs depend on the fault. We give you a time estimate before any work starts.",
      ur: "Tune-up me takreeban ek ghanta lagta hai. Diagnostic visit me bhi takreeban ek ghanta. Repairs fault par depend karti hain. Kaam shuru hone se pehle hum aap ko time ka andaza de dete hain.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "free_estimate", patterns: ["free estimate", "free quote", "quote", "estimate", "how much will it cost", "price quote"],
      en: "Estimates are free for new installs and replacements. For repairs, the diagnostic visit is $79, and it is waived if you go ahead with the repair. The quote is fixed before any work starts.",
      ur: "Naye installs or replacements ke liye estimates free hain. Repairs ke liye diagnostic visit $79 ki hai, or agar aap repair karwa len to ye maaf ho jati hai. Quote kaam shuru hone se pehle fixed hota hai.",
      chips: ["How much is a new AC?", "Book a free estimate"] },
    { id: "licensed", patterns: ["licensed", "insured", "license", "insurance", "certified", "qualified", "trustworthy", "legit"],
      en: "Yes, we are licensed and insured in Texas. Every technician is background checked. Your quote lists the warranty in writing.",
      ur: "Ji, hum Texas me licensed or insured hain. Har technician background checked hai. Aap ke quote par warranty likh kar di jati hai.",
      chips: ["What services do you offer?", "Book a visit"] },
    { id: "brands", patterns: ["brands", "brand", "which brands", "what brands", "what brands do you", "which brands do you", "do you service", "carrier", "trane", "lennox", "goodman", "rheem", "york"],
      en: "We service all major brands, including Carrier, Trane, Lennox, Goodman, Rheem, and York. Tell us your brand and model and we will bring the right parts.",
      ur: "Hum tamam major brands service karte hain, jin me Carrier, Trane, Lennox, Goodman, Rheem or York shamil hain. Apna brand or model bataen, hum sahi parts le kar aayenge.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "thermostat_install", patterns: ["thermostat", "smart thermostat", "nest", "thermostat install", "thermostat replacement", "new thermostat", "install nest", "install a thermostat", "install smart thermostat"],
      en: "Yes, we install standard and smart thermostats, including Nest. A thermostat install is quoted with the visit. It is often done on the same visit as a tune-up.",
      ur: "Ji, hum standard or smart thermostats lagate hain, Nest samet. Thermostat install ka quote visit ke sath diya jata hai. Ye aksar tune-up wali visit par hi ho jata hai.",
      chips: ["How much is a tune-up?", "Book a visit"] },
    { id: "duct_cleaning", patterns: ["duct cleaning", "ducts", "air ducts", "ductwork", "vents", "vent cleaning"],
      en: "Yes, we clean ducts and vents. It helps with dust and airflow. The price depends on the size of your home. Ask for a quote when you book.",
      ur: "Ji, hum ducts or vents saaf karte hain. Is se dust or airflow behtar hota hai. Price aap ke ghar ke size par depend karti hai. Booking ke waqt quote maang len.",
      chips: ["What is the maintenance plan?", "Book a visit"] },
    { id: "callback", patterns: ["call me back", "contact me", "leave my number", "my number is", "my name is", "call back", "callback", "get in touch", "speak to someone", "leave my details", "call me"],
      en: "No problem. Leave your name and phone number here and we will call you back within business hours. If it is an emergency, call (713) 555-0148 now. This is a demo, so nothing you type here is stored.",
      ur: "Koi masla nahi. Apna naam or phone number yahan de den, hum business hours me call back kar denge. Agar emergency hai to abhi (713) 555-0148 par call karen. Ye ek demo hai, yahan likhi koi cheez store nahi hoti.",
      chips: ["What are your hours?", "Book a visit"] },
    { id: "price_general", patterns: ["how much", "price", "prices", "cost", "rates", "charge for"],
      en: "Our example prices are simple. A diagnostic visit is $79, and it is waived if you go ahead with the repair. An AC tune-up is $89. A furnace tune-up is $99. The maintenance plan is $19 a month. New installs start with a free estimate.",
      ur: "Hamari example prices simple hain. Diagnostic visit $79 ki hai, or repair karwane par maaf ho jati hai. AC tune-up $89 ka hai. Furnace tune-up $99 ka hai. Maintenance plan $19 per month hai. Naye installs free estimate se shuru hote hain.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "contact", patterns: ["phone number", "your number", "phone", "email", "contact", "how do i reach you", "reach you"],
      en: "You can call us on (713) 555-0148, Monday to Saturday, 7am to 7pm. The emergency line runs 24/7. Email is hello@blueflame-demo.example.",
      ur: "Aap humein (713) 555-0148 par call kar sakte hain, Monday se Saturday, subah 7 se shaam 7 baje tak. Emergency line 24/7 chalti hai. Email hello@blueflame-demo.example hai.",
      chips: ["What are your hours?", "Book a visit"] },
    { id: "human", patterns: ["talk to a human", "real person", "actual person", "human", "speak to a person", "talk to someone real"],
      en: "Of course. Call (713) 555-0148 and you will get a real person from the team. Or leave your name and number here and we will call you back within business hours.",
      ur: "Bilkul. (713) 555-0148 par call karen, aap ki baat team ke asli bande se hogi. Ya apna naam or number yahan de den, hum business hours me call back kar denge.",
      chips: ["Book a visit", "What are your hours?"] },
    { id: "thanks", patterns: ["thanks", "thank you", "great", "awesome", "perfect", "nice"],
      en: "Any time. If you need a visit booked, just say the word. Or call us on (713) 555-0148.",
      ur: "Koi baat nahi. Agar visit book karni ho to bas keh den. Ya (713) 555-0148 par call kar len.",
      chips: ["Book a visit", "What services do you offer?"] },
    { id: "repair_vs_replace", patterns: ["repair or replace", "replace or repair", "worth repairing", "should i replace", "should i repair", "old unit", "unit is old", "how long do units last", "lifespan", "ac lifespan", "when should i replace", "too old"],
      en: "A simple rule helps. If your unit is under 10 years old and the repair is small, repair usually wins. If it is 12 to 15 years old, breaks down often, or the repair costs a big share of a new unit, replacement is usually smarter. Book a diagnostic visit and we will give you both numbers in writing, with no pressure either way.",
      ur: "Ek simple rule madad karta hai. Agar unit 10 saal se kam purana hai or repair choti hai, to repair behtar rehti hai. Agar unit 12 se 15 saal purana hai, aksar kharab hota hai, ya repair ka kharcha naye unit ke barabar ka bara hissa hai, to replacement zyada samajhdari hai. Diagnostic visit book karen, hum dono numbers likh kar de denge, koi pressure nahi.",
      chips: ["How much is a diagnostic visit?", "Book a free estimate"] },
    { id: "noise", patterns: ["noise", "banging", "rattling", "squealing", "buzzing", "clicking noise", "grinding", "loud noise", "making noise", "humming", "strange sound", "weird sound"],
      en: "New noises are worth checking. Banging or grinding can mean a loose or worn part. Squealing is often a belt or a motor bearing. Clicking can be electrical. If the noise is loud or getting worse, turn the unit off and book a diagnostic visit so nothing bigger breaks.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "thermostat_problem", patterns: ["thermostat not working", "thermostat is not working", "thermostat stopped working", "thermostat does not work", "thermostat blank", "thermostat screen", "thermostat problem", "thermostat reading", "thermostat dead", "thermostat broken", "thermostat wrong"],
      en: "If the screen is blank, check the batteries first, then the breaker. If the reading looks wrong, the thermostat may need recalibrating or replacing. If it still misbehaves after that, book a diagnostic visit and we will test it on the spot.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "filter", patterns: ["filter", "air filter", "change filter", "change my filter", "replace filter", "filter size", "how often should i change"],
      en: "Most homes should change the filter every 1 to 3 months. Pets or allergies mean monthly is better. A clogged filter makes the unit work harder and can cause weak airflow. We check the filter on every tune-up, and we can tell you the right size for your unit.",
      chips: ["How much is a tune-up?", "Book a visit"] },
    { id: "refrigerant", patterns: ["refrigerant", "freon", "recharge", "low refrigerant", "refrigerant leak", "gas refill"],
      en: "If your AC is low on refrigerant, there is usually a leak. Just topping it up does not fix the cause. On a diagnostic visit we check the level, look for the leak, and quote the repair before any work starts. The diagnostic is $79, waived if you go ahead with the repair.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "high_bills", patterns: ["electric bill", "power bill", "energy bill", "bill is high", "bill so high", "high bill", "save energy", "energy cost", "utility bill", "bills are high"],
      en: "A climbing bill often points to a dirty filter, low refrigerant, duct leaks, or a unit that is losing efficiency with age. A tune-up is a good first step. It is $89 for AC and it covers a full check and cleaning. If the unit is old, we will tell you honestly if a replacement would pay for itself.",
      chips: ["How much is a tune-up?", "Should I repair or replace?"] },
    { id: "heat_pump", patterns: ["heat pump", "heat pumps"],
      en: "Yes, we repair and install heat pumps. They heat and cool in one unit, and they suit Houston weather well. Tune-ups and diagnostics work the same way. A diagnostic visit is $79, waived with the repair.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "mini_split", patterns: ["mini split", "ductless", "ductless mini"],
      en: "Yes, we install and repair ductless mini splits. They are a good fit for garages, additions, and rooms that never cool properly. New installs start with a free estimate.",
      chips: ["Book a free estimate", "How much is a diagnostic visit?"] },
    { id: "air_quality", patterns: ["air quality", "air purifier", "purifier", "air cleaner", "allergies", "allergy", "uv light", "air filtration"],
      en: "We do indoor air quality checks, and we fit air cleaners and UV lights. If dust or allergies are the problem at home, a check will show what is going on. Ask for one with your tune-up and we will run both on the same visit.",
      chips: ["What is the maintenance plan?", "Book a visit"] },
    { id: "humidifier", patterns: ["humidifier", "humidity", "dry air", "air is dry", "feels dry", "dehumidifier"],
      en: "Dry air in winter usually means the home needs a humidifier. We install whole-home humidifiers and dehumidifiers. The right pick depends on your home, so ask for a free estimate and we will size it properly.",
      chips: ["Book a free estimate", "What services do you offer?"] },
    { id: "install_duration", patterns: ["how long to install", "long does it take to install", "does it take to install", "take to install", "install take", "installation take", "install a new ac take", "install a new ac", "does an install take", "long to replace"],
      en: "Most home installs are done in one day. Bigger jobs, like a full system with duct changes, can take two days. We confirm the time in writing with your free estimate, before any work starts.",
      chips: ["Book a free estimate", "How much is a new AC?"] },
    { id: "permits", patterns: ["permit", "permits", "city permit"],
      en: "Yes, installs that need a city permit get one. We handle the permit paperwork as part of the install. It is included in your quote, so there are no surprise fees later.",
      chips: ["Book a free estimate", "How much is a new AC?"] },
    { id: "disposal", patterns: ["haul away", "take away", "dispose", "disposal", "old unit removal", "remove the old", "get rid of the old"],
      en: "Yes, we take the old unit away as part of a replacement install. Removal and disposal are included in the install quote. Nothing is left behind for you to deal with.",
      chips: ["Book a free estimate", "How much is a new AC?"] },
    { id: "reschedule", patterns: ["reschedule", "cancel my appointment", "cancel my visit", "cancel", "change my appointment", "move my appointment", "change my visit", "postpone"],
      en: "No problem. Call (713) 555-0148 and we will move or cancel your visit. If you booked here, leave your name and number and we will call you back to sort the new time.",
      chips: ["Book a visit", "What are your hours?"] },
    { id: "be_home", patterns: ["need to be home", "be home", "someone home", "have to be home", "be there during"],
      en: "An adult needs to be home to let the technician in and sign off at the end. You do not need to watch the work. Most people just carry on with their day while we work.",
      chips: ["Book a visit", "How long does a visit take?"] },
    { id: "offers", patterns: ["offer", "offers", "discount", "discounts", "special", "specials", "deal", "deals", "coupon", "promo", "promotion", "sale"],
      en: "We keep it simple. Our prices are flat and published, so there are no fake deals. The real saving is the maintenance plan at $19 a month. It covers both yearly tune-ups and takes the diagnostic fee off plan visits.",
      chips: ["What is the maintenance plan?", "How much is a tune-up?"] },
    { id: "plumbing_no", patterns: ["plumbing", "plumber", "water heater", "pipes", "burst pipe", "toilet", "faucet"],
      en: "We do heating and cooling only, so plumbing is not our thing. For pipes or a water heater you will need a plumber. If it involves your AC or furnace, we are happy to help.",
      chips: ["What services do you offer?", "Book a visit"] },
    { id: "commercial", patterns: ["commercial", "do you do commercial", "commercial buildings", "office building", "restaurant", "retail store", "warehouse", "business property"],
      en: "Most of our work is homes. We do take light commercial jobs, like small offices and shops, depending on the system. Call (713) 555-0148 with the details and we will tell you straight away if we are the right fit.",
      chips: ["What services do you offer?", "Book a visit"] },
    { id: "second_opinion", patterns: ["second opinion"],
      en: "Happy to give a second opinion. If another company quoted you a big repair or a replacement, book a diagnostic visit. It is $79, waived if you go ahead with us. We will tell you plainly if the first quote looks fair.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "quote_validity", patterns: ["quote valid", "how long is the quote", "long is the quote", "quote good for", "quote good", "price valid", "quote expire", "quote expires"],
      en: "Your quote stays valid for 30 days. The price is fixed in writing before any work starts, and it does not change while the job runs. If anything unexpected shows up, we stop and talk to you first.",
      chips: ["Book a free estimate", "How much is a diagnostic visit?"] },
    { id: "after_hours_fee", patterns: ["after hours fee", "extra charge", "charge extra", "extra fee", "extra after hours", "emergency fee", "weekend fee", "night fee", "fee for emergency", "cost more after hours", "more at night", "charge more"],
      en: "There is no extra after-hours fee. The diagnostic is the same $79 at night or on a weekend, and it is still waived if you go ahead with the repair.",
      chips: ["Do you do emergency calls?", "How much is a diagnostic visit?"] },
    { id: "ac_leak", patterns: ["leaking water", "water leaking", "ac leaking", "leaking from", "leaking", "dripping", "water dripping", "puddle", "leak under"],
      en: "Water around the unit usually means a blocked drain line or a frozen coil that is melting. Turn the unit off if the water is spreading, so it does not damage the floor. Book a diagnostic visit and we will clear it and find the cause.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "weak_airflow", patterns: ["weak airflow", "low airflow", "barely", "air not blowing", "not blowing hard", "airflow"],
      en: "Weak airflow often comes from a clogged filter, blocked vents, or a blower problem. Check the filter first and make sure the vents are open. If it is still weak, book a diagnostic visit and we will trace it.",
      chips: ["How much is a diagnostic visit?", "How often should I change the filter?"] },
    { id: "wont_turn_on", patterns: ["not turning on", "won t turn on", "not turn on", "ac not starting", "not starting", "nothing happens", "ac dead", "won t start"],
      en: "If nothing turns on, check the thermostat batteries and the breaker first. Then check the outdoor unit switch, near the unit outside. If it is still dead, call our emergency line on (713) 555-0148 and we will send a technician.",
      chips: ["Do you do emergency calls?", "How much is a diagnostic visit?"] },
    { id: "frozen", patterns: ["frozen", "freezing up", "ice on", "frost", "iced up"],
      en: "Ice on the unit usually means low refrigerant or poor airflow from a dirty filter. Turn the AC off and let the ice melt, so the unit is not damaged. Then book a diagnostic visit and we will find the cause.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "smells", patterns: ["smell", "burning", "musty", "odor"],
      en: "A musty smell usually means moisture or a dirty coil, and a tune-up with a cleaning often fixes it. A burning smell is different. Turn the unit off and call us, because that can be electrical. If you smell gas, leave the house and call the gas company first.",
      chips: ["How much is a tune-up?", "Book a visit"] },
    { id: "co_safety", patterns: ["carbon monoxide", "smell gas", "gas smell", "co detector", "carbon monoxide detector", "gas leak"],
      en: "Safety first. If you smell gas or your carbon monoxide detector is going off, leave the house now and call 911 or your gas company from outside. Once you are safe, call us on (713) 555-0148 and we will check the furnace when it is cleared.",
      chips: ["Do you do emergency calls?", "Book a visit"] },
    { id: "short_cycling", patterns: ["short cycling", "turns on and off", "on and off", "keeps turning off", "switching on and off", "cycles on and off"],
      en: "Turning on and off again and again is called short cycling. It can come from a dirty filter, low refrigerant, or an oversized unit. It wears the system out fast, so book a diagnostic visit and we will pin it down.",
      chips: ["How much is a diagnostic visit?", "Book a visit"] },
    { id: "tuneup_includes", patterns: ["tune up include", "tuneup include", "included in the tune", "what does the tune up cover", "tune up cover", "tune up includes", "what is included"],
      en: "A tune-up covers a full system check, cleaning of the coils and drain, a filter check, and a test of the thermostat and safety controls. You get a short report at the end, with anything that needs watching.",
      chips: ["How much is a tune-up?", "What is the maintenance plan?"] },
    { id: "agentx_demo", patterns: ["agentx", "who made this", "who built this", "built this chatbot", "this chatbot", "chatbot demo", "demo"],
      en: "This demo was built by AgentX, the team behind this website demo. The bot you are chatting with is the same kind we build for home service companies. It answers from a fixed knowledge base, takes booking details, and hands over to a human when it should. Want one for your business? See https://agentxwebsolutions.com or book a free call: https://calendly.com/wasia2053/30min",
      chips: ["What services do you offer?", "Book a visit"] },
    { id: "bye", patterns: ["bye", "goodbye", "see you", "good night"],
      en: "Take care. If anything changes with your heating or cooling, call us on (713) 555-0148. We are here Monday to Saturday, and the emergency line runs 24/7.",
      chips: ["Book a visit"] }
  ];

  var STARTER_CHIPS = ["What services do you offer?", "How much is a diagnostic visit?", "Do you do emergency calls?", "Book a visit"];
  var ROMAN_URDU = /\b(kya|kaise|kaisi|kab|kitna|kitne|kahan|kaun|kyun|kyu|hai|hain|karna|karni|chahiye|batao|bataein|bataen|mujhe|mera|meri|apka|aapka|karo|karke|wala|wali|mein|nahi|aur|bhi|toh|kia|kr|krna|shukriya|aoa|salam|zabardast|bohat|bohot|acha|theek|rabta|kaam|dikhao|paisa|kitni|kis|koi|yeh|woh|jab|tab|aap|hawa|garam|thandi)\b/;

  function normalize(input) {
    return String(input || "").toLowerCase().normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ").trim();
  }
  function isRomanUrdu(raw) { return ROMAN_URDU.test(normalize(raw)); }

  function matches(normalized, p) {
    if (p.length <= 3) return new RegExp("(^|\\s)" + p + "(\\s|$)").test(normalized);
    return normalized.indexOf(p) !== -1;
  }

  function bestIntent(normalized) {
    var best = { index: -1, score: 0 };
    INTENTS.forEach(function (intent, i) {
      var matched = intent.patterns.filter(function (p) { return matches(normalized, p); })
        .sort(function (a, b) { return b.length - a.length; });
      var score = 0, counted = [];
      matched.forEach(function (p) {
        if (counted.some(function (c) { return c.indexOf(p) !== -1; })) return;
        counted.push(p); score += p.length;
      });
      if (score > best.score) best = { index: i, score: score };
    });
    return best;
  }

  function getReply(input, missCount) {
    var raw = String(input == null ? "" : input);
    var normalized = normalize(raw);
    var urdu = isRomanUrdu(raw);
    if (!normalized) {
      return { text: urdu
        ? "Message khaali aya hai. Aap kya jaanna chahte hain? Services, prices, hours. Ya visit ki booking."
        : "That message came through empty. What would you like to know? Services, prices, hours. Or booking a visit.",
        chips: STARTER_CHIPS, kind: "fallback" };
    }
    var b = bestIntent(normalized);
    if (b.index >= 0 && b.score > 0) {
      var intent = INTENTS[b.index];
      return { text: urdu && intent.ur ? intent.ur : intent.en, chips: intent.chips || [], kind: "answer", intent: intent.id };
    }
    if (missCount + 1 <= 1) {
      return { text: urdu
        ? "Main saaf baat karunga. Main sirf usi maloomat se jawab de sakta hun jo Blue Flame ne mujhe di he, or ye sawal us me nahi he. Main services, prices, areas, hours or booking me madad kar sakta hun. Ya team ko (713) 555-0148 par call kar len, asli banda madad kar dega."
        : "I will be straight with you. I can only answer from the information Blue Flame has given me, and that is not in it. I can help with services, prices, service areas, hours and booking. Or call the team on (713) 555-0148 and a real person will help you.",
        chips: ["What services do you offer?", "How much is a diagnostic visit?", "Book a visit"], kind: "fallback" };
    }
    return { text: urdu
      ? "Main andaza laga kar ghalat jawab nahi dena chahta. Aap ko team ke asli bande se mila deta hun. (713) 555-0148 par call karen, wo khud dekh lega. Ya apna naam or number yahin de den, business hours me call back aa jayegi."
      : "I do not want to guess and give you a wrong answer. Let me put you through to a real person on the team. Call (713) 555-0148 and they will sort it out. Or leave your name and number here and they will call you back within business hours.",
      chips: ["Book a visit", "What are your hours?"], kind: "fallback" };
  }

  if (typeof module !== "undefined") { module.exports = { getReply: getReply, INTENTS: INTENTS }; }

  /* ---------- widget UI ---------- */
  if (typeof document === "undefined") return;

  var CSS = [
    ".bfx{position:fixed;right:20px;bottom:20px;z-index:80;font-family:'Inter Tight','Helvetica Neue',Arial,sans-serif}",
    ".bfx-launch{display:inline-flex;align-items:center;gap:10px;background:#111113;color:#f4f4f2;border:1px solid rgba(255,255,255,.22);border-radius:99px;padding:15px 22px;font:inherit;font-size:15.5px;font-weight:600;cursor:pointer;box-shadow:0 14px 34px rgba(0,0,0,.45);transition:transform .35s cubic-bezier(.22,1,.36,1),opacity .3s,background .3s}",
    ".bfx-launch svg{width:20px;height:20px;color:#ffa02e}",
    ".bfx-launch:hover{transform:translateY(-2px);background:#1b1b1e}",
    ".bfx.open .bfx-launch{opacity:0;transform:scale(.85);pointer-events:none}",
    ".bfx-panel{position:absolute;right:0;bottom:0;width:min(384px,calc(100vw - 32px));height:min(560px,calc(100dvh - 100px));background:#0b0b0d;border:1px solid rgba(255,255,255,.16);border-radius:22px;display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 70px rgba(0,0,0,.6);opacity:0;transform:translateY(14px) scale(.97);transform-origin:bottom right;pointer-events:none;transition:opacity .45s cubic-bezier(.65,0,.15,1),transform .45s cubic-bezier(.65,0,.15,1)}",
    ".bfx.open .bfx-panel{opacity:1;transform:none;pointer-events:auto}",
    ".bfx-head{display:flex;align-items:center;gap:11px;padding:15px 16px;background:#101013;border-bottom:1px solid rgba(255,255,255,.1);color:#f3f3f1}",
    ".bfx-flame{width:38px;height:38px;flex:none;background:#ffa02e;border-radius:11px;display:grid;place-items:center}",
    ".bfx-flame svg{width:20px;height:20px}",
    ".bfx-ht b{display:block;font-size:15.5px;font-weight:650;line-height:1.2;color:#f3f3f1}",
    ".bfx-ht i{font-style:normal;font-size:12px;color:#8c8c92}",
    ".bfx-x{margin-left:auto;background:none;border:0;color:#8c8c92;cursor:pointer;padding:6px;display:grid;place-items:center}",
    ".bfx-x:hover{color:#fff}",
    ".bfx-x svg{width:16px;height:16px}",
    ".bfx-msgs{flex:1;overflow-y:auto;padding:16px 14px 8px;display:flex;flex-direction:column;gap:9px;background:#070708;scrollbar-width:thin}",
    ".bfx-msg{max-width:85%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.55;animation:bfxin .35s cubic-bezier(.22,1,.36,1)}",
    ".bfx-msg.bot{background:#17171a;border:1px solid rgba(255,255,255,.09);border-bottom-left-radius:5px;color:#f3f3f1;align-self:flex-start}",
    ".bfx-msg.user{background:#ffa02e;color:#1a1206;border-bottom-right-radius:5px;align-self:flex-end;font-weight:550}",
    ".bfx-msg a{color:#ffa02e;text-decoration:underline;text-underline-offset:2px;word-break:break-all}",
    ".bfx-msg.user a{color:#1a1206}",
    "@keyframes bfxin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}",
    ".bfx-typing{display:inline-flex;gap:5px;padding:13px 15px}",
    ".bfx-typing span{width:7px;height:7px;border-radius:50%;background:#8c8c92;animation:bfxdot 1.1s infinite}",
    ".bfx-typing span:nth-child(2){animation-delay:.15s}",
    ".bfx-typing span:nth-child(3){animation-delay:.3s}",
    "@keyframes bfxdot{0%,60%,100%{transform:none;opacity:.45}30%{transform:translateY(-4px);opacity:1}}",
    ".bfx-chips{display:flex;flex-wrap:wrap;gap:7px;padding:8px 14px 6px;background:#070708}",
    ".bfx-chips:empty{padding:0}",
    ".bfx-chip{background:transparent;border:1px solid rgba(255,255,255,.25);color:#f3f3f1;border-radius:99px;padding:7px 13px;font:inherit;font-size:13px;font-weight:550;cursor:pointer;transition:background .25s,color .25s,border-color .25s}",
    ".bfx-chip:hover{background:#f3f3f1;color:#050506;border-color:transparent}",
    ".bfx-bar{display:flex;gap:9px;padding:11px 12px;border-top:1px solid rgba(255,255,255,.1);background:#0b0b0d}",
    ".bfx-in{flex:1;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.14);border-radius:99px;padding:11px 15px;font:inherit;font-size:14.5px;color:#f3f3f1;outline:none}",
    ".bfx-in:focus{border-color:#ffa02e}",
    ".bfx-in::placeholder{color:#71717a}",
    ".bfx-send{flex:none;width:42px;height:42px;border-radius:50%;border:0;background:#ffa02e;color:#1a1206;display:grid;place-items:center;cursor:pointer}",
    ".bfx-send svg{width:18px;height:18px}"
  ].join("\n");
  var style = document.createElement("style");
  style.textContent = CSS;
  document.head.appendChild(style);

  var BUBBLE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
  var SEND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>';
  var X = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  var FLAME = '<svg viewBox="0 0 24 24" fill="#1a1206" aria-hidden="true"><path d="M12 2c1 3-2 4.5-2 7a4.5 4.5 0 0 0 9 0c0-1.5-.5-2.5-1.2-3.7C17.3 7 16.5 8.4 15.6 9 15.9 6 14.6 3.4 12 2zM6.8 8.6C6.3 9.8 6 11.1 6 12.5A6 6 0 0 0 18 12.5c0-.4 0-.8-.1-1.2A5.5 5.5 0 0 1 7 12.5c0-1.4-.1-2.7-.2-3.9z" opacity=".95"/></svg>';

  var root = document.createElement("div");
  root.className = "bfx";
  root.innerHTML =
    '<button class="bfx-launch" aria-label="Open chat">' + BUBBLE + '<span>Chat with us</span></button>' +
    '<div class="bfx-panel" role="dialog" aria-label="Blue Flame chat">' +
      '<div class="bfx-head"><span class="bfx-flame">' + FLAME + '</span>' +
        '<div class="bfx-ht"><b>Blue Flame Heating &amp; Air</b><i>Replies are instant.</i></div>' +
        '<button class="bfx-x" aria-label="Close chat">' + X + '</button></div>' +
      '<div class="bfx-msgs"></div>' +
      '<div class="bfx-chips"></div>' +
      '<form class="bfx-bar"><input class="bfx-in" type="text" placeholder="Type your message..." autocomplete="off" aria-label="Type your message">' +
        '<button class="bfx-send" type="submit" aria-label="Send message">' + SEND + '</button></form>' +
    '</div>';
  document.body.appendChild(root);

  var launch = root.querySelector(".bfx-launch"),
      panel = root.querySelector(".bfx-panel"),
      msgs = root.querySelector(".bfx-msgs"),
      chipsBox = root.querySelector(".bfx-chips"),
      form = root.querySelector(".bfx-bar"),
      input = root.querySelector(".bfx-in"),
      opened = false, greeted = false, missCount = 0;

  function esc(t) {
    return t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function linkify(t) {
    return esc(t)
      .replace(/(https?:\/\/[^\s<]+)/g, function (u) {
        var tail = "";
        if (/[.,;:!?\)]$/.test(u)) { tail = u.slice(-1); u = u.slice(0, -1); }
        return '<a href="' + u + '" target="_blank" rel="noopener">' + u.replace(/^https?:\/\//, "") + '</a>' + tail;
      })
      .replace(/([\w.+-]+@[\w-]+\.[\w.]+)/g, '<a href="mailto:$1">$1</a>');
  }
  function scrollDown() { requestAnimationFrame(function () { msgs.scrollTo({ top: msgs.scrollHeight, behavior: "smooth" }); }); }

  function addMsg(text, who) {
    var d = document.createElement("div");
    d.className = "bfx-msg " + who;
    d.innerHTML = linkify(text);
    msgs.appendChild(d);
    scrollDown();
    return d;
  }
  function typing() {
    var d = document.createElement("div");
    d.className = "bfx-msg bot bfx-typing";
    d.innerHTML = "<span></span><span></span><span></span>";
    msgs.appendChild(d);
    scrollDown();
    return d;
  }
  function setChips(list) {
    chipsBox.innerHTML = "";
    (list || []).forEach(function (c) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "bfx-chip"; b.textContent = c;
      b.addEventListener("click", function () { send(c); });
      chipsBox.appendChild(b);
    });
  }
  function botSay(reply) {
    var t = typing();
    setTimeout(function () {
      t.remove();
      addMsg(reply.text, "bot");
      setChips(reply.chips);
    }, 450 + Math.random() * 350);
  }
  function send(text) {
    text = (text || "").trim();
    if (!text) return;
    addMsg(text, "user");
    setChips([]);
    input.value = "";
    var reply = getReply(text, missCount);
    missCount = reply.kind === "answer" ? 0 : missCount + 1;
    botSay(reply);
  }

  function openChat() {
    opened = true;
    root.classList.add("open");
    if (!greeted) {
      greeted = true;
      botSay(getReply("hello", 0));
    }
    if (window.innerWidth > 900) setTimeout(function () { input.focus(); }, 350);
  }
  function closeChat() { opened = false; root.classList.remove("open"); }

  window.openDemoChat = openChat;
  launch.addEventListener("click", function () { opened ? closeChat() : openChat(); });
  root.querySelector(".bfx-x").addEventListener("click", closeChat);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && opened) closeChat(); });
  form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
})();
