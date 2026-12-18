// test-getters.js
// Tests getters (`get x() { ... }`) which run Oxygen commands

const TabsPage = require('./support/getters-page');
const { esmPage } = require('./support/getters-esm-page');

const HTML = `<h1 id="header">Tabs</h1>
<ul id="tabs">
    <li class="selected">Home</li>
    <li>Users</li>
    <li>Settings</li>
</ul>
<script>
    const items = document.querySelectorAll('li');
    items.forEach(li => li.onclick = () => {
        items.forEach(other => other.className = '');
        li.className = 'selected';
    });
</script>`;

web.init();
web.open('data:text/html,' + encodeURIComponent(HTML));

const page = new TabsPage(' main ');

web.transaction('getter returning elements');
assert.equal(page.tabs.length, 3);
assert.equal(web.getText(page.tabs[1]), 'Users');
assert.equal(`${page.tabs.length} tabs`, '3 tabs');
log.info('getter returning elements: PASS');

web.transaction('getters using other getters');
assert.equal(page.count, 3);
assert.equal(page.tabNames.join(), 'Home,Users,Settings');
log.info('getters using other getters: PASS');

web.transaction('inherited, private, static, ES module and object literal getters');
assert.equal(page.header, 'Tabs');
assert.equal(page.firstTab(), 'Home');
assert.equal(TabsPage.selectedTab, 'Home');
assert.equal(esmPage.header, 'Tabs');
const locators = {
    get heading() {
        return web.getText('id=header');
    }
};
assert.equal(locators.heading, 'Tabs');
assert.equal(page?.header, 'Tabs');
log.info('inherited, private, static, ES module and object literal getters: PASS');

web.transaction('getter in callbacks');
page.selectTab('Settings');
assert.equal(TabsPage.selectedTab, 'Settings');
page.waitFor(() => page.header === 'Tabs');
assert.equal(page.tabNames.filter(name => name.startsWith('S')).join(), 'Settings');
log.info('getter in callbacks: PASS');

web.transaction('getter without commands');
assert.equal(page.label, 'MAIN');
log.info('getter without commands: PASS');

// (a failed Oxygen command fails the case even when caught, so a plain error is thrown here)
web.transaction('error in a getter');
let message;
try {
    log.info(page.broken);
}
catch (e) {
    message = e.message;
}
assert.equal(message, 'broken Tabs');
log.info('error in a getter: PASS');

web.dispose();
