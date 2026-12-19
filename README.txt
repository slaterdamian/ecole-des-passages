L'ÉCOLE DES PASSAGES
French immersion adventure, A1–A2 consolidation / early extensions.

OPEN
Desktop: extract this ZIP. Open index.html in a full browser, or for reliable microphone and offline caching, run `python -m http.server 8000` from this folder and visit http://localhost:8000. Windows users can use `py -m http.server 8000` instead. No dependencies are needed for the game. Do not use an archive preview.
Phone/iPad: publish the extracted folder as a static website over HTTPS (e.g., GitHub Pages). In Safari open the site, then Share → Add to Home Screen. Offline caching begins after the first online visit; allow the first load to finish. A standalone HTML edition is also supplied separately, but iOS Files previews may block JavaScript/microphone.

PLAY
Start Mission du jour. Listen to four French clues and click matching objects. Complete two grammar questions, rebuild a sentence with tiles, take a dictation, then speak for 30–60 seconds. Missed graded items get a second chance. Review intervals are 1, 3, 7, 14, 30 days; wrong items return next day. The next mission follows your completion, not the calendar. More than one mission per day is allowed. Translations and labels are off by default. The microphone is optional and may require HTTPS or localhost. The browser's French TTS is preferred; bundled synthetic French is a fallback for built-in content, not native-speaker audio. The full conversation and shadowing recordings are not published here; open your own copies from Médiathèque. Speech recognition may use an online browser service and is not an accent score. Spoken free responses are self-checked against a model. Back up your progress in Réglages; device/browser storage is not synchronized. Recordings are temporary.

ANKI (5000-word decks)
The three uploaded packages were located, but raw-byte access was denied. They are not embedded. To use them, choose either route:
A) Anki Desktop: File → Export → Notes in Plain Text, select your deck. Import the text file in Médiathèque → Mon Anki and select the French field and optional English field.
B) In this extracted folder: python convert_anki.py "path/to/your-deck.apkg" --inspect
Then follow the printed field list: python convert_anki.py "path/to/your-deck.apkg" --french 2 --english 3 -o french.json
(The numbers are examples; choose the actual fields. If several note types are listed, use --model ID. Some newer compressed packages need `python -m pip install zstandard`.) Import the JSON in Médiathèque. Duplicate French text is ignored. The app uses imported French text for dictation and spaced recall; original Anki audio, images, formatting, deck scheduling and Duolingo course order are not imported. Use a French voice installed on your device for imported items. The converter reads local files only.

SOURCES
* Teach Yourself French, Sir John Adams, revised by N. Scarlyn Wilson: grammar focus drawn from lessons I–XXV and XXXI (selected topics); modern, original exercises, not a complete textbook reproduction. Some labels identify modern applications of related grammar.
* Speak a Language in 7 Days Challenge - conversation sentences.csv: all 154 nonempty French/English sentence pairs in the library, selected lines in missions; original CSV wording retained.
* 7_Day_Challenge_French.mp3 and 7_Day_Challenge_French_Shadowing.mp3: not included in this repository.
* Original game scenes, mission story, grammar exercises, clues and speaking models. Duolingo screenshot informs the starting point (Section 3 Unit 5: Discuss posting online), not the rest of the Duolingo curriculum; there is no account connection.
