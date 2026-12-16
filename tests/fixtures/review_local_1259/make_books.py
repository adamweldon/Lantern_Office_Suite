#!/usr/bin/env python3
# make_books.py -- the review books of tests/review_local_1259.js (a reviewer's own inputs for LIBRARY_LOCAL,
# 2026-12-15, Lantern 1.25.9's reader round). All article text is written for this file (CC0); the facts are plain
# school facts (capitals, element symbols and numbers), used only as test data, not as a lesson.
#
#   <python with libzim 4.1.0> tests/fixtures/review_local_1259/make_books.py [out_dir]
#
# Writes (default: this folder):
#   lrv_wiki_en_all_mini_2026-12.zim      new format (python-libzim), ~450 entries: varied subjects, redirects,
#                                          disambiguation pairs, accents, ' & ? % + # / " in titles and paths, a
#                                          very long title, common-word titles ("The", "Is", "What"), an image, M/
#                                          metadata
#   lrv_mdwiki_en_all_maxi_2026-12.zim    new format, a medicine shelf book (name matches LIBRARY_ENGINE's shelf)
#   lrv_handbook_en_all_maxi_2026-12.zim  new format, practical topics; some titles also in the first book
#   lrv_old_en_all_maxi_2026-12.zim       OLD format 5.0, xz clusters (tools/make_test_zims.py's writer), with a 3 MB article and an image
#   lrv_evil.zim                          OLD format, metadata and titles with < > & " ]]> control characters, U+FFFE
#   cases.json                             the questions (150 that name their article, 50 that do not) and what
#                                          answers each; `make_books.py --cases` writes only this file (no libzim)
#   lrv_titles.zim                        OLD format, the same odd titles with plain metadata
#   books.json                             every book's articles as the stand-in Kiwix server serves them
#                                          (path, title, text, redirect), so the replay needs no libzim
# The 3 MB article is not in books.json's text (the replay makes it by big_article()'s rule); the old book stores it xz.
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(ROOT, "tools"))
OUT = sys.argv[1] if len(sys.argv) > 1 and sys.argv[1] != "--cases" else HERE


def html(title, text):
    # the same template the replay's stand-in Kiwix uses (tests/review_local_1259.js, page())
    esc = title.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    paras = "".join("<p>" + p.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") + "</p>" for p in text.split("\n"))
    return ("<!DOCTYPE html><html><head><meta charset=\"utf-8\"><title>" + esc + "</title></head><body>"
            "<div id=\"mw-content-text\">" + paras + "</div></body></html>")


def path_of(title):
    return title.replace(" ", "_")


COUNTRIES = [("Kenya", "Nairobi", "Africa"), ("Ghana", "Accra", "Africa"), ("Nigeria", "Abuja", "Africa"),
    ("Niger", "Niamey", "Africa"), ("Egypt", "Cairo", "Africa"), ("Ethiopia", "Addis Ababa", "Africa"),
    ("Morocco", "Rabat", "Africa"), ("Senegal", "Dakar", "Africa"), ("Uganda", "Kampala", "Africa"),
    ("Tanzania", "Dodoma", "Africa"), ("Zambia", "Lusaka", "Africa"), ("Malawi", "Lilongwe", "Africa"),
    ("Mali", "Bamako", "Africa"), ("Chad", "N\u2019Djamena", "Africa"), ("Sudan", "Khartoum", "Africa"),
    ("Angola", "Luanda", "Africa"), ("Namibia", "Windhoek", "Africa"), ("Botswana", "Gaborone", "Africa"),
    ("Rwanda", "Kigali", "Africa"), ("Somalia", "Mogadishu", "Africa"), ("Peru", "Lima", "South America"),
    ("Chile", "Santiago", "South America"), ("Bolivia", "Sucre", "South America"), ("Colombia", "Bogot\u00e1", "South America"),
    ("Ecuador", "Quito", "South America"), ("Uruguay", "Montevideo", "South America"), ("Paraguay", "Asunci\u00f3n", "South America"),
    ("Venezuela", "Caracas", "South America"), ("Argentina", "Buenos Aires", "South America"), ("Brazil", "Bras\u00edlia", "South America"),
    ("Canada", "Ottawa", "North America"), ("Mexico", "Mexico City", "North America"), ("Cuba", "Havana", "North America"),
    ("Jamaica", "Kingston", "North America"), ("Honduras", "Tegucigalpa", "North America"), ("Panama", "Panama City", "North America"),
    ("Norway", "Oslo", "Europe"), ("Sweden", "Stockholm", "Europe"), ("Finland", "Helsinki", "Europe"),
    ("Denmark", "Copenhagen", "Europe"), ("Iceland", "Reykjav\u00edk", "Europe"), ("Ireland", "Dublin", "Europe"),
    ("Portugal", "Lisbon", "Europe"), ("Spain", "Madrid", "Europe"), ("Austria", "Vienna", "Europe"),
    ("Hungary", "Budapest", "Europe"), ("Poland", "Warsaw", "Europe"), ("Greece", "Athens", "Europe"),
    ("Romania", "Bucharest", "Europe"), ("Ukraine", "Kyiv", "Europe"), ("Albania", "Tirana", "Europe"),
    ("Mongolia", "Ulaanbaatar", "Asia"), ("Nepal", "Kathmandu", "Asia"), ("Bhutan", "Thimphu", "Asia"),
    ("Laos", "Vientiane", "Asia"), ("Vietnam", "Hanoi", "Asia"), ("Thailand", "Bangkok", "Asia"),
    ("Indonesia", "Jakarta", "Asia"), ("Pakistan", "Islamabad", "Asia"), ("Bangladesh", "Dhaka", "Asia"),
    ("Iran", "Tehran", "Asia"), ("Iraq", "Baghdad", "Asia"), ("Jordan", "Amman", "Asia"), ("Oman", "Muscat", "Asia"),
    ("Yemen", "Sana\u2019a", "Asia"), ("Kazakhstan", "Astana", "Asia"), ("Australia", "Canberra", "Oceania"),
    ("Fiji", "Suva", "Oceania"), ("Samoa", "Apia", "Oceania"), ("Tonga", "Nuku\u02bbalofa", "Oceania")]

ELEMENTS = [("Hydrogen", "H", 1), ("Helium", "He", 2), ("Lithium", "Li", 3), ("Carbon", "C", 6), ("Nitrogen", "N", 7),
    ("Oxygen", "O", 8), ("Fluorine", "F", 9), ("Neon", "Ne", 10), ("Sodium", "Na", 11), ("Magnesium", "Mg", 12),
    ("Aluminium", "Al", 13), ("Silicon", "Si", 14), ("Phosphorus", "P", 15), ("Sulfur", "S", 16), ("Chlorine", "Cl", 17),
    ("Argon", "Ar", 18), ("Potassium", "K", 19), ("Calcium", "Ca", 20), ("Titanium", "Ti", 22), ("Chromium", "Cr", 24),
    ("Manganese", "Mn", 25), ("Iron", "Fe", 26), ("Cobalt", "Co", 27), ("Nickel", "Ni", 28), ("Copper", "Cu", 29),
    ("Zinc", "Zn", 30), ("Arsenic", "As", 33), ("Bromine", "Br", 35), ("Silver", "Ag", 47), ("Tin", "Sn", 50),
    ("Iodine", "I", 53), ("Tungsten", "W", 74), ("Platinum", "Pt", 78), ("Gold", "Au", 79), ("Lead", "Pb", 82),
    ("Uranium", "U", 92), ("Radon", "Rn", 86), ("Boron", "B", 5), ("Beryllium", "Be", 4), ("Selenium", "Se", 34)]

ANIMALS = [("Red fox", "a small wild dog of the northern lands that hunts mice, rabbits and birds"),
    ("Honey bee", "an insect that lives in a hive, gathers nectar and pollen, and makes honey and wax"),
    ("African elephant", "the largest living land animal; it eats grass, leaves and bark"),
    ("Blue whale", "the largest animal known to have lived; it eats tiny shrimp-like krill"),
    ("Snow leopard", "a big cat of high mountains in Asia that hunts wild sheep and goats"),
    ("Barn owl", "a pale owl that hunts small rodents at night by sound"),
    ("Earthworm", "a soil animal that eats dead plant matter and mixes the soil"),
    ("Domestic goat", "a farm animal kept for milk, meat and hair; it browses on shrubs"),
    ("Domestic chicken", "a farm bird kept for eggs and meat"),
    ("Water buffalo", "a large bovine used to plough wet rice fields"),
    ("Camel", "a desert animal that can go many days without drinking"),
    ("Mosquito", "a small fly; the females of many kinds bite to feed on blood"),
    ("Tsetse fly", "an African fly whose bite can pass on sleeping sickness"),
    ("Grey wolf", "a wild dog that lives and hunts in packs"),
    ("Polar bear", "a white bear of the Arctic sea ice that hunts seals"),
    ("Komodo dragon", "the largest living lizard, found on a few Indonesian islands"),
    ("Salmon", "a fish that hatches in rivers, grows at sea and returns to breed"),
    ("Octopus", "a sea animal with eight arms and no bones"),
    ("Monarch butterfly", "an orange butterfly known for long migrations"),
    ("Honey badger", "a fierce small mammal of Africa and Asia"),
    ("Llama", "a South American pack animal kept for wool and carrying loads"),
    ("Yak", "a long-haired bovine of the high Himalaya"),
    ("Silkworm", "the caterpillar of a moth, raised to spin silk"),
    ("Tapeworm", "a flat worm that lives in the gut of animals"),
    ("Cockroach", "a hardy insect that lives near people"),
    ("Bald eagle", "a large bird of prey of North America"),
    ("Hippopotamus", "a large river animal of Africa that grazes at night"),
    ("Giraffe", "the tallest living animal, which browses on acacia leaves"),
    ("Sea turtle", "a turtle of the open sea that lays eggs on beaches"),
    ("Coral", "a sea animal that builds reefs from lime")]

PLANTS = [("Cassava", "a root crop grown in the tropics; its roots must be processed before eating to remove poison"),
    ("Sorghum", "a grain crop that grows in dry heat"), ("Pearl millet", "a hardy grain of dry lands"),
    ("Maize", "a grain crop first grown in Mexico, also called corn"), ("Rice", "a grain crop grown in flooded fields"),
    ("Wheat", "a grain crop ground into flour for bread"), ("Potato", "a tuber crop first grown in the Andes"),
    ("Sweet potato", "a root crop with sweet orange or white flesh"), ("Common bean", "a legume grown for its seeds and pods"),
    ("Chickpea", "a legume grown in dry climates"), ("Peanut", "a legume whose pods ripen underground"),
    ("Soybean", "a legume rich in protein and oil"), ("Banana", "a large herb whose fruit grows in bunches"),
    ("Coconut", "a palm whose nut gives water, flesh and oil"), ("Mango", "a tropical tree with sweet fruit"),
    ("Moringa oleifera", "a fast-growing tree whose leaves are eaten"), ("Neem", "a tree of India used for shade and timber"),
    ("Bamboo", "a tall fast-growing grass used for building"), ("Cotton", "a shrub grown for the fibre around its seeds"),
    ("Tea plant", "a shrub whose leaves are dried to make tea"), ("Coffea", "the shrub whose seeds are roasted as coffee"),
    ("Tomato", "a plant grown for its red fruit"), ("Onion", "a bulb grown as a vegetable"), ("Garlic", "a bulb with a strong smell"),
    ("Cabbage", "a leafy vegetable of cool seasons"), ("Pumpkin", "a vine with large orange fruit"),
    ("Sunflower", "a tall plant grown for its oily seeds"), ("Flax", "a plant grown for fibre (linen) and seed (linseed)"),
    ("Hemp", "a plant grown for strong fibre"), ("Oak", "a hardwood tree that bears acorns"),
    ("Pine", "a conifer with needles and cones"), ("Willow", "a tree of wet ground whose bark holds salicin"),
    ("Aloe vera", "a succulent plant with thick leaves"), ("Clover", "a small legume that adds nitrogen to soil"),
    ("Alfalfa", "a legume grown as feed for animals"), ("Rye", "a grain that grows in poor cold soil"),
    ("Oat", "a grain grown in cool wet places"), ("Barley", "a grain used for food, feed and malt"),
    ("Taro", "a root crop of wet tropical ground"), ("Yam (vegetable)", "a starchy tuber of the tropics")]

TECH = [("Water wheel", "a wheel turned by flowing water to drive a mill"), ("Windmill", "a mill turned by the wind"),
    ("Bicycle", "a two-wheeled vehicle driven by pedals"), ("Lever", "a bar turning on a fulcrum to move a load"),
    ("Pulley", "a wheel on an axle that carries a rope to lift loads"), ("Inclined plane", "a sloping surface to raise loads"),
    ("Screw", "an inclined plane wrapped around a cylinder"), ("Wheelbarrow", "a one-wheeled cart pushed by hand"),
    ("Kiln", "an oven for firing pottery or bricks"), ("Forge", "a hearth for heating metal to shape it"),
    ("Loom", "a frame for weaving cloth"), ("Spinning wheel", "a device to spin fibre into thread"),
    ("Printing press", "a machine that presses inked type onto paper"), ("Steam engine", "an engine that uses steam to do work"),
    ("Electric motor", "a machine that turns electricity into motion"), ("Electric generator", "a machine that turns motion into electricity"),
    ("Transformer", "a device that changes the voltage of alternating current"), ("Battery (electricity)", "a store of chemical energy given out as electricity"),
    ("Solar panel", "a panel of cells that turn sunlight into electricity"), ("Light-emitting diode", "a diode that gives light, called LED"),
    ("Resistor", "a part that limits current in a circuit"), ("Capacitor", "a part that stores charge"),
    ("Diode", "a part that lets current pass one way"), ("Transistor", "a part that switches or amplifies current"),
    ("Radio", "sending sound by electromagnetic waves"), ("Telegraph", "sending messages by electric pulses over wire"),
    ("Compass", "an instrument with a magnetic needle that points north"), ("Sextant", "an instrument to measure the angle of a star above the horizon"),
    ("Thermometer", "an instrument that measures temperature"), ("Barometer", "an instrument that measures air pressure"),
    ("Water filter", "a device that removes dirt and some germs from water"), ("Rocket stove", "an efficient stove with an insulated chimney"),
    ("Biogas digester", "a tank where manure rots without air and gives methane gas"), ("Hand pump", "a pump worked by hand to lift water"),
    ("Rope", "strands twisted or braided together"), ("Bowline knot", "a knot that makes a fixed loop that does not slip"),
    ("Soap", "a salt of a fatty acid used for washing"), ("Paper", "a thin sheet made from plant fibres"),
    ("Glass", "a hard clear solid made by melting sand"), ("Brick", "a block of fired or dried clay")]

SCIENCE = [("Ohm", "the unit of electrical resistance, named after Georg Ohm"), ("Volt", "the unit of electric potential"),
    ("Ampere", "the unit of electric current"), ("Watt", "the unit of power, one joule per second"),
    ("Joule", "the unit of energy"), ("Newton (unit)", "the unit of force"), ("Pascal (unit)", "the unit of pressure"),
    ("Kelvin", "the unit of temperature from absolute zero"), ("Metre", "the unit of length"), ("Kilogram", "the unit of mass"),
    ("Speed of light", "about 299,792 kilometres per second in a vacuum"), ("Photosynthesis", "the way plants make sugar from light, water and carbon dioxide"),
    ("Evaporation", "liquid turning to gas at its surface"), ("Condensation", "gas turning to liquid"),
    ("Gravity", "the pull between masses"), ("Friction", "the force that resists sliding"),
    ("Magnetism", "the force between magnets and moving charges"), ("Electricity", "the flow and effects of electric charge"),
    ("Mount Everest", "the highest mountain above sea level, 8,849 metres, on the border of Nepal and China"),
    ("Moon", "Earth's only natural satellite"), ("Sun", "the star at the centre of the Solar System"),
    ("Earth", "the third planet from the Sun"), ("Season", "a division of the year caused by the tilt of Earth's axis"),
    ("Tide", "the rise and fall of the sea caused by the Moon and Sun"), ("Water", "a compound of hydrogen and oxygen that freezes at 0 degrees Celsius"),
    ("Salt", "sodium chloride, a mineral used to season and keep food"), ("Carbon dioxide", "a gas made of carbon and oxygen"),
    ("Methane", "a gas made of carbon and hydrogen, the main part of natural gas"), ("Ozone layer", "a layer of the stratosphere that absorbs ultraviolet light"),
    ("Rainbow", "an arc of colours made when sunlight is refracted in raindrops"), ("Volcano", "an opening where molten rock reaches the surface"),
    ("Earthquake", "a shaking of the ground caused by moving rock"), ("Glacier", "a slow river of ice"),
    ("Desert", "a place with very little rain"), ("Rainforest", "a forest with heavy rain all year")]

CITIES = [("Z\u00fcrich", "the largest city of Switzerland"), ("S\u00e3o Paulo", "the largest city of Brazil"),
    ("Krak\u00f3w", "an old royal city of Poland"), ("Mal\u00e9", "the capital of the Maldives"),
    ("H\u1ed3 Ch\u00ed Minh City".encode("utf-8").decode("utf-8"), "the largest city of Vietnam"),
    ("Montr\u00e9al", "a large French-speaking city of Canada"), ("D\u00fcsseldorf", "a city on the Rhine in Germany"),
    ("Ume\u00e5", "a university city of northern Sweden"), ("\u00c5lesund", "a port town of Norway"),
    ("Paris", "the capital of France, on the Seine"), ("Paris, Texas", "a small city in Texas, in the United States"),
    ("Georgia (country)", "a country in the Caucasus whose capital is Tbilisi"), ("Georgia (U.S. state)", "a state of the United States whose capital is Atlanta"),
    ("Mercury (planet)", "the planet closest to the Sun"), ("Mercury (element)", "a metal, symbol Hg, atomic number 80, liquid at room temperature"),
    ("Java", "an island of Indonesia"), ("Java (programming language)", "a programming language first released in 1995"),
    ("Python (programming language)", "a programming language named after a comedy group"), ("Pythonidae", "a family of large snakes that kill by squeezing")]

SPECIAL = [  # (title, text, path override or None)
    ("Ohm's law", "Ohm's law says the current through a conductor equals the voltage across it divided by its resistance.", None),
    ("Newton's laws of motion", "Newton's laws of motion are three laws: inertia, force equals mass times acceleration, and action and reaction.", None),
    ("Hooke's law", "Hooke's law says the force needed to stretch a spring is proportional to the stretch.", None),
    ("AT&T", "AT&T is a telephone company of the United States, founded as the American Telephone and Telegraph Company.", None),
    ("Procter & Gamble", "Procter & Gamble is a company that makes soap and household goods.", None),
    ("Rock & roll", "Rock & roll is a kind of popular music that began in the 1950s.", None),
    ("What? (film)", "What? is a film whose title is a question.", None),
    ("Who Are You?", "Who Are You? is a song title used here as a title with a question mark.", None),
    ("100% renewable energy", "100% renewable energy means all power comes from renewable sources such as sun, wind and water.", None),
    ("Percent sign", "The percent sign % stands for parts per hundred.", None),
    ("C++", "C++ is a programming language built on C, with classes.", None),
    ("C Sharp (programming language)", "C# is a programming language whose name is written C sharp.", None),
    ("C#", "C# redirects here in a real encyclopedia; here it is its own short article about the language C sharp.", None),
    ("F# (programming language)", "F# is a functional programming language.", None),
    ("AC/DC", "AC/DC is a rock band formed in Sydney in 1973.", None),
    ("TCP/IP", "TCP/IP is the set of protocols the internet runs on.", None),
    ("Input/output", "Input/output is how a computer talks to the world outside it.", None),
    ("24/7", "24/7 means all day, every day.", None),
    ("\"Weird Al\" Yankovic", "\"Weird Al\" Yankovic is a musician known for funny songs.", None),
    ("The \"Lantern\" test", "The \"Lantern\" test is an article whose title holds straight double quotes.", None),
    ("The", "The is the definite article of English, the most common word in the language.", None),
    ("Is", "Is is a form of the English verb to be.", None),
    ("What", "What is an English word used to ask questions.", None),
    ("A", "A is the first letter of the Latin alphabet.", None),
    ("How", "How is an English word that asks the way something is done.", None),
    ("Caf\u00e9", "A caf\u00e9 is a small place that sells coffee and light meals.", None),
    ("Cafe (disambiguation)", "Cafe may mean a caf\u00e9, a film, or a song.", None),
    ("\u00c5ngstr\u00f6m", "The \u00e5ngstr\u00f6m is a unit of length of one ten-billionth of a metre.", None),
    ("Na\u00efve Bayes classifier", "A na\u00efve Bayes classifier is a simple way to sort things by probability.", None),
    ("\u00c9mile Zola", "\u00c9mile Zola was a French writer of novels.", None),
    ("Pi", "Pi is the ratio of a circle's circumference to its diameter, about 3.14159.", None),
    ("1+1", "1+1 is a sum that equals two; the title holds a plus sign.", None),
    ("Plus and minus signs", "The plus and minus signs + and - stand for addition and subtraction.", None),
    ("Hash (food)", "Hash is a dish of chopped meat and potatoes.", None),
    ("Mercury", "Mercury may mean the planet, the element or a Roman god.", None),
    ("Mercury (disambiguation)", "Mercury may mean the planet Mercury, the element mercury or the god.", None),
    ("Georgia", "Georgia may mean the country or the U.S. state.", None),
    ("Python", "Python may mean the snakes or the programming language.", None),
    ("Bread", "Bread is a food made of flour, water and yeast, baked.", None),
    ("Sourdough", "Sourdough is bread raised by wild yeast and lactic bacteria kept in a starter.", None),
    ("Mount Kilimanjaro", "Mount Kilimanjaro is the highest mountain in Africa, 5,895 metres, in Tanzania.", None),
    ("Lake Victoria", "Lake Victoria is the largest lake in Africa, shared by Kenya, Uganda and Tanzania.", None),
    ("Nile", "The Nile is a long river of north-east Africa that flows into the Mediterranean Sea.", None),
    ("Amazon River", "The Amazon River is the largest river by flow, in South America.", None),
    ("Sahara", "The Sahara is the largest hot desert, in North Africa.", None),
    ("Pacific Ocean", "The Pacific Ocean is the largest and deepest ocean.", None),
    ("Great Wall of China", "The Great Wall of China is a series of walls built across northern China.", None),
    ("Alexander Graham Bell", "Alexander Graham Bell is credited with the first practical telephone in 1876.", None),
    ("Marie Curie", "Marie Curie studied radioactivity and won two Nobel Prizes.", None),
    ("Isaac Newton", "Isaac Newton was an English scientist who described gravity and the laws of motion.", None),
    ("Georg Ohm", "Georg Ohm was a German physicist who found the law of electrical resistance.", None),
]
LONG_TITLE = ("List of the very long titles that an encyclopedia may give to one article about the rivers, lakes, "
              "mountains, deserts and forests of a country, written out in full so that the title passes two hundred "
              "and fifty bytes and a reader must read on to the end of the entry, which is a long way off")
assert len(LONG_TITLE.encode()) > 250
REDIRECTS = [("Everest", "Everest", "Mount_Everest"), ("H2O", "H2O", "Water"), ("Sodium chloride", "Sodium chloride", "Salt"),
    ("Ohms law", "Ohms law", "Ohm's_law"), ("Corn", "Corn", "Maize"), ("LED", "LED", "Light-emitting_diode"),
    ("Kiev", "Kiev", "Ukraine"), ("Cafe", "Cafe", "Caf\u00e9"), ("Zurich", "Zurich", "Z\u00fcrich"),
    ("Sao Paulo", "Sao Paulo", "S\u00e3o_Paulo"), ("C sharp", "C sharp", "C_Sharp_(programming_language)"),
    ("Newton's first law", "Newton's first law", "Newton's_laws_of_motion"), ("Ferrum", "Ferrum", "Iron"),
    ("Quicksilver", "Quicksilver", "Mercury_(element)"), ("Seasons", "Seasons", "Season"),
    ("Chain one", "Chain one", "Chain_two"), ("Chain two", "Chain two", "Gold")]


def book_a():
    arts = []
    for c, cap, cont in COUNTRIES:
        arts.append((c, "%s is a country in %s. Its capital city is %s.\nThe people of %s farm, trade and work in towns." % (c, cont, cap, c)))
    for e, s, z in ELEMENTS:
        arts.append((e, "%s is a chemical element with the symbol %s and atomic number %d.\nIt is found in nature and used by people in many ways." % (e, s, z)))
    for t, d in ANIMALS + PLANTS + TECH + SCIENCE + CITIES:
        arts.append((t, "%s is %s." % (t.split(" (")[0], d)))
    for t, d, _ in SPECIAL:
        arts.append((t, d))
    arts.append((LONG_TITLE, "This article has a very long title. It lists rivers, lakes and mountains."))
    # filler: numbered topics so the book holds a few hundred titles starting with common words
    for i, w in enumerate(["History of", "Geography of"]):
        for c, cap, cont in COUNTRIES[:25]:
            arts.append((w + " " + c, "The %s %s covers what is known of it. Its capital is %s." % (w.lower(), c, cap)))
    return arts


def book_b():
    D = [("Malaria", "Malaria is a disease spread by the bite of infected mosquitoes. It causes fever, chills and headache. Anyone with fever in a malaria area should be tested and treated by a trained health worker quickly."),
        ("Cholera", "Cholera is an infection of the gut spread by dirty water and food. It causes watery diarrhoea and fast loss of fluid. Oral rehydration solution and urgent care save lives."),
        ("Typhoid fever", "Typhoid fever is an infection spread by food and water dirtied by faeces. It causes a long fever. It needs a trained health worker."),
        ("Dengue fever", "Dengue fever is a viral disease spread by Aedes mosquitoes. It causes high fever, pain behind the eyes and joint pain."),
        ("Tuberculosis", "Tuberculosis is a bacterial infection, mostly of the lungs, spread through the air by coughing. It needs months of treatment from a clinic."),
        ("Measles", "Measles is a highly contagious viral disease with fever and a rash. A vaccine prevents it."),
        ("Tetanus", "Tetanus is a disease caused by a toxin from bacteria in soil entering a wound. It causes muscle spasms. A vaccine prevents it."),
        ("Scurvy", "Scurvy is a disease caused by too little vitamin C. It causes bleeding gums and weakness."),
        ("Rickets", "Rickets is a softening of bones in children caused by too little vitamin D or calcium."),
        ("Dehydration", "Dehydration is a loss of body water. Signs include thirst, dark urine and dizziness. Severe dehydration needs urgent care."),
        ("Oral rehydration therapy", "Oral rehydration therapy is drinking a solution of water, salt and sugar to replace fluid lost in diarrhoea. Use a packet made for it when one is available."),
        ("Burn", "A burn is an injury to the skin from heat, chemicals or electricity. Cool it under clean running water and seek care for large or deep burns."),
        ("Snakebite", "A snakebite may be venomous. Keep the person still and calm and get them to a health facility. Do not cut the wound."),
        ("Fracture", "A fracture is a broken bone. Keep it still with a splint and get trained help."),
        ("Insulin", "Insulin is a hormone made by the pancreas that lets cells take up sugar from the blood."),
        ("Diabetes", "Diabetes is a disease in which blood sugar stays too high."),
        ("Hypertension", "Hypertension is high blood pressure, which raises the risk of stroke and heart disease."),
        ("Asthma", "Asthma is a long-term disease of the airways that causes wheezing and shortness of breath."),
        ("Anemia", "Anemia is a lack of red blood cells or haemoglobin, often from too little iron."),
        ("Hand washing", "Hand washing with soap and water removes germs and prevents many infections."),
        ("Vaccine", "A vaccine trains the immune system to fight a disease."),
        ("Antibiotic", "An antibiotic is a medicine that kills bacteria or stops their growth; it does not work on viruses."),
        ("Fever", "A fever is a body temperature above normal, often a sign of infection."),
        ("Diarrhea", "Diarrhea is loose watery stool three or more times a day. Replace lost fluid."),
        ("Pneumonia", "Pneumonia is an infection of the lungs that causes cough, fever and hard breathing."),
        ("First aid", "First aid is the help given to a sick or injured person until trained help arrives."),
        ("Cardiopulmonary resuscitation", "Cardiopulmonary resuscitation (CPR) is chest compressions given when the heart has stopped. Training is needed to do it well."),
        ("Mercury poisoning", "Mercury poisoning is harm from the metal mercury or its compounds."),
        ("Lead poisoning", "Lead poisoning is harm from lead, often from old paint or pipes; children are most at risk."),
        ("Malnutrition", "Malnutrition is a lack of the right food: too little energy, protein or vitamins.")]
    return D


def book_c():
    return [("Water", "Water for drinking should be clean. Boiling, filtering and chlorinating are ways to make it safer."),
        ("Salt", "Salt has long been used to keep meat and fish from spoiling."),
        ("Compost", "Compost is rotted plant and food waste used to feed soil."),
        ("Bowline", "The bowline is a knot that forms a fixed loop at the end of a rope."),
        ("Square knot", "The square knot joins two ends of one rope, as when tying a bundle."),
        ("Clove hitch", "The clove hitch ties a rope to a post."),
        ("Soap making", "Soap making joins fat or oil with lye. Lye burns skin and eyes: wear gloves and eye protection."),
        ("Bread baking", "Bread baking needs flour, water, salt and yeast or a starter, a long rise and a hot oven."),
        ("Seed saving", "Seed saving keeps seeds from this year's plants to sow next year."),
        ("Crop rotation", "Crop rotation changes the crop grown in a field from year to year to keep soil healthy."),
        ("Rainwater harvesting", "Rainwater harvesting collects rain from roofs into tanks."),
        ("Well", "A well is a hole dug or drilled to reach ground water."),
        ("Latrine", "A latrine is a simple toilet; build it well away from wells and downhill of them."),
        ("Charcoal", "Charcoal is wood heated without air; it burns hotter and cleaner than wood."),
        ("Adobe", "Adobe is a building material of earth and straw dried in the sun."),
        ("Thatching", "Thatching is roofing with dry straw, reeds or grass."),
        ("Beekeeping", "Beekeeping is keeping honey bees in hives for honey and wax."),
        ("Fish farming", "Fish farming raises fish in ponds or tanks."),
        ("Food preservation", "Food preservation keeps food safe to eat for longer: drying, salting, smoking, pickling and canning."),
        ("Solar cooker", "A solar cooker uses sunlight to cook food."),
        ("Sundial", "A sundial tells the time from the shadow of a pointer."),
        ("Abacus", "An abacus is a frame of beads used for counting."),
        ("Map reading", "Map reading is using a map and compass to find the way."),
        ("Morse code", "Morse code writes letters as short and long signals."),
        ("Fire making", "Fire making by friction uses a bow drill or hand drill and dry tinder."),
        ("Mercury", "Mercury in this handbook means the metal, which is poisonous: never heat it or touch it.")]


def book_d():
    return [("Iron", "Iron in the old book: a metal used for tools since the Iron Age."),
        ("Steel", "Steel is iron with a little carbon, stronger than iron."),
        ("Bronze", "Bronze is copper with tin."), ("Brass", "Brass is copper with zinc."),
        ("Smelting", "Smelting is heating ore with charcoal to get metal."),
        ("Blacksmith", "A blacksmith shapes iron and steel by heating and hammering."),
        ("Anvil", "An anvil is a heavy iron block a smith hammers on."),
        ("Tanning (leather)", "Tanning turns animal skin into leather."),
        ("Pottery", "Pottery is making vessels from clay and firing them."),
        ("Weaving", "Weaving crosses threads at right angles to make cloth."),
        ("Dyeing", "Dyeing colours thread or cloth."),
        ("Candle", "A candle is a wick in wax or tallow."),
        ("Lime mortar", "Lime mortar binds stones and bricks; it is made from burnt limestone."),
        ("Quicklime", "Quicklime is calcium oxide, made by heating limestone. It reacts strongly with water and burns skin."),
        ("Sail", "A sail catches wind to drive a boat."),
        ("Canoe", "A canoe is a light narrow boat paddled by hand."),
        ("Raft", "A raft is a flat boat of logs or reeds."),
        ("Irrigation", "Irrigation brings water to crops through channels, pipes or sprinklers."),
        ("Terrace (agriculture)", "Terraces are steps cut into a hillside to farm it without losing soil."),
        ("Plough", "A plough turns the soil before sowing."),
        ("Sickle", "A sickle is a curved blade for cutting grain."),
        ("Flail", "A flail is a tool for threshing grain."),
        ("Quern-stone", "A quern-stone grinds grain by hand."),
        ("Ice", "Ice is frozen water; it floats because it is less dense than liquid water.")]


EVIL_TITLE = "Evil <book> & \"quotes\" ]]> </title> \x01\x08\x0b ctrl \ufffe end"
EVIL_ARTS = [("Plain article", "A plain article in the evil book."),
    ("Less <than> & more", "An article whose title has angle brackets and an ampersand."),
    ("Control \x07 bell", "An article whose title holds a control character."),
    ("Bad \ufffe noncharacter", "An article whose title holds U+FFFE."),
    ("CDATA ]]> end", "An article whose title holds the CDATA end marker."),
    ("Close </title> tag", "An article whose title holds a closing title tag.")]


def write_new(path, arts, redirects, meta, big=None, image=False):
    from libzim.writer import Creator, Item, StringProvider, Hint

    class Page(Item):
        def __init__(self, p, t, m, c):
            super().__init__(); self.p, self.t, self.m, self.c = p, t, m, c
        def get_path(self): return self.p
        def get_title(self): return self.t
        def get_mimetype(self): return self.m
        def get_contentprovider(self): return StringProvider(self.c)
        def get_hints(self): return {Hint.FRONT_ARTICLE: self.m == "text/html"}

    if os.path.exists(path):
        os.remove(path)
    c = Creator(path)
    c.config_indexing(False, "eng")
    with c:
        for t, text in arts:
            c.add_item(Page(path_of(t), t, "text/html", html(t, text)))
        if big:
            c.add_item(Page(big[0], big[1], "text/html", big[2]))
        if image:
            import make_test_zims
            c.add_item(Page("I/pixel.png", "", "image/png", make_test_zims.png()))
        for rp, rt, target in redirects:
            c.add_redirection(path_of(rp), rt, target, {Hint.FRONT_ARTICLE: True})
        for k, v in meta:
            c.add_metadata(k, v)


def big_article():
    # about 3 MB of text: 30,000 numbered paragraphs (the replay builds the same from this rule)
    paras = ["Paragraph %d of the very large article about grain storage; keep grain dry and cool." % i for i in range(30000)]
    return "Grain storage (large)", "\n".join(paras)


def cases():
    named, unnamed = [], []
    for c, cap, cont in COUNTRIES[:50]:
        named.append(["What is the capital of %s?" % c, [c], "country"])
    for e, s, z in ELEMENTS[:30]:
        named.append(["What is the atomic number of %s?" % e.lower(), [e], "element"])
    for a, d in ANIMALS[:20]:
        named.append(["What does a %s eat?" % a.lower(), [a], "animal"])
    for p, d in PLANTS[:15]:
        named.append(["Where is %s grown?" % p.split(" (")[0].lower(), [p], "plant"])
    for t, d in TECH[:5]:
        named.append(["What is a %s used for?" % t.split(" (")[0].lower(), [t], "tool"])
    S = [("What does Ohm's law say?", ["Ohm's law"]), ("What are Newton's laws of motion?", ["Newton's laws of motion"]),
        ("What is Hooke's law?", ["Hooke's law"]), ("When was AT&T founded?", ["AT&T"]),
        ("What does Procter & Gamble make?", ["Procter & Gamble"]), ("What is C++?", ["C++"]),
        ("What is C#?", ["C#", "C Sharp (programming language)"]), ("When was AC/DC formed?", ["AC/DC"]),
        ("What is TCP/IP?", ["TCP/IP"]), ("What does 24/7 mean?", ["24/7"]),
        ("What is 100% renewable energy?", ["100% renewable energy"]), ("Where is Z\u00fcrich?", ["Z\u00fcrich"]),
        ("What is S\u00e3o Paulo?", ["S\u00e3o Paulo"]), ("What is a caf\u00e9?", ["Caf\u00e9"]),
        ("How long is an \u00e5ngstr\u00f6m?", ["\u00c5ngstr\u00f6m"]), ("Who was \u00c9mile Zola?", ["\u00c9mile Zola"]),
        ("What is the value of pi?", ["Pi"]), ("How far is the planet Mercury from the Sun?", ["Mercury (planet)"]),
        ("How many people live in Paris, Texas?", ["Paris, Texas"]), ("What is the capital of Georgia, the country?", ["Georgia (country)"]),
        ("How high is Mount Everest?", ["Mount Everest"]), ("How high is Everest?", ["Mount Everest"]),
        ("At what temperature does water freeze?", ["Water"]), ("How do I tie a bowline knot?", ["Bowline knot", "Bowline"]),
        ("What are the symptoms of malaria?", ["Malaria"]), ("How is cholera spread?", ["Cholera"]),
        ("What causes tetanus?", ["Tetanus"]), ("What is wrought iron?", ["Iron"]), ("How is quicklime made?", ["Quicklime"]),
        ("How is steel made?", ["Steel"]), ("Who made the Python programming language?", ["Python (programming language)"]),
        ("What is the largest lake in Africa, Lake Victoria?", ["Lake Victoria"]), ("Where does the Nile flow?", ["Nile"]),
        ("How long is the Great Wall of China?", ["Great Wall of China"]), ("What did Marie Curie study?", ["Marie Curie"]),
        ("What is oral rehydration therapy?", ["Oral rehydration therapy"]), ("How does crop rotation help the soil?", ["Crop rotation"]),
        ("How is charcoal made?", ["Charcoal"]), ("What is lime mortar made from?", ["Lime mortar"]),
        ("What is the speed of light?", ["Speed of light"])]
    for q, t in S:
        named.append([q, t, "special"])
    assert len(named) == 160, len(named)
    named = named[:150]
    for c, cap, cont in COUNTRIES[50:70]:
        unnamed.append(["Which country has %s as its capital city?" % cap, [c], "capital"])
    for e, s, z in ELEMENTS[:15]:
        unnamed.append(["Which element has the chemical symbol %s?" % s, [e], "symbol"])
    U = [("Which metal is liquid at room temperature?", ["Mercury (element)"]), ("What is the largest living land animal?", ["African elephant"]),
        ("Which insect makes honey and wax?", ["Honey bee"]), ("What do you call a broken bone?", ["Fracture"]),
        ("Which disease is caused by too little vitamin C?", ["Scurvy"]), ("What hormone does the pancreas make?", ["Insulin"]),
        ("What is the highest mountain in Africa?", ["Mount Kilimanjaro"]), ("What is the largest hot desert?", ["Sahara"]),
        ("Which knot makes a fixed loop that does not slip?", ["Bowline knot", "Bowline"]), ("What is copper mixed with tin called?", ["Bronze"]),
        ("Who is credited with the first practical telephone?", ["Alexander Graham Bell"]), ("Which is the deepest ocean?", ["Pacific Ocean"]),
        ("Which gas is the main part of natural gas?", ["Methane"]), ("Which instrument measures air pressure?", ["Barometer"]),
        ("What curved blade cuts grain?", ["Sickle"])]
    for q, t in U:
        unnamed.append([q, t, "text"])
    assert len(unnamed) == 50, len(unnamed)
    return {"named": named, "unnamed": unnamed}


def main():
    os.makedirs(OUT, exist_ok=True)
    A, B, C, D = book_a(), book_b(), book_c(), book_d()
    bt, btext = big_article()
    books = {}
    def keep(bid, title, name, flavour, arts, reds, extra=None):
        books[bid] = {"title": title, "name": name, "flavour": flavour,
                      "articles": [{"path": path_of(t), "title": t, "text": x} for t, x in arts],
                      "redirects": [{"path": path_of(rp), "title": rt, "target": tg} for rp, rt, tg in reds]}
        if extra:
            books[bid].update(extra)
    ida = "lrv_wiki_en_all_mini_2026-12"
    write_new(os.path.join(OUT, ida + ".zim"), A, REDIRECTS,
              [("Title", "Review encyclopedia"), ("Language", "eng"), ("Name", "lrv_wiki_en_all"), ("Flavour", "mini"),
               ("Tags", "wikipedia;_category:wikipedia;_ftindex:yes"), ("Creator", "Lantern review"), ("Date", "2026-12-15"),
               ("Description", "A reviewer's test book")],
              image=True)
    keep(ida, "Review encyclopedia", "lrv_wiki_en_all", "mini", A, REDIRECTS)
    idb = "lrv_mdwiki_en_all_maxi_2026-12"
    write_new(os.path.join(OUT, idb + ".zim"), B, [("Paludism", "Paludism", "Malaria"), ("CPR", "CPR", "Cardiopulmonary_resuscitation")],
              [("Title", "Review medicine"), ("Language", "eng"), ("Name", "lrv_mdwiki_en_all"), ("Flavour", "maxi"), ("Tags", "mdwiki")])
    keep(idb, "Review medicine", "lrv_mdwiki_en_all", "maxi", B, [("Paludism", "Paludism", "Malaria"), ("CPR", "CPR", "Cardiopulmonary_resuscitation")])
    idc = "lrv_handbook_en_all_maxi_2026-12"
    write_new(os.path.join(OUT, idc + ".zim"), C, [("Bowline knot", "Bowline knot", "Bowline")],
              [("Title", "Review handbook"), ("Language", "eng"), ("Name", "lrv_handbook_en_all"), ("Flavour", "maxi")])
    keep(idc, "Review handbook", "lrv_handbook_en_all", "maxi", C, [("Bowline knot", "Bowline knot", "Bowline")])
    # the old-format book (tools/make_test_zims.py's writer: v0 title list, xz clusters, namespace A)
    import make_test_zims as M
    E = []
    for t, x in D:
        E.append({"ns": "A", "path": path_of(t), "title": t, "mimetype": "text/html", "content": html(t, x).encode("utf-8"), "cluster": "art"})
    E.append({"ns": "A", "path": path_of(bt), "title": bt, "mimetype": "text/html", "content": html(bt, btext).encode("utf-8"), "cluster": "big"})
    E.append({"ns": "I", "path": "pixel.png", "title": "", "mimetype": "image/png", "content": M.png(), "cluster": "art"})
    E.append({"ns": "A", "path": "Wrought_iron", "title": "Wrought iron", "redirect": ("A", "Iron")})
    for k, v in (("Title", "Review old book"), ("Language", "eng"), ("Name", "lrv_old_en_all"), ("Flavour", "maxi")):
        E.append({"ns": "M", "path": k, "title": "", "mimetype": "text/plain", "content": v.encode("utf-8"), "cluster": "meta"})
    data = M.build(E, {"art": 4, "big": 4, "meta": 4})[0]
    idd = "lrv_old_en_all_maxi_2026-12"
    open(os.path.join(OUT, idd + ".zim"), "wb").write(data)
    keep(idd, "Review old book", "lrv_old_en_all", "maxi", D, [("Wrought iron", "Wrought iron", "Iron")], {"big": path_of(bt), "bigTitle": bt})
    # the evil book, old format too (small): titles and metadata no XML may carry raw
    E = [{"ns": "A", "path": path_of(t), "title": t, "mimetype": "text/html", "content": html(t, x).encode("utf-8"), "cluster": "art"} for t, x in EVIL_ARTS]
    for k, v in (("Title", EVIL_TITLE), ("Language", "en<g>"), ("Name", "evil&name"), ("Flavour", "a\"b"), ("Tags", "t]]>x;\x02")):
        E.append({"ns": "M", "path": k, "title": "", "mimetype": "text/plain", "content": v.encode("utf-8"), "cluster": "meta"})
    open(os.path.join(OUT, "lrv_evil.zim"), "wb").write(M.build(E, {"art": 1, "meta": 1}, uuid=b"LanternEvilZIM\x00\x01")[0])
    keep("lrv_evil", EVIL_TITLE, "evil&name", "a\"b", EVIL_ARTS, [])
    # the same titles in a book whose metadata is plain (so a fault in one title is not hidden by the book's title)
    E = [{"ns": "A", "path": path_of(t), "title": t, "mimetype": "text/html", "content": html(t, x).encode("utf-8"), "cluster": "art"} for t, x in EVIL_ARTS]
    for k, v in (("Title", "Odd titles"), ("Language", "eng"), ("Name", "lrv_titles")):
        E.append({"ns": "M", "path": k, "title": "", "mimetype": "text/plain", "content": v.encode("utf-8"), "cluster": "meta"})
    open(os.path.join(OUT, "lrv_titles.zim"), "wb").write(M.build(E, {"art": 1, "meta": 1}, uuid=b"LanternTitlesZIM")[0])
    keep("lrv_titles", "Odd titles", "lrv_titles", "", EVIL_ARTS, [])
    json.dump(books, open(os.path.join(OUT, "books.json"), "w"), ensure_ascii=True, separators=(",", ":"), sort_keys=True)
    for f in sorted(os.listdir(OUT)):
        print(f, os.path.getsize(os.path.join(OUT, f)))


if __name__ == "__main__":
    if "--cases" not in sys.argv:
        main()
    json.dump(cases(), open(os.path.join(HERE if len(sys.argv) < 2 or sys.argv[1] == "--cases" else OUT, "cases.json"), "w"), ensure_ascii=True, separators=(",", ":"))
