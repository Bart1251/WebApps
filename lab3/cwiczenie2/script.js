
document.querySelector("form").addEventListener("submit", generate)

function generate(e) {
    e.preventDefault()
    const form = e.target

    const chars = "qwertyuiopasdfghjklzxcvbnm"
    const capitals = "QWERTYUIOPASDFGHJKLZXCVBNM"
    const spectials = "!@#$%^&*_-?"

    const capital = form.querySelector("#capital").checked
    const special = form.querySelector("#special").checked
    let availableChars = chars
    if (capital)
        availableChars += capitals
    if (special)
        availableChars += spectials
    
    const minLenght = parseInt(form.querySelector("#min-len").value)
    const maxLenght = Math.min(parseInt(form.querySelector("#max-len").value), availableChars.length)
    if (minLenght > maxLenght) {
        alert("Minimalna długość nie może być większa od maksymalnej długości hasła!!!")
        return
    }
    const lenght = minLenght + Math.round(Math.random() * Math.abs(maxLenght - minLenght))
    let password = ""
    for (let i = 0; i < lenght; i++) {
        const randIndex = Math.floor(Math.random() * availableChars.length)
        password += availableChars[randIndex]
    }
    alert(password)
}