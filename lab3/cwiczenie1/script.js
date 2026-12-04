let time = 0
let interval

const startBtn = document.querySelector("#start")
const stopBtn = document.querySelector("#stop")
const resetBtn = document.querySelector("#reset")
const display = document.querySelector("#display")

startBtn.addEventListener("click", startTimer)
stopBtn.addEventListener("click", stopTimer)
resetBtn.addEventListener("click", resetTimer)

function updateDisplay() {
    const seconds = time % 60
    const minutes = Math.trunc(time % 3600 / 60)
    const hours = Math.trunc(time / 3600)
    const secondsText = seconds + "s"
    const minutesText = minutes > 0 ? minutes + "min " : ""
    const hoursText = hours > 0 ? hours + "h " : ""
    display.innerHTML = hoursText + minutesText + secondsText
}

function increment() {
    time += 1
    updateDisplay()
}

function startTimer() {
    interval = setInterval(increment, 1000)
}

function stopTimer() {
    clearInterval(interval)
}

function resetTimer() {
    stopTimer()
    time = 0
    updateDisplay()
}