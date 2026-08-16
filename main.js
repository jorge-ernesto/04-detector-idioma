let detector;

let textInput = document.querySelector("#text");
let output = document.querySelector("#output");

async function initDetector() {

    try {
        // Comprobar disponibilidad de LanguageDetector
        const avail = await LanguageDetector.availability();

        if (avail === "unavailable") {
            output.textContent = "❌ El detector de idioma no está disponible en este dispositivo.";
            return;
        }

        // Crear instancia del modelo LanguageModel
        if (avail === "available") {
            detector = await LanguageDetector.create();
            output.textContent = "✅ Detector listo !!.";

            // Ejecutar funcion para detectar idioma
            await detect();
        } else {
            detector = await LanguageDetector.create({
                monitor(m) {
                    m.addEventListener("downloadprogress", e => {
                        output.textContent = `⬇️ Descargando modelo de IA local: ${Math.round(e.loaded * 100)}%`;
                    });
                }
            });

            output.textContent = "✅ Detector listo !!.";

            // Ejecutar funcion para detectar idioma
            await detect();
        }
    } catch (err) {
        output.textContent = "❌ Error al inicializar LanguageDetector: " + err.message;
        return;
    }
}

initDetector(); // Solo se puede usar await dentro de funciones marcadas como async

textInput.addEventListener("input", detect);

async function detect() {

    const text = textInput.value.trim();

    // Validar que ingresaron texto
    if (!detector || text.trim() === "") return false;

    // Detectar el idioma
    try {
        const result = await detector.detect(text);
        const textOutput = result.map(lang => `${lang.detectedLanguage}: ${(lang.confidence * 100).toFixed(2)}%`).join("\n");
        output.textContent = textOutput;
    } catch (err) {
        output.textContent = "❌ Error al detectar el idioma: " + err.message;
    }
}
