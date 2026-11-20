class Accordion {
  constructor(el) {
    this.el = el;
    this.summary = el.querySelector("summary");
    this.content = el.querySelector(".content");
    this.animation = null;
    this.isClosing = false;
    this.isExpanding = false;
    this.summary.addEventListener("click", (e) => this.onClick(e));
  }

  onClick(e) {
    e.preventDefault();
    this.el.style.overflow = "hidden";
    if (this.isClosing || !this.el.open) {
      this.open();
    } else if (this.isExpanding || this.el.open) {
      this.shrink();
    }
  }

  shrink() {
    this.isClosing = true;

    const startHeight = `${this.el.offsetHeight}px`;
    const endHeight = `${this.summary.offsetHeight}px`;

    if (this.animation) {
      this.animation.cancel();
    }

    this.animation = this.el.animate(
      {
        height: [startHeight, endHeight],
      },
      {
        duration: 400,
        easing: "ease-out",
      },
    );

    this.animation.onfinish = () => this.onAnimationFinish(false);
    this.animation.oncancel = () => (this.isClosing = false);
  }

  open() {
    this.el.style.height = `${this.el.offsetHeight}px`;
    this.el.open = true;
    window.requestAnimationFrame(() => this.expand());
  }

  expand() {
    this.isExpanding = true;
    const startHeight = `${this.el.offsetHeight}px`;
    const endHeight = `${this.summary.offsetHeight + this.content.offsetHeight}px`;

    if (this.animation) {
      this.animation.cancel();
    }

    this.animation = this.el.animate(
      {
        height: [startHeight, endHeight],
      },
      {
        duration: 400,
        easing: "ease-out",
      },
    );
    this.animation.onfinish = () => this.onAnimationFinish(true);
    this.animation.oncancel = () => (this.isExpanding = false);
  }

  onAnimationFinish(open) {
    this.el.open = open;
    this.animation = null;
    this.isClosing = false;
    this.isExpanding = false;
    this.el.style.height = this.el.style.overflow = "";
  }
}

document.querySelectorAll("details").forEach((el) => {
  new Accordion(el);
});

function scrollToAnchor(id, event) {
  let anchor = document.getElementById(id);
  if (!anchor) return;
  if (event) event.preventDefault();
  anchor.scrollIntoView({
    behavior: "smooth",
    block: "start",
    inline: "nearest",
  });
  return;
}

/* fix browser specific bugs */

var userAgent = navigator.userAgent;
console.log(userAgent);
if (userAgent.indexOf("Chrome") > -1) {
  window.addEventListener("resize", checkResize);
}
let mozillaSections;
if (userAgent.indexOf("Mozilla") > -1) {
  let sections = document.querySelectorAll("main section");
  mozillaSections = Array.from(sections);
  triggerAnim();
}
let ticking = false;
if (mozillaSections) {
  document.addEventListener("scroll", (e) => animTimeout());
}

function animTimeout() {
  if (!ticking) {
    setTimeout(() => {
      triggerAnim();
      ticking = false;
    }, 20);

    ticking = true;
  }
}

function triggerAnim() {
  mozillaSections.forEach((s) => {
    const rect = s.getBoundingClientRect();
    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight;
    const isVerticallyVisible = rect.top < viewportHeight && rect.bottom > 0;
    if (isVerticallyVisible) {
      let animatedElem = s.querySelectorAll("h2, p");
      animatedElem.forEach((element) => {
        element.setAttribute("style", "animation-play-state: running;");
        mozillaSections = mozillaSections.filter((item) => item !== s);
        if (!mozillaSections.length) {
          document.removeEventListener("scroll", triggerAnim);
        }
      });
    }
  });
}

function checkResize() {
  if (window.innerWidth < 1200) {
    const main = document.querySelector("main");
    main.classList.add("overflow-hidden");
    window.removeEventListener("resize", checkResize);
  }
}

let animSet = false;

function toggleMenu(wrapperClass, contentElem, event) {
  try {
    if (event) event.preventDefault();
    const menuElement = document.querySelector(
      `${wrapperClass} ${contentElem}`,
    );

    let state = menuElement.getAttribute("data-open");
    menuElement.setAttribute("data-open", state == "false" ? "true" : "false");
    if (animSet) return;
    if (state == "false") {
      const animTarget = document.querySelector(wrapperClass);
      animTarget.classList.add("closing");
      animSet = true;
    }
  } catch (error) {
    console.log(error);
  }
  return;
}
