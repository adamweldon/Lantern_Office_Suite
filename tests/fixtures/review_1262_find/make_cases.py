# Builds tests/fixtures/review_1262_find/cases.json. Expectations written by hand, before any run.
# cls "must": a person would be misled or lose text if it differs. cls "judgement": defensible either way;
# exp is the way this reviewer judges best.
import json, os, sys
OUT = sys.argv[1]
P = lambda s: "<p>" + s + "</p>"
GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
find = []


def F(i, doc, q, fl, exp, cls="must", note=""):
    find.append({"id": i, "kind": "find", "doc": doc, "q": q, "case": "c" in fl, "word": "w" in fl,
                 "exp": exp, "cls": cls, "note": note})


# ---- English
D = P("The cat sat on the mat.")
F("en-01", D, "at", "", ["at", "at", "at"])
F("en-02", D, "at", "w", [])
F("en-03", D, "the", "", ["The", "the"])
F("en-04", D, "the", "c", ["the"])
F("en-05", D, "The", "c", ["The"])
D = P("The theme of the other")
F("en-06", D, "the", "w", ["The", "the"])
F("en-07", D, "the", "", ["The", "the", "the", "the"])
F("en-08", D, "The", "cw", ["The"])
F("en-09", P("cat Cat cAt CAT"), "CAT", "", ["cat", "Cat", "cAt", "CAT"])
F("en-10", P("cat, cat. cat; (cat) \"cat\" cat!"), "cat", "w", ["cat"] * 6)
F("en-11", P("abc xyz abc"), "abc", "", ["abc", "abc"], note="matches at the very start and end")
F("en-12", P("abc xyz abc"), "abc", "w", ["abc", "abc"])
F("en-13", P("abc xyz abc"), "c x", "", ["c x"])
F("en-14", P("ab"), "abc", "", [], note="needle longer than the document")
F("en-15", P("aaaa"), "aa", "", ["aa", "aa"], note="overlapping candidates: non-overlapping matches")
F("en-16", P("aaa"), "aa", "", ["aa"])
F("en-17", P("aaaa"), "aa", "w", [])
F("en-18", P("abababa"), "aba", "", ["aba", "aba"])
F("en-19", P("a b c"), " ", "", [" ", " "])
F("en-20", P("cat scat cat"), " cat", "", [" cat"], note="leading space in needle")
F("en-21", P("cat scat cat"), "cat ", "", ["cat ", "cat "], note="trailing space in needle")
F("en-22", P("cat scat cat"), " cat", "w", [" cat"])
F("en-23", P("cat scat cat"), "cat ", "w", ["cat "])
F("en-24", P("a. b. c..."), ".", "", ["."] * 5, note="punctuation-only needle")
F("en-25", P("a...."), "...", "", ["..."])
F("en-26", P("a. b. c..."), ".", "w", ["."] * 5, "judgement", "Whole word on a needle with no letters: no effect")
F("en-27", P("Why? Who?"), "?", "", ["?", "?"])
F("en-28", P("anything"), "", "", None, note="empty needle: no count, Next does nothing")
F("en-29", P("Cats concatenate."), "cats", "w", ["Cats"])
F("en-30", P("e"), "e", "w", ["e"])
F("en-31", "<h1>Title</h1><p>title</p>", "title", "", ["Title", "title"])
F("en-32", "<p>end</p><p>start</p>", "endstart", "", [], note="no match across paragraphs")
F("en-33", "<p>end</p><p>start</p>", "d s", "", [])
F("en-34", "<p>end</p><p>start</p>", "end", "w", ["end"])
F("en-35", "<p>end</p><p>start</p>", "start", "w", ["start"])
F("en-36", P("Hello hello HELLO hElLo"), "hello", "c", ["hello"])
F("en-37", P("x" * 50), "x" * 51, "", [])
F("en-38", P("The quick brown fox"), "quick brown", "w", ["quick brown"])
F("en-39", P("The quick brownie"), "quick brown", "w", [])
F("en-40", P("the end."), "end.", "w", ["end."])
# ---- numbers
F("nu-01", P("15 1.5 5 kg 5kg 50 -5 5% 5,000"), "5", "", ["5"] * 8)
F("nu-02", P("15 5 kg 5kg 50 -5 5%"), "5", "w", ["5", "5", "5"])
F("nu-03", P("1.5"), "5", "w", [], "judgement", "5 is not the number in 1.5")
F("nu-04", P("5,000"), "5", "w", [], "judgement", "5 is not the number in 5,000")
F("nu-05", P("1.5 kg"), "1.5", "w", ["1.5"])
F("nu-06", P("11.5 1.55 1.5"), "1.5", "w", ["1.5"])
F("nu-07", P("3.14159"), "14", "", ["14"])
F("nu-08", P("x\u00b2 2nd 2"), "2", "", ["2", "2"], note="superscript two is another character")
F("nu-09", P("x\u00b2 2nd 2"), "2", "w", ["2"])
F("nu-10", P("\u0665 \u0661\u0665"), "\u0665", "w", ["\u0665"], note="Arabic-Indic digits")
F("nu-11", P("\u096b \u0967\u096b"), "\u096b", "w", ["\u096b"], note="Devanagari digits")
F("nu-12", P("\u06f5 \u06f1\u06f5"), "\u06f5", "w", ["\u06f5"], note="Persian digits: 5 is not whole inside 15")
F("nu-13", P("\uff15 \uff11\uff15"), "\uff15", "w", ["\uff15"], note="fullwidth digits (Japanese text)")
F("nu-14", P("5\u2009kg"), "5", "w", ["5"], note="thin space")
F("nu-15", P("0.5 mg"), "0.5 mg", "", ["0.5 mg"])
# ---- apostrophes, hyphens, underscores
F("ap-01", P("Don't don dont"), "don", "w", ["don"])
F("ap-02", P("Don't don dont"), "don't", "w", ["Don't"])
F("ap-03", P("Don't stop"), "don\u2019t", "w", ["Don't"], "judgement", "curly and straight apostrophe the same")
F("ap-04", P("Don\u2019t stop"), "don", "w", [])
F("ap-05", P("rock 'n' roll"), "n", "w", ["n"])
F("ap-06", P("rock 'n' roll"), "'n'", "w", ["'n'"])
F("ap-07", P("rock 'n' roll"), "rock", "w", ["rock"])
F("ap-08", P("the cats' toys"), "cats", "w", ["cats"])
F("ap-09", P("'twas the night"), "twas", "w", ["twas"], "judgement")
F("ap-10", P("well-known well known"), "well", "w", ["well", "well"])
F("ap-11", P("well-known well known"), "known", "w", ["known", "known"])
F("ap-12", P("well-known well known"), "well-known", "w", ["well-known"])
F("ap-13", P("1990\u20132000"), "1990", "w", ["1990"])
F("ap-14", P("foo_bar foo bar_foo"), "foo", "w", ["foo"], "judgement", "underscore joins (as in code)")
F("ap-15", P("o'clock o"), "o", "w", ["o"])
F("ap-16", P("L'homme"), "homme", "w", ["homme"], "judgement", "French elision: homme is a word")
F("ap-17", P("e-mail email"), "email", "", ["email"])
# ---- accented Latin
F("la-01", P("Caf\u00e9 and cafe"), "cafe", "", ["cafe"], "judgement", "accents count (no accent folding)")
F("la-02", P("caf\u00e9 Caf\u00e9 CAF\u00c9"), "CAF\u00c9", "", ["caf\u00e9", "Caf\u00e9", "CAF\u00c9"])
F("la-03", P("caf\u00e9 Caf\u00e9 CAF\u00c9"), "Caf\u00e9", "c", ["Caf\u00e9"])
F("la-04", P("cafe\u0301"), "caf\u00e9", "", ["cafe\u0301"], note="decomposed in the document, composed needle: they look the same")
F("la-05", P("caf\u00e9"), "cafe\u0301", "", ["caf\u00e9"], note="composed document, decomposed needle")
F("la-06", P("cafe\u0301 cafe"), "cafe", "w", ["cafe"], note="the accent belongs to the word")
F("la-07", P("cafe\u0301 cafe"), "cafe", "", ["cafe"], "judgement", "cafe does not find cafe+accent (as la-01)")
F("la-08", P("na\u00efve NA\u00cfVE"), "na\u00efve", "", ["na\u00efve", "NA\u00cfVE"])
F("la-09", P("\u0141\u00f3d\u017a \u0142\u00f3d\u017a"), "\u0141\u00d3D\u0179", "", ["\u0141\u00f3d\u017a", "\u0142\u00f3d\u017a"])
F("la-10", P("\u0141\u00f3d\u017a \u0142\u00f3d\u017a"), "\u0142\u00f3d\u017a", "w", ["\u0141\u00f3d\u017a", "\u0142\u00f3d\u017a"])
F("la-11", P("\u00c6r\u00f8 \u00e6r\u00f8"), "\u00c6R\u00d8", "", ["\u00c6r\u00f8", "\u00e6r\u00f8"])
F("la-12", P("\u00dcber ber"), "ber", "w", ["ber"])
F("la-13", P("Caf\u00e9"), "caf", "w", [])
F("la-14", P("Ti\u1ebfng Vi\u1ec7t TI\u1ebeNG"), "ti\u1ebfng", "", ["Ti\u1ebfng", "TI\u1ebeNG"])
F("la-15", P("Ti\u1ebfng Vi\u1ec7t"), "vi", "w", [])
F("la-16", P("\u01c5emal \u01c6emal"), "\u01c4EMAL", "", ["\u01c5emal", "\u01c6emal"], note="titlecase digraph")
F("la-17", P("\u00c5ngstr\u00f6m \u00e5ngstr\u00f6m"), "\u00e5ngstr\u00f6m", "", ["\u00c5ngstr\u00f6m", "\u00e5ngstr\u00f6m"])
# ---- German sharp s
F("de-01", P("Stra\u00dfe STRASSE strasse"), "stra\u00dfe", "", ["Stra\u00dfe"], "judgement", "ss is not folded to sharp s")
F("de-02", P("Stra\u00dfe STRASSE strasse"), "strasse", "", ["STRASSE", "strasse"])
F("de-03", P("STRA\u1e9eE stra\u00dfe"), "stra\u00dfe", "", ["STRA\u1e9eE", "stra\u00dfe"], note="capital sharp s")
F("de-04", P("Stra\u00dfe"), "stra", "w", [])
F("de-05", P("Stra\u00dfe"), "stra\u00df", "w", [])
F("de-06", P("Gr\u00fc\u00dfe gr\u00fc\u00dfe"), "GR\u00dc\u00dfE", "", ["Gr\u00fc\u00dfe", "gr\u00fc\u00dfe"])
# ---- Turkish
F("tr-01", P("\u0130stanbul istanbul ISTANBUL"), "istanbul", "", ["\u0130stanbul", "istanbul", "ISTANBUL"], "judgement", "dotted capital I is the capital of i")
F("tr-02", P("\u0131l\u0131k ILIK"), "\u0131l\u0131k", "", ["\u0131l\u0131k", "ILIK"], "judgement", "dotless i is the small of I in Turkish")
F("tr-03", P("\u0130stanbul"), "stanbul", "w", [])
F("tr-04", P("\u0131l\u0131k"), "l\u0131k", "w", [])
F("tr-05", P("\u0130stanbul istanbul"), "\u0130stanbul", "c", ["\u0130stanbul"])
F("tr-06", P("\u0130zmir"), "\u0130zmir", "", ["\u0130zmir"])
# ---- Greek
F("el-01", P("\u039f\u0394\u039f\u03a3 \u03bf\u03b4\u03bf\u03c2"), "\u03bf\u03b4\u03bf\u03c2", "", ["\u039f\u0394\u039f\u03a3", "\u03bf\u03b4\u03bf\u03c2"], note="final sigma: the capital of s-final is Sigma")
F("el-02", P("\u03bf\u03b4\u03bf\u03c2"), "\u039f\u0394\u039f\u03a3", "", ["\u03bf\u03b4\u03bf\u03c2"], note="capitals find a word ending in final sigma")
F("el-03", P("\u03c2 \u03c3 \u03a3"), "\u03c3", "", ["\u03c3", "\u03a3"], "judgement", "final and medial sigma kept apart for a lone letter")
F("el-04", P("\u0394\u03b9\u03ac\u03b2\u03b1\u03c3\u03b7 \u0394\u03b9\u03ac"), "\u0394\u03b9\u03ac", "w", ["\u0394\u03b9\u03ac"])
F("el-05", P("\u0391\u03b8\u03ae\u03bd\u03b1 \u0391\u0398\u0389\u039d\u0391"), "\u03b1\u03b8\u03ae\u03bd\u03b1", "", ["\u0391\u03b8\u03ae\u03bd\u03b1", "\u0391\u0398\u0389\u039d\u0391"])
F("el-06", P("\u03bf \u03bb\u03cc\u03b3\u03bf\u03c2, \u03bb\u03cc\u03b3\u03bf\u03c2\u03b1"), "\u03bb\u03cc\u03b3\u03bf\u03c2", "w", ["\u03bb\u03cc\u03b3\u03bf\u03c2"])
F("el-07", P("\u039b\u039f\u0393\u039f\u03a3 \u03bb\u03cc\u03b3\u03bf\u03c2"), "\u03bb\u03bf\u03b3\u03bf\u03c2", "", ["\u039b\u039f\u0393\u039f\u03a3"], note="final sigma again, accent-free capitals")
# ---- Cyrillic
F("ru-01", P("\u041c\u043e\u0441\u043a\u0432\u0430 \u041c\u041e\u0421\u041a\u0412\u0410 \u043c\u043e\u0441\u043a\u0432\u0430"), "\u043c\u043e\u0441\u043a\u0432\u0430", "", ["\u041c\u043e\u0441\u043a\u0432\u0430", "\u041c\u041e\u0421\u041a\u0412\u0410", "\u043c\u043e\u0441\u043a\u0432\u0430"])
F("ru-02", P("\u043a\u043e\u0442 \u043a\u043e\u0442\u0438\u043a \u041a\u043e\u0442, \u041a\u041e\u0422."), "\u043a\u043e\u0442", "w", ["\u043a\u043e\u0442", "\u041a\u043e\u0442", "\u041a\u041e\u0422"])
F("ru-03", P("\u0451\u043b\u043a\u0430 \u0401\u043b\u043a\u0430 \u0435\u043b\u043a\u0430"), "\u0451\u043b\u043a\u0430", "", ["\u0451\u043b\u043a\u0430", "\u0401\u043b\u043a\u0430"])
F("ru-04", P("\u0451\u043b\u043a\u0430 \u0401\u043b\u043a\u0430"), "\u0401\u043b\u043a\u0430", "c", ["\u0401\u043b\u043a\u0430"])
F("ru-05", P("\u0407\u0436\u0430\u043a \u0457\u0436\u0430\u043a"), "\u0407\u0416\u0410\u041a", "", ["\u0407\u0436\u0430\u043a", "\u0457\u0436\u0430\u043a"])
F("ru-06", P("\u0436 \u0436\u0443\u043a"), "\u0436", "w", ["\u0436"])
F("ru-07", P("\u043a\u043e\u0442\u0430"), "\u043a\u043e\u0442", "", ["\u043a\u043e\u0442"])
# ---- Arabic, Persian, Urdu
F("ar-01", P("\u0643\u062a\u0627\u0628 \u0627\u0644\u0643\u062a\u0627\u0628 \u0643\u062a\u0628"), "\u0643\u062a\u0627\u0628", "", ["\u0643\u062a\u0627\u0628", "\u0643\u062a\u0627\u0628"])
F("ar-02", P("\u0643\u062a\u0627\u0628 \u0627\u0644\u0643\u062a\u0627\u0628 \u0643\u062a\u0628"), "\u0643\u062a\u0627\u0628", "w", ["\u0643\u062a\u0627\u0628"])
F("ar-03", P("\u0643\u064e\u062a\u064e\u0628\u064e \u0643\u062a\u0628"), "\u0643\u062a\u0628", "w", ["\u0643\u062a\u0628"])
F("ar-04", P("\u0643\u064e\u062a\u064e\u0628\u064e"), "\u0643", "w", [], note="a vowel mark (fatha) is part of the word")
F("ar-05", P("\u067e\u0627\u0631\u0633\u06cc \u0641\u0627\u0631\u0633\u06cc"), "\u0627\u0631\u0633", "w", [], note="Persian letters pe and Farsi yeh are letters")
F("ar-06", P("\u06a9\u062a\u0627\u0628 \u06a9\u062a\u0627\u0628\u062e\u0627\u0646\u0647"), "\u06a9\u062a\u0627\u0628", "w", ["\u06a9\u062a\u0627\u0628"])
F("ar-07", P("\u067e\u0627\u06a9\u0633\u062a\u0627\u0646"), "\u0633\u062a\u0627\u0646", "w", [], note="Urdu: keheh is a letter")
F("ar-08", P("\u0643\u0640\u062a\u0627\u0628"), "\u0643\u062a\u0627\u0628", "", [], "judgement", "tatweel is a character")
F("ar-09", P("\u0645\u06cc\u200c\u062e\u0648\u0627\u0647\u0645"), "\u0645\u06cc", "w", [], "judgement", "ZWNJ inside one Persian word")
F("ar-10", P("\u0633\u0644\u0627\u0645 \u0633\u0644\u0627\u0645"), "\u0633\u0644\u0627\u0645", "", ["\u0633\u0644\u0627\u0645", "\u0633\u0644\u0627\u0645"])
# ---- Hebrew
F("he-01", P("\u05e9\u05dc\u05d5\u05dd \u05e2\u05d5\u05dc\u05dd \u05e9\u05dc\u05d5\u05de\u05d9"), "\u05e9\u05dc\u05d5\u05dd", "w", ["\u05e9\u05dc\u05d5\u05dd"])
F("he-02", P("\u05e9\u05b8\u05c1\u05dc\u05d5\u05b9\u05dd"), "\u05e9", "w", [], note="niqqud is part of the word")
F("he-03", P("\u05e9\u05dc\u05d5\u05dd \u05e9\u05dc\u05d5\u05dd"), "\u05e9\u05dc\u05d5\u05dd", "", ["\u05e9\u05dc\u05d5\u05dd"] * 2)
F("he-04", P("\u05e1\u05e4\u05e8 \u05e1\u05e4\u05e8\u05d9\u05dd"), "\u05e1\u05e4\u05e8", "w", ["\u05e1\u05e4\u05e8"])
F("he-05", P("\u05d1\u05d9\u05ea\u05be\u05e1\u05e4\u05e8"), "\u05e1\u05e4\u05e8", "w", ["\u05e1\u05e4\u05e8"], note="maqaf is a hyphen")
F("he-06", P("\u05e9\u05b8\u05c1\u05dc\u05d5\u05b9\u05dd \u05e9\u05dc"), "\u05e9\u05dc", "w", ["\u05e9\u05dc"])
# ---- Indic
F("hi-01", P("\u0928\u092e\u0938\u094d\u0924\u0947 \u0928\u092e\u0938\u094d\u0915\u093e\u0930"), "\u0928\u092e\u0938", "", ["\u0928\u092e\u0938", "\u0928\u092e\u0938"])
F("hi-02", P("\u0928\u092e\u0938\u094d\u0924\u0947 \u0928\u092e\u0938\u094d\u0915\u093e\u0930"), "\u0928\u092e\u0938\u094d\u0924\u0947", "w", ["\u0928\u092e\u0938\u094d\u0924\u0947"])
F("hi-03", P("\u0928\u092e\u0938\u094d\u0924\u0947"), "\u0928\u092e", "w", [])
F("hi-04", P("\u0915\u093f \u0915\u093e \u0915"), "\u0915", "w", ["\u0915"], note="vowel signs are part of the word")
F("hi-05", P("\u092e\u0948\u0902 \u0918\u0930 \u091c\u093e \u0930\u0939\u093e \u0939\u0942\u0901\u0964"), "\u0939\u0942\u0901", "w", ["\u0939\u0942\u0901"], note="danda is the full stop")
F("hi-06", P("\u0930\u093e\u092e\u0964 \u0938\u0940\u0924\u093e\u0965"), "\u0938\u0940\u0924\u093e", "w", ["\u0938\u0940\u0924\u093e"], note="double danda")
F("hi-07", P("\u09ac\u09be\u0982\u09b2\u09be \u09ad\u09be\u09b7\u09be"), "\u09ac\u09be", "w", [], note="Bengali letters are letters")
F("hi-08", P("\u09ac\u09be\u0982\u09b2\u09be \u09ad\u09be\u09b7\u09be"), "\u09ad\u09be\u09b7\u09be", "w", ["\u09ad\u09be\u09b7\u09be"])
F("hi-09", P("\u0ba4\u0bae\u0bbf\u0bb4\u0bcd \u0bae\u0bca\u0bb4\u0bbf"), "\u0ba4\u0bae\u0bbf", "w", [], note="Tamil letters are letters")
F("hi-10", P("\u1230\u120b\u121d \u12d3\u1208\u121d"), "\u1230\u120b", "w", [], note="Ethiopic (Amharic) letters are letters")
F("hi-11", P("\u10d2\u10d0\u10db\u10d0\u10e0\u10ef\u10dd\u10d1\u10d0"), "\u10d2\u10d0\u10db", "w", [])
F("hi-12", P("\ud55c\uad6d\uc5b4 \ud55c\uad6d"), "\ud55c\uad6d", "w", ["\ud55c\uad6d"])
# ---- Thai
F("th-01", P("\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35\u0e04\u0e23\u0e31\u0e1a"), "\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35", "", ["\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35"])
F("th-02", P("\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35\u0e04\u0e23\u0e31\u0e1a"), "\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35", "w", [], "judgement", "no spaces: without a dictionary a run is one word")
F("th-03", P("\u0e2a\u0e27\u0e31\u0e2a\u0e14\u0e35 \u0e04\u0e23\u0e31\u0e1a"), "\u0e04\u0e23\u0e31\u0e1a", "w", ["\u0e04\u0e23\u0e31\u0e1a"])
F("th-04", P("\u0e01\u0e34\u0e19 \u0e01"), "\u0e01", "w", ["\u0e01"])
F("th-05", P("\u0e55 \u0e51\u0e55"), "\u0e55", "w", ["\u0e55"], note="Thai digits")
# ---- Chinese, Japanese
F("zh-01", P("\u6211\u7231\u5317\u4eac\u5929\u5b89\u95e8"), "\u5317\u4eac", "", ["\u5317\u4eac"])
F("zh-02", P("\u6211\u7231\u5317\u4eac\u5929\u5b89\u95e8"), "\u5317\u4eac", "w", [], "judgement", "no spaces: a run of Han is one word")
F("zh-03", P("\u5317\u4eac\u3001\u4e0a\u6d77\u3002"), "\u4e0a\u6d77", "w", ["\u4e0a\u6d77"])
F("zh-04", P("\u6771\u4eac\u30bf\u30ef\u30fc \u3068 \u6771\u4eac"), "\u6771\u4eac", "w", ["\u6771\u4eac"], "judgement")
F("zh-05", P("\u3072\u3089\u304c\u306a \u30ab\u30bf\u30ab\u30ca"), "\u30ab\u30bf", "", ["\u30ab\u30bf"])
F("zh-06", P("\u3400\u3401 \u3400"), "\u3400", "w", ["\u3400"], note="CJK Extension A behaves as other Han")
F("zh-07", P("\uff21\uff22\uff23 \uff41\uff42\uff43"), "\uff41\uff42\uff43", "", ["\uff21\uff22\uff23", "\uff41\uff42\uff43"])
F("zh-08", P("\uff76\uff80\uff76\uff85 \uff76\uff80"), "\uff76\uff80", "w", ["\uff76\uff80"], note="halfwidth katakana")
F("zh-09", P("\ud842\udfb7\u5bb6"), "\u5bb6", "w", [], note="Extension B Han before it: same word")
F("zh-10", P("\ud55c\uad6d\uc5b4\ub97c \ubc30\uc6cc\uc694"), "\ud55c\uad6d\uc5b4", "w", [], "judgement", "Korean particle attached")
# ---- emoji and beyond the basic plane
F("em-01", P("\ud83d\udc4d\ud83d\udc4d\ud83d\udc4d"), "\ud83d\udc4d", "", ["\ud83d\udc4d"] * 3)
F("em-02", P("ok \ud83d\udc4d\ud83c\udffd"), "\ud83d\udc4d", "", ["\ud83d\udc4d"], "judgement", "skin-tone variant contains the thumb")
F("em-03", P("cat\ud83d\ude00cat"), "cat", "w", ["cat", "cat"])
F("em-04", P("\ud83d\ude00 \ud83d\ude03"), "\ud83d\ude03", "", ["\ud83d\ude03"])
F("em-05", P("\ud835\udc07\ud835\udc1e\ud835\udc25\ud835\udc25\ud835\udc28"), "\ud835\udc07", "w", [], "judgement", "mathematical letters are letters")
F("em-06", P("\ud83a\udd00"), "\ud83a\udd22", "", ["\ud83a\udd00"], "judgement", "Adlam capital and small")
F("em-07", P("\ud83c\uddec\ud83c\udde7\ud83c\uddeb\ud83c\uddf7"), "\ud83c\udde7\ud83c\uddeb", "", [], "judgement", "would straddle two flags")
F("em-08", P("\ud83d\udc68\u200d\ud83d\udc69\u200d\ud83d\udc67"), "\ud83d\udc69", "", ["\ud83d\udc69"], "judgement")
F("em-09", P("\u2764\ufe0f \u2764"), "\u2764", "", ["\u2764", "\u2764"])
# ---- text split across formatting
F("fm-01", P("con<b>cat</b>enate"), "concatenate", "", ["concatenate"])
F("fm-02", P("a <b>bo</b>ld word"), "bold", "w", ["bold"])
F("fm-03", P("a <b>bo</b><i>l</i>d"), "bold", "", ["bold"])
F("fm-04", P("<a href=\"#x\">li</a>nk link"), "link", "w", ["link", "link"])
F("fm-05", P("a <b>bo</b>ld"), "bo", "w", [])
F("fm-06", P("cat<b>cat</b>cat"), "cat", "", ["cat"] * 3)
F("fm-07", P("cat<b>cat</b>cat"), "cat", "w", [])
F("fm-08", P("<b><i><u>c</u></i></b>at"), "cat", "", ["cat"])
F("fm-09", P("x<span style=\"color:red\">y</span>z"), "xyz", "", ["xyz"])
F("fm-10", P("<i>Cat</i> <b>CAT</b>"), "cat", "cw", [])
F("fm-11", P("<i>Cat</i> <b>CAT</b>"), "CAT", "cw", ["CAT"])
F("fm-12", P("H<sub>2</sub>O and H2O"), "H2O", "", ["H2O", "H2O"], "judgement", "subscript is the same digit")
# ---- blocks, lists, tables, breaks
F("bl-01", "<ul><li>one</li><li>two</li></ul>", "onetwo", "", [])
F("bl-02", "<ul><li>one</li><li>two</li></ul>", "one", "w", ["one"])
F("bl-03", "<table><tbody><tr><td>ab</td><td>cd</td></tr></tbody></table>", "bc", "", [])
F("bl-04", "<table><tbody><tr><td>ab</td><td>cd</td></tr></tbody></table>", "ab", "w", ["ab"])
F("bl-05", "<table><tbody><tr><td>end</td></tr><tr><td>start</td></tr></tbody></table>", "endstart", "", [])
F("bl-06", "<h2>Intro</h2><p>duction</p>", "introduction", "", [])
F("bl-07", "<blockquote>abc</blockquote><p>def</p>", "cd", "", [])
F("bl-08", "<ul><li>one<ul><li>two</li></ul>three</li></ul>", "twothree", "", [])
F("bl-09", "<ul><li>one<ul><li>two</li></ul>three</li></ul>", "three", "w", ["three"])
F("bl-10", P("end<br>start"), "endstart", "", [], note="a line break separates")
F("bl-11", P("the end<br>start here"), "end", "w", ["end"], note="a word before a line break is whole")
F("bl-12", P("line one<br>line two"), "line", "w", ["line", "line"])
F("bl-13", "<div>ab</div><div>cd</div>", "bc", "", [])
F("bl-14", "<dl><dt>Term</dt><dd>Meaning</dd></dl>", "termmeaning", "", [])
F("bl-15", P("ab<img src=\"" + GIF + "\">cd"), "bc", "", [], "judgement", "a picture between: no match")
F("bl-16", "<p>a</p><hr><p>b</p>", "ab", "", [])
F("bl-17", "<ol><li>cat</li><li>cat</li></ol>", "cat", "w", ["cat", "cat"])
F("bl-18", "<table><tbody><tr><th>Cat</th><td>cat</td></tr></tbody></table>", "cat", "", ["Cat", "cat"])
F("bl-19", "<p>end</p><p>Start</p>", "end", "", ["end"])
F("bl-20", "<pre>a\nb</pre>", "a", "w", ["a"])
# ---- spaces and invisible characters
F("sp-01", P("a&nbsp;b"), "a b", "", ["a\u00a0b"], note="no-break space looks like a space (Writer itself puts it in typed double spaces)")
F("sp-02", P("a&nbsp;b"), "a", "w", ["a"])
F("sp-03", P("co\u00adoperate"), "cooperate", "", ["co\u00adoperate"], note="soft hyphen is invisible")
F("sp-04", P("co\u00adoperate"), "co", "w", [], note="soft hyphen does not end the word")
F("sp-05", P("ab\u200bcd"), "abcd", "", ["ab\u200bcd"], "judgement", "zero-width space invisible")
F("sp-06", P("ab\u200bcd"), "ab", "w", ["ab"], "judgement", "zero-width space is a word break")
F("sp-07", P("a&nbsp;b c"), " ", "", ["\u00a0", " "], "judgement")
F("sp-08", P("a\tb"), "a", "w", ["a"])
# ---- odd case pairs
F("xc-01", P("5 \u212a and 5 k"), "k", "", ["\u212a", "k"], "judgement", "Kelvin sign folds to k")
F("xc-02", P("\u2126 \u03a9"), "\u03c9", "", ["\u2126", "\u03a9"], "judgement", "ohm sign folds to omega")
F("xc-03", P("I i \u0130 \u0131"), "I", "", ["I", "i"], "judgement")
F("xc-04", P("i \u0130"), "i", "w", ["i"])
F("xc-05", P("\u0138"), "\u0138", "w", ["\u0138"], "judgement", note="kra (no case) is a letter")
F("xc-06", P("a\u0138b"), "a", "w", [], "judgement", note="kra between letters joins them")

rep = []


def R(i, doc, q, r, fl, exp_html, cls="must", note="", exp_text=None, say=None, post=None, html_cls=None, steps=None, pre=None):
    rep.append({"id": i, "kind": "replace", "doc": doc, "q": q, "rep": r, "case": "c" in fl, "word": "w" in fl,
                "exp_html": exp_html, "exp_text": exp_text, "say": say, "post": post, "cls": cls,
                "html_cls": html_cls or cls, "note": note, "steps": steps or ["all"], "pre": pre})


R("ra-01", P("The cat sat."), "cat", "dog", "", P("The dog sat."), say="1 replaced", post=0)
R("ra-02", P("cat Cat CAT"), "cat", "dog", "", P("dog dog dog"), "judgement", "no case-keeping in the replacement", say="3 replaced", post=0)
R("ra-03", P("cat Cat CAT"), "cat", "dog", "c", P("dog Cat CAT"), say="1 replaced", post=0)
R("ra-04", P("cat cats concat cat."), "cat", "dog", "w", P("dog cats concat dog."), say="2 replaced", post=0)
R("ra-05", P("banana"), "a", "aa", "", P("baanaanaa"), note="replacement containing the needle ends, each once", say="3 replaced", post=6)
R("ra-06", P("banana"), "a", "", "", P("bnn"), say="3 replaced", post=0)
R("ra-07", P("cat"), "cat", "<b>x</b>", "", P("&lt;b&gt;x&lt;/b&gt;"), note="HTML-looking text typed as text", say="1 replaced", post=0)
R("ra-08", P("cat"), "cat", "$1", "", P("$1"), say="1 replaced", post=0)
R("ra-09", P("cat"), "cat", "$&", "", P("$&amp;"), say="1 replaced", post=0)
R("ra-10", P("cat"), "cat", "\\", "", P("\\"), say="1 replaced", post=0)
R("ra-11", P("cat"), "cat", "$$", "", P("$$"), say="1 replaced", post=0)
R("ra-12", P("cat"), "cat", "&amp;", "", P("&amp;amp;"), say="1 replaced", post=0)
R("ra-13", P("cat dog"), "cat", "$'$`", "", P("$'$` dog"), say="1 replaced", post=0)
R("ra-14", P("cat"), "cat", "\\n\\t", "", P("\\n\\t"), say="1 replaced", post=0)
R("ra-15", P("cat"), "cat", "<script>alert(1)</script>", "", P("&lt;script&gt;alert(1)&lt;/script&gt;"), say="1 replaced", post=0)
R("ra-16", P("cat"), "cat", "\"q\" 'r'", "", P("\"q\" 'r'"), say="1 replaced", post=0)
R("ra-17", P("cat"), "cat", "&nbsp;", "", P("&amp;nbsp;"), say="1 replaced", post=0)
R("ra-18", P("The <b>big</b> cat sat."), "cat", "dog", "", P("The <b>big</b> dog sat."), note="formatting outside kept", say="1 replaced", post=0)
R("ra-19", P("con<b>cat</b>enate"), "cat", "dog", "", P("con<b>dog</b>enate"), say="1 replaced", post=0)
R("ra-20", P("<b>conca</b>tenate"), "cat", "dog", "", P("<b>condog</b>enate"), exp_text="condogenate", html_cls="judgement",
  note="replacement across bold/plain takes the start's format; rest of the word kept", say="1 replaced", post=0)
R("ra-21", P("a <b>bo</b>ld word"), "bold", "strong", "", P("a <b>strong</b> word"), exp_text="a strong word", html_cls="judgement", say="1 replaced", post=0)
R("ra-22", P("<i>The cat</i> and <b>the cat</b>"), "cat", "dog", "", P("<i>The dog</i> and <b>the dog</b>"), say="2 replaced", post=0)
R("ra-23", P("end<br>start"), "dst", "X", "", P("end<br>start"), note="no match across a line break; the break must stay", say="0 replaced", post=0)
R("ra-24", P("ab<img src=\"" + GIF + "\">cd"), "bc", "X", "", P("ab<img src=\"" + GIF + "\" style=\"max-width:100%;height:auto\">cd"), note="the picture must not be lost (the style is what Writer itself adds to a picture on opening, seen in the first run)", say="0 replaced", post=0)
R("ra-25", "<table><tbody><tr><td>cat</td><td>cat</td></tr></tbody></table>", "cat", "dog", "",
  "<table><tbody><tr><td>dog</td><td>dog</td></tr></tbody></table>", say="2 replaced", post=0)
R("ra-26", "<ul><li>cat</li><li>cats</li></ul>", "cat", "dog", "w", "<ul><li>dog</li><li>cats</li></ul>", say="1 replaced", post=0)
R("ra-27", P("\u043a\u043e\u0442 \u043a\u043e\u0442\u0438\u043a"), "\u043a\u043e\u0442", "\u043f\u0451\u0441", "w", P("\u043f\u0451\u0441 \u043a\u043e\u0442\u0438\u043a"), say="1 replaced", post=0)
R("ra-28", P("\u039f\u0394\u039f\u03a3 \u03bf\u03b4\u03bf\u03c2"), "\u03bf\u03b4\u03bf\u03c2", "\u03b4\u03c1\u03cc\u03bc\u03bf\u03c2", "",
  P("\u03b4\u03c1\u03cc\u03bc\u03bf\u03c2 \u03b4\u03c1\u03cc\u03bc\u03bf\u03c2"), note="final sigma", say="2 replaced", post=0)
R("ra-29", P("\ud83d\udc4d ok \ud83d\udc4d"), "\ud83d\udc4d", "+1", "", P("+1 ok +1"), say="2 replaced", post=0)
R("ra-30", P("abc"), "", "x", "", P("abc"), note="empty needle does nothing", say="", post=None)
R("ra-31", P("abc"), "x", "y", "", P("abc"), say="0 replaced", post=0)
R("ra-32", P("cat"), "cat", "cat", "", P("cat"), say="1 replaced", post=1)
R("ra-33", P("cat Cat"), "cat", "CAT", "", P("CAT CAT"), say="2 replaced", post=2)
R("ra-34", P("cat cat"), "cat", "concatenate", "", P("concatenate concatenate"), say="2 replaced", post=2)
R("ra-35", P("aaaaa"), "aa", "b", "", P("bba"), say="2 replaced", post=0)
R("ra-36", P("abababa"), "aba", "x", "", P("xbx"), say="2 replaced", post=0)
R("ra-37", P("xx mid xx"), "xx", "y", "", P("y mid y"), say="2 replaced", post=0)
R("ra-38", P("a cat b"), " cat ", "-", "", P("a-b"), say="1 replaced", post=0)
R("ra-39", P("a cat b"), "cat", " dog ", "", P("a  dog  b"), note="spaces in the replacement typed as written", say="1 replaced", post=0)
R("ra-40", P("cafe\u0301"), "caf\u00e9", "tea", "", P("tea"), note="decomposed accent", say="1 replaced", post=0)
R("ra-41", P("a&nbsp;b"), "a b", "x", "", P("x"), note="no-break space", say="1 replaced", post=0)
R("ra-42", P("a. b."), ".", "!", "", P("a! b!"), say="2 replaced", post=0)
R("ra-43", "<p>end</p><p>start</p>", "endstart", "x", "", "<p>end</p><p>start</p>", say="0 replaced", post=0)
R("ra-44", P("<b><i>cat</i></b> cat"), "cat", "dog", "w", P("<b><i>dog</i></b> dog"), say="2 replaced", post=0)
R("ra-45", P("<a href=\"https://x.org\">cat</a> food"), "cat", "dog", "", P("<a href=\"https://x.org\">dog</a> food"), say="1 replaced", post=0)
R("ra-46", P("Stra\u00dfe"), "\u00df", "ss", "", P("Strasse"), say="1 replaced", post=0)
R("ra-47", P("\u0130zmir"), "\u0130", "I", "", P("Izmir"), say="1 replaced", post=0)
R("ra-48", P("Caf\u00e9"), "CAF\u00c9", "bar", "", P("bar"), say="1 replaced", post=0)
R("ra-49", P("5 15 5kg 5%"), "5", "6", "w", P("6 15 5kg 6%"), say="2 replaced", post=0)
R("ra-50", P("Don't, don't."), "don't", "do not", "", P("do not, do not."), say="2 replaced", post=0)
R("ra-51", P("a well-known man"), "well-known", "famous", "w", P("a famous man"), say="1 replaced", post=0)
R("ra-52", "<ol><li>a cat</li><li>the cat</li></ol>", "cat", "dog", "", "<ol><li>a dog</li><li>the dog</li></ol>", say="2 replaced", post=0)
R("ra-53", "<h1>Cat</h1><p>cat</p>", "Cat", "Dog", "c", "<h1>Dog</h1><p>cat</p>", say="1 replaced", post=0)
R("ra-54", P("c<b>a</b><i>t</i>s"), "cat", "dog", "", P("dogs"), exp_text="dogs", html_cls="judgement", note="three nodes; empty tags left are harmless", say="1 replaced", post=0)
R("ra-55", P("\u05e9\u05dc\u05d5\u05dd \u05e2\u05d5\u05dc\u05dd"), "\u05e9\u05dc\u05d5\u05dd", "\u05d1\u05d5\u05e7\u05e8", "w", P("\u05d1\u05d5\u05e7\u05e8 \u05e2\u05d5\u05dc\u05dd"), say="1 replaced", post=0)
R("ra-56", P("\u5317\u4eac\u3001\u4e0a\u6d77\u3002"), "\u4e0a\u6d77", "\u5e7f\u5dde", "", P("\u5317\u4eac\u3001\u5e7f\u5dde\u3002"), say="1 replaced", post=0)
R("ra-57", P("\u0930\u093e\u092e\u0964 \u0938\u0940\u0924\u093e\u0965"), "\u0938\u0940\u0924\u093e", "\u0917\u0940\u0924\u093e", "w",
  P("\u0930\u093e\u092e\u0964 \u0917\u0940\u0924\u093e\u0965"), note="danda", say="1 replaced", post=0)
R("ra-58", P("the end<br>start here"), "end", "close", "w", P("the close<br>start here"), note="word before a line break", say="1 replaced", post=0)
R("ra-59", P("co\u00adoperate"), "cooperate", "work", "", P("work"), note="soft hyphen", say="1 replaced", post=0)
R("ra-60", P("x"), "x", "y" * 500, "", P("y" * 500), say="1 replaced", post=0)
R("ra-61", P("one cat") + P("two cat"), "cat", "dog", "", P("one dog") + P("two dog"), say="2 replaced", post=0)
# Replace once (steps: next, replace; caret / select set first with pre)
R("ro-01", P("cat cat cat"), "cat", "dog", "", P("dog cat cat"), steps=["next", "replace"], note="Replace changes the shown match only")
R("ro-02", P("cat cat cat"), "cat", "dog", "", P("dog dog dog"), steps=["next", "replace", "replace", "replace"])
R("ro-03", P("cat cat cat"), "cat", "dog", "", P("dog dog dog"), steps=["next", "replace", "replace", "replace", "replace"], note="a 4th Replace has nothing left")
R("ro-04", P("banana"), "a", "aa", "", P("baanaanaa"), steps=["next", "replace", "replace", "replace"], note="each original a once")
R("ro-05", P("banana"), "a", "aa", "", P("baanaanaa"), "judgement", "a 4th press should not start on the replacements", steps=["next", "replace", "replace", "replace", "replace"])
R("ro-06", P("cat cat"), "cat", "dog", "", P("cat cat"), "judgement", "first Replace with nothing shown only shows the match", steps=["replace"])
R("ro-07", "<p>cat one</p><p>cat two</p>", "cat", "dog", "", "<p>cat one</p><p>dog two</p>", "judgement", "Next starts from the caret",
  steps=["next", "replace"], pre={"caret": ["p", 1, False]})
R("ro-08", P("Cat cat"), "cat", "dog", "c", P("Cat dog"), steps=["next", "replace"])
R("ro-09", P("cats cat"), "cat", "dog", "w", P("cats dog"), steps=["next", "replace"])
R("ro-10", P("con<b>cat</b>enate cat"), "cat", "dog", "", P("con<b>dog</b>enate cat"), steps=["next", "replace"])
R("ro-11", P("a-b-c"), "-", "", "", P("abc"), steps=["next", "replace", "replace"])
R("ro-12", P("cat cat cat"), "cat", "dog", "", P("cat dog cat"), steps=["replace"], pre={"sel": [4, 7]}, note="a match selected by hand is the one replaced")
R("ro-13", P("one cat cat"), "cat", "dog", "", P("one cat cat"), "judgement", "selection not a match: Replace only finds", steps=["replace"], pre={"sel": [0, 3]})
R("ro-14", P("abb"), "ab", "xa", "", P("xab"), "judgement", "a match made by the replacement is not taken", steps=["next", "replace", "replace"])
R("ro-15", P("cat"), "cat", "<b>x</b>", "", P("&lt;b&gt;x&lt;/b&gt;"), steps=["next", "replace"])
R("ro-16", P("<b>conca</b>tenate"), "cat", "dog", "", P("<b>condog</b>enate"), exp_text="condogenate", html_cls="judgement", steps=["next", "replace"])
R("ro-17", P("x cat y cat"), "cat", "", "", P("x  y "), steps=["next", "replace", "replace"])


# added after the first run, expectations written before running them: Replace after Next where the shown
# selection is widened by the browser to a whole character cluster; Undo after a replace before the typing.
R("ro-18", P("\u0928\u092e\u0938\u094d\u0924\u0947 \u0928\u092e\u0938\u094d\u0915\u093e\u0930"), "\u0928\u092e\u0938", "X", "",
  P("X\u094d\u0924\u0947 \u0928\u092e\u0938\u094d\u0915\u093e\u0930"), steps=["next", "replace"], note="Replace changes the match Next showed (the first)")
R("ro-19", P("\u2764\ufe0f \u2764"), "\u2764", "x", "", P("x\ufe0f \u2764"), steps=["next", "replace"], note="Replace changes the match Next showed (the first)")
R("ro-20", P("\u05e9\u05b8\u05c1\u05dc\u05d5\u05b9\u05dd \u05e9"), "\u05e9", "X", "", P("X\u05b8\u05c1\u05dc\u05d5\u05b9\u05dd \u05e9"), steps=["next", "replace"], note="Replace changes the match Next showed (the first)")
R("ro-21", P("cafe\u0301 cafe"), "cafe", "tea", "", P("tea\u0301 cafe"), "judgement", "with accents not folded (la-07) either is defensible; this is the one Next showed", steps=["next", "replace"])
cases = find + rep
os.makedirs(os.path.dirname(OUT), exist_ok=True)
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"about": "Reviewer's cases for WRITER_FIND (1.26.2 candidate), expectations written before the run. "
               "cls must: differs = WRONG; cls judgement: recorded only.", "cases": cases}, f, ensure_ascii=True, indent=1)
print(len(find), "find", len(rep), "replace")
# ---- Undo after Replace all, and size (special handlers in the replay)
extra = [
 {"id": "un-01", "kind": "undo", "doc": P("one cat"), "type": " two", "q": "cat", "rep": "dog",
  "exp": "one cat two", "allowed": ["one cat two", "one dog two", "one cat", "one dog"], "cls": "judgement",
  "note": "Undo (toolbar) after typing then Replace all: best is the replacements undone and the typing kept; "
          "must: the text is one of the states the person made (no garbage)"},
 {"id": "un-02", "kind": "undo", "doc": P("one cat"), "type": " two", "q": "one", "rep": "a",
  "exp": "one cat two", "allowed": ["one cat two", "a cat two", "one cat", "a cat"], "cls": "judgement",
  "note": "Undo after a replacement before the typed text: must leave a state the person made"},
 {"id": "pf-01", "kind": "perf", "words": "concat cat scat catalog bobcat cat. ", "chars": 200000, "bold": False,
  "q": "cat", "word": True, "rep": "dog", "limits": {"count": 3, "all": 20, "once": 5}, "cls": "must",
  "note": "200,000 characters in paragraphs of about 100, many near matches; Whole word"},
 {"id": "pf-02", "kind": "perf", "words": "concat cat scat catalog bobcat cat. ", "chars": 200000, "bold": True,
  "q": "cat", "word": False, "rep": "dog", "limits": {"count": 3, "all": 20, "once": 5}, "cls": "must",
  "note": "the same with every other word bold (many text nodes); no box"},
]
for c in find:
    if c["id"] in ("hi-01", "em-09"):
        c["cls"] = "judgement"
        c["note"] += " [reclassified after the first run: the count is right; Chromium widens the shown selection to the whole character cluster (\u0938\u094d\u0924\u0947, heart + VS16); see ro-18, ro-19 for what Replace then does]"
cases = find + rep + extra
with open(OUT, "w", encoding="utf-8") as f:
    json.dump({"about": "Reviewer's cases for WRITER_FIND (1.26.2 candidate), expectations written before the run. "
               "cls must: differs = WRONG; cls judgement: recorded only.", "cases": cases}, f, ensure_ascii=True, indent=1)
print(len(cases), "cases in all")
