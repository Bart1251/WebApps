


function fetchData() {
    fetch('https://dummyjson.com/products?limit=30')
        .then(res => res.json())
        .then(res => res.products)
        .then(res => filter(res))
        .then(res => sort(res))
        .then(display);
}

function filter(res) {
    const query = document.querySelector("#filter").value
    if (query == "") return res
    return res.filter(product => product.title.toLowerCase().includes(query.toLowerCase()))
}

function sort(res) {
    const sortType = document.querySelector("#sort").value
    switch (sortType) {
        case "0":
            return res
        case "1":
            return res.sort((a, b) => {
                const titleA = a.title.toLowerCase()
                const titleB = b.title.toLowerCase()
                if (titleA < titleB)
                    return -1
                if (titleA > titleB)
                    return 1
                return 0
            })
        case "2":
            return res.sort((a, b) => {
                const titleA = a.title.toLowerCase()
                const titleB = b.title.toLowerCase()
                if (titleA < titleB)
                    return 1
                if (titleA > titleB)
                    return -1
                return 0
            })
    }
    return res
}

function display(res) {
    const list = document.querySelector("#list")
    list.textContent = ''
    for (let product of res) {
        const container = document.createElement("div")
        container.classList.add("list-element")
        const image = document.createElement("img")
        image.src = product.images[0]
        container.appendChild(image)
        const textWrapper = document.createElement("div")
        container.appendChild(textWrapper)
        const title = document.createElement("h3")
        title.textContent = product.title
        textWrapper.appendChild(title)
        const description = document.createElement("p")
        description.textContent = product.description
        textWrapper.appendChild(description)
        list.appendChild(container)
    }
}

fetchData()
document.querySelector("#filter").addEventListener("input", fetchData)
document.querySelector("#sort").addEventListener("change", fetchData)