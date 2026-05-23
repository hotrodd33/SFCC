export type CartridgeMapping = {
    /**
     * - cartridge name
     */
    dest: string;
    /**
     * - directory
     */
    src: string;
};
/**
 * Syncs the given cartridge mapping (src:dest) to the environments code version
 *
 * @param {Environment} env
 * @param {CartridgeMapping[]} cartridges
 * @param {boolean} reload
 * @param {object} options
 * @param {boolean} [options.cleanCartridges]
 * @return {Promise<void>}
 */
export function syncCartridges(env: Environment, cartridges: CartridgeMapping[], reload?: boolean, options?: {
    cleanCartridges?: boolean;
}): Promise<void>;
/**
 * Reloads (or activates) the environments code version
 *
 * @param {Environment} env
 * @return {Promise<void>}
 */
export function reloadCodeVersion(env: Environment): Promise<void>;
/**
 * @typedef {Object} CartridgeMapping
 * @property {string} dest - cartridge name
 * @property {string} src - directory
 */
/**
 * Find Cartridges recursively in the working directory
 *
 * @param {string} [directory] - directory search for cartridges
 * @return {CartridgeMapping[]}
 */
export function findCartridges(directory?: string): CartridgeMapping[];
/**
 * Downloads the code version as a zipped archive
 *
 * @param {Environment} env
 * @return {Promise<Buffer>}
 */
export function downloadCodeVersion(env: Environment): Promise<Buffer>;
import Environment = require("./environment");
//# sourceMappingURL=code.d.ts.map