"""Short explanations for independent readers, available without the glossary or a connection."""
from html import escape
import re

# The opening examples follow teaching order. The expanded entries are alphabetical.
TERMS = {
    "AAM": "Advanced air mobility. New air services can connect cities as well as locations within one city.",
    "AC": "Advisory Circular. Match the document number to the operation and trial programme it discusses.",
    "AE": "Airport Express. Use the whole rail journey, including transfers, as the comparison.",
    "AGL": "Above ground level. The reference point for height is the ground below.",
    "ATC": "Average total cost. Divide all costs for the period by the number of units served in that period.",
    "ATC in aviation": "Air traffic control. In the Week 5 reading, ATC is about coordinating flights. In Week 2, ATC means average total cost.",
    "ATM": "Air traffic management. Look for which traffic a particular rule covers.",
    "BVLOS": "Beyond visual line of sight. The flight extends beyond the pilot’s direct view of the aircraft.",
    "CAAC": "Civil Aviation Administration of China. The course uses these Mainland examples for comparison.",
    "CAD": "Civil Aviation Department. In these readings, CAD refers to Hong Kong’s aviation authority.",
    "CAPEX": "Capital expenditure. Buying an aircraft provides capacity over several years.",
    "CASK": "Cost per available seat-kilometre. Include every seat offered over the distance flown, even if it stays empty.",
    "CF": "Cash flow. Use money received less money paid during a stated period.",
    "CO₂e": "Carbon dioxide equivalent. A common unit for comparing the warming effects of different greenhouse gases.",
    "CPMK": "Cost per available payload-kilometre in the glossary. Cost per mission-kilometre uses distance alone, without a payload multiplier.",
    "EASA": "European Union Aviation Safety Agency. Identify the jurisdiction before using its guidance.",
    "EMS": "Emergency medical services. An earlier response can have value even when the patient buys no ticket.",
    "ESG": "Environmental, social and governance. Ask what outcome a promise changes and who can verify it.",
    "eVTOL": "Electric vertical take-off and landing. This describes how an aircraft is powered and how it takes off and lands.",
    "FAA": "Federal Aviation Administration. These are United States examples.",
    "GC": "Generalized cost. Add the fare, the value of time spent and any other relevant journey costs. In site comparisons, use resource costs where specified.",
    "GDP": "Gross domestic product. A measure of production in an economy. An operator’s fare receipts measure something different.",
    "GHG": "Greenhouse gas. State which gases and which stages an emissions estimate covers.",
    "HHI": "Herfindahl–Hirschman Index. Square each firm’s market share and add the results to measure concentration.",
    "HKAIP": "Hong Kong Aeronautical Information Publication. It includes information on special-use airspace.",
    "KPI": "Key performance indicator. Specify the unit, reporting period and who can influence the result.",
    "kWh": "Kilowatt-hour. A unit of energy, such as the electricity drawn during charging.",
    "LAE": "Low altitude economy. Follow the service from its starting point to the customer, including the work on the ground.",
    "LCA": "Life-cycle assessment. Define the stages included, from making the equipment to retiring it.",
    "MC": "Marginal cost. How much more would the business spend to serve the next customer or fly the next trip?",
    "MCC": "Marginal congestion cost. Count the extra delays and associated costs one more departure imposes on other users.",
    "MEC": "Marginal external cost. The extra harm an additional operation imposes on others.",
    "MOT": "Ministry of Transport. Look for the issuing body on Mainland documents.",
    "MRO": "Maintenance, repair and overhaul. This work can take an aircraft out of service even on a fine day.",
    "MTR": "Mass Transit Railway. Allow for waiting and walking at both ends of the journey.",
    "NPV": "Net present value. Discount future cash inflows and outflows, then include the initial outlay once.",
    "OD": "Origin and destination. The two ends of a customer’s journey can lie well beyond the landing sites.",
    "OEM": "Original equipment manufacturer. The supplier may earn money even when the operator loses it.",
    "OFCA": "Office of the Communications Authority. Look here for the radio spectrum part of the service.",
    "OHKF": "Our Hong Kong Foundation. Identify its projection as an estimate and check the time horizon.",
    "OPEX": "Operating expenditure. Crew and energy are examples of the cost of running the service.",
    "PCPD": "Office of the Privacy Commissioner for Personal Data, Hong Kong. The privacy readings ask who collects and keeps information.",
    "PPP": "Public–private partnership. Ask who provides the assets and who bears the risk if demand falls.",
    "PV": "Present value. Express a future payment in today’s money.",
    "RFZ": "Restricted flying zone. Keep this label separate from the airspace designations in the aeronautical publication.",
    "SAM": "Serviceable available market. Keep only trips the proposed service could reach.",
    "SOM": "Serviceable obtainable market. Estimate what the operator could win after allowing for alternatives and competition.",
    "SRD": "Safety Requirements Document. Check the issue date and the operation in question.",
    "STL": "Secretary for Transport and Logistics. The official who heads the bureau.",
    "SUA": "Small unmanned aircraft. The term refers to the aircraft itself.",
    "TAM": "Total addressable market. Start with a broad pool of potential trips and specify the geography and period.",
    "TLB": "Transport and Logistics Bureau. Look here for Hong Kong transport policy and trial programme announcements.",
    "UAM": "Urban air mobility. Think of passenger or goods movements within a city.",
    "UAS": "Unmanned aircraft system. Include the aircraft, control station and communications links.",
    "UTC": "Coordinated Universal Time. Agree on the time zone as well as the event, such as arrival or departure.",
    "UTM": "Unmanned aircraft system traffic management. Operators share information to coordinate flights.",
    "VOT": "Value of time. This puts a money value on an hour or minute saved by one traveller.",
    "VTOL": "Vertical take-off and landing. The term alone leaves the power source unspecified.",
    "WTP": "Willingness to pay. The most a customer would give up for the service, given the alternatives."
}

LESSONS = {
    "howto": "LAE SUA AGL OHKF",
    "primer": "SUA eVTOL BVLOS UTM AGL CAD LAE",
    "business-overview": "CASK MRO eVTOL UTM TAM SAM",
    "regulators": "CAD TLB OFCA STL SUA UAS AC CAAC MOT ATM UTM EASA FAA UAM AAM VTOL",
    "faq": "SUA eVTOL BVLOS CAD AC TLB OFCA OHKF",
    "key-figures": "AGL SUA CAD TLB UAS UTM OFCA OHKF",
    "week-01": "VOT GC NPV PV AE MTR eVTOL UAM AAM SUA AGL CAD BVLOS UTM OHKF GDP OEM EMS TLB",
    "week-02": "HHI ATC MC EMS BVLOS UTM TLB AAM",
    "week-03": "CASK CAPEX OPEX kWh CPMK UAM CAAC",
    "week-04": "WTP GC VOT OD MTR EASA UAM AAM SUA",
    "week-05": "CAPEX OPEX GC EASA UAM OHKF ATC",
    "week-06": "PPP KPI OPEX CAPEX TLB AAM",
    "week-07": "CAD AC SRD BVLOS SUA UTM EASA FAA CAAC VTOL",
    "week-08": "MCC NPV PV AGL RFZ HKAIP SUA CAD UAS AC UTC UTM OFCA FAA UAM",
    "week-09": "TAM SAM SOM WTP GDP NPV ESG CAD OHKF EASA UAM",
    "week-10": "GHG CO₂e LCA kWh MEC PCPD CAD KPI CASK CAPEX UAM VTOL",
    "week-11": "NPV TAM BVLOS AC CAD UAM AAM FAA",
    "week-12": "NPV CF KPI OHKF ATM UAM AAM eVTOL VTOL FAA EASA"
}


def insert(html, name):
    html = re.sub(r"<!-- terms:start -->.*?<!-- terms:end -->\n?", "", html, flags=re.S)
    if name not in LESSONS:
        return html
    labels = LESSONS[name].split()
    if len(labels) != len(set(labels)):
        raise ValueError(f"Repeated term on {name}")
    entries = []
    for label in sorted(labels, key=str.casefold):
        # One aviation reading uses the same initials as a Week 2 cost measure.
        sense = "ATC in aviation" if (name, label) == ("week-05", "ATC") else label
        entries.append(f"<dt>{escape(label)}</dt><dd>{escape(TERMS[sense])}</dd>")
    preview = ", ".join(labels[:3])
    panel = (
        '<!-- terms:start -->\n'
        '<details class="lesson-terms study-ui" id="lesson-terms">\n'
        '<summary>Terms in this lesson '
        f'<span>{escape(preview)} and more</span></summary>\n'
        '<dl>\n' + "\n".join(entries) + '\n</dl>\n'
        '</details>\n<!-- terms:end -->\n'
    )
    # Keep this outside the level-2 sections used to generate slides and handouts.
    # On weekly pages the question about the business decision comes first.
    main = html.index('id="quarto-document-content"')
    end = html.index('<section id="', main)
    start = html.find('<div class="callout ', main, end) if name.startswith("week-") else -1
    pos = start if start >= 0 else end
    return html[:pos] + panel + html[pos:]
