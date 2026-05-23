export type FeatureScriptArguments = {
    featureHelpers: typeof FEATURE_HELPERS;
    /**
     * directory of current features
     */
    featuresDir: string;
    /**
     * persist secrets to instance
     */
    saveSecrets: boolean;
    instanceState: InstanceFeatureState;
};
export type DeployFeatureOptions = {
    /**
     * directory of current features
     */
    featuresDir: string;
    vars: object;
    /**
     * persist secrets to instance
     */
    saveSecrets: boolean;
};
/**
 * These are question objects from the inquirer module. We're only interested in the name
 */
export type Question = {
    name: string;
};
export type Feature = {
    featureName: string;
    requires: string[];
    defaultVars: object;
    secretVars: string[];
    questions: Function | Question[];
    excludeMigrations: string[];
    excludeCartridges: string[];
    remove: Function;
    finish: Function;
    path: string;
};
export type FeatureState = {
    featureName: string;
    vars: object;
    creationDate: Date;
    lastModified: Date;
};
export type FeaturesClientState = {
    version: number;
};
export type InstanceFeatureState = {
    b2cToolsFeaturesVersion: number;
    b2cToolsFeaturesBootstrappedClientIDs: {
        [x: string]: FeaturesClientState;
    };
    features: FeatureState[];
};
/**
 * Get the current state of features
 *
 * @param {Environment} env
 * @returns {Promise<InstanceFeatureState|null>}  returns null if instance feature state is blocked
 */
export function getInstanceFeatureState(env: Environment): Promise<InstanceFeatureState | null>;
/**
 * Boostrap feature functionality (access and custom object)
 * or update to latest
 *
 * @param {Environment} env
 * @returns {Promise<void>}
 */
export function boostrapFeatures(env: Environment): Promise<void>;
/**
 *
 * @param dir
 * @returns {Promise<Feature[]>}
 */
export function collectFeatures(dir: any): Promise<Feature[]>;
/**
 * @typedef {object} FeatureScriptArguments
 * @property {typeof FEATURE_HELPERS} featureHelpers
 * @property {string} featuresDir directory of current features
 * @property {boolean} saveSecrets persist secrets to instance
 * @property {InstanceFeatureState} instanceState
 */
/**
 * @typedef {object} DeployFeatureOptions
 * @property {string} featuresDir directory of current features
 * @property {object} vars
 * @property {boolean} saveSecrets persist secrets to instance
 *
 */
/**
 *
 * @param {Environment} env
 * @param {string} featureName
 * @param {Partial<DeployFeatureOptions>} options
 * @returns {Promise<void>}
 */
export function deployFeature(env: Environment, featureName: string, { featuresDir, vars, saveSecrets }?: Partial<DeployFeatureOptions>): Promise<void>;
/**
 * Remove a feature
 *
 * @param {Environment} env
 * @param {string} featureName
 * @param {object} options
 * @param {string} options.featuresDir
 * @param {object} [options.vars]
 * @returns {Promise<void>}
 */
export function removeFeature(env: Environment, featureName: string, { featuresDir, vars }: {
    featuresDir: string;
    vars?: object;
}): Promise<void>;
/**
 * Updates feature state on instance
 *
 * @param {Environment} env
 * @param {string} featureName
 * @param {object} vars
 * @param {string[]} secretVars
 * @param {boolean} saveSecrets
 * @returns {Promise<void>}
 */
export function updateFeatureState(env: Environment, featureName: string, vars: object, secretVars: string[], saveSecrets: boolean): Promise<void>;
/**
 * These are question objects from the inquirer module. We're only interested in the name
 *
 * @typedef {Object} Question
 * @property {string} name
 */
/**
 * @typedef {Object} Feature
 * @property {string} featureName
 * @property {string[]} requires
 * @property {object} defaultVars
 * @property {string[]} secretVars
 * @property {function|Question[]} questions
 * @property {string[]} excludeMigrations
 * @property {string[]} excludeCartridges
 * @property {function} remove
 * @property {function} finish
 * @property {string} path
 */
/**
 * @typedef {Object} FeatureState
 * @property {string} featureName
 * @property {object} vars
 * @property {Date} creationDate
 * @property {Date} lastModified
 */
/**
 * @typedef {Object} FeaturesClientState
 * @property {number} version
 */
/**
 * @typedef {Object} InstanceFeatureState
 * @property {number} b2cToolsFeaturesVersion
 * @property {Object.<string, FeaturesClientState>} b2cToolsFeaturesBootstrappedClientIDs
 * @property {FeatureState[]} features
 */
export const B2C_TOOLS_FEATURES_VERSION: 3;
declare namespace FEATURE_HELPERS {
    export { deployFeature };
    export { removeFeature };
    export { updateFeatureState };
    export { collectFeatures };
}
import Environment = require("./environment");
export {};
//# sourceMappingURL=features.d.ts.map