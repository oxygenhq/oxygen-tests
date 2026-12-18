// A page object whose getters run commands
const BasePage = require('./getters-base-page');

class TabsPage extends BasePage {
    #selector = 'css=#tabs li';

    get tabs() {
        return web.findElements(this.#selector);
    }

    // reads another getter and runs no command itself
    get count() {
        return this.tabs.length;
    }

    // several statements
    get tabNames() {
        const tabs = this.tabs;
        const names = [];
        for (const tab of tabs) {
            names.push(web.getText(tab));
        }
        return names;
    }

    get #first() {
        return web.getText('css=#tabs li:first-child');
    }

    firstTab() {
        return this.#first;
    }

    static get selectedTab() {
        return web.getText('css=#tabs li.selected');
    }

    // runs no command, so it stays an ordinary getter
    get label() {
        return this.name.trim().toUpperCase();
    }

    get broken() {
        const header = web.getText('id=header');
        throw new Error('broken ' + header);
    }

    // waits until the predicate, which may read getters, returns true
    waitFor(predicate) {
        for (let attempt = 0; attempt < 50; attempt++) {
            if (predicate()) {
                return;
            }
            utils.pause(100);
        }
        throw new Error('Timed out');
    }

    selectTab(name) {
        this.waitFor(() => this.tabs.length > 0);
        const tab = this.tabs.find(item => web.getText(item) === name);
        web.click(tab);
    }
}

module.exports = TabsPage;
