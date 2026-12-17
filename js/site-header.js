
/**
 * Reusable Mobile Navigation Component
 */
class MobileNavigation {
    static defaults = {
        selectors: {
            toggle: ".site-header__menu-toggle",
        },

        classes: {
            open: "site-header--menu-open",
            scrollLock: "site-menu-open",
        },

        breakpoint: "(min-width: 992px)",
        closeOnEscape: true,
        lockScroll: true,
    };

    static #instances = new WeakMap();

    #controller;
    #mediaQuery;
    #toggle;
    #document;
    #options;
    #element;

    constructor(element, options = {}) {
        if (!(element instanceof HTMLElement)) {
            throw new TypeError("Invalid navigation element.");
        }

        const existing = MobileNavigation.#instances.get(element);

        if (existing) {
            return existing;
        }

        const defaults = MobileNavigation.defaults;

        this.#element = element;
        this.#document = element.ownerDocument;

        this.#options = {
            ...defaults,
            ...options,

            selectors: {
                ...defaults.selectors,
                ...options.selectors,
            },

            classes: {
                ...defaults.classes,
                ...options.classes,
            },
        };

        this.#toggle = element.querySelector(
            this.#options.selectors.toggle
        );

        if (!this.#toggle) {
            throw new Error("Navigation toggle element not found.");
        }

        this.#mediaQuery = window.matchMedia(
            this.#options.breakpoint
        );

        this.#controller = new AbortController();

        this.#init();

        MobileNavigation.#instances.set(element, this);
    }

    get isOpen() {
        return this.#element.classList.contains(
            this.#options.classes.open
        );
    }

    #init() {
        const { signal } = this.#controller;

        // Toggle navigation on click.
        this.#toggle.addEventListener(
            "click",
            () => this.toggle(),
            { signal }
        );

        // Reset navigation when entering desktop mode.
        this.#mediaQuery.addEventListener(
            "change",
            ({ matches }) => {
                if (matches) {
                    this.close();
                }
            },
            { signal }
        );

        // Close navigation using the Escape key.
        if (this.#options.closeOnEscape) {
            this.#document.addEventListener(
                "keydown",
                (event) => {
                    if (event.key === "Escape" && this.isOpen) {
                        this.close();
                        this.#toggle.focus();
                    }
                },
                { signal }
            );
        }

        // Initialize the navigation state.
        this.close();
    }

    #setState(isOpen) {
        if (this.#controller.signal.aborted) {
            return;
        }

        const { classes, lockScroll } = this.#options;

        isOpen = Boolean(isOpen) && !this.#mediaQuery.matches;

        this.#element.classList.toggle(
            classes.open,
            isOpen
        );

        this.#toggle.setAttribute(
            "aria-expanded",
            String(isOpen)
        );

        if (lockScroll) {
            this.#document.documentElement.classList.toggle(
                classes.scrollLock,
                isOpen
            );
        }
    }

    open() {
        this.#setState(true);
    }

    close() {
        this.#setState(false);
    }

    toggle() {
        this.#setState(!this.isOpen);
    }

    destroy() {
        this.close();
        this.#controller.abort();

        MobileNavigation.#instances.delete(this.#element);
    }
}


/* ========================================
   Initialize Mobile Navigation
======================================== */

const siteHeader = document.querySelector(".site-header");

if (siteHeader) {
    new MobileNavigation(siteHeader);
}
