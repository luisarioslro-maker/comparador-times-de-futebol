/**
 * ShieldMatch AI - Lógica de Identificação Matricial
 */

// Configurações
const MATRIX_SIZE = 64; // Dimensão fixa (64x64) para o espaço matricial

// Banco de dados simulado (Em um app real, seriam caminhos para imagens reais)
const database = [
    { 
        name: "Flamengo", 
        url: "./flamengo.png" 
    },
    { 
        name: "Palmeiras", 
        url: "./palmeiras.png" 
    },
    { 
        name: "São Paulo", 
        url: "./sao-paulo.png" 
    },
    { 
        name: "Corinthians", 
        url: "./corinthians.png" 
    }
];
// Elementos do DOM
const imageInput = document.getElementById('imageInput');
const dropZone = document.getElementById('drop-zone');
const userCanvas = document.getElementById('userCanvas');
const ctx = userCanvas.getContext('2d', { willReadFrequently: true });
const matchedShield = document.getElementById('matchedShield');
const matchName = document.getElementById('matchName');
const scoreValue = document.getElementById('scoreValue');
const loader = document.getElementById('loader');

// Inicializa o canvas com o tamanho fixo da matriz
userCanvas.width = MATRIX_SIZE;
userCanvas.height = MATRIX_SIZE;

// --- Eventos ---

dropZone.addEventListener('click', () => imageInput.click());

imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) processImage(file);
});

// Drag and Drop
dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.style.borderColor = "#22d3ee";
});

dropZone.addEventListener('dragleave', () => {
    dropZone.style.borderColor = "var(--border-color)";
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) processImage(file);
});

// --- Lógica Principal ---

async function processImage(file) {
    const img = new Image();
    img.src = URL.createObjectURL(file);
    
    img.onload = async () => {
        // 1. Desenha e converte para cinza no canvas
        ctx.filter = 'grayscale(100%)';
        ctx.drawImage(img, 0, 0, MATRIX_SIZE, MATRIX_SIZE);
        
        // 2. Extrai a matriz da imagem do usuário
        const userMatrix = getMatrixFromCanvas(ctx);
        
        // 3. Compara com o banco
        await findBestMatch(userMatrix);
    };
}

/**
 * Converte os dados do canvas em uma matriz numérica (Array)
 * Representando cada pixel como um valor entre 0 e 1
 */
function getMatrixFromCanvas(context) {
    const imageData = context.getImageData(0, 0, MATRIX_SIZE, MATRIX_SIZE).data;
    const matrix = [];
    
    // Pegamos apenas o canal Red (como é grayscale, R=G=B) e normalizamos
    for (let i = 0; i < imageData.length; i += 4) {
        matrix.push(imageData[i] / 255);
    }
    return matrix;
}

/**
 * Calcula o Produto Interno do Traço <A, B> = tr(A' * B)
 * Simplificado para vetores (Flattened Matrices): soma(Ai * Bi)
 */
function calculateSimilarity(matrixA, matrixB) {
    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < matrixA.length; i++) {
        dotProduct += matrixA[i] * matrixB[i];
        normA += matrixA[i] * matrixA[i];
        normB += matrixB[i] * matrixB[i];
    }

    // Retorna a Similaridade de Cosseno (Produto interno normalizado)
    // Isso garante que o resultado esteja entre 0 e 1 (ou 0% e 100%)
    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

async function findBestMatch(userMatrix) {
    showLoading(true);
    
    let bestMatch = null;
    let highestScore = -1;

    // Simulação de processamento do banco
    for (const team of database) {
        const teamMatrix = await getTeamMatrix(team.url);
        const score = calculateSimilarity(userMatrix, teamMatrix);

        if (score > highestScore) {
            highestScore = score;
            bestMatch = team;
        }
    }

    displayResult(bestMatch, highestScore);
    showLoading(false);
}

// Helper para obter a matriz de uma imagem do banco
function getTeamMatrix(url) {
    return new Promise((resolve) => {
        const tempImg = new Image();
        tempImg.crossOrigin = "Anonymous";
        tempImg.src = url;
        tempImg.onload = () => {
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = MATRIX_SIZE;
            tempCanvas.height = MATRIX_SIZE;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.filter = 'grayscale(100%)';
            tempCtx.drawImage(tempImg, 0, 0, MATRIX_SIZE, MATRIX_SIZE);
            resolve(getMatrixFromCanvas(tempCtx));
        };
    });
}

function displayResult(team, score) {
    matchedShield.src = team.url;
    matchedShield.style.display = 'block';
    matchName.innerText = team.name;
    scoreValue.innerText = `${(score * 100).toFixed(2)}%`;
}

function showLoading(isLoading) {
    loader.style.display = isLoading ? 'block' : 'none';
    matchedShield.style.display = isLoading ? 'none' : 'block';
}