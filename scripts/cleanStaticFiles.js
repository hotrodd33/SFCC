const fs = require('fs');
const path = require('path');

const cartridgesDir = path.resolve(process.cwd(), 'cartridges');
const foldersToDelete = ['js', 'css'];

function deleteFolderRecursive(folderPath) {
    if (fs.existsSync(folderPath)) {
        fs.readdirSync(folderPath).forEach((file) => {
            const currentPath = path.join(folderPath, file);
            if (fs.lstatSync(currentPath).isDirectory()) {
                deleteFolderRecursive(currentPath);
            } else {
                fs.unlinkSync(currentPath);
            }
        });
        fs.rmdirSync(folderPath);
        // eslint-disable-next-line no-console
        console.log(`Deleted: ${folderPath}`);
    }
}

function cleanStaticFolders() {
    fs.readdirSync(cartridgesDir).forEach((cartridge) => {
        if (cartridge.startsWith('app_')) {
            const staticDir = path.join(cartridgesDir, cartridge, 'cartridge', 'static', 'default');
            if (fs.existsSync(staticDir)) {
                foldersToDelete.forEach((folder) => {
                    const folderPath = path.join(staticDir, folder);
                    deleteFolderRecursive(folderPath);
                });
            }
        }
    });
}

cleanStaticFolders(cartridgesDir);
