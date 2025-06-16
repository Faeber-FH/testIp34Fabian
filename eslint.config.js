// @ts-check
const eslint = require("@eslint/js");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");
const jasmine = require("eslint-plugin-jasmine");
const globals = require("globals");

const numericRuleLevels = { 2: 'error', 1: 'warn' };

/** @type {import('eslint').Linter.RulesRecord} */
const jasmineRules = Object.fromEntries(
  Object.entries(jasmine.configs.recommended.rules).map(([ruleId, value]) => {
    if (typeof value === 'number') {
      return [ruleId, numericRuleLevels[value] ?? 'off'];
    }
    return [ruleId, value];
  })
);

module.exports = tseslint.config(
  {
    files: ["**/*.ts"],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...tseslint.configs.stylistic,
      ...angular.configs.tsRecommended,
    ],
    languageOptions: {
      parserOptions: {
        project: true,
        tsconfigRootDir: __dirname,
      },
    },
    processor: angular.processInlineTemplates,
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        {
          type: "attribute",
          prefix: "app",
          style: "camelCase",
        },
      ],
      "@angular-eslint/component-selector": [
        "error",
        {
          type: "element",
          prefix: "app",
          style: "kebab-case",
        },
      ],
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      ...angular.configs.templateRecommended,
      ...angular.configs.templateAccessibility,
    ],
    rules: {},
  },
  {
    files: ["**/*.spec.ts"],
    extends: [
        ...tseslint.configs.recommended,
    ],
    plugins: {
      jasmine,
    },
    languageOptions: {
      parserOptions: {
        project: "tsconfig.spec.json",
      },
      globals: {
        ...globals.jasmine,
      },
    },
    rules: jasmineRules,
  }
);
