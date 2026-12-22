# sebaro in RetroBeam

Das Aussehen von RetroBeam kommt aus dem Designsystem sebaro, Fassung v5 (seit 2026-12). Die Regeln stehen im Blueprint; hier steht nur, wie RetroBeam sie anwendet und wo es bewusst abweicht. Der frühere Umbauplan und die Lückenliste (`docs/sebaro-umbau.md`, `docs/sebaro-luecken.md`) sind erledigt und liegen in der Git-Historie bis `c83a956`; Verweise im Code wie „plan §2.4 F6“ oder „gate G7“ meinen sie.

## Die Kopie

`apps/web/src/sebaro/` ist sebaros Profil-Kopie `webapp` (Pakete window, board, charts, feedback, menu, sticky, share-images) und wird nie von Hand geändert. Ein Fehler darin wird in der Foundry behoben, nicht hier überdeckt. RetroBeam erklärt sich in `sebaro.product.json`; daraus baut der Baukasten der Kopie den Ordner `sebaro-product/`.

- **Kopie erneuern:** `node apps/web/src/sebaro/checks/update-copy.mjs`. Das braucht Leserecht auf `grundhofer/sebaro-foundry`. Eine neue Hauptversion schreibt es nur mit `--release <Tag>`; vorher `CHANGES.md` der Kopie lesen.
- **Kopie prüfen:** `node apps/web/src/sebaro/checks/verify-export.mjs --strict`
- **Produktdateien bauen:** `python3 apps/web/src/sebaro/product/product_kit.py build sebaro.product.json --copy apps/web/src/sebaro --out sebaro-product --render`
- **Produktdateien prüfen:** derselbe Befehl mit `check` statt `build`, ohne `--render`.

## So wendet RetroBeam v5 an

- **Phasen als Navigation.** Die Phasen stehen oben im Board (`Steps` der Kopie), die aktuelle ist gefüllt. Reicht der Platz nicht, steht dort „Phase 3 von 7“ mit Namen.
- **Eine Hauptaktion je Ansicht**, unten rechts, am Handy über die Breite, nie in einem Dialog. Moderation: „Weiter: <nächste Phase>“. Teilnehmende: „Ich bin fertig“, am Handy beim Schreiben „Notiz schreiben“. Ergebnis: „Ergebnis sichern“.
- **Das Licht** dahinter ist ruhig, solange noch jemand offen ist, sonst bereit, und nach einem Erfolg kurz „geschafft“. Wer trotzdem weitergeht, wird gefragt (`ContinueDialog`). Die eigene Person zählt dabei nicht als offen.
- **Eine Spur je Ansicht:** „x von y fertig“, beim Vorstellen „x von y waren dran“ (`RoundSpur`). Nur dort und im Zeichen steht die Farbe der App. Auf anonymen Boards gibt es beim Vorstellen keine.
- **Einzelnes löschen geht sofort**, mit „Rückgängig“ in einer Meldung, die mindestens 10 s steht. Der Server behält das Gelöschte höchstens 5 Minuten im Speicher des Boards (je Person die letzten 10), löscht es dann und stellt es mit Stimmen, Reaktionen und Gruppe wieder her. Spalte und Board fragen vorher.
- **Einstellungen:** „Licht am Hauptknopf“, „Hauptknopf links“ und „Bewegung immer reduzieren“ gelten auf diesem Gerät (`lib/appearance.ts`).
- **Wohin Daten gehen**, steht an einer Aktion nur, wenn sie das Gerät verlassen.

## Bewusste Abweichungen (Entscheidungen des Inhabers)

- Verdecktes Schreiben zeigt keine leeren Karten mit Namen: Fremde Karten werden nicht gesendet, die Zahl je Person bleibt geheim (2026-11-02).
- Jede Person hat eine Farbe, als Ring um die Initialen oder vor dem Namen, nie als Fläche (2026-11-20).
- „Ton, wenn die Zeit um ist“ ist eine persönliche Einstellung, ab Werk aus (2026-11-20).
- Das Rad dreht 4,5 s; bei reduzierter Bewegung steht es still (2026-10-30).
- Emoji-Reaktionen sind Inhalt der Teilnehmenden; in Oberflächentexten steht kein Emoji.
- Die Startkachel merkt sich nichts (`data-sb-start="nostore"`), es gibt kein `theme-color`, und nur die Startseite hat ein Teilen-Bild (`pnpm og`).
- Das CSS der ersten Seite bleibt unter 75 KB gzip (`scripts/check-css-budget.mjs`).
- Verliert die Barrierefreiheit in einer Abwägung (D103), steht das mit Grund in `e2e/a11y-waivers.ts`.
