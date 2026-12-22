const CLASS_ELEMENT = "element";
const CLASS_ACTIVE = "active";
const CLASS_ABOVE = "above";
const CLASS_BELOW = "below";
const CLASS_HIDDEN = "hidden";
const CLASS_TAG_NUMBER = "tag-number";
const ATTR_TAG_NUMBER = "data-tag-number";
const ATTR_IS_FINAL = "data-is-final";
const EVENT_TAG_NUMBER = "tagnumberchanged";
const STORAGE_KEY = `stin ${window.location.pathname}`;

const elements = Array.from(document.querySelector("main > article").childNodes)
    .filter(child => child instanceof Element);
let activeIndex = Number(localStorage.getItem(STORAGE_KEY) ?? location.hash.slice(1));

if (activeIndex < 0 || activeIndex >= elements.length) {
    activeIndex = 0;
}

handleEvents();
manageTagNumber();
reset(activeIndex);

function handleEvents() {
    const actions = {
        "ArrowRight": goNext,
        "ArrowDown": goNext,
        " ": goNext,
        "ArrowLeft": goPrev,
        "ArrowUp": goPrev,
        "Home": goTop,
        "End": goBottom,
    };

    document.getElementById("up").addEventListener("click", () => goPrev(), false);
    document.getElementById("down").addEventListener("click", () => goNext(), false);
    document.getElementById("top").addEventListener("click", () => goTop(), false);

    document.addEventListener("keydown", event => {
        if (event.key in actions) {
            event.preventDefault();
            event.stopPropagation();

            actions[event.key]();
        }
    }, false);

    document.addEventListener("click", event => {
        let targetElement = event.target;
        while (targetElement) {
            if (targetElement instanceof HTMLAnchorElement) {
                return;
            }

            targetElement = targetElement.parentElement;
        }

        goNext();
    });
}

function setActive(index) {
    activeIndex = index;
    localStorage.setItem(STORAGE_KEY, String(activeIndex));
    document.dispatchEvent(new Event(EVENT_TAG_NUMBER));
    location.hash = String(activeIndex);
}

function reset(goTo = 0) {
    for (let i = 0; i < elements.length; i += 1) {
        const element = elements[i];
        element.classList.add(CLASS_ELEMENT);
        element.classList.remove(CLASS_ABOVE, CLASS_ACTIVE, CLASS_BELOW);

        if (i < goTo) {
            element.classList.add(CLASS_ABOVE);
        } else if (i === goTo) {
            element.classList.add(CLASS_ACTIVE);
        } else if (i > goTo) {
            element.classList.add(CLASS_BELOW);
        }
    }

    setActive(goTo);
}

function goNext() {
    if (activeIndex >= 0 && activeIndex < elements.length) {
        elements[activeIndex].classList.remove(CLASS_ACTIVE);
        elements[activeIndex].classList.add(CLASS_ABOVE);
    }

    if (activeIndex < elements.length) {
        setActive(activeIndex + 1);
        elements[activeIndex].classList.remove(CLASS_BELOW)
        elements[activeIndex].classList.add(CLASS_ACTIVE);
    }
}

function goPrev() {
    if (activeIndex >= elements.length) {
        reset();
        return;
    }

    if (activeIndex > 0) {
        elements[activeIndex].classList.remove(CLASS_ACTIVE)
        elements[activeIndex].classList.add(CLASS_BELOW);
        setActive(activeIndex - 1);
    }

    elements[activeIndex].classList.remove(CLASS_ABOVE)
    elements[activeIndex].classList.add(CLASS_ACTIVE);
}

function goTop() {
    reset(0);
}

function goBottom() {
    reset(elements.length - 1);
}

function manageTagNumber() {
    const tagNumber = document.getElementsByClassName(CLASS_TAG_NUMBER)[0];

    function displayNumber() {
        const element = elements[activeIndex];

        if (element) {
            const number = element.getAttribute(ATTR_TAG_NUMBER);
            const final = element.getAttribute(ATTR_IS_FINAL);
            const total = final === "" || final === "true" ? number : "x";

            if (number) {
                tagNumber.innerText = `${number}/${total}`;
            } else {
                tagNumber.innerText = "";
            }

            tagNumber.classList.remove(CLASS_HIDDEN);
        }
    }

    tagNumber.addEventListener("transitionend", () => {
        if (tagNumber.classList.contains(CLASS_HIDDEN)) {
            displayNumber();
        }
    });

    document.addEventListener(EVENT_TAG_NUMBER, () => {
        if (tagNumber.classList.contains(CLASS_HIDDEN)) {
            displayNumber();
        } else {
            tagNumber.classList.add(CLASS_HIDDEN);
        }
    }, false);
}
