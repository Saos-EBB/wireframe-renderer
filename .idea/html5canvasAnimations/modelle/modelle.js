// Nur die Namen, keine statischen Imports: sonst laedt der Browser beim
// Seitenaufruf ALLE Modelle (~19 MB), um eins zu zeigen.
const models = [
    "cube",
    "beetle",
    "teapot",
    "car",
    "ducky",
    "skull",
    "shark",
    "katana",
    "stoneman",
    "statue00",
    "totempole",
];

export async function importModel(name) {

    if (!models.includes(name)) {
        throw new Error(`Model :  ${name} not found`);
    }

    return (await import(`./${name}.js`)).default;
}
