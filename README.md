# Volmer Atemtimer

Eine deutschsprachige, statische Atemtimer-Web-App. Der Hauptcode liegt in `index.html`; es werden keine Cloud-Dienste oder Konten für die lokale Atemtimer-Funktion benötigt. Sitzungsdaten werden lokal im Browser gehalten. Die optionalen Sounds beziehen externe Audioquellen.

## Zuverlässigkeit und Tests

Die App bleibt bei gesperrtem oder vollem Browser-Speicher im aktuellen Tab bedienbar und zeigt an, dass Daten dann nur temporär gespeichert sind. Phasenwechsel werden über eine gezielte Screenreader-Statusmeldung bekanntgegeben, ohne den Timer jede Sekunde vorzulesen. Beim Wechsel in den Hintergrund werden ausstehende Sprachansagen abgebrochen, damit keine veralteten Anweisungen nach einer Unterbrechung gesprochen werden.

Regressionstests (Node.js 18+):

```sh
node --test tests/reliability.test.cjs
```

Audio-/Headset-Steuerung und Hintergrundlauf hängen weiterhin von Browser, Betriebssystem, Berechtigungen und externer Audio-Verfügbarkeit ab; sie sind nicht garantiert. Atemübungen sanft ausführen und bei Unwohlsein beenden.

## Leitlinienquellen

- [MDN: Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices) — Audio-Kontexte durch Nutzerinteraktion starten oder fortsetzen.
- [MDN: Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay) — Wiedergabeablehnungen behandeln und Audio nicht überraschend starten.
- [NCCIH: Relaxation Techniques](https://www.nccih.nih.gov/health/relaxation-techniques-what-you-need-to-know) — Nutzen nicht überversprechen, mögliche negative Erfahrungen und Grenzen beachten.
- [Cambridge University Hospitals: Breathing exercises](https://www.cuh.nhs.uk/patient-information/breathing-exercises/) — sanft üben; bei Schwindel ausruhen.

Diese Quellen waren Leitplanken für defensive Audio-Behandlung und vorsichtige Sicherheitshinweise, keine klinische Prüfung oder formale Konformitätszertifizierung der App.
