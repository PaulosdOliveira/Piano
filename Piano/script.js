/**/


const params = new URLSearchParams(window.location.search);
const musica = params.get("musica");

// EXIBINDO O A NOTA DA TECLA COMO CONTEÚDO DELA    
const teclas = document.getElementsByTagName("div");
for (let i = 0; i < teclas.length; i++) {
    const tecla = teclas.item(i);
    if (tecla instanceof HTMLDivElement) {
        tecla.textContent = tecla.id;
    }
}


let audioContext;

const notas = new Map();
const notasTocando = new Map();

async function carregarNota(nome, caminho) {
    const resposta = await fetch(caminho);
    const arquivo = await resposta.arrayBuffer();

    const buffer = await audioContext.decodeAudioData(arquivo);

    notas.set(nome, buffer);
}

async function carregarMusica() {
    const url = `musicas/${musica}.json`;
    await fetch(url)
        .then(result => result.json())
        .then(lista => {
            lista.forEach(element => {
                console.log(element)
                carregarNota(element.nome, element.url);
                document.getElementById(element.id).id = element.nome;
                exibirGuia(element);
            });
        });
}

function exibirGuia(element) {
    const span = document.createElement("span");
    span.textContent = `${element.id}: ${element.nome.toUpperCase()}`;
    document.getElementById("guia").append(span);
}


function tocarNota(nome) {
    if (notasTocando.has(nome)) return;

    const source = audioContext.createBufferSource()
    const gain = audioContext.createGain();
    source.buffer = notas.get(nome);
    source.connect(gain);
    gain.connect(audioContext.destination);

    gain.gain.value = 1;
    source.start();

    notasTocando.set(nome, { source, gain });
}



function pararNota(nome) {
    const nota = notasTocando.get(nome);
    if (!nota) return;

    nota.gain.gain.setTargetAtTime(0, audioContext.currentTime, 0.08);

    nota.source.stop(audioContext.currentTime + 0.3);

    notasTocando.delete(nome);

}






document.addEventListener("keydown", async (evt) => {
    if (!audioContext) {
        audioContext = new AudioContext();
        await carregarMusica();
    }
    const key = evt.key;
    tocarNota(key);
    const tecla = document.getElementById(key);
    if (tecla) tecla.classList.add("tocando");
});


document.addEventListener("keyup", (evt) => {
    const key = evt.key;
    pararNota(key);
    const tecla = document.getElementById(key);
    if (tecla) tecla.classList.remove("tocando");
});