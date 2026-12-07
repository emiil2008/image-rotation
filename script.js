const container = document.getElementById("container");
const imageContainer = document.getElementById("image-container");

const [prevBtn, nextBtn] = container.querySelectorAll(":scope > button");
const filesInput = imageContainer.querySelector("input[type='file']");
const startBtn = document.getElementById("start-btn");
const imgEl = imageContainer.querySelector("img");
const controls = document.getElementById("controls");
const addBtn = document.getElementById("add-btn");
const resetBtn = document.getElementById("reset-btn");
const filename = document.getElementById("filename");

let shuffledFiles = [];
let addedFileIds = new Set();
let currentImage = 0;
let isRunning = false;

function shuffleArray(arr) {
    const copy = [...arr];

    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }

    return copy;
}

function filterUniqueFiles(fileList) {
    const unique = [];

    for (const file of fileList) {
        const id = `${file.name}-${file.size}-${file.lastModified}`;
        if (!addedFileIds.has(id)) {
            addedFileIds.add(id);
            unique.push(file);
        }
    }

    return unique;
}

function updateQueue(files, currentIndex) {
    const queueContainer = document.getElementById("queue");

    if (files.length < 3) {
        queueContainer.style.display = "none";
        return;
    }

    queueContainer.style.display = "grid";
    const queue = [];

    if (files[currentIndex - 1]) queue.push(files[currentIndex - 1].name);
    else queue.push(files[files.length - 1].name);

    queue.push(files[currentIndex].name);

    if (files[currentIndex + 1]) queue.push(files[currentIndex + 1].name);
    else queue.push(files[0].name);

    const queuePs = queueContainer.querySelectorAll("p");
    queuePs[0].textContent = queue[0];
    queuePs[1].textContent = queue[1];
    queuePs[2].textContent = queue[2];
}

function displayImage(obj) {
    if (!obj) return;
    if (imgEl.src.startsWith("blob:")) {
        URL.revokeObjectURL(imgEl.src);
    }
    imgEl.src = URL.createObjectURL(obj);
    filename.innerHTML = '<i class="fa-regular fa-file-image"></i> ';
    filename.append(obj.name);
}

startBtn.addEventListener("click", () => {
    if (filesInput.files.length === 0) return;

    addedFileIds.clear();
    shuffledFiles = shuffleArray(filterUniqueFiles(filesInput.files));
    currentImage = 0;
    isRunning = true;
    filesInput.value = "";

    container.style.justifyContent = "space-between";
    filesInput.style.display = "none";
    startBtn.style.display = "none";

    imgEl.style.display = "block";
    controls.style.display = "flex";
    prevBtn.style.display = "block";
    nextBtn.style.display = "block"

    updateQueue(shuffledFiles, currentImage);
    displayImage(shuffledFiles[0]);
});

addBtn.addEventListener("click", () => {
    filesInput.click();
});

filesInput.addEventListener("change", () => {
    if (!isRunning || filesInput.files.length === 0) return;

    const uniqueNewFiles = filterUniqueFiles(filesInput.files);
    filesInput.value = "";

    if (uniqueNewFiles.length === 0) return;
    const newFiles = shuffleArray(uniqueNewFiles);

    newFiles.forEach((file) => {
        const insertIndex = currentImage + 1 + Math.floor(Math.random() * (shuffledFiles.length - currentImage));
        shuffledFiles.splice(insertIndex, 0, file);
    });

    updateQueue(shuffledFiles, currentImage)
});

resetBtn.addEventListener("click", () => {
    if (imgEl.src.startsWith("blob:")) {
        URL.revokeObjectURL(imgEl.src);
    }

    imgEl.removeAttribute("src");
    filename.innerHTML = "";

    shuffledFiles = [];
    addedFileIds.clear();
    currentImage = 0;
    isRunning = false;
    filesInput.value = "";

    container.style.justifyContent = "center";
    imgEl.style.display = "none";
    controls.style.display = "none";
    prevBtn.style.display = "none";
    nextBtn.style.display = "none";

    filesInput.style.display = "block";
    startBtn.style.display = "block";
});

prevBtn.addEventListener("click", () => {
    currentImage = currentImage > 0 ? currentImage - 1 : shuffledFiles.length - 1;
    displayImage(shuffledFiles[currentImage]);
    updateQueue(shuffledFiles, currentImage);
});

nextBtn.addEventListener("click", () => {
    currentImage = currentImage < shuffledFiles.length - 1 ? currentImage + 1 : 0;
    displayImage(shuffledFiles[currentImage]);
    updateQueue(shuffledFiles, currentImage);
});