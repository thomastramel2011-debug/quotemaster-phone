function field(label, id, value) {
  return "<div class=\"cell\"><label>" + label + "</label><input id=\"" + id + "\" inputmode=\"decimal\" value=\"" + value + "\"></div>";
}
function yesno(label, id) {
  return "<div class=\"cell\"><label>" + label + "</label><select id=\"" + id + "\"><option value=\"0\">No</option><option value=\"1\">Yes</option></select></div>";
}
function countField(label, id, value) {
  return "<div class=\"cell\"><label>" + label + "</label><input id=\"" + id + "\" inputmode=\"numeric\" value=\"" + value + "\"></div>";
}
function winterToggle() {
  return "<div class=\"cell span2\"><label>Winter-date prepay, 10% off</label><select id=\"winter\"><option value=\"0\" selected>No</option><option value=\"1\">Yes</option></select></div>" +
    "<p class=\"note\">Off unless the customer prepays and takes a scheduled winter date. 10% off this job.</p>";
}
function pestPrepayFields() {
  return "<div class=\"cell span2\" id=\"prepaywrap\"><label>Annual prepay offer</label><select id=\"prepay\">" +
    "<option value=\"off\" selected>Off</option>" +
    "<option value=\"year\">3% off a prepaid year</option>" +
    "<option value=\"mosquito\">One free mosquito treatment</option>" +
    "</select></div>" +
    "<p class=\"note\" id=\"prepaynote\">Off unless you turn it on. 3% off a full year of this pest service if prepaid, or one mosquito treatment at $0.</p>";
}
function otherPicker() {
  const wildlifeOptions = offerWildlife()
    ? "<optgroup label=\"Wildlife (check with the office)\">" +
      "<option value=\"wildlifeInspect\">Wildlife inspection</option>" +
      "<option value=\"wildlife\">Wildlife trapping and removal</option>" +
      "</optgroup>"
    : "";
  const wildlifeNote = offerWildlife()
    ? "<p class=\"note\">Check with the office before quoting wildlife.</p>"
    : "<p class=\"note\">Wildlife inspection and trapping: Ask the office.</p>";
  return "<div class=\"cell span2\"><label>Which one</label><select id=\"other\">" +
    "<option value=\"mosquito\">Mosquito</option>" +
    "<option value=\"rodent\">Rodent stations</option>" +
    "<option value=\"rodentService\">Rodent station service, each visit</option>" +
    "<option value=\"rat\">Rat cleanout</option>" +
    "<optgroup label=\"Winter / exclusion\">" +
    "<option value=\"exclusion\">Rodent / foundation exclusion</option>" +
    "<option value=\"vapor\">Vapor barrier</option>" +
    "<option value=\"encapsulation\">Crawl-space encapsulation</option>" +
    "<option value=\"attic\">Attic insulation removal and replacement</option>" +
    "<option value=\"batAttic\">Bat-contaminated attic insulation - remove &amp; replace (R-38)</option>" +
    "<option value=\"bat\">Bat house</option>" +
    "</optgroup>" +
    "<optgroup label=\"Outdoor / winter\">" +
    "<option value=\"driveway\">Driveway pressure washing</option>" +
    "<option value=\"gutter\">Gutter cleaning</option>" +
    "<option value=\"leaves\">Leaf and limb removal</option>" +
    "</optgroup>" +
    "<optgroup label=\"Termite / wood\">" +
    "<option value=\"borate\">Borate treatment</option>" +
    "</optgroup>" +
    wildlifeOptions +
    "<optgroup label=\"One-time service\">" +
    "<option value=\"onetime\">One-time pest</option>" +
    "<option value=\"fleas\">Fleas</option>" +
    "</optgroup></select></div>" +
    wildlifeNote +
    "<div id=\"otherfields\"></div>";
}
// Sheet columns C-EJ and C-BV. Priced only at the drilled rate, not also at the linear-foot rate.
const POST_EXTRAS = [
  ["Expansion joints, linear feet", "ej"],
  ["BV to drill, linear feet", "bv"]
];

const TERM_YEAR = "This agreement stays in force for one year and then year to year. Either party may cancel it in writing at least 30 days before the term ends.";
const TERM_MONTH = "This agreement stays in force month to month. Either party may cancel it in writing at least 30 days before the term ends.";
const TERM_VISIT = "This agreement stays in force service to service, for this visit only.";
const TERM_FLEAS = "This agreement stays in force for two visits, the first visit and one follow-up visit, and then it ends.";

function agreementTerm() {
  const service = document.getElementById("service").value;
  if (service === "pretreat" || service === "post") return TERM_YEAR;
  if (service === "pest") {
    const freq = document.getElementById("freq");
    return freq && freq.value === "onetime" ? TERM_VISIT : TERM_MONTH;
  }
  if (service === "outside") return TERM_MONTH;
  if (service === "inside") return TERM_MONTH;
  const other = document.getElementById("other");
  const kind = other ? other.value : "";
  if (kind === "fleas") return TERM_FLEAS;
  if (kind === "rodentService") return TERM_MONTH;
  if (kind === "rat" || kind === "onetime" || kind === "exclusion" || kind === "vapor" || kind === "encapsulation" || kind === "attic" || kind === "batAttic" || kind === "wildlifeInspect" || kind === "wildlife" || kind === "bat" || kind === "driveway" || kind === "gutter" || kind === "borate" || kind === "leaves") return TERM_VISIT;
  return TERM_MONTH;
}

function refreshOut() {
  const out = document.getElementById("out");
  if (!out) return;
  const serviceEl = document.getElementById("service");
  const service = serviceEl ? serviceEl.value : "";
  if (service === "other") {
    const other = document.getElementById("other");
    const kind = other ? other.value : "";
    if (kind === "fleas") {
      const priced = configuredVisitPrice("fleas");
      const follow = configuredVisitPrice("fleasFollowUp");
      if (priced.status !== "ok" || follow.status !== "ok") {
        out.textContent = "Fleas does not have a confirmed price yet. Ask the office before quoting it.";
        return;
      }
    }
  }
  out.textContent = "Pick a service, then show the price.";
}

function updateTerm() {
  const el = document.getElementById("term");
  if (el) el.textContent = agreementTerm();
}

function render() {
  const service = document.getElementById("service").value;
  let html = field("Square feet", "sqft", "0");
  if (service === "pretreat" || service === "post") {
    html += yesno("Yearly renewal", "renewal");
    html += yesno("Crawl or raised", "crawl");
    html += field("Outside linear ft", "lnft", "0");
    html += field("Inside linear ft", "inln", "0");
    html += field("Pier linear ft", "pierln", "0");
    html += field("Miles, one way", "miles", "0");
  }
  if (service === "post") {
    html += field("Drilled or foamed ft", "drill", "0");
    html += field("Expansion joints", "ej", "0");
    html += field("BV to drill", "bv", "0");
    html += yesno("Booster, 40% of post-treat", "booster");
  }
  if (service === "pest" || service === "outside" || service === "inside") {
    const limited = service === "outside" || service === "inside";
    html += "<div class=\"cell\"><label>How often</label><select id=\"freq\">" +
      "<option value=\"monthly\">Monthly</option>" +
      (limited ? "" :
        "<option value=\"bimonthly\">Every other month</option>") +
      "<option value=\"quarterly\">Quarterly</option>" +
      (limited ? "" :
        "<option value=\"semiannual\">Every six months</option>" +
        "<option value=\"annual\">Once a year</option>" +
        "<option value=\"onetime\">One-time pest</option>") +
      "</select></div>" +
      (service === "outside"
        ? "<p class=\"note\">Outside only, monthly or quarterly. The price is per service: $79 up to 2,500 sq ft, then $10 per started 1,000.</p>"
        : service === "inside"
        ? "<p class=\"note\">Inside only, monthly or quarterly. The price is per service: $79 up to 2,500 sq ft, then $10 per started 1,000.</p>"
        : "<p class=\"note\">The contract price on the sheet is per service: $109 up to 2,500 sq ft, then $10 per started 1,000. One-time pest is a separate price on the sheet, not a contract frequency.</p>");
    if (service === "pest") html += pestPrepayFields();
  }
  if (service === "other") html = otherPicker();
  document.getElementById("panel").innerHTML = html;
  const other = document.getElementById("other");
  if (other) {
    const fill = () => {
      const kind = other.value;
      let extra = "";
      if (kind === "mosquito" || kind === "onetime") extra = field("Square feet", "sqft", "0");
      if (kind === "rodent") extra = field("Number of stations", "stations", "0");
      if (kind === "rodentService") {
        extra = countField("Number of stations", "stations", "0") +
          "<div class=\"cell\"><label>How often</label><select id=\"freq\">" +
          "<option value=\"monthly\">Monthly</option>" +
          "<option value=\"bimonthly\">Every other month</option>" +
          "<option value=\"quarterly\">Quarterly</option>" +
          "</select></div>" +
          "<p class=\"note\">Per visit: $15 a station, $45 minimum. This is the service, not the boxes. Boxes are $25 each under Rodent stations. Rat cleanout is $250. Monthly, every other month, or quarterly.</p>";
      }
      if (kind === "exclusion") {
        extra = countField("Openings to seal", "openings", "0") +
          winterToggle() +
          "<p class=\"note\">$495 includes the first 10 openings, then $45 each.</p>";
      }
      if (kind === "vapor") {
        extra = field("Crawl square feet", "crawlsqft", "0") +
          "<p class=\"note\">$0.95 per square foot of crawl space.</p>";
      }
      if (kind === "encapsulation") {
        extra = field("Crawl square feet", "crawlsqft", "0") +
          yesno("Crawl-space dehumidifier, installed", "dehu") +
          winterToggle() +
          "<p class=\"note\">Dehumidifier, drainage, and sump are separate. Give this quote free when a tech is already writing an exclusion. Drainage and sump are quoted after inspection.</p>";
      }
      if (kind === "attic") {
        extra = field("Attic square feet", "atticsqft", "0") +
          winterToggle() +
          "<p class=\"note\">Does not include wiring, roof repairs, asbestos, or heavy mold work. Confirm equipment or a sub before promising a date. Removal and new insulation are each $1.50 per square foot. The $4,950 minimum applies to the whole job.</p>";
      }
      if (kind === "batAttic") {
        extra = field("Attic square feet", "batatticsqft", "0") +
          "<p class=\"note\">$4.04 per square foot of attic, $4,950 minimum. Includes guano sanitizing, removal, disposal, new blown cellulose to R-38, and equipment rental (vacuum + blower). No separate rental lines.</p>";
      }
      if (kind === "wildlifeInspect") {
        extra = yesno("Waive inspection fee", "waive") +
          "<p class=\"note\">$149, or $0 when removal or exclusion is on the same agreement. Waive starts off.</p>";
      }
      if (kind === "wildlife") {
        extra = countField("Number of animals", "animals", "1") +
          "<p class=\"note\">The first animal is $349 and each additional animal is $99. Do not schedule bat exclusion as a winter job. The quote can be written now. The work is scheduled in the legal season. Exclusion and attic cleanup are separate lines.</p>";
      }
      if (kind === "bat") {
        extra = countField("Number of bat houses", "bathouses", "1") +
          "<p class=\"note\">$40 each. Do not schedule bat exclusion as a winter job. The quote can be written now. The work is scheduled in the legal season.</p>";
      }
      if (kind === "driveway") {
        extra = field("Driveway square feet", "drivewaysqft", "0") +
          "<p class=\"note\">Oil or rust stain treatment, sealing, walks, and a house wash are separate if needed.</p>";
      }
      if (kind === "gutter") {
        extra = field("Gutter linear feet", "gutterlnft", "0") +
          "<p class=\"note\">Includes clearing the gutters and flushing the downspouts, and hauling the debris. Gutter repairs and new guards are separate if found.</p>";
      }
      if (kind === "borate") {
        extra = field("Board feet", "borateboardft", "0") +
          "<p class=\"note\">$4.86 per board foot. No minimum.</p>";
      }
      if (kind === "leaves") {
        extra = "<div class=\"cell span2\"><label>Truck load</label><select id=\"quarters\">" +
          "<option value=\"1\">Quarter truck</option>" +
          "<option value=\"2\">Half truck</option>" +
          "<option value=\"3\">Three-quarter truck</option>" +
          "<option value=\"4\">Full truck</option>" +
          "</select></div>" +
          "<p class=\"note\">Includes gathering leaves, cutting limbs as needed to load, and hauling the debris off the property. Does not include taking down a standing tree or a tree on the roof.</p>";
      }
      if (kind === "fleas") {
        const follow = configuredVisitPrice("fleasFollowUp");
        const amount = follow.status === "ok" ? dollars(follow.amount) : "not set";
        extra = "<p class=\"note\">Scheduled as two visits. The second follow-up visit is " + amount + ".</p>";
      }
      document.getElementById("otherfields").innerHTML = extra;
      updateTerm();
      refreshOut();
    };
    other.addEventListener("change", fill);
    fill();
  }
  const freq = document.getElementById("freq");
  if (freq) freq.addEventListener("change", () => {
    const hide = freq.value === "onetime";
    const wrap = document.getElementById("prepaywrap");
    const note = document.getElementById("prepaynote");
    if (wrap) wrap.hidden = hide;
    if (note) note.hidden = hide;
    updateTerm();
  });
  refreshOut();
  updateTerm();
}

document.getElementById("service").addEventListener("change", render);

function num(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const n = parseFloat(el.value);
  return Number.isFinite(n) ? n : 0;
}
function intNum(id) {
  const el = document.getElementById(id);
  if (!el) return 0;
  const n = parseInt(el.value, 10);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}
function on(id) {
  const el = document.getElementById(id);
  return !!(el && el.value === "1");
}
function line(label, amount) {
  return "<div class=\"row\"><span>" + label + "</span><b>" + dollars(amount) + "</b></div>";
}

function namedSubjectKind(kind) {
  return kind === "rodentService" || kind === "exclusion" || kind === "vapor" || kind === "encapsulation" || kind === "attic" || kind === "batAttic" || kind === "wildlifeInspect" || kind === "wildlife" || kind === "bat" || kind === "driveway" || kind === "gutter" || kind === "borate" || kind === "leaves";
}

function rodentServiceTitle() {
  const freq = document.getElementById("freq");
  const names = { monthly: "monthly", bimonthly: "bimonthly", quarterly: "quarterly" };
  const when = freq && names[freq.value] ? names[freq.value] : "monthly";
  return "Rodent station service, " + when;
}

function leafLoadTitle(quarters) {
  const names = { 1: "quarter truck", 2: "half truck", 3: "three-quarter truck", 4: "full truck" };
  return "Leaf and limb removal, " + (names[quarters] || "quarter truck");
}

function withWinter(lines, job, note) {
  if (on("winter")) {
    const discounted = winterDatePrice(job);
    lines.push(["Winter-date prepay discount (10%)", money(discounted - job)]);
    const extra = "Winter-date prepay discount, 10% off, for a scheduled winter date.";
    note = note ? note + " " + extra : extra;
  }
  return { lines: lines, note: note };
}

function atticQuote(sqft) {
  const parts = atticParts(sqft);
  const lines = [
    ["Attic insulation removal", parts.removal],
    ["New blown-in insulation", parts.insulation]
  ];
  let note = "Does not include wiring, roof repairs, asbestos, or heavy mold work.";
  if (parts.minimumApplies) {
    lines.push(["Minimum applies", money(parts.job - parts.sum)]);
    note += " The $4,950 minimum applies to the whole job.";
  }
  return withWinter(lines, parts.job, note);
}

function needQuote(message) {
  return { lines: [], note: "", need: message };
}

function quoteOther() {
  const kind = document.getElementById("other").value;
  if ((kind === "wildlife" || kind === "wildlifeInspect") && !offerWildlife()) {
    return { lines: [], note: "", unpriced: "wildlife" };
  }
  if (kind === "mosquito") return { lines: [["Mosquito", mosquito(num("sqft"))]], note: "" };
  if (kind === "rodent") return { lines: [["Rodent stations", money(num("stations") * RATES.rodentBox)]], note: "" };
  if (kind === "rat") return { lines: [["Rat cleanout", RATES.ratCleanout]], note: "" };
  if (kind === "onetime") return { lines: [["One-time pest", oneTime(num("sqft"))]], note: "" };
  if (kind === "fleas") {
    const first = configuredVisitPrice("fleas");
    const follow = configuredVisitPrice("fleasFollowUp");
    if (first.status !== "ok" || follow.status !== "ok") return { lines: [], note: "", unpriced: "fleas" };
    return {
      lines: [["Fleas, first visit", first.amount], ["Second follow-up visit", follow.amount]],
      note: "Scheduled as two visits. The second follow-up visit is " + dollars(follow.amount) + "."
    };
  }
  if (kind === "rodentService") {
    const stations = intNum("stations");
    if (stations < 1) return needQuote("Enter the number of stations.");
    return { lines: [[rodentServiceTitle(), rodentStationService(stations)]], note: "" };
  }
  if (kind === "exclusion") {
    const openings = intNum("openings");
    if (openings < 1) return needQuote("Enter the number of openings.");
    const job = exclusionPrice(openings);
    return withWinter([["Rodent / foundation exclusion", job]], job, "");
  }
  if (kind === "vapor") {
    const crawl = num("crawlsqft");
    if (crawl <= 0) return needQuote("Enter the crawl-space square feet.");
    return { lines: [["Vapor barrier", vaporBarrier(crawl)]], note: "" };
  }
  if (kind === "encapsulation") {
    const crawl = num("crawlsqft");
    if (crawl <= 0) return needQuote("Enter the crawl-space square feet.");
    const job = encapsulationPrice(crawl);
    const priced = withWinter(
      [["Crawl-space encapsulation", job]],
      job,
      on("dehu")
        ? "Drainage and sump are quoted after inspection."
        : "Dehumidifier, drainage, and sump are separate. Drainage and sump are quoted after inspection."
    );
    if (on("dehu")) priced.lines.push(["Crawl-space dehumidifier, installed", money(RATES.dehumidifierInstalled)]);
    return priced;
  }
  if (kind === "attic") {
    const attic = num("atticsqft");
    if (attic <= 0) return needQuote("Enter the attic square feet.");
    return atticQuote(attic);
  }
  if (kind === "batAttic") {
    const attic = num("batatticsqft");
    if (attic <= 0) return needQuote("Enter the attic square feet.");
    const job = batAtticInsulation(attic);
    const raw = pricedRate(RATES.batAtticPerSqFt, attic);
    let note = "Includes guano sanitizing, removal, disposal, new blown cellulose to R-38, and equipment rental (vacuum + blower).";
    if (raw < RATES.batAtticMin) note += " The $4,950 minimum applies.";
    return {
      lines: [["Bat-contaminated attic insulation - remove & replace (R-38)", job]],
      note: note
    };
  }
  if (kind === "wildlifeInspect") {
    const waived = on("waive");
    return {
      lines: [["Wildlife inspection", wildlifeInspectionPrice(waived)]],
      note: waived ? "Inspection fee waived because removal or exclusion is on the same agreement." : ""
    };
  }
  if (kind === "wildlife") {
    const animals = intNum("animals");
    if (animals < 1) return needQuote("Enter the number of animals, at least 1.");
    return {
      lines: [["Wildlife trapping and removal", wildlifeRemoval(animals)]],
      note: "Bat exclusion is not a winter job. This quote can be written now. The work is scheduled in the legal season."
    };
  }
  if (kind === "bat") {
    const count = intNum("bathouses");
    if (count < 1) return needQuote("Enter the number of bat houses.");
    return {
      lines: [["Bat house", batHousePrice(count)]],
      note: "Bat exclusion is not a winter job. This quote can be written now. The work is scheduled in the legal season."
    };
  }
  if (kind === "driveway") {
    const driveway = num("drivewaysqft");
    if (driveway <= 0) return needQuote("Enter the driveway square feet.");
    return {
      lines: [["Driveway pressure washing", drivewayWash(driveway)]],
      note: "Oil or rust stain treatment, sealing, walks, and a house wash are separate if needed."
    };
  }
  if (kind === "gutter") {
    const feet = num("gutterlnft");
    if (feet <= 0) return needQuote("Enter the gutter linear feet.");
    return {
      lines: [["Gutter cleaning", gutterCleaning(feet)]],
      note: "Includes clearing the gutters and flushing the downspouts, and hauling the debris. Gutter repairs and new guards are separate if found."
    };
  }
  if (kind === "borate") {
    const boardFt = num("borateboardft");
    if (boardFt <= 0) return needQuote("Enter the board feet.");
    return {
      lines: [["Borate treatment", borateTreatment(boardFt)]],
      note: "Borate treatment at $4.86 per board foot."
    };
  }
  if (kind === "leaves") {
    const quarters = intNum("quarters");
    const price = leafLimbRemoval(quarters);
    if (!price) return needQuote("Choose a truck load from a quarter through a full truck.");
    return {
      lines: [[leafLoadTitle(quarters), price]],
      note: "Includes gathering leaves, cutting limbs as needed to load, and hauling the debris off the property. Does not include taking down a standing tree or a tree on the roof."
    };
  }
  return { lines: [], note: "" };
}

function quoteLines() {
  const service = document.getElementById("service").value;
  const sqft = num("sqft");
  const lines = [];
  let note = "";
  if (service === "pretreat") lines.push(["Pre-treatment", pretreatPrice(sqft)]);
  if (service === "post") {
    const linear = num("lnft") + num("inln") + num("pierln");
    const drilled = num("drill") + POST_EXTRAS.reduce((sum, row) => sum + num(row[1]), 0);
    const post = postTreat(linear, drilled);
    lines.push(on("booster") ? ["Booster", money(post * 0.4)] : ["Post-treatment", post]);
    note = "Post-treatment is outside, inside, and pier linear feet at the sheet rate. Drilled or foamed feet, expansion joints, and BV to drill are billed only at the drilled rate. Square feet is only for the renewal. Pre-treatment stays on square feet.";
  }
  if (service === "pest") {
    const freq = document.getElementById("freq").value;
    const prepayEl = document.getElementById("prepay");
    const offer = prepayEl && freq !== "onetime" ? prepayEl.value : "off";
    if (freq === "onetime") lines.push(["One-time pest", oneTime(sqft)]);
    else if (offer === "year") {
      const visit = contractPest(sqft);
      const yearTotal = pestYearTotal(sqft, freq);
      const discounted = annualPrepayPrice(yearTotal);
      lines.push(["Pest service, prepaid year", yearTotal]);
      lines.push(["Annual prepay discount (3%)", money(discounted - yearTotal)]);
      note = "3% off a full year of pest service when prepaid. Per visit before the offer: " + dollars(visit) + ".";
    } else if (offer === "mosquito") {
      lines.push(["Pest service, each visit", contractPest(sqft)]);
      lines.push(["Mosquito, prepaid-year add-on", 0]);
      note = "Prepaid-year add-on.";
    } else lines.push(["Pest service, each visit", contractPest(sqft)]);
  }
  if (service === "outside") lines.push([outsideOnlyTitle(), outsidePest(sqft)]);
  if (service === "inside") lines.push([insideOnlyTitle(), insidePest(sqft)]);
  if (service === "other") {
    const otherQuote = quoteOther();
    if (otherQuote.unpriced || otherQuote.need) return otherQuote;
    otherQuote.lines.forEach((row) => lines.push(row));
    note = otherQuote.note;
  }
  if ((service === "pretreat" || service === "post") && on("renewal")) {
    lines.push(["Yearly renewal", yearlyRenewal(sqft, num("lnft"), on("crawl"), num("miles"))]);
  }
  return { lines, note };
}

function showPrice() {
  const quote = quoteLines();
  if (quote.unpriced === "wildlife") {
    document.getElementById("out").textContent = "Ask the office before quoting wildlife.";
    return quote;
  }
  if (quote.unpriced) {
    document.getElementById("out").textContent = "Fleas does not have a confirmed price yet. Ask the office before quoting it.";
    return quote;
  }
  if (quote.need) {
    document.getElementById("out").textContent = quote.need;
    return quote;
  }
  if (!quote.lines.length) {
    document.getElementById("out").textContent = "Pick a service, then show the price.";
    return quote;
  }
  const zip = normalizeZip(document.getElementById("czip").value);
  if (!zip) {
    document.getElementById("out").textContent = "Enter a 5-digit zip code before the price. City of Jackson zip codes are 8% tax. Every other zip is 7%.";
    return quote;
  }
  const subtotal = money(quote.lines.reduce((sum, row) => sum + row[1], 0));
  const priced = quoteTax(subtotal);
  let html = "<div class=\"costhead\">The combined cost of your protection</div>";
  html += quote.lines.map((row) => line(row[0], row[1])).join("");
  POST_EXTRAS.forEach((row) => {
    const feet = num(row[1]);
    if (!feet) return;
    html += "<div class=\"row\"><span>" + row[0] + "</span><b>" + feet + " ft included</b></div>";
  });
  html += line("Subtotal", subtotal);
  html += line(priced.label, priced.tax);
  html += "<div class=\"row total\"><span>Total</span><b>" + dollars(priced.total) + "</b></div>";
  if (quote.note) html += "<p class=\"note\">" + quote.note + "</p>";
  document.getElementById("out").innerHTML = html;
  return quote;
}

document.getElementById("calc").addEventListener("click", showPrice);
document.getElementById("czip").addEventListener("input", () => {
  const out = document.getElementById("out");
  if (!out || out.textContent.indexOf("Pick a service") === 0) return;
  showPrice();
});

function quoteTax(subtotal) {
  const rate = taxRateForZip(document.getElementById("czip").value);
  const tax = money(subtotal * rate);
  return { rate: rate, tax: tax, total: money(subtotal + tax), label: salesTaxLabel(rate) };
}

function setupSign(){
  const c=document.getElementById("sign");
  const ctx=c.getContext("2d");
  ctx.strokeStyle="#1c1915"; ctx.lineWidth=2;
  let draw=false;
  const pos=(e)=>{const r=c.getBoundingClientRect(); const t=e.touches?e.touches[0]:e; return {x:(t.clientX-r.left)*c.width/r.width, y:(t.clientY-r.top)*c.height/r.height};};
  const start=(e)=>{draw=true; const p=pos(e); ctx.beginPath(); ctx.moveTo(p.x,p.y); e.preventDefault();};
  const move=(e)=>{if(!draw)return; const p=pos(e); ctx.lineTo(p.x,p.y); ctx.stroke(); e.preventDefault();};
  c.addEventListener("mousedown", start); c.addEventListener("mousemove", move);
  c.addEventListener("touchstart", start); c.addEventListener("touchmove", move);
  window.addEventListener("mouseup", ()=>draw=false); window.addEventListener("touchend", ()=>draw=false);
  document.getElementById("clearsign").addEventListener("click", ()=>ctx.clearRect(0,0,c.width,c.height));
  const d=document.getElementById("signdate"); if(d && !d.value) d.value=new Date().toISOString().slice(0,10);
}
setupSign();

function dollars(amount) {
  const n = Number(amount) || 0;
  const sign = n < 0 ? "-" : "";
  const body = Math.abs(n).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return sign + "$" + body;
}

function outsideOnlyTitle() {
  const freq = document.getElementById("freq");
  const when = freq && freq.value === "quarterly" ? "quarterly" : "monthly";
  return "Pest service (outside only), " + when;
}

function insideOnlyTitle() {
  const freq = document.getElementById("freq");
  const when = freq && freq.value === "quarterly" ? "quarterly" : "monthly";
  return "Pest service (inside only), " + when;
}

function serviceTitle() {
  const service = document.getElementById("service").value;
  if (service === "pretreat") return "Pre-treatment";
  if (service === "post") return on("booster") ? "Post-treatment booster" : "Post-treatment";
  if (service === "outside") return outsideOnlyTitle();
  if (service === "inside") return insideOnlyTitle();
  if (service === "pest") {
    const freq = document.getElementById("freq").value;
    const names = { monthly: "monthly", bimonthly: "every other month", quarterly: "quarterly", semiannual: "every six months", annual: "once a year" };
    return freq === "onetime" ? "One-time pest" : "Pest service, " + names[freq];
  }
  const kind = document.getElementById("other").value;
  if (kind === "rodentService") return rodentServiceTitle();
  if (kind === "leaves") return leafLoadTitle(intNum("quarters"));
  const names = {
    mosquito: "Mosquito",
    rodent: "Rodent stations",
    rat: "Rat cleanout",
    onetime: "One-time pest",
    fleas: "Fleas",
    exclusion: "Rodent / foundation exclusion",
    vapor: "Vapor barrier",
    encapsulation: "Crawl-space encapsulation",
    attic: "Attic insulation removal and replacement",
    batAttic: "Bat-contaminated attic insulation - remove & replace (R-38)",
    wildlifeInspect: "Wildlife inspection",
    wildlife: "Wildlife trapping and removal",
    bat: "Bat house",
    driveway: "Driveway pressure washing",
    gutter: "Gutter cleaning",
    borate: "Borate treatment"
  };
  return names[kind];
}

function detailLines() {
  const rows = [];
  const add = (label, id, suffix) => {
    const el = document.getElementById(id);
    if (!el) return;
    rows.push(label + ": " + (el.value || "0") + (suffix || ""));
  };
  add("Square feet", "sqft");
  add("Outside linear feet", "lnft");
  add("Inside Linear Footage", "inln");
  add("Pier Linear Footage", "pierln");
  add("Drilled or foamed feet", "drill");
  POST_EXTRAS.forEach((row) => add(row[0], row[1]));
  add("Travel miles, one way", "miles");
  add("Stations", "stations");
  add("Openings", "openings");
  add("Crawl square feet", "crawlsqft");
  add("Attic square feet", "atticsqft");
  add("Attic square feet", "batatticsqft");
  add("Animals", "animals");
  add("Bat houses", "bathouses");
  add("Driveway square feet", "drivewaysqft");
  add("Gutter linear feet", "gutterlnft");
  add("Board feet", "borateboardft");
  const quarters = document.getElementById("quarters");
  if (quarters) rows.push("Truck load: " + quarters.options[quarters.selectedIndex].text);
  const dehu = document.getElementById("dehu");
  if (dehu) rows.push("Crawl-space dehumidifier, installed: " + (dehu.value === "1" ? "Yes" : "No"));
  const winter = document.getElementById("winter");
  if (winter) rows.push("Winter-date prepay discount: " + (winter.value === "1" ? "Yes, 10% off" : "No"));
  const waive = document.getElementById("waive");
  if (waive) rows.push("Wildlife inspection waived: " + (waive.value === "1" ? "Yes" : "No"));
  const prepay = document.getElementById("prepay");
  if (prepay && prepay.value !== "off") {
    const freqNow = document.getElementById("freq");
    if (!freqNow || freqNow.value !== "onetime") {
      rows.push("Annual prepay offer: " + (prepay.value === "year" ? "3% off a prepaid year" : "One free mosquito treatment"));
    }
  }
  if (document.getElementById("service").value === "other") {
    const freqNow = document.getElementById("freq");
    if (freqNow) rows.push("How often: " + freqNow.options[freqNow.selectedIndex].text);
  }
  const zip = normalizeZip(document.getElementById("czip").value);
  if (zip) rows.push("Zip code: " + zip);
  const crawl = document.getElementById("crawl");
  if (crawl) rows.push("Crawl or raised foundation: " + (crawl.value === "1" ? "Yes" : "No"));
  const renewal = document.getElementById("renewal");
  if (renewal) rows.push("Yearly termite renewal: " + (renewal.value === "1" ? "Yes" : "No"));
  return rows;
}

function signatureBlank() {
  const c = document.getElementById("sign");
  const data = c.getContext("2d").getImageData(0, 0, c.width, c.height).data;
  for (let i = 3; i < data.length; i += 4) if (data[i] !== 0) return false;
  return true;
}

function signaturePng() {
  const src = document.getElementById("sign");
  const c = document.createElement("canvas");
  c.width = src.width;
  c.height = src.height;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(src, 0, 0);
  return c.toDataURL("image/jpeg", 0.72);
}

function agreementText(quote) {
  const name = document.getElementById("cname").value.trim();
  const lines = quote.lines.map((row) => row[0] + " " + dollars(row[1]));
  const subtotal = money(quote.lines.reduce((sum, row) => sum + row[1], 0));
  const priced = quoteTax(subtotal);
  const zip = normalizeZip(document.getElementById("czip").value);
  return [
    "Family Termite & Environmental Services",
    "Brandon, Ms. • 601-933-1014",
    "Integrated Pest Management Service Agreement",
    name,
    document.getElementById("caddress").value.trim(),
    zip,
    document.getElementById("cphone").value.trim(),
    serviceTitle(),
    lines.join("; "),
    "Subtotal " + dollars(subtotal),
    priced.label + " " + dollars(priced.tax),
    "Total " + dollars(priced.total)
  ].filter(Boolean).join("\n");
}

let agreementBlob = null;
let agreementName = "Family-Termite-Agreement.pdf";

function pdfEscape(text) {
  return String(text).replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)").replace(/\u2022/g, "\\225");
}

function wrapPdfLine(text, size, maxChars) {
  const max = maxChars || Math.max(24, Math.floor(504 / (size * 0.5)));
  const words = String(text).split(/\s+/);
  const lines = [];
  let cur = "";
  words.forEach((word) => {
    const next = cur ? cur + " " + word : word;
    if (next.length > max && cur) {
      lines.push(cur);
      cur = word;
    } else {
      cur = next;
    }
  });
  if (cur || !lines.length) lines.push(cur);
  return lines;
}

function dataUrlToBytes(dataUrl) {
  const b64 = String(dataUrl).split(",")[1] || "";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i) & 255;
  return bytes;
}

function jpegInfo(bytes) {
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) break;
    const marker = bytes[i + 1];
    if (marker === 0xd8 || marker === 0xd9) { i += 2; continue; }
    const len = (bytes[i + 2] << 8) + bytes[i + 3];
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      return {
        height: (bytes[i + 5] << 8) + bytes[i + 6],
        width: (bytes[i + 7] << 8) + bytes[i + 8],
        components: bytes[i + 9]
      };
    }
    if (!len) break;
    i += 2 + len;
  }
  throw new Error("The signature image could not be read.");
}

function pdfDocument(content, jpeg, info) {
  const chunks = [];
  let pos = 0;
  const offsets = [];
  const add = (part) => {
    chunks.push(part);
    pos += part.length;
  };
  const obj = (body) => {
    offsets.push(pos);
    add(offsets.length + " 0 obj\n" + body + "\nendobj\n");
  };
  add("%PDF-1.4\n");
  obj("<< /Type /Catalog /Pages 2 0 R >>");
  obj("<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj("<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 8 0 R >> /XObject << /Im1 9 0 R >> >> >>");
  obj("<< /Length " + (content.length + 1) + " >>\nstream\n" + content + "\nendstream");
  obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>");
  obj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>");
  obj("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>");
  obj("<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>");
  const color = info.components === 1 ? "/DeviceGray" : "/DeviceRGB";
  offsets.push(pos);
  add("9 0 obj\n<< /Type /XObject /Subtype /Image /Width " + info.width + " /Height " + info.height + " /ColorSpace " + color + " /BitsPerComponent 8 /Filter /DCTDecode /Length " + jpeg.length + " >>\nstream\n");
  add(jpeg);
  add("\nendstream\nendobj\n");
  const xrefAt = pos;
  let xref = "xref\n0 10\n0000000000 65535 f \n";
  offsets.forEach((off) => { xref += String(off).padStart(10, "0") + " 00000 n \n"; });
  add(xref);
  add("trailer << /Size 10 /Root 1 0 R >>\nstartxref\n" + xrefAt + "\n%%EOF");
  const out = new Uint8Array(pos);
  let at = 0;
  chunks.forEach((chunk) => {
    if (typeof chunk === "string") {
      for (let i = 0; i < chunk.length; i++) out[at++] = chunk.charCodeAt(i) & 255;
    } else {
      out.set(chunk, at);
      at += chunk.length;
    }
  });
  return new Blob([out], { type: "application/pdf" });
}

function buildAgreementPdf(quote) {
  const commands = [];
  let y = 768;
  const centerText = (text, size, font) => {
    const width = String(text).length * size * (font === "/F3" ? 0.46 : 0.5);
    let x = (612 - width) / 2;
    if (x < 36) x = 36;
    commands.push("BT " + font + " " + size + " Tf " + x.toFixed(2) + " " + y.toFixed(2) + " Td (" + pdfEscape(text) + ") Tj ET");
    y -= size + 3;
  };
  const rule = (weight, gapAfter) => {
    commands.push(weight + " w 40 " + y.toFixed(2) + " m 572 " + y.toFixed(2) + " l S");
    y -= gapAfter;
  };
  centerText("Family Termite & Environmental Services", 16, "/F3");
  y -= 1;
  centerText("Brandon, Ms. \u2022 601-933-1014", 10, "/F1");
  y -= 2;
  centerText("Integrated Pest Management Service Agreement", 11, "/F4");
  y -= 4;
  rule(1.8, 3);
  rule(0.6, 12);
  const legalLeft = wrapPdfLine(agreementTerm(), 8, 52);
  legalLeft.push("Covers only the premises and pests specified below.");
  const legalRight = [
    "No guarantee against present or future pest damage.",
    "Does not pay for repairs or other compensation.",
    "Not liable for stings or bites to people or pets."
  ];
  const legalStart = y;
  const legalRows = Math.max(legalLeft.length, legalRight.length);
  legalLeft.forEach((part, i) => {
    commands.push("BT /F1 8 Tf 40 " + (legalStart - i * 11).toFixed(2) + " Td (" + pdfEscape(part) + ") Tj ET");
  });
  legalRight.forEach((part, i) => {
    commands.push("BT /F1 8 Tf 316 " + (legalStart - i * 11).toFixed(2) + " Td (" + pdfEscape(part) + ") Tj ET");
  });
  y = legalStart - legalRows * 11 - 4;
  const banner = "THIS AGREEMENT COVERS ONLY THE PREMISES AND PESTS SPECIFIED BELOW";
  const bannerX = (612 - banner.length * 8 * 0.5) / 2;
  commands.push("0.9 w 40 " + (y - 4).toFixed(2) + " 532 15 re S");
  commands.push("BT /F2 8 Tf " + bannerX.toFixed(2) + " " + y.toFixed(2) + " Td (" + pdfEscape(banner) + ") Tj ET");
  y -= 20;
  const write = (text, size, bold) => {
    const font = bold ? "/F2" : "/F1";
    wrapPdfLine(text, size).forEach((part) => {
      if (y < 36) return;
      commands.push("BT " + font + " " + size + " Tf 40 " + y.toFixed(2) + " Td (" + pdfEscape(part) + ") Tj ET");
      y -= size + 3;
    });
    y -= 1;
  };
  write("Customer: " + document.getElementById("cname").value.trim(), 12, false);
  write("Address: " + document.getElementById("caddress").value.trim(), 12, false);
  write("Zip code: " + normalizeZip(document.getElementById("czip").value), 12, false);
  write("Telephone: " + document.getElementById("cphone").value.trim(), 12, false);
  const email = document.getElementById("cemail").value.trim();
  if (email) write("Email: " + email, 12, false);
  write("Service: " + serviceTitle(), 12, true);
  detailLines().forEach((row) => write(row, 11, false));
  y += 6;
  write("Quoted price", 13, true);
  const subtotal = money(quote.lines.reduce((sum, row) => sum + row[1], 0));
  const priced = quoteTax(subtotal);
  quote.lines.forEach((row) => write(row[0] + "  " + dollars(row[1]), 12, false));
  write("Subtotal  " + dollars(subtotal), 12, false);
  write(priced.label + "  " + dollars(priced.tax), 12, false);
  write("Total  " + dollars(priced.total), 14, true);
  if (quote.note) write(quote.note, 10, false);
  y += 8;
  write("Customer signature", 12, true);
  const jpeg = dataUrlToBytes(signaturePng());
  const info = jpegInfo(jpeg);
  const imgBottom = Math.max(48, y - 74);
  commands.push("q 280 0 0 74 40 " + imgBottom + " cm /Im1 Do Q");
  y = imgBottom - 16;
  const printed = document.getElementById("signname").value.trim() || document.getElementById("cname").value.trim();
  const date = document.getElementById("signdate").value || "";
  write("Printed name: " + printed, 12, false);
  write("Date: " + date, 12, false);
  write("The customer agrees to the service and the total price above at the address shown.", 11, false);
  write("A copy of this agreement goes to the office at office@family-termite.com.", 11, false);
  agreementBlob = pdfDocument(commands.join("\n"), jpeg, info);
  const safe = document.getElementById("cname").value.trim().replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "customer";
  agreementName = "Family-Termite-Agreement-" + safe + ".pdf";
}

function downloadAgreement() {
  if (!agreementBlob) return;
  const a = document.createElement("a");
  a.href = URL.createObjectURL(agreementBlob);
  a.download = agreementName;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function pdfFile() {
  return new File([agreementBlob], agreementName, { type: "application/pdf" });
}

async function shareAgreement() {
  const file = pdfFile();
  if (!navigator.canShare || !navigator.canShare({ files: [file] })) return false;
  try {
    await navigator.share({
      files: [file],
      title: "Family Termite service agreement",
      text: "Family Termite service agreement is attached."
    });
    return "shared";
  } catch (error) {
    if (error && error.name === "AbortError") return "cancelled";
    return false;
  }
}

function setSendNote(text, isError) {
  const note = document.getElementById("sendnote");
  note.textContent = text;
  note.classList.toggle("err", !!isError);
  document.getElementById("sendbox").classList.remove("hidden");
}

function sendReady() {
  const name = document.getElementById("cname").value.trim();
  const address = document.getElementById("caddress").value.trim();
  const phone = document.getElementById("cphone").value.trim();
  const email = document.getElementById("cemail").value.trim();
  if (!name || !address || !phone || !email) return "Fill in the customer name, address, phone, and email first.";
  if (!normalizeZip(document.getElementById("czip").value)) return "Enter the 5-digit zip code. City of Jackson zip codes are 8% tax. Every other zip is 7%.";
  if (signatureBlank()) return "The customer needs to sign before this can go out.";
  const quote = quoteLines();
  if (quote.unpriced === "wildlife") return "Ask the office before quoting wildlife.";
  if (quote.unpriced) return "Fleas does not have a confirmed price yet. Ask the office before quoting it.";
  if (quote.need) return quote.need;
  if (!quote.lines.length) return "Show a price before sending the agreement.";
  return "";
}

function armSendLinks() {
  const quote = quoteLines();
  const mail = mailtoOfficeAndCustomer(quote);
  const phone = document.getElementById("cphone").value.replace(/[^\d+]/g, "");
  const textBody = "Family Termite service agreement is in the PDF that just downloaded. Please attach it to this text.";
  document.getElementById("agree").setAttribute("href", mail);
  document.getElementById("emailpdf").setAttribute("href", mail);
  document.getElementById("textpdf").setAttribute("href", smsLink(phone, textBody));
  document.getElementById("officecopy").setAttribute("href", mailtoOfficeCopy(quote));
}

["agree", "emailpdf", "textpdf"].forEach((id) => {
  document.getElementById(id).addEventListener("pointerdown", () => {
    if (sendReady()) return;
    try { armSendLinks(); } catch (error) {}
  });
});

document.getElementById("agree").addEventListener("click", (event) => {
  try {
    const problem = sendReady();
    if (problem) {
      event.preventDefault();
      setSendNote(problem, true);
      return;
    }
    const quote = showPrice();
    buildAgreementPdf(quote);
    downloadAgreement();
    armSendLinks();
    setSendNote("The PDF downloaded. This tap opens the mail app to the customer, with office@family-termite.com copied. Attach the PDF, then send. The office copy cannot be left off.");
  } catch (error) {
    event.preventDefault();
    setSendNote("The agreement did not go out. " + (error && error.message ? error.message : "Try again."), true);
  }
});

document.getElementById("dlpdf").addEventListener("click", downloadAgreement);

const OFFICE = "office@family-termite.com";

function plainAddress(value) {
  const email = String(value || "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("That email address cannot be opened in the mail app.");
  }
  return email;
}

function agreementSubject() {
  const service = document.getElementById("service").value;
  if (service === "outside") return outsideOnlyTitle();
  if (service === "inside") return insideOnlyTitle();
  if (service === "other" && namedSubjectKind(document.getElementById("other").value)) return serviceTitle();
  return "Family Termite service agreement";
}

function mailtoOfficeAndCustomer(quote) {
  const email = plainAddress(document.getElementById("cemail").value);
  const body = agreementText(quote) + "\n\nThe PDF downloaded on this phone. Attach that file before you send. The office is copied on this message.";
  return "mailto:" + email + "?cc=" + OFFICE + "&subject=" + encodeURIComponent(agreementSubject()) + "&body=" + encodeURIComponent(body);
}

function mailtoOfficeCopy(quote) {
  const name = document.getElementById("cname").value.trim();
  const body = "Office copy. This agreement was also sent to the customer.\n\n" + agreementText(quote) + "\n\nThe PDF downloaded on this phone. Attach " + agreementName + ".";
  const service = document.getElementById("service").value;
  const subject = service === "outside"
    ? "Office copy: " + outsideOnlyTitle() + " — " + name
    : service === "inside"
    ? "Office copy: " + insideOnlyTitle() + " — " + name
    : service === "other" && namedSubjectKind(document.getElementById("other").value)
    ? "Office copy: " + serviceTitle() + " — " + name
    : "Office copy: " + name;
  return "mailto:" + OFFICE + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
}

function smsLink(phone, body) {
  const ios = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  return ios
    ? "sms:" + phone + "&body=" + encodeURIComponent(body)
    : "sms:" + phone + "?body=" + encodeURIComponent(body);
}

document.getElementById("emailpdf").addEventListener("click", (event) => {
  if (!agreementBlob || sendReady()) {
    event.preventDefault();
    setSendNote("The agreement PDF is not ready yet. Tap Send as Agreement again.", true);
  }
});

document.getElementById("textpdf").addEventListener("click", (event) => {
  if (!agreementBlob || sendReady()) {
    event.preventDefault();
    setSendNote("The agreement PDF is not ready yet. Tap Send as Agreement again.", true);
    return;
  }
  window.open(document.getElementById("officecopy").getAttribute("href"));
  setSendNote("The text app is opening to the customer. The office copy opens to office@family-termite.com. Attach the PDF to both.");
});

render();
