[🇬🇧 English](README.md) · 🇩🇪 Deutsch

# Wireframe Renderer

Ein 3D-Wireframe-Renderer auf HTML5 Canvas in reinem JavaScript, ohne Grafikbibliothek, dazu die Werkzeugkette, die Meshes und CT-Scans in Modelle verwandelt, die er zeichnen kann. Gebaut, um 3D-Grafik von Grund auf zu verstehen.

## Die vier Zeilen

- **Warum:** Ich wollte 3D-Rendering verstehen, statt eine Engine aufzurufen. Startpunkt war Tsodings Video „One Formula That Demystifies 3D Graphics“: die Perspektivdivision `x/z, y/z`. Der erste Wurf war im Wesentlichen sein Code; alles danach ist selbst gebaut.
- **Was ich gebaut habe:** Rotations- und Projektionsmathe, Maussteuerung, Tiefen-Shading, eine Schnittebene (Cutaway), dynamisches Nachladen der Modelle und vier Werkzeuge, die echte Meshes in den Renderer bringen: OBJ- und STL-Konverter, ein Dezimierer per Vertex-Clustering und ein CT-zu-STL-Konverter in reinem Python.
- **Der schwierige Teil:** Echte Meshes haben etwa das Zwanzigfache an Vertizes dessen, was der Renderer zeichnen kann (er schafft rund 40.000). Am härtesten war der CT-Konverter: Er nutzt Marching Tetrahedra statt Marching Cubes (keine mehrdeutigen Fälle, keine Löcher), verkleinert mit dem Maximum statt dem Mittelwert (die Schädelkalotte ist nur ein bis zwei Voxel dick, ein Mittelwert reisst Löcher) und findet Randzellen über Bitmasken, sodass eine Serie in reiner Standardbibliothek in 2–3 s läuft statt in Millionen Python-Iterationen. Begründungen und verworfene Alternativen stehen in [`docs/build-log.md`](docs/build-log.md).
- **Als Nächstes:** Das Performance-Audit in [`docs/performance.md`](docs/performance.md) ist aufgeschrieben, aber noch nicht gebaut: Typed Arrays statt Objekten pro Vertex und jeden Vertex einmal projizieren statt einmal pro Kante. Ein CT-Demo-Modell folgt, sobald seine offene Datenquelle belegt ist.

Mit Claude Code als Helfer gebaut. Ich entscheide, prüfe und teste.

## Features

- **Drehen:** linke Maustaste halten und ziehen. Die Winkel laufen auf und werden einmal pro Frame verrechnet, nicht pro Mausevent.
- **Zoom:** Mausrad. Kanten hinter der Kamera werden verworfen.
- **Cutaway:** rechte Taste halten und scrollen fährt eine Schnittebene durchs Modell, sodass man hineinsieht. Die Daumentaste oder die Taste `a` schaltet die Schnittachse (x, y, z) weiter und setzt den Schnitt zurück. Die Ebene liegt in Modellkoordinaten und dreht mit.
- **Tiefen-Shading:** Kanten werden in 16 Stufen nach Entfernung eingefärbt, nah hell, fern dunkel. Das z-Fenster kommt aus der echten Ausdehnung des Meshes.
- **Modelle werden einzeln nachgeladen** statt alle auf einmal über statische Imports.

## Werkzeugkette

Vier Skripte, konfiguriert über Konstanten oben in der Datei (keine Kommandozeilenargumente):

| Skript | macht |
|---|---|
| `src/2model/obj2model.js` | `.obj` zu Modell-`.js` |
| `src/2model/stl2model.js` | `.stl` (binär und ASCII) zu Modell-`.js`, weldet Vertices |
| `src/2model/dcm2stl.py` | CT-Serie (`.dcm`) zu `.stl` per Knochen-Schwellwert (~300 HU), Marching Tetrahedra, reine Python-Standardbibliothek |
| `src/cutInHalf.js` | `.stl` zu kleinerer `.stl` per Vertex-Clustering (ein Hebel: `GITTER`, Zellenzahl entlang der längsten Achse) |

```
grosse.stl  ->  cutInHalf.js  ->  kleine.stl  ->  stl2model.js  ->  modell.js
.dcm-Serie  ->  dcm2stl.py  ->  grosse.stl  ->  weiter wie oben
```

Grenzen, ehrlich: `dcm2stl` taugt nur für CT (bei MR sind die Grauwerte nicht kalibriert, ein fester Schwellwert findet keinen Knochen), verarbeitet eine Serie pro Ordner und bricht bei komprimierten DICOM-Transfer-Syntaxen ab.

## Tech-Stack

JavaScript (ES-Module, Canvas 2D), Node.js für die Konverter, Python 3 (nur Standardbibliothek) für den CT-Konverter. Keine Laufzeit-Abhängigkeiten.

## Schnellstart

Browser blockieren ES-Module über `file://`, daher ein lokaler Server:

```bash
npx serve src
```

Die Demo nutzt die Modelle in `src/modelle/`: meine eigenen, von Hand geschriebenen Modelle `saos` (Start), `cube`, `pyramid` und `zyl` (Zylinder), dazu drei Pochita-Meshes in verschiedenen Auflösungen (`pochita10/30/64`, zusammen rund 0,8 MB Modelldaten). Zum Wechseln den Namen in `src/renderer.js` bei `importModel(...)` ändern. Die Konverter schreiben nach `src/modelle/` und tragen sich selbst in `src/modelle.js` ein; vorher die Pfad-Konstanten oben im jeweiligen Skript anpassen. Eine CT-Demo folgt.

## Projektstruktur

- `src/renderer.js`: Renderer und Maussteuerung
- `src/modelle.js`: Namensliste und `importModel`
- `src/modelle/`: Vertex-/Face-Daten
- `src/2model/`, `src/cutInHalf.js`: die Werkzeuge
- `docs/`: Build-Log (ein Eintrag je Commit), Fehlerprotokoll, Performance-Audit. Ältere Einträge nennen noch den früheren Pfad `.idea/html5canvasAnimations/`.

## Lizenz und Herkunft

- Code: [MIT](LICENSE), (c) 2026 Saos-EBB.
- Der erste Wurf von `renderer.js` basiert auf Tsodings Code aus [tsoding/formula](https://github.com/tsoding/formula) (MIT, (c) 2025 Alexey Kutepov); sein Lizenzhinweis steht in [`THIRD_PARTY.md`](THIRD_PARTY.md).
- Pochita-Modelle: Fan art, Chainsaw Man © Tatsuki Fujimoto. Nicht von der MIT-Lizenz erfasst.
