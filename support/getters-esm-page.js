// Getters in a file with ES module syntax
export class EsmPage {
    get header() {
        return web.getText('id=header');
    }
}

export const esmPage = new EsmPage();
