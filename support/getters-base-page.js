// Base class for getters-page.js: getters inherited from another file
class BasePage {
    constructor(name) {
        this.name = name;
    }

    get header() {
        return web.getText('id=header');
    }
}

module.exports = BasePage;
