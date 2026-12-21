// Namensliste der Modelle. Die Daten selbst liegen daneben in modelle/ —
// diese Datei ist das Verzeichnis, nicht der Inhalt.
// Nur die Namen, keine statischen Imports: sonst laedt der Browser beim
// Seitenaufruf ALLE Modelle, um eins zu zeigen.
const models = [
    "saos",
    "cube",
    "pyramid",
    "zyl",
    "pochita10",
    "pochita30",
    "pochita64",
];

export async function importModel(name) {

    if (!models.includes(name)) {
        throw new Error(`Model :  ${name} not found`);
    }

    return (await import(`./modelle/${name}.js`)).default;
}
