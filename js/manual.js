// Each example is a complete shell command paired with the expected effect.
// Keep commands separate from prose so quoting, case and pipes survive copying.
(function (engine) {
  'use strict';
  const pages = Object.create(null);
  function guide(id, summary, detail, first, second, related, syntax) {
    pages[id] = { summary, detail, examples: [first, second], related: related.split(' '), syntax };
  }

  guide('count', 'count words, sentences, visible characters, lines and UTF-8 bytes.',
    'choose one count flag for a single number. each grapheme counts as one character, even if it takes several bytes. omit the single-number flags to see the full report with phrase matches or word frequencies.',
    ['count -w "বাংলা ভাষা"', 'returns 2 words.'],
    ['count --freq -i -q rain "rain rain sun"', 'reports two matches and ranks rain first.'], 'corpus inspect wc',
    'count [-w|-s|-c|-l|-b] [--freq] [-q phrase] [-i] [-S] [--skip-html] [file/text]');
  guide('replace', 'replace literal text or matches of a regular expression.',
    'the default changes every exact match. -1 stops at the first and -i ignores case. -r or -E enables JavaScript patterns and capture references such as $1. quote an empty string to delete a match.',
    ['replace -1 red blue "red red"', 'returns blue red.'],
    ['replace -r "([0-9]+)kg" "$1 kg" 12kg', 'inserts a space after the captured digits.'], 'regex sed filter',
    'replace [-1] [-i] [-r] <find> <replacement> [file/text]');
  guide('case', 'change capitalization or turn a phrase into an identifier.',
    'upper and lower affect the whole string. title starts each word with a capital. sentence lowers the rest. camel joins words, snake separates them with underscores and kebab uses hyphens. random varies the case on each run.',
    ['case snake "café au lait"', 'returns café_au_lait.'],
    ['case kebab "two small words"', 'returns two-small-words.'], 'unaccent normalize replace');
  guide('unaccent', 'remove accents from letters for matching or indexing.',
    'accent removal can merge different spellings. keep the original for display and run this on a search copy. use normalize if the goal is to preserve the accents in a consistent representation.',
    ['unaccent café', 'returns cafe.'],
    ['unaccent "crème brûlée" | case snake', 'makes a searchable identifier.'], 'case normalize');
  guide('trim', 'clean up spacing within each line.',
    'the default trims both ends and reduces repeated spaces or tabs. --trim keeps interior spacing. --all removes even single spaces but leaves line breaks. use compact to remove blank rows.',
    ['trim "  one   two  "', 'returns one two with one space.'],
    ['trim --all "a b c"', 'returns abc.'], 'compact wrap join',
    'trim [--trim|--collapse|--all] [file/text]');
  guide('prefix', 'attach a fixed string to the start of each line.',
    'quote a prefix with a trailing space. suffix adds text at the other end. use affix with -p and -s to apply both in one pass. these commands label rows without sorting them.',
    ['seq 1 3 | prefix "item "', 'labels the three rows item 1 through item 3.'],
    ['seq 1 3 | affix -p "[" -s "]"', 'encloses each number in brackets.'], 'suffix affix nl');
  guide('wrap', 'break text into lines or rejoin wrapped paragraphs.',
    '--width sets the target length, normally 80. --no-word cuts at the width even inside words. --before and --after insert breaks around a matching string. pipe input to --remove and quote the string that should replace each break.',
    ['wrap --width 4 --no-word abcdefgh', 'splits the input after d.'],
    ['seq 1 3 | wrap --remove " "', 'puts all three numbers on one line.'], 'join trim cleanocr',
    'wrap [--width n] [--no-word] [--before text|--after text|--remove separator] [file/text]');
  guide('join', 'combine separate lines into a single list.',
    'the default separator is a comma followed by a space. set -d to a quoted separator, including an empty string. -p and -s surround the entire joined list.',
    ['seq 1 3 | join -d " / "', 'returns 1 / 2 / 3.'],
    ['seq 0 3 | join -d ""', 'returns 0123.'], 'prefix wrap cut');
  guide('uniq', 'keep the first occurrence of each distinct line.',
    'duplicates can be anywhere in the input. order and original spelling are retained. -i compares without case and -e discards empty or whitespace-only rows. trim first if indentation should be ignored.',
    ['seq 1 5 | replace 4 1 | uniq', 'keeps the first 1 and drops its later duplicate.'],
    ['seq 1 5 | replace -r "[0-9]" x | uniq', 'reduces five identical rows to one x.'], 'sort trim compact',
    'uniq [-i] [-e] [file/text]');
  guide('compact', 'discard blank rows without changing the remaining text.',
    'a row of spaces or tabs counts as blank by default. --keep-whitespace removes only completely empty rows. run trim separately when the surviving rows need cleanup.',
    ['seq 1 4 | replace 2 "" | compact', 'removes the empty row left by deleting 2.'],
    ['seq 1 4 | replace 2 " " | compact --keep-whitespace | count -l', 'counts the space-only row and returns 4.'], 'trim uniq filter',
    'compact [--keep-whitespace] [file/text]');
  guide('filter', 'keep the lines that contain a search term.',
    'the pattern is literal and case sensitive by default. -v keeps nonmatches, -i ignores case and -E enables regular expressions. use ^ and $ to anchor a pattern to line boundaries.',
    ['seq 1 12 | filter -E "^1"', 'keeps 1, 10, 11 and 12.'],
    ['seq 1 5 | filter -v 3', 'omits the line containing 3.'], 'grep regex replace');
  guide('sort', 'reorder complete lines or compare a field on each line.',
    'use -n for natural number order, -l for length or -R to randomize. -r reverses the result and -i ignores case. -k selects a column starting at 1 and -d sets its separator. use collate for a specific language.',
    ['seq 1 12 | sort -n -r', 'places 12 first and 1 last.'],
    ['seq 3 1 -p "row," | sort -k 2 -d , -n', 'orders rows using the number after the comma.'], 'collate bnsort uniq');
  guide('seq', 'generate an ascending or descending sequence, including decimal steps.',
    'one number gives the end with a start of 1. with two numbers the direction is automatic. a third number is the step and must point toward the end. the endpoint appears only when the step lands on it. the limit is 1,000,000 values.',
    ['seq 0 0.5 0.1 -d ","', 'returns 0,0.1,0.2,0.3,0.4,0.5.'],
    ['seq 10 0 -2 --pad -p item-', 'starts with item-10 and ends with item-00.'], 'nl rng join');
  guide('nl', 'number existing lines in their original order.',
    'numbers start at 1 unless --start is set. -w specifies a minimum digit width and --pad chooses it automatically. -p and -s frame the number. -r moves the label to the right of each line.',
    ['seq 7 9 | nl --start 0 -w 3', 'the first row reads 000. 7.'],
    ['seq 4 6 | nl -p "[" -s "] "', 'labels the first row [1] 4.'], 'seq prefix');
  guide('binary', 'convert text to eight-bit UTF-8 bytes and back.',
    'encoding separates bytes with spaces by default. --no-spaces joins the bits. -d accepts either form. keep all eight bits of each byte, including leading zeros, and preserve the order of multibyte characters.',
    ['binary a', 'returns 01100001.'],
    ['binary --no-spaces কোনো | binary -d', 'recovers the original Bengali word.'], 'hex base64 iconv');
  guide('disemvowel', 'remove selected vowel characters from a string.',
    'the default removes a, e, i, o and u in either case. -v replaces that set with the exact characters you provide. revowel looks for compatible English words and may find more than one.',
    ['disemvowel "hello world"', 'returns hll wrld.'],
    ['disemvowel -v ae banana', 'removes every a and leaves bnn.'], 'revowel scramble');
  guide('encrypt', 'protect text with a password and return a versioned ciphertext.',
    'use the workbench password field for private input. commands typed into the shell can appear in history. decrypt accepts the complete ciphertext and the same password. the examples use a disposable demonstration password.',
    ['encrypt -p demo "sample text"', 'produces a new v1 ciphertext on each run.'],
    ['encrypt -p demo hello | decrypt -p demo', 'returns hello after a round trip.'], 'decrypt hash base64');
  guide('rev', 'reverse text, words or letters while keeping grapheme clusters together.',
    'choose --words to reorder words or --letters to reverse letters within words. --flip and --upsidedown use visual substitutions. some characters have no matching mirrored form.',
    ['rev "a😀b"', 'keeps the emoji intact between b and a.'],
    ['rev --words "one two three"', 'moves three to the front.'], 'flip shuffle scramble');
  guide('rot13', 'rotate Latin alphabet letters by a fixed number of places.',
    'the default shift is 13. set -n to an integer for a different Caesar shift. numbers and punctuation stay in place. this is a word puzzle technique. it offers no privacy.',
    ['rot13 hello', 'returns uryyb.'],
    ['rot13 -n 5 abc', 'returns fgh.'], 'caesar rev');
  guide('scramble', 'mix the internal letters of words while keeping their endpoints.',
    'short words and words with repeated middle letters may look unchanged. descramble searches an English word list for an anagram and can choose a different word from the original.',
    ['scramble "reading practice"', 'changes the order of interior letters.'],
    ['descramble hlelo', 'looks for an English word with those letters.'], 'descramble shuffle perm');
  guide('decayfmt', 'simulate progressive changes to a text or image with each read.',
    'use corrupt for a text experiment. -x controls instability and -n repeats the process. encode takes -i and -o paths. open changes the selected decay file in place, so work on a disposable copy. use the workbench to try the simulator first.',
    ['decayfmt corrupt -x 2 -n 1 "sample text"', 'runs one pass on the supplied text.'],
    ['decayfmt --ui', 'opens the simulator and file controls.'], 'hex binary');
  guide('comb', 'choose groups of items without counting different orders separately.',
    'pass items as arguments or pipe one per line. -k sets group size, normally 2. --repeat allows reuse. -d separates members and -j separates groups. output stops at 10,000 groups with a notice.',
    ['comb -k 2 -d + a b c', 'lists a+b, a+c and b+c.'],
    ['comb -k 2 --repeat a b', 'also includes aa and bb.'], 'perm shuffle');
  guide('perm', 'list distinct orderings of a collection.',
    'pass items separately or pipe one per line. -d separates adjacent items, -j separates permutations and -p and -s frame each result. repeated items do not produce duplicate arrangements. output is limited to 10,000 results.',
    ['perm a b c', 'lists six arrangements.'],
    ['perm -d + a a b', 'lists three distinct arrangements.'], 'comb shuffle');
  guide('rng', 'draw random integers from an inclusive range.',
    'the defaults are ten values from 1 through 1000. -n sets the quantity, -min and -max set the endpoints. --pad aligns the digits and -d changes the separator. a count of zero produces no values.',
    ['rng -min 0 -max 1 -n 8 -d ""', 'creates a string of eight binary digits.'],
    ['rng -min 5 -max 5 -n 2', 'returns two rows containing 5.'], 'randstr seq');
  guide('randstr', 'generate strings of sample characters.',
    'choose the number of strings with -n and the length with -l. the default alphabet contains digits and Latin letters of both cases. -c supplies a custom alphabet and -d separates the strings. use mock values for test data.',
    ['randstr -n 3 -l 6 -c abc', 'creates three six-letter strings using only a, b and c.'],
    ['randstr -n 2 -l 4 -c 0123456789 -d /', 'joins two four-digit groups with a slash.'], 'rng shuffle');
  guide('shuffle', 'randomize characters or complete delimited items.',
    'without -d each grapheme is one item. with -d the tool splits and rejoins on that exact delimiter. use \\n for lines and \\t for tabs. a random shuffle can leave the order unchanged.',
    ['shuffle -d , red,blue,green', 'reorders the three color names as whole items.'],
    ['seq 1 6 | shuffle -d "\\n"', 'shuffles six numbered rows.'], 'sort perm scramble');
  guide('cut', 'extract a single delimited field from each line.',
    'column numbering starts at 1. -d specifies the separator and -f selects the column. this is a literal split. use csv for tables with quoted fields containing the separator.',
    ['cut -d , -f 2 tea,coffee,water', 'returns coffee.'],
    ['seq 1 3 -p "item:" | cut -d : -f 2', 'extracts just the three numbers.'], 'csv table sort');

  guide('unicode', 'convert characters to Unicode escapes or HTML numeric references.',
    'the default uses decimal HTML references. choose -f codepoint for space-separated U+ values, html_hex for hexadecimal references or utf16_hex for code units. -s lists characters to copy literally. the workbench starts in inspect mode, so choose an escape format before running.',
    ['unicode -f codepoint বাংলা', 'shows each letter and combining mark separately.'],
    ['unicode -s " " "a b"', 'escapes both letters and leaves the space alone.'], 'inspect unicodemap escape');
  guide('inspect', 'see which code points make up each visible character.',
    'rows with the same grapheme label belong together. offsets count UTF-16 units from zero. compare the UTF-8 bytes, script, bidirectional class and combining class to diagnose unexpected text. the summary covers the full input while the detail view limits long selections.',
    ['inspect "👩‍💻"', 'shows two emoji joined into one grapheme.'],
    ['normalize NFD café | inspect', 'reveals the separate accent after e.'], 'unicode normalize invisible',
    'inspect [--format format] [--skip characters] [text]');
  guide('diff', 'show insertions, deletions and unchanged text between two versions.',
    'the first argument is the original. the second can come from a pipe. the default compares lines. -W or --word compares words and -c or --char compares characters. -i ignores case and -w ignores whitespace.',
    ['diff --word "blue ink" "black ink"', 'isolates the changed color.'],
    ['echo kitten | diff --char sitting', 'compares sitting against the piped text kitten.'], 'mapdiff similarity align',
    'diff [-w] [-i] [--word|--char] <original> <revision>');
  guide('mapdiff', 'compare nested values in two JSON objects by key.',
    'wrap each document in single quotes so its JSON double quotes reach the parser. review added, missing and changed paths. when piping, the incoming object is the second version. use json validate to diagnose malformed input.',
    ['mapdiff \'{"a":1}\' \'{"a":2}\'', 'finds a change at a.'],
    ['mapdiff \'{"book":{"year":2020}}\' \'{"book":{"year":2024}}\'', 'follows the change inside book.'], 'json diff yaml',
    'mapdiff <original> <revision>  or  mapdiff --ui');
  guide('unicodemap', 'browse Unicode blocks, look up a character or insert it into the editor.',
    'open the grid with no arguments. choose a block, select a glyph and inspect its properties. the run button inserts the selection. in the shell a bare hexadecimal string is treated as a number, so use U+0041 for the Latin capital letter A.',
    ['unicodemap U+0995', 'looks up Bengali ক.'],
    ['unicodemap 😀', 'shows the code point and properties of the emoji.'], 'inspect unicode glyph');
  guide('bijoy', 'convert Bengali between legacy Bijoy text and Unicode.',
    'use -u when the original needs a Bijoy font to display correctly. use -a to prepare Unicode for a legacy layout. automatic detection is available with --auto. compare conjuncts and vowel signs before replacing the original.',
    ['bijoy -a বাংলা', 'returns a string for a Bijoy font.'],
    ['bijoy -a বাংলা | bijoy -u', 'converts the sample back to Unicode.'], 'ansi2uni uni2ansi jukto');
  guide('longs', 'apply historical long s rules to a passage.',
    'choose English, French, German, Spanish or Italian with -l en, fr, de, es or it. English is the default. -x marks uncertain German cases with X for editorial review. the final form varies by spelling and position.',
    ['longs "summer season"', 'applies the English rules.'],
    ['longs -l de -x "das ist ein schloss"', 'flags ambiguous German cases where applicable.'], 'palaeo case');
  guide('url', 'encode or decode percent escapes in a URL component.',
    'select encode or decode before the text. -e chooses the character encoding. encode individual parameter values so separators in the surrounding URL retain their meaning. use idn for international domain labels.',
    ['url encode "tea & coffee"', 'escapes the spaces and ampersand.'],
    ['url decode "caf%C3%A9"', 'recovers café from UTF-8 escapes.'], 'urlencode urldecode idn');
  guide('base64', 'represent text bytes as Base64 or decode them back to text.',
    'use -d to decode, including URL-safe input and supported data URLs. -e selects the character encoding. decoding binary content as text can produce unreadable characters. use the hex editor for arbitrary files.',
    ['base64 hello', 'returns aGVsbG8=.'],
    ['base64 -d aGVsbG8=', 'returns hello.'], 'binary hex iconv');
  guide('iconv', 'convert character encodings and display the resulting bytes.',
    'run -l to see encoding names and aliases. -f chooses the source and -t the target. --hex, --url and --base64 make output bytes visible. legacy encodings can omit characters that the original contains.',
    ['iconv -t UTF-8 --hex café', 'shows the two bytes for é after the first three letters.'],
    ['iconv -t GBK --hex 中文', 'returns D6 D0 CE C4.'], 'detect-encoding mojibake base64');
  guide('zenkaku', 'convert halfwidth letters, digits and punctuation to fullwidth forms.',
    'use --space to convert spaces as well. hankaku converts in the other direction. for Japanese syllabaries, kana offers hiragana, katakana, hankana and zenkana as targets.',
    ['zenkaku 123', 'returns １２３.'],
    ['zenkaku abc | hankaku', 'restores the original Latin letters.'], 'hankaku kana normalize');
  guide('punycode', 'convert Unicode strings or international domain labels to ASCII.',
    'encode and decode operate on a raw string. use -a and -u for domain labels with the xn-- prefix. --ucs2 lists code points and --ucs2 -d reads them back. choose the mode explicitly when the input contains punctuation.',
    ['punycode encode café', 'returns caf-dma without a domain prefix.'],
    ['punycode -a café.example', 'encodes only the international label.'], 'idn url unicode');
  guide('qrcode', 'generate a QR code or another two-dimensional symbol.',
    '-t chooses the family. -e sets error correction, -v selects a version, -s scales modules and -b sets the border. -f ascii prints a terminal view. svg, dataurl and raw provide other outputs. start with automatic sizing, then change one setting at a time. the workbench includes a preview and download controls.',
    ['qrcode -f ascii hello', 'prints a QR code in the terminal.'],
    ['qrcode -t microqr -v M3 -f ascii 12345678', 'uses a compact symbol for a short payload.'], 'microqr datamatrix barcode',
    'qrcode [-t type] [-e level] [-v version] [-s scale] [-b border] [-f ascii|full-ascii|svg|dataurl|raw] [text]');
  guide('barcode', 'generate a linear, postal or stacked barcode from a payload.',
    '-f selects the symbology. set -w for module width, -h for height and -m for margin. --no-text hides the caption. use --ascii, --svg or --dataurl for the output. start with CODE128 for a short ASCII label. check digit-only formats for the required length.',
    ['barcode -f CODE128 --ascii item123', 'prints the encoded label as bars.'],
    ['barcode -f EAN13 --ascii 4006381333931', 'encodes a complete thirteen-digit sample.'], 'qrcode pdf417 mailmark');
  guide('icon', 'design layered icons and export app, web and favicon sets.',
    'drop SVG or bitmap artwork on the canvas, or add text and shapes. drag a layer to position it. use the inspector to change its fill and glass, then compare masks and appearances. shift-click layers to group them. use Ctrl+Z to undo. save a JSON project to keep layers and assets. export writes a finished image or a ZIP. Apple .icon interchange is experimental and can lose effects.',
    ['icon', 'opens the editor and restores the local draft when available.'],
    ['tm ui icon', 'opens the same studio from the workbench.'], 'color metadata filetype');
  guide('dither', 'convert an image to pixel art with ordered dots, error diffusion or retro colours.',
    'open or drop an image, choose the output width and compare result with original. try Bayer for a regular grid or Floyd–Steinberg for smoother shading. adjust brightness before increasing contrast to preserve fine detail. export saves the result at the pixel dimensions in the status bar.',
    ['dither', 'opens the editor with a sample sunset or the current image.'],
    ['tm ui dither', 'opens the same workspace from the tools menu.'], 'asciiart palette gradient');
  guide('asciiart', 'turn an image into ASCII, Braille or block art with optional ANSI colour.',
    'drop an image and choose the character set. start at your terminal width in columns, then adjust aspect until circles look round. read the result in a fixed-width font with wrapping disabled. the text tab and copy text preserve leading spaces and omit colour codes.',
    ['asciiart', 'opens the image and character preview.'],
    ['asciiart --ui', 'returns to the same source and settings within this page.'], 'dither palette inspect');
  guide('palette', 'inspect colour values, sample pixels, build ramps and preview light and dark site UI colours.',
    'extract an image or edit a swatch by picker or six-digit hex. move your main colour to the first position, choose a rule and generate. lock favourite colours before trying variations. the website preview adapts the raw colours for readable text, links and buttons. open brand kit to see the same colours on your logo and typography.',
    ['palette', 'opens the site UI preview and colour editor.'],
    ['tm ui palette', 'returns to the shared swatches in the workbench.'], 'brand gradient dither color');
  guide('gradient', 'build layered linear, radial, conic and mesh backgrounds with optional grain.',
    'edit a stop or import the shared palette into the selected layer. add another layer and reduce its opacity to let the lower colours show through. select CSS to inspect the background declaration. copy it into a rule for your element or export a PNG at the chosen size.',
    ['gradient', 'opens the layered gradient editor.'],
    ['gradient --ui', 'reopens your current canvas during this page session.'], 'palette brand dither');
  guide('brand', 'assemble a brand kit with a logo, typography, colour tokens and website UI examples.',
    'enter a name and tagline, then upload a logo or choose a monogram. edit the shared palette and compare the identity board with the site UI in each appearance. use the tokens tab for CSS. the kit is built locally. download it before refreshing the page.',
    ['brand', 'opens the identity board with the shared palette.'],
    ['tm ui brand', 'opens the same brand editor from the workbench.'], 'palette icon gradient color');
  guide('invoice', 'prepare an invoice or receipt in the document workbench.',
    'choose a template before the optional document number. fill in the parties and item rows, then check quantities, totals and page breaks in the preview. use the export control for a PDF. receipt opens the same editor in receipt mode.',
    ['invoice modern 1042', 'opens the modern layout with document number 1042.'],
    ['invoice thermal', 'opens the narrow paper layout.'], 'receipt currency qrcode',
    'invoice [modern|thermal|classic|vintage|tractor|erp|mushak|retail|supermarket] [number]');
  if (engine.toolsCatalog.some(tool => tool.id === 'prescription')) {
    guide('prescription', 'open the clinical document layout editor.',
      'select a template, review the page preview and export the document as a PDF. sample loads demonstration data. new resets the form, so export anything you want to keep first. the editor formats supplied content.',
      ['prescription minimal', 'opens the minimal template.'],
      ['prescription ibn-sina', 'opens the Ibn Sina layout.'], 'rx pad',
      'prescription [ibn-sina|minimal|sample|new]');
  }

  guide('normalize', 'put equivalent Unicode sequences into a consistent form.',
    'NFC combines compatible letter and accent sequences where possible. NFD separates them. NFKC and NFKD also fold compatibility characters such as circled numbers. keep the original if those distinctions matter.',
    ['normalize NFKC "①②③"', 'returns 123.'],
    ['normalize NFD café | inspect', 'shows a combining accent after the base letter.'], 'inspect unaccent invisible');
  guide('invisible', 'locate hidden characters and unusual spaces.',
    'the report gives UTF-16 offsets. --show substitutes labels so you can see the positions. --remove replaces unusual spaces or line separators and strips other hidden characters. joiners affect Bengali and emoji, so inspect the report first.',
    ['invisible "a b"', 'identifies the nonbreaking space between the letters.'],
    ['invisible --show "a b"', 'shows the hidden separator in context.'], 'inspect bidi trim');
  guide('numerals', 'convert decimal digit shapes or read and write Roman numerals.',
    'select a target script to replace digits inside ordinary text. roman expects one integer between 1 and 3999. from-roman checks the numeral order. use base for a change of radix or banglanum for words.',
    ['numerals latin ১২৩', 'returns 123.'],
    ['numerals from-roman MCMXCIV', 'returns 1994.'], 'base banglanum chronogram');
  guide('base', 'convert signed integers between number bases from 2 to 36.',
    'give the source base first and the target base second. input digits must belong to the source base. letters represent digits above nine. the converter uses integer arithmetic for values beyond ordinary JavaScript number precision.',
    ['base 10 16 255', 'returns FF.'],
    ['base 2 10 101010', 'returns 42.'], 'numerals binary hex');
  guide('timestamp', 'read a Unix timestamp or ISO date in a chosen time zone.',
    'leave the input empty for the current time. specify the unit when a numeric value could mean either seconds or milliseconds. dates without offsets use UTC. the zone changes the displayed local time.',
    ['timestamp --unit seconds 0', 'shows the Unix epoch in UTC and Asia/Dhaka.'],
    ['timestamp --zone Europe/Paris 2024-06-01T12:00:00Z', 'shows the Paris time for that instant.'], 'calendar chronology cron');
  guide('json', 'format, compact, validate or explore a JSON document.',
    'format adds indentation and minify removes optional whitespace. validate checks the syntax. tree gives expandable objects in the workbench. use single quotes around JSON in the shell to preserve double quotes around keys.',
    ['json minify \'{"n": 3, "active": true}\'', 'removes formatting spaces.'],
    ['json validate \'[1,2,3]\'', 'checks a top-level array.'], 'mapdiff yaml csv');
  guide('csv', 'convert rows between CSV, TSV, JSON and HTML.',
    'when converting to JSON, the first row supplies unique nonempty keys. every data row must have the same number of cells. quote fields containing commas. HTML tables must have unmerged cells.',
    ['csv --from json --to csv \'[{"city":"Dhaka","n":2}]\'', 'writes the keys as a header row.'],
    ['csv --to html "tea,coffee"', 'turns the two fields into table headers.'], 'table json cut');
  guide('regex', 'test a JavaScript regular expression and examine its captures.',
    'supply the pattern without enclosing slashes. g returns successive matches, i ignores case and u enables Unicode handling. each row includes the match position and captured groups. narrow a broad pattern if it exceeds 5,000 matches.',
    ['regex "([0-9]+)" item42', 'captures 42 in group 1.'],
    ['regex "ab" --flags gi "ab AB"', 'finds both spellings.'], 'replace filter grep');
  guide('hash', 'calculate a checksum of UTF-8 text or the exact bytes of a file.',
    'the terminal treats its argument as text. for a disk file use the workbench file picker. use text clears that selection. compare digests made with the same algorithm. spaces and final line breaks affect the result.',
    ['hash SHA-256 abc', 'prints a hexadecimal digest beginning ba7816bf.'],
    ['hash SHA-512 abc', 'produces a longer digest of the same bytes.'], 'hex filetype');
  guide('uuid', 'generate random version 4 identifiers or inspect an existing UUID.',
    'generate accepts a count from 1 to 10,000. inspect expects the standard 8-4-4-4-12 grouping and reports the variant and version where applicable. version 7 identifiers also expose their UTC timestamp.',
    ['uuid generate --count 3', 'prints one new identifier per line.'],
    ['uuid inspect 550e8400-e29b-41d4-a716-446655440000', 'identifies a version 4 UUID.'], 'timestamp randstr');
  guide('jukto', 'inspect, split or compose Bengali consonant conjuncts.',
    'inspect counts distinct consonant sequences and lists their code points. split makes the virama links explicit. compose only joins consonants separated by a plus sign, leaving surrounding text in place.',
    ['jukto split ক্ষ', 'returns ক + ষ.'],
    ['jukto compose "ক + ষ"', 'rebuilds ক্ষ.'], 'inspect bnroman bnclean');
  guide('ngram', 'rank repeated sequences of adjacent words or graphemes.',
    'choose a sequence length from 1 to 20. windows overlap, so a repeated word can contribute to several matches. the default combines letter cases. raise the row limit to see less frequent sequences.',
    ['ngram --n 2 "one two one two"', 'counts the pair one two twice.'],
    ['ngram --unit character --n 3 banana', 'counts both occurrences of ana.'], 'corpus kwic');
  guide('kwic', 'read a word or phrase in its surrounding context.',
    'quote a multiword keyword as one argument. the window sets how many words appear on each side, from 0 to 100. the central column keeps matches aligned. a query with more than 10,000 matches needs narrowing.',
    ['kwic tea --window 1 "hot tea and cold tea"', 'shows the context of both matches.'],
    ['kwic "river bank" "near the river bank today"', 'treats the two words as a single phrase.'], 'corpus ngram filter');
  guide('similarity', 'measure how much two passages overlap and how many edits separate them.',
    'Levenshtein distance counts edits. Jaccard compares distinct units and cosine compares their frequencies. use words for vocabulary and characters for spelling. the edit calculation is skipped above 25 million comparisons. a pipe supplies the first passage.',
    ['similarity kitten sitting', 'reports a distance of 3.'],
    ['similarity --unit word "red blue" "blue red"', 'shows how word order affects distance but leaves vocabulary overlap intact.'], 'diff align corpus');

  guide('script', 'measure the share of each Unicode script in a passage.',
    'counts use individual code points. digits, punctuation and spaces can appear under common. --letters changes both the counts and the percentage denominator. script names identify writing systems, so several languages can share a row.',
    ['script "aক"', 'reports equal Latin and Bengali shares.'],
    ['script --letters "aক 123"', 'excludes the space and digits.'], 'confusable inspect corpus');
  guide('confusable', 'find mixed-script tokens and letters that resemble other characters.',
    'read the token, its scripts and the suggested lookalike form together. the offset counts UTF-16 units. --all includes mappings within a script. a flagged token can be intentional, so compare the code points before editing.',
    ['confusable "pаypal"', 'identifies the Cyrillic а among Latin letters.'],
    ['confusable --all "modern"', 'includes same-script mappings such as m to rn.'], 'script inspect bidi');
  guide('bidi', 'compare stored text order with the visual order of mixed-direction text.',
    'choose auto, ltr or rtl for the paragraph direction. positions start at zero on each line. read the level and visual index beside each character. directional controls are labelled, and actual glyph shaping depends on the renderer.',
    ['bidi ltr "abc אבג"', 'shows the Hebrew run in a left-to-right paragraph.'],
    ['bidi rtl "abc אבג"', 'changes the base direction for comparison.'], 'invisible script inspect');
  guide('mojibake', 'preview and repair UTF-8 bytes misread as western text.',
    'detect shows the original beside a proposed repair. choose the encoding that was used to misread the bytes. repair returns the transformed text. an existing replacement character can mean the original bytes were lost.',
    ['mojibake detect "cafÃ©"', 'previews the recovered accent.'],
    ['mojibake repair "cafÃ©"', 'returns café.'], 'iconv detect-encoding normalize');
  guide('collate', 'sort lines according to the conventions of a language.',
    'use a language tag such as bn, de or sv. base compares primary letters, accent also distinguishes accents, case distinguishes case and variant uses full distinctions. --numeric treats digit runs as numbers. add --descending to reverse the order.',
    ['seq 12 8 -p item | collate --numeric', 'places item9 before item10.'],
    ['seq 1 4 | collate --locale bn --descending', 'sorts in descending order with the Bengali locale.'], 'bnsort sort uniq');
  guide('bnsort', 'put Bengali lines in dictionary order.',
    'each line is one entry. punctuation and leading spaces can affect comparisons, so clean the list first when needed. --numeric sorts embedded number sequences by value and --descending reverses the ordering.',
    ['seq 12 8 -p বই | bnsort --numeric', 'places বই9 before বই10.'],
    ['seq 1 4 | numerals bengali | bnsort --descending', 'sorts Bengali digits from ৪ to ১.'], 'bnclean collate numerals');
  guide('fontinfo', 'read the names, version, dimensions and OpenType features of a font.',
    'choose an individual TTF, OTF, WOFF or WOFF2 file up to 32 MB in the workbench. the bundled Kobiguru sample is used when no file is selected. glyph count includes shapes without their own Unicode character.',
    ['fontinfo', 'lists properties of Kobiguru.'],
    ['fontinfo --ui', 'opens the local font picker.'], 'glyph filetype');
  guide('glyph', 'check whether a font directly maps the characters in your text.',
    'choose a font in the workbench or use Kobiguru. text mode reports each distinct code point once. a blank editor or blocks mode groups coverage by Unicode block, including unassigned slots in the denominator. a direct mapping cannot predict conjunct shaping.',
    ['glyph text "ক😀"', 'compares a Bengali letter with an emoji.'],
    ['glyph blocks', 'lists blocks represented by the sample font.'], 'fontinfo inspect unicodemap');
  guide('ipa', 'browse the International Phonetic Alphabet, hear recordings and insert symbols.',
    'choose the simple or detailed chart and English or Bengali labels. search by name or symbol. select an underlined symbol to play it, then use replay, insert or copy symbol. local recordings work offline. Wikimedia recordings need a connection. diacritics insert without the dotted circle.',
    ['ipa', 'opens the interactive chart.'],
    ['ipa detailed bilabial', 'lists matching sounds and recording availability.'], 'unicodemap inspect');
  guide('banglanum', 'spell numbers in Bengali using লাখ and কোটি.',
    'enter one number per line using Bengali or Latin digits. grouped thousands and Indian grouping are accepted. the integer part can have up to 14 digits. fractional digits are read separately, including trailing zeros.',
    ['banglanum ১০০০০০', 'returns এক লাখ.'],
    ['banglanum ৩.০৫', 'returns তিন দশমিক শূন্য পাঁচ.'], 'currency numerals');
  guide('currency', 'write taka and paisa amounts in Bengali or English.',
    'supply one amount per line with at most two digits after the decimal point. one fractional digit means tenths of a taka. extra decimal places are rejected so the tool never silently rounds an amount.',
    ['currency bn ১২.৫০', 'writes twelve taka and fifty paisa in Bengali.'],
    ['currency en 1,00,000', 'uses the English wording one lakh taka only.'], 'banglanum numerals invoice');
  guide('bnclean', 'tidy Bengali punctuation and spacing while keeping paragraph breaks.',
    'the tool normalizes Unicode, collapses repeated spaces and removes spaces before punctuation. --danda converts eligible sentence-final periods to ।. review abbreviations and mixed-language passages before accepting the result.',
    ['bnclean "আমি ,তুমি ।"', 'returns আমি, তুমি।'],
    ['bnclean --danda "বাংলা."', 'replaces the final period with a danda.'], 'normalize cleanocr bnsort');
  guide('bnroman', 'transliterate Bengali spelling into a Latin-based scheme.',
    'choose IAST or ISO for a scholarly rendering with diacritics. use hk or itrans for an ASCII representation. output follows the letters and inherent vowels, so it may differ from spoken Bengali.',
    ['bnroman iast বাংলা', 'returns bāṃlā.'],
    ['bnroman hk বাংলা', 'returns the case-sensitive spelling bAMlA.'], 'translit bnphonetic jukto');
  guide('translit', 'convert a passage between supported scripts and transliteration schemes.',
    'give the source first and the target second. choose the exact scheme from the options below. preserve case in Latin input where it distinguishes sounds. script inventories differ, so a reverse conversion can lose distinctions.',
    ['translit bengali iast বাংলা', 'uses Latin letters and diacritics.'],
    ['translit devanagari bengali क', 'returns ক.'], 'bnroman bnphonetic');
  guide('bnphonetic', 'type Bengali with the Avro Phonetic keyboard rules.',
    'write Latin keystrokes in the editor and watch the live result. correct the source until the spelling looks right. use result replaces the editor contents. disable live preview to update only when running the tool.',
    ['bnphonetic ami', 'returns আমি.'],
    ['bnphonetic "ami banglay gan gai"', 'converts an entire phrase in one pass.'], 'bnroman bnclean');
  guide('bnmeter', 'estimate Bengali syllable divisions and compare three metrical counts.',
    'enter one verse line per row. dots mark proposed syllable boundaries. দলবৃত্ত counts each syllable once. সরলবৃত্ত gives closed syllables two units, while মিশ্রবৃত্ত does so at word ends. check the estimate against recitation.',
    ['bnmeter "আমার সোনার বাংলা"', 'shows syllable divisions and three counts.'],
    ['bnmeter "আমার"', 'shows how the ending affects the estimate.'], 'jukto corpus');
  guide('corpus', 'measure vocabulary variety and rank words by frequency.',
    'tokens count occurrences. types count distinct forms. TTR divides types by tokens. hapax legomena occur once. the per-million column rescales frequencies. compare texts of similar length when interpreting TTR.',
    ['corpus "tea tea coffee"', 'reports three tokens, two types and one word occurring once.'],
    ['corpus --limit 1 "one two two"', 'shows only the highest-ranked word.'], 'ngram kwic count');
  guide('align', 'place a source passage and its translation side by side.',
    'sentence mode estimates links from relative length. read 1:2 as one source sentence paired with two target sentences. zero indicates a gap. lines mode pairs rows by position, including empty lines. review proposed links before using them.',
    ['align "one. two." "এক। দুই।"', 'estimates two sentence pairs.'],
    ['seq 1 3 | align --mode lines "এক"', 'keeps the two unpaired source rows visible.'], 'similarity diff');
  guide('citation', 'format a single-author book reference or a BibTeX entry.',
    'enter the author as family name, comma, given name. include the year and publisher. use the editor for the title or supply --title. --url adds a link. Chicago uses author-date style. review capitalization and add italics when typesetting.',
    ['citation apa --author "Roy, Asha" --year 2025 --publisher "River Press" "the delta"', 'abbreviates the given name to an initial.'],
    ['citation bibtex --author "Roy, Asha" --year 2025 --publisher "River Press" "the delta"', 'creates a book entry with the key Roy2025.'], 'footnote markdown');
  guide('footnote', 'extract, renumber or convert references and their note definitions.',
    'put each definition on a separate line, such as [^a]: a note. numbers follow the first reference in the body. repeated references share a number. endnotes uses [1] labels, markdown uses [^1] and extract returns a table. duplicate definitions need separate keys.',
    ['footnote --ui', 'opens the editor for a multiline document.'],
    ['footnote extract "[^a]: source note"', 'lists the label and note text.'], 'citation markdown');
  guide('cleanocr', 'repair common spacing, ligature and line-break artifacts in OCR output.',
    'the default expands Latin presentation ligatures and removes soft hyphens. --hyphens joins words split by a hard hyphen and a line break. --paragraphs joins adjacent lines while preserving blank lines. review compounds and poetry before applying both.',
    ['cleanocr "ofﬁce"', 'expands the fi ligature to ordinary letters.'],
    ['seq 1 3 | cleanocr --paragraphs', 'joins three adjacent rows with spaces.'], 'bnclean wrap palaeo');
  guide('chronology', 'measure the signed interval between two historical years or dates.',
    'quote a date with its era as one argument. an unspecified era means CE. a year alone starts on January 1. the proleptic Gregorian calculation has no year zero. the year column counts January boundaries and the day column measures elapsed days.',
    ['chronology "1 BCE" "1 CE"', 'crosses one year boundary.'],
    ['chronology 2024-02-28 2024-03-01', 'returns two days across leap day.'], 'calendar timestamp chronogram');
  guide('calendar', 'convert dates between Gregorian, Julian, Bengali and Hijri calendars.',
    'give the input calendar and a year-month-day date. blank input uses today in UTC. the Bengali calculation uses the revised Bangladesh calendar. the default Hijri estimate uses Umm al-Qura minus one day. choose saudi for the unshifted calculation. local observations can differ.',
    ['calendar gregorian 2026-04-14', 'shows the Bengali date 1433-01-01.'],
    ['calendar bengali ১৪৩৩-০১-০১', 'converts the Bengali date back to its equivalents.'], 'chronology timestamp');

  guide('escape', 'escape or decode the contents of a string for a specific syntax.',
    'enter the contents without enclosing string delimiters. HTML and XML handle the five predefined entities and numeric references. js handles JavaScript string escapes. json follows JSON quoting rules. decode only the layer that was added.',
    ['escape html "<p>tea & coffee</p>"', 'makes the markup display as text.'],
    ['escape json encode \'say "hello"\'', 'adds backslashes before the embedded quotes.'], 'unicode url json');
  guide('markdown', 'edit Markdown beside a synchronized preview or generate HTML.',
    'type in the workbench editor to update the preview. scrolling the source moves the preview. raw HTML is escaped and preview images stay unloaded. run displays the generated markup. download HTML saves the rendered document.',
    ['markdown', 'opens the live editor.'],
    ['markdown "**strong**"', 'returns a paragraph containing a strong element.'], 'table footnote escape');
  guide('yaml', 'convert a configuration document between YAML, JSON and TOML.',
    'choose the input format before the output format. comments and layout can change during conversion. TOML requires a top-level table and cannot store null. quote large numeric identifiers if their exact digits matter.',
    ['yaml yaml json "name: tea"', 'turns a YAML mapping into a JSON object.'],
    ['yaml json toml \'{"enabled":true}\'', 'writes a TOML boolean assignment.'], 'json mapdiff csv');
  guide('color', 'convert an opaque CSS color and compare palette colors with a background.',
    'enter a color name, hex value or quoted CSS function. select complement, triad, analogous or shades. each row gives hex, RGB, HSL, contrast ratio and a text rating. check the intended text size when a result says AA large only.',
    ['color black --background white', 'reports a contrast ratio of 21:1.'],
    ['color --scheme triad "#3377ee"', 'shows the original and two rotated hues.'], 'markdown');
  guide('cron', 'build a five-field schedule and preview future run times.',
    'fields are minute, hour, day of month, month and weekday. quote the whole expression. use * for any value and */15 for an interval of fifteen. a pasted expression takes priority over the workbench fields until you choose use schedule. the preview schedules no jobs.',
    ['cron --count 3 "*/15 * * * *"', 'shows the next three quarter-hour boundaries.'],
    ['cron --zone Asia/Dhaka "0 9 * * 1-5"', 'shows weekday mornings in Dhaka and UTC.'], 'timestamp calendar');
  guide('table', 'convert a rectangular table between CSV, Markdown, HTML and LaTeX.',
    'the first row supplies column headings. every row must have the same number of cells. Markdown needs a divider after its heading. LaTeX accepts simple tabular environments with l, c or r columns. expand merged cells first.',
    ['table csv markdown "name,year"', 'creates a two-column header and divider.'],
    ['seq 1 3 -p "row," | table csv latex', 'writes a LaTeX tabular environment.'], 'csv markdown');
  guide('hex', 'view binary bytes, overwrite a range and download an edited copy.',
    'choose a local file or use the editor for text or pairs of hex digits. offsets are decimal on input and hexadecimal in the table. --patch overwrites from the offset. edited rows must retain their byte count. use undo row to reverse edits and download before leaving the tool.',
    ['hex --format hex "61 62 63"', 'shows abc in the ASCII column.'],
    ['hex --offset 1 --patch 78 abc', 'changes the second byte to x and shows the range starting there.'], 'filetype metadata binary');
  guide('filetype', 'identify possible file formats from their byte signatures.',
    'choose a local file to inspect its actual bytes. for a pasted header choose hex as the input format. review the MIME type, extension and basis together. shared signatures can produce several candidates, and short samples may be inconclusive.',
    ['filetype --format hex "25 50 44 46 2D"', 'recognizes the PDF prefix.'],
    ['filetype "plain text"', 'estimates a type from the contents.'], 'hex metadata');
  guide('metadata', 'inspect supported metadata and save a cleaned copy.',
    'inspect first, then select remove and download the copy. supported fields include JPEG APP1, APP13 and comments, PNG text, EXIF and time, PDF document information and XMP, and Office document properties. embedded content can still contain private data. check image orientation and document signatures after editing.',
    ['metadata --ui', 'opens the local file picker and action selector.'],
    ['metadata inspect --format hex ffd8fffe0005414243ffda00043fedffd9', 'finds a three-byte comment in a sample JPEG header.'], 'filetype hex hash',
    'metadata [inspect|remove] [--format hex] [input]  ·  remove returns hex in the terminal');

  guide('abjad', 'sum the eastern abjad values of Arabic letters.',
    'the rows show each original letter, the form used and its contribution. alif variants count as ا, ى as ي and ة as ه. the summary identifies ignored letters. review these conventions when comparing inscriptions.',
    ['abjad الله', 'returns a total of 66.'],
    ['abjad "بسم الله الرحمن الرحيم"', 'returns a total of 786.'], 'chronogram gematria isopsephy');
  guide('gematria', 'sum Hebrew letter values using one of two conventions.',
    'standard gives final forms the values of their ordinary counterparts. gadol assigns the five final forms values from 500 to 900. compare the rows for the same word to see which letters change the total.',
    ['gematria standard שלום', 'returns 376.'],
    ['gematria gadol שלום', 'counts the final mem as 600 and returns 936.'], 'chronogram abjad isopsephy');
  guide('isopsephy', 'calculate Greek letter values with a row for each contribution.',
    'accents and breathing marks are ignored. final sigma counts as sigma. digamma and stigma share a value. koppa and sampi are included. check the ignored letters if the inscription contains other scripts.',
    ['isopsephy Ἰησοῦς', 'returns a total of 888.'],
    ['isopsephy αβγ', 'adds 1, 2 and 3.'], 'chronogram abjad gematria');
  guide('chronogram', 'look for candidate dates encoded by letters in an inscription.',
    'each line is evaluated separately. Roman mode adds the uppercase letters MDCLXVI without subtraction. --all includes lowercase Roman letters. other systems use their own letter values. confirm the intended emphasis and era before interpreting a total as a year.',
    ['chronogram MDCLXVI', 'returns the additive total 1666.'],
    ['chronogram "IV iv"', 'counts only the capitals and gives 6.'], 'numerals chronology abjad');
  guide('runic', 'transliterate between Latin letters and Elder Futhark runes.',
    'encode accepts th, ng and ei as shorthand for þ, ŋ and ï. decode uses single-letter equivalents. unmapped characters remain in place. the output represents letters and does not translate vocabulary.',
    ['runic encode futhark', 'writes ᚠᚢᚦᚨᚱᚲ.'],
    ['runic decode ᚠᚢᚦᚨᚱᚲ', 'returns fuþark.'], 'translit palaeo');
  guide('palaeo', 'apply historical Latin ligatures or expand them for searching.',
    'apply joins supported letter sequences. --longs replaces medial s before a Latin letter. expand also turns æ and œ into digraphs. the result is an editorial approximation. use longs for language-specific rules.',
    ['palaeo apply office', 'joins the ffi sequence into a ligature.'],
    ['palaeo expand "oﬃce"', 'returns office in separate letters.'], 'longs cleanocr normalize');
  guide('cuneiform', 'search sign names, readings, glyphs and Unicode codes.',
    'open the catalog with no arguments or enter a query in the shell. choose a sign to insert it at the cursor. select a U+ link to inspect the code point. several readings can belong to the same sign, so check the surrounding text.',
    ['cuneiform dingir', 'finds the sign 𒀭 and its recorded readings.'],
    ['cuneiform U+12000', 'looks up the first sign in the block.'], 'hieroglyph unicodemap');
  guide('hieroglyph', 'browse Egyptian hieroglyphs or compose a sequence from Gardiner codes.',
    'search by code prefix, glyph or U+ number. select a sign to insert it. in compose mode a hyphen joins a sequence, a colon stacks signs, an asterisk places them side by side and parentheses group them. rendering depends on font support.',
    ['hieroglyph search A1', 'puts the exact Gardiner match before longer codes.'],
    ['hieroglyph compose "A1:D36"', 'inserts a vertical joiner between the two signs.'], 'cuneiform unicodemap glyph');


  guide('textmanip', 'list the available tools, open the workbench or run a tool in the terminal.',
    'use list to browse by category. ui accepts a tool name and sends piped text to its editor. in the terminal, quote multiword arguments and use | to send the preceding result to the next command. > writes a virtual file in the current directory and >> appends.',
    ['echo "two words" | tm ui count', 'opens count with the phrase in its editor.'],
    ['tm seq 1 4 | join -d ", "', 'runs a sequence through a second tool.'], 'tools help man');
  guide('tools', 'open the workbench or choose a tool from the catalog.',
    'tools opens the editor. type a command name or description in find a tool and press enter. the help button shows the active manual without replacing the editor text. use ctrl+b to toggle the sidebar and esc to close the current panel.',
    ['tools list', 'prints all tools grouped by category.'],
    ['tools ui ipa', 'opens the interactive IPA chart.'], 'tm man tldr');

  // These commands use a related editor but have distinct terminal behavior.
  const variants = {
    sed: ['replace','use s/find/replacement/flags with i to ignore case or g to replace all matches.', 'sed "s/tea/coffee/g" "tea tea"'],
    upper: ['case','convert letters to uppercase.', 'upper café'],
    lower: ['case','convert letters to lowercase.', 'lower Dhaka'],
    titlecase: ['case','capitalize the start of each word.', 'titlecase "the river"'],
    suffix: ['prefix','append the quoted suffix to every line.', 'seq 1 3 | suffix .txt'],
    affix: ['prefix','add -p before and -s after each line in one pass.', 'seq 1 3 | affix -p "[" -s "]"'],
    revowel: ['disemvowel','list possible English words matching the remaining consonants.', 'revowel hll'],
    decrypt: ['encrypt','read the full ciphertext using the original password. legacy TEA input cannot confirm the password.', 'encrypt -p demo hello | decrypt -p demo'],
    flip: ['rev','apply the flip transformation without specifying a mode.', 'flip hello'],
    upsidedown: ['rev','rotate supported letter shapes and reverse the reading order.', 'upsidedown hello'],
    descramble: ['scramble','look for words with the same letters in the built-in English lexicon.', 'descramble hlelo'],
    urlencode: ['url','encode a URL component using percent escapes.', 'urlencode "tea & coffee"'],
    urldecode: ['url','read a percent-encoded URL component.', 'urldecode "caf%C3%A9"'],
    'detect-encoding': ['iconv','estimate the character encoding. check the result against a known sample before converting.', 'detect-encoding café'],
    hankaku: ['zenkaku','convert fullwidth letters and digits to halfwidth equivalents.', 'hankaku １２３'],
    kana: ['zenkaku','choose hiragana, katakana, hankana or zenkana as the destination.', 'kana katakana かな'],
    idn: ['punycode','encode or decode international domain labels with an xn-- prefix.', 'idn encode café.example'],
    wdiff: ['diff','compare words directly, equivalent to diff --word.', 'wdiff "blue ink" "black ink"'],
    ansi2uni: ['bijoy','convert legacy Bijoy text to Unicode.', 'uni2ansi বাংলা | ansi2uni'],
    uni2ansi: ['bijoy','prepare Unicode Bengali text for display in a Bijoy font.', 'uni2ansi বাংলা'],
    mjcdi: ['bijoy','specify ansi2uni or uni2ansi to select the direction.', 'mjcdi uni2ansi বাংলা'],
    receipt: ['invoice','open the invoice editor with the receipt document type selected.', 'receipt'],
    microqr: ['qrcode','use a compact QR symbol. choose M1 through M4 with -v or allow automatic sizing.', 'microqr -v M3 --ascii 12345678'],
    rmqr: ['qrcode','choose --rmqr-size for a rectangular QR symbol and -e for error correction.', 'rmqr --rmqr-size R11x43 --ascii 12345'],
    datamatrix: ['qrcode','choose --shape square or rect for a Data Matrix symbol.', 'datamatrix --shape square --ascii sample'],
    aztec: ['qrcode','set --aztec-format compact or full. --layers selects depth and --eclevel sets error correction.', 'aztec --ascii sample'],
    maxicode: ['qrcode','use --mode 4 for general text. structured carrier modes require a matching payload.', 'maxicode --mode 4 --svg sample'],
    dotcode: ['qrcode','control the dot grid with --columns, --rows or --ratio.', 'dotcode --ratio 2 --ascii sample'],
    hanxin: ['qrcode','choose an error correction level from L1 to L4 and allow automatic version selection for variable text.', 'hanxin -e L3 --ascii sample'],
    mailmark: ['barcode','choose a Royal Mail four-state or two-dimensional mark. the supplied fields must match the selected format.', 'mailmark2d --mailmark-type 7 --ascii "JGB 012100123412345678AB19XY1A 0             "'],
    mailmark4s: ['barcode','supply a structured Royal Mail four-state payload. set -w for bar width and -h for height.', 'mailmark4s --ui'],
    mailmark2d: ['qrcode','select a Royal Mail two-dimensional symbol with --mailmark-type 7, 9 or 29.', 'mailmark2d --mailmark-type 7 --ascii "JGB 012100123412345678AB19XY1A 0             "'],
    pdf417: ['barcode','lay out a stacked PDF417 symbol with --columns, --rows and --eclevel. --compact reduces its width.', 'pdf417 --columns 3 --ascii sample']
  };
  const aliases = {
    tm:'textmanip', 'text-tools':'tools', rx:'prescription', pad:'prescription', tr:'case', accent:'unaccent',
    spaces:'trim', breaks:'wrap', fold:'wrap', paste:'join', dedup:'uniq', emptylines:'compact', bin:'binary',
    caesar:'rot13', unimap:'unicodemap', b64:'base64', qr:'qrcode', mqr:'microqr', dm:'datamatrix',
    dot:'dotcode', hx:'hanxin', cmdm:'mailmark2d', bc:'barcode', exp:'experience', edu:'education',
    publications:'works', translations:'works', lang:'languages', reference:'references', cv:'resume',
    fastfetch:'neofetch', htop:'top', wttr:'weather', cls:'clear'
  };

  // Shorter manuals for shell built-ins outside the workbench catalog.
  const shell = {
    help: ['help count','select a command from the index for its full guide. use help with a name for a quick example.','man tldr tools'],
    man: ['man seq','read the syntax, examples and related commands. square brackets mark optional arguments. replace angle brackets with values.','help tldr'],
    tldr: ['tldr replace','show examples without the full explanation. quote arguments that contain spaces.','help man'],
    about: ['about','read the profile overview. use experience or education to see the individual entries.','experience education contact'],
    experience: ['experience','browse positions and dates. use the graphical profile for the card layout.','about projects gui'],
    education: ['education','review academic entries in the order shown on the profile.','experience skills'],
    works: ['works','read the publications and translations list. publications and translations display the same collection.','projects languages'],
    languages: ['languages','compare reported language proficiency and classical language studies.','works skills'],
    projects: ['projects','browse the project summaries and follow the listed links for individual projects.','skills works'],
    skills: ['skills','review skills by category, then use projects to see their applications.','projects experience'],
    contact: ['contact','view the published contact channels and profile links.','about resume'],
    references: ['references','view the reference entries provided with the profile.','experience resume'],
    resume: ['resume','starts a download of cv.pdf. use the displayed link if the download does not start.','about experience'],
    whoami: ['whoami','shows the site profile alongside details supplied by the visiting browser.','neofetch env'],
    neofetch: ['neofetch','read the session summary and ASCII artwork. system commands describe a browser-based shell.','uname whoami'],
    uname: ['uname -a','choose -s for the system name, -r for the release or -m for architecture.','hostname neofetch'],
    uptime: ['uptime','the timer belongs to this browser session.','date top'],
    date: ['date +%Y-%m-%d','prefix the format with +. use %H, %M and %S for the local time, or %Z for the zone.','cal timestamp'],
    cal: ['cal 4 2026','supply the month before the year. omit both to display the current month.','date calendar'],
    ls: ['ls -la','list a virtual folder. -a includes hidden names and -l shows a detailed listing.','ll cd tree'],
    ll: ['ll .','request a detailed listing including hidden entries.','ls tree'],
    cd: ['cd ~','choose a virtual folder by path. .. moves up one level and ~ returns home.','pwd ls'],
    pwd: ['pwd','use the displayed path to check where relative file names will resolve.','cd ls'],
    tree: ['tree .','start at the current virtual folder or give the path of a smaller subtree.','ls find'],
    cat: ['cat README.md','supply one or more virtual file names. pipe the contents to a text tool for processing.','head tail grep'],
    head: ['seq 1 20 | head -n 3','use -n to select how many lines to keep from the beginning.','tail cat'],
    tail: ['seq 1 20 | tail -n 3','use -n to select how many lines to keep from the end.','head cat'],
    touch: ['touch notes.txt','create an empty file in the current virtual folder. use echo and > to write text.','ls echo'],
    mkdir: ['mkdir drafts','create a virtual folder. check the current path with pwd first.','cd ls'],
    rm: ['rm draft.txt','remove a virtual entry. inspect the target before using -r on a folder.','ls cp'],
    cp: ['cp notes.txt copy.txt','give a source followed by a new name. the destination is in the current virtual folder.','mv ls'],
    mv: ['mv draft.txt final.txt','supply the old name first. an existing destination can be overwritten.','cp ls'],
    echo: ['echo "one two" | count -w','wrap a phrase in quotes. | sends it to another command, > writes a file and >> appends.','cat count'],
    grep: ['seq 1 12 | grep -n "^1"','search piped lines or virtual files. -n includes line numbers, -i ignores case, -v selects nonmatches and -c counts matches.','filter regex wc'],
    wc: ['echo "one two" | wc -w','use -l for lines, -w for words or -c for bytes. count also offers a frequency report.','count grep'],
    find: ['find . -name "*.txt"','supply a starting folder and a name pattern. quote the wildcard expression.','tree ls'],
    open: ['open count','open a workbench tool, a supported document or a URL. use cat to read a virtual text file in place.','tools cat gui'],
    genpass: ['genpass 16','the numeric argument selects the requested length. output is visible in the terminal.','randstr uuid'],
    top: ['top','the displayed processes and CPU figures are simulated.','ps free'],
    ps: ['ps aux','shows a demonstration process listing for this virtual shell.','top'],
    free: ['free -h','read the simulated memory summary.','top df'],
    df: ['df -h','read the simulated disk usage display.','free pwd'],
    env: ['env','inspect the variables available to echo in this shell.','export hostname'],
    export: ['export LABEL=draft','use a single name=value argument. read the value back with echo $LABEL.','env echo'],
    hostname: ['hostname','omit the argument to inspect the name. supplying a value changes the virtual host name.','uname env'],
    ping: ['ping example.org','the timing display is simulated and cannot establish network availability.','curl nslookup'],
    curl: ['curl https://example.org','the shell returns demonstration responses for selected addresses.','wget weather'],
    wget: ['wget https://example.org/sample.txt','the progress display is simulated. no file is saved to your device.','curl open'],
    weather: ['weather Dhaka','the city changes the label on a sample forecast. the numbers are illustrative.','date'],
    ifconfig: ['ifconfig','view the network information displayed by the virtual shell.','ip whoami'],
    ip: ['ip a','display the interface summary through the ip shortcut.','ifconfig'],
    nslookup: ['nslookup example.org','read a simulated DNS response for a domain name.','ping'],
    gui: ['gui','switch to the graphical profile. use its terminal link to return.','about experience'],
    theme: ['theme matrix','run theme alone to list available palettes. enter a listed name to apply it.','font gui'],
    font: ['font tx02','run font alone for available typefaces. choose a listed name to change the terminal font.','theme fontinfo'],
    music: ['music status','play, pause and stop control the site player. vol takes a number from 0 to 100.','play'],
    play: ['play','start the site player. music pause pauses playback.','music'],
    matrix: ['matrix','click the animation to leave the effect and return to the prompt.','theme'],
    snake: ['snake','steer with the arrow keys or WASD. press q to return to the terminal.','matrix'],
    cowsay: ['cowsay hello','quote a longer message to put it in the speech bubble.','fortune figlet'],
    fortune: ['fortune','run again to choose another entry from the local list.','cowsay'],
    sl: ['sl','display the locomotive in the terminal.','figlet'],
    figlet: ['figlet hello','use a short word so the banner fits the terminal width.','cowsay'],
    sudo: ['sudo ls','the shell simulates a permission denial. it never asks you to submit credentials.','whoami'],
    history: ['history','use the arrow keys to recall entries. history -c removes the stored command list.','clear'],
    clear: ['clear','remove the visible transcript. the command history remains available.','history reset'],
    reset: ['reset','restore the original virtual files and home path. changes to virtual files will be lost.','clear reboot'],
    reboot: ['reboot','restart the browser session for the virtual machine. save any work you want to keep first.','reset exit'],
    exit: ['exit','end the shell session. refresh the page to start again.','reboot']
  };


  const catalog = new Map(engine.toolsCatalog.map(t => [t.id, t]));
  // The GUI has a filtered tool catalog and no terminal command registry.
  const editors = Object.fromEntries(engine.toolsCatalog.map(t =>
    [t.id === 'unicode' ? 'inspect' : t.id, { usage: t.cli, desc: t.desc }]));
  const {escapeHTML: esc} = window.SiteCommon;
  const own = (obj, id) => Object.hasOwn(obj, id) ? obj[id] : undefined;

  // The older terminal parsers accept short flags independently of workbench fields.
  const flags = {
    dither: [
      ['method','Floyd–Steinberg and Atkinson pass brightness error to nearby pixels. Bayer uses a repeating matrix. halftone uses a dot grid with adjustable cell size. threshold maps tones directly.'],
      ['palette','choose a preset, set two custom colours or select studio to use the shared palette in brightness order. invert reverses the tone mapping.'],
      ['source','use sunset restores the demo. extract palette sends the source colours to palette studio. tall images scale down to fit 2048 rows. image data stays in this page.']
    ],
    asciiart: [
      ['ramp','order characters from dark to bright. include a leading space for empty areas. invert swaps the order.'],
      ['Braille · blocks','each Braille cell tests eight samples against the threshold. blocks use five density levels.'],
      ['TXT · ANSI · PNG','TXT stores Unicode text. ANSI adds 24-bit foreground and background escape sequences. PNG freezes the rendered appearance for sharing.']
    ],
    palette: [
      ['details · values','inspect a swatch or enter hex, a name, RGB, HSL or HSV. use a percentage sign for saturation and lightness or brightness, as in hsv(0 98.67% 29.41%). inspect without changing the palette. use in swatch updates the selected unlocked colour. JSON here saves one colour report. the toolbar exports the full palette.'],
      ['details · schemes','explore ten-percent shades and tints, harmonies, nearby colours in OKLab and palettes featuring your colour. choose a colour to inspect it or use palette to apply an entire scheme.'],
      ['details · preview & CSS','compare text on black, white and a custom background. edit the sample and copy declarations or HTML for text, backgrounds, borders and shadows.'],
      ['details · picker','sample the hue wheel, any of 216 web-safe colours or an image pixel. open image updates only the shared source. extract image in the toolbar also changes unlocked swatches.'],
      ['details · collection','save favourites, private notes and palettes in this browser. the four examples come from the supplied Color Hex page.'],
      ['sample site theme','read the current site theme into the palette, starting with accent, prompt and link colours. the preview follows the site appearance. sampling leaves the site itself unchanged.'],
      ['names','choose an unlocked swatch. search 32,007 names or limit results to 5,000 curated picks. enter a six-digit hex or clear the field to find nearby colours in OKLab. ≈ marks an approximate match. picking a result uses its exact hex.'],
      ['ramps','select a swatch to preview 11 shades from 50 to 950. adjust the RampenSau curve, hue shift, light range and desaturation. the original colour sits at 500 except pure white and black, which sit at the ends. check marks identify shades with at least 4.5∶1 contrast on both site surfaces. apply to palette uses the preview and keeps locked colours.'],
      ['swatches','choose two to eight colours. extraction looks for up to this many distinct colours, adding a contrasting partner for a single colour. the arrow promotes a colour to the seed. generate follows the chosen harmony. random starts with a fresh seed unless the first colour is locked.'],
      ['site UI','compare text on the background, muted text on a surface and the button label on its fill. the suggested text pairs target at least 4.5∶1. raw swatches keep their original values.'],
      ['tokens','CSS includes the current appearance, data-theme overrides and numbered scale variables such as --swatch-1-500. JSON includes both appearances, original hex values, matched names and hex values, curve settings and full scales. HTML is a standalone visual sample.']
    ],
    gradient: [
      ['layers','select a number to edit that layer. back and forward change the stacking order. up to five layers each support two to eight colours.'],
      ['geometry','linear and conic angles use degrees. stops and centres use percentages. mesh uses a base and movable colour points. radial and mesh radii are relative to the canvas diagonal.'],
      ['grain','adds a repeatable noise tile. the CSS embeds it as a data URL and specifies radial sizes in pixels. use the same canvas dimensions for a close match.']
    ],
    brand: [
      ['identity','a blank initials field uses the first character of the name. load logo replaces the monogram. from logo extracts a palette. uploaded artwork is rasterized for export.'],
      ['site UI','choose heading and body font stacks, corner radius and appearance. CSS includes site theme variables. fonts are resolved on the viewing device.'],
      ['kit ZIP','includes the logo, identity board, a three-page PDF with both UI appearances, CSS, JSON and a static HTML mockup. the mockup has no live forms.']
    ],
    icon: [
      ['text · font','select a text layer to choose a family, weight and available italic style. SF, New York and Kohinoor Bangla load on demand. the optimized SF Pro and SF Compact faces omit SF Symbols. projects reference library fonts by name. use load font to embed a separate font file you can share.'],
      ['new · open · save','start blank or choose an editable example. open a JSON project or an Apple .icon folder or ZIP. the local draft is shared between the terminal and GUI in this browser.'],
      ['local versions','choose open, give the current project a version name and select save version. restore a copy to continue editing, then undo to return to your previous draft. versions include imported images and fonts. clearing site data removes local copies, so use save to keep a JSON backup.'],
      ['project gallery','choose more → project gallery to see local versions. new versions include a thumbnail of the saved appearance. older versions remain available by name. the current draft is saved separately.'],
      ['import SVG paths','choose more → import SVG paths. filled paths, polygons, rectangles, circles and ellipses become independent editable layers. use a viewBox or explicit dimensions. convert strokes to outlines first. for gradients, embedded images, text, filters or complex SVG documents use + image.'],
      ['batch SVGs','select a visible unlocked layer, then choose more → batch SVGs. choose up to 32 files totalling 32 MB. the studio substitutes each SVG into that layer and exports a ZIP of 1024 px PNGs. the layer keeps its existing fill and effects. choose original on an image layer to retain the incoming colours. the project stays unchanged.'],
      ['layers','add SVG, PNG, JPEG or WebP artwork, text or shapes. choose select multiple and use the group button to link movement. the uppermost layer draws last.'],
      ['transform','drag the square handle to resize and the round handle to rotate. a selection scales and turns around its common centre. arrow keys nudge the selection. hold Shift for larger steps. use edit this layer only in arrange or Alt-click a layer in the stack to adjust a single group member.'],
      ['arrange','open arrange in the inspector. align by edges or centres relative to the selection, canvas or safe area. select at least three objects to distribute the gaps horizontally or vertically. the outer objects stay in place and each group counts as one object.'],
      ['combine','select two or more ungrouped layers and choose a combine operation under arrange. union keeps all the artwork. subtract cuts upper shapes out of the bottom one. intersect keeps their common area. exclude removes overlaps in stack order. separate restores the individual surfaces while keeping movement linked. ungroup releases the layers.'],
      ['styles','copy style captures the current fill, gradient stops, opacity, blending and glass settings. select one or more targets and paste style to reuse them. the artwork, size and position stay in place. a customized appearance receives its own changes.'],
      ['style library','select a layer and choose library. save its first fill colour, gradient or material under a name. choose a saved swatch to apply it to the selection. saving the same kind and name updates the preset. this library stays in the current browser.'],
      ['axis scale & mask','adjust width and height independently as percentages of the layer size. clip below keeps the underlying layer visible and limits this layer to its silhouette. alpha mask uses the underlying shape as a stencil and hides it. inverse mask keeps the area outside the stencil. the mask source is the next visible surface below.'],
      ['stroke, glow & texture','expand this section to add a coloured outline, a soft halo, an inner shadow or fine grain. grain stays fixed as the light moves. use individual surfaces for separate layer effects.'],
      ['shortcuts','with the canvas focused, use Ctrl+A to select visible unlocked layers, Ctrl+D to duplicate and Ctrl+G to group or ungroup. Ctrl+Alt+C copies a style and Ctrl+Alt+V pastes it. on macOS use Command in place of Ctrl.'],
      ['draw path','choose draw path from the shape menu. click to place corners or drag to draw a Bézier curve. use at least three points. click the first point to close the contour, then choose pen again to draw a cutout.'],
      ['edit path','select a shape and choose edit path. select a square anchor and use + point to split the following segment without changing its curve. choose curve to add handles or corner to remove them. hold Alt while dragging to move one handle independently. apply path saves the session as one undo step. cancel discards it.'],
      ['material','choose polished for a strong fill, frosted for soft overlaps or clear glass for stronger refraction. put a coloured layer underneath to see the distortion. flat switches off glass and shadow.'],
      ['glass','increase translucency to reveal the glass controls. place the highlight on the inner or outer bevel, or use auto. depth changes light travel and shadow distance. refraction bends underlying artwork and dispersion separates colours near edges.'],
      ['group glass','select multiple layers and group them. combined draws one surface at the front of the group, using the front layer’s glass settings. individual restores separate edges and shadows.'],
      ['gradient','choose linear or radial and add up to six intermediate stops. change a swatch and drag its slider to move that colour along the gradient.'],
      ['on canvas','choose on canvas beneath the gradient. drag the two coloured handles to set the gradient endpoints or the centre and radius of a radial gradient. reset restores the original axis. choose done to return to layer transforms.'],
      ['scene lighting','classic keeps the original lighting. softbox gives a broad reflection, strip light creates narrower bands and sunset adds a warm highlight. increase caustics to brighten the opposite edge of a refracting surface. small icon sharpness applies to raster sizes up to 96 px.'],
      ['tilt & compare','choose more → tilt & compare. move the pointer, drag on touch or choose orbit. device tilt uses motion sensors where available and may request permission. add a local reference image for a side-by-side comparison. reset stops motion. the reference stays out of the project and exports.'],
      ['WebM','choose more → export WebM for a four-second lighting orbit at 512 px on a graphite background. keep the tab visible. recording requires browser support for WebM video capture.'],
      ['offline ZIP','from the hosted studio choose more → offline ZIP. extract the archive and open index.html. the package includes the editor and its libraries. save projects separately and use installed fonts, load a font file or export a portable project to preserve text artwork.'],
      ['light','move over the canvas or phone to aim the light. the centre places it overhead and the edge lowers it. click to keep that angle and elevation.'],
      ['guides','show construction lines and a suggested safe area. with snap enabled, drag an edge or centre near the canvas or another layer to align it. pink lines show the match. guides also enable grid snapping. hold Alt to move freely.'],
      ['home','check the top left icon against different wallpapers. choose detail to enlarge it or add a local photo for this session. the preview uses an iOS mask and keeps the wallpaper out of your project and exports.'],
      ['preview','choose a platform mask and appearance. customize a layer in the inspector to override its shared appearance for the selected mode. zoom in and pause to inspect the canvas at up to 2048 px. guides and zoom stay out of exports.'],
      ['export','choose one image or a set. the artwork check flags invisible layers, low resolution and missing backgrounds. custom sizes accepts up to 20 dimensions from 1 to 4096 px, separated by commas or spaces, up to 36 MP total. the high resolution ZIP contains 1024, 2048 and 4096 px PNGs. cancel stops a batch between renders.'],
      ['iOS release kit','use a fully opaque default background. the ZIP includes an iOS asset catalog, a report of image sizes and colour channels, and a previews folder. open overview.png to compare the simulated appearances and small sizes. the catalog keeps the unmasked artwork separate. use save for an editable project.'],
      ['SVG','shapes, paths and gradients stay scalable. filters approximate glass, refraction and shadows. imported images stay embedded. supported fonts become outlines. live text needs the selected font on the viewing device. choose PNG to preserve the rendered appearance across viewers.'],
      ['Xcode','start with an opaque full-size background. export the asset catalog and use AppIcon.appiconset inside Assets.xcassets. it includes iOS, iPadOS, watchOS and macOS sizes. a separate dark foreground is included when available. Xcode applies the tint to a grayscale image.'],
      ['Apple .icon','unzip the experimental exchange package to use its .icon folder. simple fills and positions stay editable. subtract, intersect and exclude groups each become one PNG layer. advanced masks, axis scaling, gradient handles, texture effects and custom scene lighting flatten the default appearance to one PNG. keep a JSON original.'],
      ['portable project','open this JSON on another device to keep the same artwork. library and system text become recolourable images. images and imported font files are embedded, so check which files you want to share. use save to keep editable text with font references.']
    ],
    count: [
      ['-c · -w · -s · -l · -b','characters, words, sentences, lines or UTF-8 bytes respectively'],
      ['-q <phrase>','count occurrences in the full report'],
      ['--freq · -f','list the ten most frequent words'],
      ['-i','ignore case in queries and frequencies'],
      ['--no-spaces · -S','exclude spaces from the character count'],
      ['--skip-html','strip tags before counting']
    ],
    replace: [['-1','replace the first match only'],['-i','ignore case'],['-r · -E','interpret the search string as a regular expression']],
    sort: [['-n · -l · -R','choose natural, length or random order'],['-r','reverse the order'],['-i','ignore case'],['-k <column>','compare this field, counting from 1'],['-d <separator>','split fields on this string']],
    seq: [['-w · --pad','pad the integer part with zeros'],['-p · -s','add a prefix or suffix to every value'],['-d <separator>','use \\n for a line break or \\t for a tab']],
    nl: [['--start <number>','first line number, including zero'],['-w <width>','pad to a fixed minimum width'],['--pad','calculate width from the range'],['-r','place numbers at the right edge'],['-p · -s','set the prefix or suffix around the number']],
    wrap: [['--width · -w','set the target width, normally 80'],['--no-word · -c','allow a split inside a word'],['--before · --after','insert a break beside each match'],['--remove <separator>','replace existing line breaks']],
    decayfmt: [['corrupt','simulate repeated changes to text'],['-x · -n','set instability and number of passes respectively'],['encode -i <in> -o <out>','use a .tdcy extension for text or .idcy for images, followed by the instability number'],['open <file>','change a decay file in place on each read'],['--ui','open the simulator']],
    diff: [['-W · --word','compare words'],['-c · --char','compare characters'],['-w','ignore whitespace'],['-i','ignore case'],['--ui','open the two input areas']],
    iconv: [['-l · --list','list encodings and aliases'],['-f <source>','input encoding, automatically detected by default'],['-t <target>','output encoding, normally UTF-8'],['--hex · --url · --base64','choose how to represent the output bytes']],
    qrcode: [
      ['-t <type>','qr · microqr · rmqr · datamatrix · aztec · maxicode · dotcode · hanxin · mailmark'],
      ['-f <format>','ascii · full-ascii · svg · dataurl · raw'],
      ['-s · -b · --size','module scale, border and target PNG dimension up to 4000 pixels'],
      ['--dark · --light','foreground and background hex colors'],
      ['qr','-e low, medium, quartile or high · --mask 0–7 · --no-boost'],
      ['microqr','-v M1–M4 · -e L, M or Q · --mask 0–3 · up to 35 digits or 15 bytes'],
      ['rmqr','--rmqr-size selects a rectangle such as R11x43 · -e M or H'],
      ['datamatrix','--shape square or rect · --parsefnc to interpret function codes'],
      ['aztec','--aztec-format compact or full · --layers 1–4 or 1–32 respectively · --eclevel 5–95'],
      ['maxicode','--mode 4 for ordinary text, 2 or 3 for structured postal data'],
      ['dotcode','--columns, --rows or --ratio for dimensions · --parsefnc · --fastfind'],
      ['hanxin','-e L1–L4 · -v 1–84 · --mask 1–4 · --parsefnc'],
      ['mailmark','--mailmark-type 7, 9 or 29 · supply a structured payload starting with JGB and a space']
    ],
    barcode: [
      ['-f <format>','choose a format below. the default is CODE128'],
      ['-w · -h · -m','bar width, height and quiet margin in pixels'],
      ['--size','target PNG dimension up to 4000 pixels'],
      ['--color · --bg','line and background colors in hex'],
      ['--no-text · --text-top','hide the caption or move it above the bars'],
      ['--ascii · --svg · --dataurl','terminal art, SVG markup or a Base64 PNG data URL'],
      ['CODE128','automatic ASCII mode. A supports capitals and controls, B printable text and C pairs of digits'],
      ['EAN13 · EAN8','12 or 13 digits for EAN13 and 7 or 8 for EAN8'],
      ['UPC · UPCE','11 or 12 digits for UPC-A and 6 to 8 for UPC-E'],
      ['CODE39 · CODE93','capitals, digits and supported punctuation'],
      ['ITF · ITF14','an even number of digits for ITF or 13 to 14 digits for ITF14'],
      ['pharmacode','one integer from 3 to 131070'],
      ['codabar · MSI','use the required start and stop letters for Codabar. MSI accepts digits'],
      ['postnet · planet','5, 9 or 11 digits for POSTNET and 11 or 13 for PLANET'],
      ['onecode','USPS Intelligent Mail with 20, 25, 29 or 31 digits'],
      ['rm4scc · kix','postal codes using capital letters and digits'],
      ['mailmark4s','Royal Mail C or L format, or a 66 or 78 character DAFT string'],
      ['mailmark2d','Royal Mail CMDM types 7, 9 and 29'],
      ['pdf417','--columns 1–30 · --rows 3–90 · --eclevel 0–8 · --compact for truncated output']
    ]
  };

  // Build the option list from the same fields the CLI parser accepts.
  function options(id) {
    const tool = engine.toolbox.tools[id];
    if (!tool) return flags[id] || [];
    const lines = [];
    for (const [key, field] of Object.entries(tool.fields)) {
      if (field.type === 'file' || key === 'live') continue;
      const choices = field.choices?.join(' · ');
      const label = '--' + key + (field.type === 'checkbox' ? '' : ' <' + key + '>');
      const required = tool.positional.includes(key) && !field.choices;
      const defaultValue = field.value !== '' && field.value !== false && field.value !== null &&
        !required ? ' · default ' + field.value : '';
      lines.push([label, field.label + (choices ? ' · ' + choices : '') + defaultValue]);
    }
    return lines;
  }

  function topic(name, commands = window.commands || editors) {
    const id = name.toLowerCase();
    if (!own(commands,id)) return null;
    const key = own(aliases,id) || id;
    const variant = own(variants,key);
    const parent = variant?.[0] || key;
    const page = pages[parent];
    const tool = engine.toolbox.tools[parent];
    const editor = parent === 'inspect' ? 'unicode' : parent;
    const builtin = own(shell,parent);
    const command = commands[key];
    const summary = variant?.[1] || page?.summary || command.desc;
    let syntax = (!variant && page?.syntax) || tool?.cli || command.usage || key;
    let examples = variant ? [[variant[2],variant[1]],page.examples[0]] : page?.examples || [[builtin?.[0] || key,summary]];
    if (id !== key) {
      syntax = syntax.replace(/^[-\w]+/,id);
      examples = examples.map(([cmd,result]) => [
        cmd.replace(/(^|\| )([-\w]+)/g,(match,prefix,word)=>word===key ? prefix+id : match),result
      ]);
    }
    const related = [...new Set([key,parent,...(page?.related || builtin?.[2].split(' ') || [])])].filter(x=>x!==id && (commands !== editors || own(editors,x)));
    return {
      id,summary,syntax,examples,related,
      alias: id !== key ? key : '',
      detail: page?.detail || builtin?.[1],
      options: options(parent),
      editor: catalog.has(editor) ? editor : null
    };
  }

  function link(id, label=id) {
    return '<button type="button" class="manual-link" data-manual="'+esc(id)+'">'+esc(label)+'</button>';
  }
  function render(name,mode='man',plain=false) {
    const item=topic(name);
    if (!item) {
      const message='no manual for “'+name+'”. type help to browse commands.';
      return plain ? message : esc(message);
    }
    const {id,summary,detail,syntax,examples,related,editor,alias}=item;
    const full=mode==='man';
    const short=mode==='tldr';
    const blocks=[];
    function line(content,cls='',tag='div') {
      blocks.push(plain ? content : '<'+tag+' class="'+cls+'">'+esc(content)+'</'+tag+'>');
    }
    function heading(text) { line(text,'manual-heading'); }
    line(id+(alias?' · alias of '+alias:''),'manual-name');
    if (!short) {
      line(summary);
      heading(window.commands ? 'usage' : 'terminal usage');
      line(syntax,'manual-code','code');
    }
    if (full && detail) {
      heading('how it works');
      line(detail);
      if (item.options.length) {
        heading('options');
        for (const [key,value] of item.options) {
          blocks.push(plain ? key+'  '+value :
            '<div class="manual-option"><code>'+esc(key)+'</code><span>'+esc(value)+'</span></div>');
        }
      }
    }
    heading(mode==='help' || examples.length===1?'example':'examples');
    for (const [example,effect] of (mode==='help'?examples.slice(0,1):examples)) {
      line(example,'manual-code manual-example','code');
      if (effect!==summary || short) line(effect,'manual-effect');
    }
    if (full && editor && window.commands) {
      heading('workbench');
      line('tm ui '+editor,'manual-code','code');
    }
    if (!short) {
      if (full && related.length) {
        heading('see also');
        blocks.push(plain ? related.join(' · ') : '<div class="manual-links">'+related.map(x=>link(x)).join('')+'</div>');
      } else if (!full) {
        blocks.push(plain ? 'full guide · man '+id : '<div class="manual-links">full guide '+link(id,'man '+id)+'</div>');
      }
    }
    return plain ? blocks.join('\n') : '<article class="manual-page">'+blocks.join('')+'</article>';
  }

  // A modal keeps related guides separate from the user's editor and command history.
  let dialog;
  const history=[];
  function open(name,back=false) {
    if (!dialog) {
      dialog=document.createElement('dialog');
      dialog.className='manual-dialog';
      dialog.setAttribute('aria-label','command manual');
      dialog.innerHTML='<header><button type="button" class="tm-btn" data-back>← back</button><span>command manual</span><button type="button" class="tm-btn" data-close>close [esc]</button></header><div class="manual-scroll" tabindex="0"></div>';
      document.body.append(dialog);
      dialog.querySelector('[data-close]').onclick=()=>dialog.close();
      dialog.querySelector('[data-back]').onclick=()=>{ history.pop(); open(history.at(-1),true); };
    }
    if (!dialog.open) history.length=0;
    if (!back) history.push(name);
    const body=dialog.querySelector('.manual-scroll');
    body.innerHTML=render(name);
    dialog.querySelector('[data-back]').hidden=history.length<2;
    if (!dialog.open) dialog.showModal();
    body.scrollTop=0;
    body.focus();
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('button[data-manual]');
    if (button) open(button.dataset.manual);
  });
  // The bundled virtual text files use the same examples as the live guides.
  function directory(title,ids) {
    const lines=[title,'='.repeat(title.length),''];
    if (!ids) {
      lines.push('try help seq for a quick start, man seq for details or tldr seq for examples.',
        'run tm ui seq to open the editor. pipe results with | and save a virtual file with >.','');
    }
    for (const id of ids || Object.keys(pages)) {
      const page=pages[id];
      lines.push(id.padEnd(15)+page.summary);
      if (ids) lines.push('  '+page.examples[0][0],'');
    }
    return lines.join('\n');
  }
  engine.manual={topic,render,link,open,directory,isOpen:()=>!!dialog?.open};
})(window.TextEngine);

