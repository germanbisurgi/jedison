function clone(thing) {
  if (thing === null || typeof thing !== "object") {
    return thing;
  }
  if (Array.isArray(thing)) {
    const len = thing.length;
    const arr = new Array(len);
    for (let i = 0; i < len; i++) {
      const item = thing[i];
      arr[i] = item === null || typeof item !== "object" ? item : clone(item);
    }
    return arr;
  }
  const keys = Object.keys(thing);
  const obj = {};
  for (let i = 0, len = keys.length; i < len; i++) {
    const key = keys[i];
    const val = thing[key];
    const cloned = val === null || typeof val !== "object" ? val : clone(val);
    if (key === "__proto__") {
      Object.defineProperty(obj, key, { value: cloned, writable: true, enumerable: true, configurable: true });
    } else {
      obj[key] = cloned;
    }
  }
  return obj;
}
const compiledPatterns = /* @__PURE__ */ new Map();
function compilePattern(pattern2) {
  if (!compiledPatterns.has(pattern2)) {
    let regexp;
    try {
      regexp = new RegExp(pattern2, "u");
    } catch (error) {
      regexp = new RegExp(pattern2);
    }
    compiledPatterns.set(pattern2, regexp);
  }
  return compiledPatterns.get(pattern2);
}
function escapeHtml(text) {
  return String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function replaceAll(str, find, replace) {
  return str.replace(new RegExp(escapeRegExp(find), "g"), replace);
}
function pathToAttribute(path) {
  return replaceAll(replaceAll(path, "#", "root"), "/", "-").replace(/[^a-zA-Z0-9_-]/g, "");
}
function hasOwn(obj, prop) {
  return Object.prototype.hasOwnProperty.call(obj, prop);
}
function sortObject(obj) {
  return Object.keys(obj).sort().reduce((result, key) => {
    result[key] = obj[key];
    return result;
  }, {});
}
function equal(a, b) {
  if (a === b) return true;
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return false;
  }
  const aIsArray = Array.isArray(a);
  const bIsArray = Array.isArray(b);
  if (aIsArray !== bIsArray) return false;
  if (aIsArray) {
    const len = a.length;
    if (len !== b.length) return false;
    for (let i = 0; i < len; i++) {
      if (!equal(a[i], b[i])) return false;
    }
    return true;
  }
  const keysA = Object.keys(a);
  const keysB = Object.keys(b);
  if (keysA.length !== keysB.length) return false;
  for (let i = 0, len = keysA.length; i < len; i++) {
    const key = keysA[i];
    if (!Object.prototype.hasOwnProperty.call(b, key)) return false;
    if (!equal(a[key], b[key])) return false;
  }
  return true;
}
function different(a, b) {
  return !equal(a, b);
}
function isNull(value) {
  return value === null;
}
function isSet(value) {
  return typeof value !== "undefined";
}
function notSet(value) {
  return typeof value === "undefined";
}
function isNumber(value) {
  return typeof value === "number";
}
function isInteger(value) {
  return isNumber(value) && value === Math.floor(value);
}
function isString(value) {
  return typeof value === "string";
}
function isBoolean(value) {
  return typeof value === "boolean";
}
function isArray(value) {
  return Array.isArray(value);
}
function isObject$1(value) {
  return !isNull(value) && !isArray(value) && typeof value === "object";
}
function getType(value) {
  let type2 = "any";
  if (isNumber(value)) {
    type2 = isInteger(value) ? "integer" : "number";
  } else if (isString(value)) {
    type2 = "string";
  } else if (isBoolean(value)) {
    type2 = "boolean";
  } else if (isArray(value)) {
    type2 = "array";
  } else if (isNull(value)) {
    type2 = "null";
  } else if (isObject$1(value)) {
    type2 = "object";
  }
  return type2;
}
const DEFAULT_ATTRIBUTE_ALLOWLIST = [
  "id",
  "class",
  "title",
  "name",
  "value",
  "disabled",
  "always-enabled",
  "always-disabled"
];
const DEFAULT_ATTRIBUTE_ALLOWED_PREFIXES = ["aria-", "data-"];
function filterAttributes(attributes, options = {}) {
  const {
    allowlist = DEFAULT_ATTRIBUTE_ALLOWLIST,
    allowedPrefixes = DEFAULT_ATTRIBUTE_ALLOWED_PREFIXES
  } = options;
  const result = {};
  if (!isObject$1(attributes)) {
    return result;
  }
  const allowed = new Set(allowlist.map((name) => name.toLowerCase()));
  for (const [key, value] of Object.entries(attributes)) {
    const normalizedKey = key.trim().toLowerCase();
    const isAllowed = allowed.has(normalizedKey) || allowedPrefixes.some((prefix) => normalizedKey.startsWith(prefix));
    if (isAllowed) {
      result[key] = value;
    }
  }
  return result;
}
const UNSAFE_KEYS = /* @__PURE__ */ new Set(["__proto__", "constructor", "prototype"]);
function mergeDeep(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();
  if (isObject$1(target) && isObject$1(source)) {
    Object.keys(source).forEach((key) => {
      if (UNSAFE_KEYS.has(key)) return;
      if (isObject$1(source[key])) {
        if (!target[key]) {
          Object.assign(target, {
            [key]: {}
          });
        }
        mergeDeep(target[key], source[key]);
      } else {
        Object.assign(target, {
          [key]: source[key]
        });
      }
    });
  }
  return mergeDeep(target, ...sources);
}
function combineDeep(target, ...sources) {
  if (!sources.length) return target;
  const source = sources.shift();
  if (Array.isArray(target) && Array.isArray(source)) {
    target.push(...source);
  } else if (isObject$1(target) && isObject$1(source)) {
    Object.keys(source).forEach((key) => {
      if (UNSAFE_KEYS.has(key)) return;
      if (isObject$1(source[key])) {
        if (!isObject$1(target[key])) {
          Object.assign(target, {
            [key]: {}
          });
        }
        combineDeep(target[key], source[key]);
      } else if (Array.isArray(source[key])) {
        if (!Array.isArray(target[key])) {
          target[key] = [];
        }
        target[key].push(...source[key]);
      } else {
        Object.assign(target, {
          [key]: source[key]
        });
      }
    });
  }
  return combineDeep(target, ...sources);
}
const overwriteExistingProperties = (obj1, obj2) => {
  Object.keys(obj2).forEach((key) => {
    if (key in obj1) {
      if (isSet(obj1[key]) && isSet(obj2[key]) && (isObject$1(obj1[key]) && isObject$1(obj2[key]) || isArray(obj1[key]) && isArray(obj2[key]) || isString(obj1[key]) && isString(obj2[key]) || isNumber(obj1[key]) && isNumber(obj2[key]) || isBoolean(obj1[key]) && isBoolean(obj2[key]) || isNull(obj1[key]) && isNull(obj2[key]))) {
        if (isObject$1(obj1[key]) && isObject$1(obj2[key])) {
          overwriteExistingProperties(obj1[key], obj2[key]);
        } else {
          obj1[key] = obj2[key];
        }
      }
    }
  });
  return obj1;
};
function getValueByJSONPath(data, path) {
  const keys = path.split(".");
  let value = data;
  for (const key of keys) {
    if (Array.isArray(value) && /^\d+$/.test(key)) {
      const index2 = parseInt(key);
      if (index2 >= 0 && index2 < value.length) {
        value = value[index2];
      } else {
        return void 0;
      }
    } else if (hasOwn(value, key)) {
      value = value[key];
    } else {
      return void 0;
    }
  }
  return value;
}
function compileTemplate(template, data) {
  return template.replace(/{{(.*?)}}/g, (_, inner) => {
    inner = inner.trim();
    const pipeIdx = inner.indexOf("||");
    let path, fallback;
    if (pipeIdx !== -1) {
      path = inner.slice(0, pipeIdx).trim();
      const raw = inner.slice(pipeIdx + 2).trim();
      fallback = raw.replace(/^['"]|['"]$/g, "");
    } else {
      path = inner;
      fallback = "";
    }
    const value = getValueByJSONPath(data, path);
    return value !== void 0 && value !== null ? value : fallback;
  });
}
function clamp(number, min, max) {
  return Math.max(min, Math.min(number, max));
}
function removeDuplicatesFromArray(arr) {
  const uniqueObjects = [];
  const uniqueValues = /* @__PURE__ */ new Set();
  for (const obj of arr) {
    const objString = JSON.stringify(obj);
    if (!uniqueValues.has(objString)) {
      uniqueValues.add(objString);
      uniqueObjects.push(obj);
    }
  }
  return uniqueObjects;
}
function resolveInstancePath(currentPath, sourcePath) {
  if (sourcePath.startsWith("#")) return sourcePath;
  const parts = currentPath.split("/");
  parts.pop();
  for (const part of sourcePath.split("/")) {
    if (part === "..") {
      if (parts.length > 1) parts.pop();
    } else if (part !== "." && part !== "") {
      parts.push(part);
    }
  }
  return parts.join("/");
}
function generateRandomID(maxLength2) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let randomID = "";
  for (let i = 0; i < maxLength2; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    randomID += chars[randomIndex];
  }
  return randomID;
}
const Utils = {
  clone,
  escapeRegExp,
  replaceAll,
  pathToAttribute,
  hasOwn,
  sortObject,
  equal,
  different,
  isNull,
  isSet,
  notSet,
  isNumber,
  isInteger,
  isString,
  isBoolean,
  isArray,
  isObject: isObject$1,
  getType,
  mergeDeep,
  combineDeep,
  overwriteExistingProperties,
  getValueByJSONPath,
  compileTemplate,
  clamp,
  removeDuplicatesFromArray,
  generateRandomID
};
const OPTION_ALIASES = {
  enforceEnumDefault: "enforceEnum"
};
function resolveAlias(name) {
  return OPTION_ALIASES[name] ?? name;
}
function getAliasesFor(canonicalName) {
  return Object.keys(OPTION_ALIASES).filter((old) => OPTION_ALIASES[old] === canonicalName);
}
function getSchemaX(schema, keyword) {
  const key = "x-" + keyword;
  return schema[key];
}
function getSchemaSchema(schema) {
  return isString(schema.$schema) ? clone(schema.$schema) : void 0;
}
function getSchemaAdditionalProperties(schema) {
  return isObject$1(schema.additionalProperties) || isBoolean(schema.additionalProperties) ? clone(schema.additionalProperties) : void 0;
}
function getSchemaPropertyNames(schema) {
  return isObject$1(schema.propertyNames) || isBoolean(schema.propertyNames) ? clone(schema.propertyNames) : void 0;
}
function getSchemaAllOf(schema) {
  return isArray(schema.allOf) ? clone(schema.allOf) : void 0;
}
function getSchemaAnyOf(schema) {
  return isArray(schema.anyOf) ? clone(schema.anyOf) : void 0;
}
function getSchemaConst(schema) {
  return clone(schema.const);
}
function getSchemaContains(schema) {
  return isObject$1(schema.contains) || isBoolean(schema.contains) ? clone(schema.contains) : void 0;
}
function getSchemaDefault(schema) {
  return clone(schema.default);
}
function getSchemaDeprecated(schema) {
  return isBoolean(schema.deprecated) ? clone(schema.deprecated) : void 0;
}
function getSchemaDependentRequired(schema) {
  return isObject$1(schema.dependentRequired) ? clone(schema.dependentRequired) : void 0;
}
function getSchemaDependentSchemas(schema) {
  return isObject$1(schema.dependentSchemas) ? clone(schema.dependentSchemas) : void 0;
}
function getSchemaSummary(schema) {
  const summary = getSchemaXOption(schema, "summary");
  return isString(summary) ? clone(summary) : void 0;
}
function getSchemaDescription(schema) {
  const summary = getSchemaSummary(schema);
  if (summary !== void 0) {
    return summary;
  }
  return isString(schema.description) ? clone(schema.description) : void 0;
}
function getSchemaElse(schema) {
  return isObject$1(schema.else) || isBoolean(schema.else) ? clone(schema.else) : void 0;
}
function getSchemaEnum(schema) {
  if (isArray(schema.enum) && schema.enum.length > 0) {
    return clone(schema.enum);
  }
  return void 0;
}
function getSchemaExclusiveMaximum(schema) {
  return isNumber(schema.exclusiveMaximum) ? clone(schema.exclusiveMaximum) : void 0;
}
function getSchemaExclusiveMinimum(schema) {
  return isNumber(schema.exclusiveMinimum) ? schema.exclusiveMinimum : void 0;
}
function getSchemaFormat(schema) {
  return isString(schema.format) ? clone(schema.format) : void 0;
}
function getSchemaIf(schema) {
  if (isObject$1(schema.if)) {
    return clone(schema.if);
  }
  if (isBoolean(schema.if)) {
    return clone(schema.if);
  }
  return void 0;
}
function getSchemaItems(schema) {
  return isObject$1(schema.items) || isBoolean(schema.items) ? clone(schema.items) : void 0;
}
function getSchemaMaximum(schema) {
  return isNumber(schema.maximum) ? clone(schema.maximum) : void 0;
}
function getSchemaMaxContains(schema) {
  if (isInteger(schema.maxContains) && schema.maxContains >= 0) {
    return clone(schema.maxContains);
  }
  return void 0;
}
function getSchemaMaxItems(schema) {
  if (isInteger(schema.maxItems) && schema.maxItems >= 0) {
    return clone(schema.maxItems);
  }
  return void 0;
}
function getSchemaMaxLength(schema) {
  if (isInteger(schema.maxLength) && schema.maxLength >= 0) {
    return clone(schema.maxLength);
  }
  return void 0;
}
function getSchemaMaxProperties(schema) {
  if (isInteger(schema.maxProperties)) {
    return clone(schema.maxProperties);
  }
  return void 0;
}
function getSchemaMinimum(schema) {
  return isNumber(schema.minimum) ? clone(schema.minimum) : void 0;
}
function getSchemaMinContains(schema) {
  if (isInteger(schema.minContains) && schema.minContains >= 0) {
    return clone(schema.minContains);
  }
  return void 0;
}
function getSchemaMinItems(schema) {
  if (isInteger(schema.minItems) && schema.minItems >= 0) {
    return clone(schema.minItems);
  }
  return void 0;
}
function getSchemaMinLength(schema) {
  if (isInteger(schema.minLength) && schema.minLength >= 0) {
    return clone(schema.minLength);
  }
  return void 0;
}
function getSchemaMinProperties(schema) {
  if (isInteger(schema.minProperties) && schema.minProperties >= 0) {
    return clone(schema.minProperties);
  }
  return void 0;
}
function getSchemaMultipleOf(schema) {
  if (isNumber(schema.multipleOf) && schema.multipleOf >= 0) {
    return clone(schema.multipleOf);
  }
  return void 0;
}
function getSchemaNot(schema) {
  return isObject$1(schema.not) || isBoolean(schema.not) ? clone(schema.not) : void 0;
}
function getSchemaXOption(schema, option) {
  const xOption = "x-" + option;
  if (isSet(schema[xOption])) {
    return schema[xOption];
  }
  if (schema["x-options"] && isSet(schema["x-options"][option])) {
    return schema["x-options"][option];
  }
  if (option === "switcherInput" && schema["x-embedSwitcher"] === true) {
    console.warn(`Jedison: schema option "x-embedSwitcher" is deprecated. Use "x-switcherInput: 'select-inline'" instead.`);
    return "select-inline";
  }
  for (const alias of getAliasesFor(option)) {
    const xAlias = "x-" + alias;
    if (isSet(schema[xAlias])) {
      console.warn(`Jedison: schema option "${xAlias}" is deprecated. Use "${xOption}" instead.`);
      return schema[xAlias];
    }
    if (schema["x-options"] && isSet(schema["x-options"][alias])) {
      console.warn(`Jedison: schema x-options.${alias} is deprecated. Use x-options.${option} instead.`);
      return schema["x-options"][alias];
    }
  }
  return void 0;
}
function getSchemaPattern(schema) {
  return isString(schema.pattern) ? clone(schema.pattern) : void 0;
}
function getSchemaPatternProperties(schema) {
  return isObject$1(schema.patternProperties) ? clone(schema.patternProperties) : void 0;
}
function getSchemaPrefixItems(schema) {
  return isArray(schema.prefixItems) ? clone(schema.prefixItems) : void 0;
}
function getSchemaProperties(schema) {
  return isObject$1(schema.properties) ? clone(schema.properties) : void 0;
}
function getSchemaReadOnly(schema) {
  return isBoolean(schema.readOnly) ? clone(schema.readOnly) : void 0;
}
function getSchemaRequired(schema) {
  return isArray(schema.required) ? [...new Set(schema.required)] : void 0;
}
function getSchemaThen(schema) {
  return isObject$1(schema.then) || isBoolean(schema.then) ? clone(schema.then) : void 0;
}
function getSchemaTitle(schema) {
  return isString(schema.title) ? clone(schema.title) : void 0;
}
function getSchemaType(schema) {
  if (isString(schema.type) || isArray(schema.type)) {
    return clone(schema.type);
  }
  return void 0;
}
function getSchemaOneOf(schema) {
  return isArray(schema.oneOf) ? clone(schema.oneOf) : void 0;
}
function getSchemaUnevaluatedItems(schema) {
  return isObject$1(schema.unevaluatedItems) || isBoolean(schema.unevaluatedItems) ? clone(schema.unevaluatedItems) : void 0;
}
function getSchemaUnevaluatedProperties(schema) {
  return isObject$1(schema.unevaluatedProperties) || isBoolean(schema.unevaluatedProperties) ? clone(schema.unevaluatedProperties) : void 0;
}
function getSchemaUniqueItems(schema) {
  return isBoolean(schema.uniqueItems) ? clone(schema.uniqueItems) : void 0;
}
const Schema = {
  getSchemaX,
  getSchemaSchema,
  getSchemaAdditionalProperties,
  getSchemaPropertyNames,
  getSchemaAllOf,
  getSchemaAnyOf,
  getSchemaConst,
  getSchemaContains,
  getSchemaDefault,
  getSchemaDependentRequired,
  getSchemaDependentSchemas,
  getSchemaDescription,
  getSchemaElse,
  getSchemaEnum,
  getSchemaExclusiveMaximum,
  getSchemaExclusiveMinimum,
  getSchemaFormat,
  getSchemaIf,
  getSchemaItems,
  getSchemaMaximum,
  getSchemaMaxContains,
  getSchemaMaxItems,
  getSchemaMaxLength,
  getSchemaMaxProperties,
  getSchemaMinimum,
  getSchemaMinContains,
  getSchemaMinItems,
  getSchemaMinLength,
  getSchemaMinProperties,
  getSchemaMultipleOf,
  getSchemaNot,
  getSchemaXOption,
  getSchemaPattern,
  getSchemaPatternProperties,
  getSchemaPrefixItems,
  getSchemaProperties,
  getSchemaReadOnly,
  getSchemaRequired,
  getSchemaThen,
  getSchemaSummary,
  getSchemaTitle,
  getSchemaType,
  getSchemaOneOf,
  getSchemaUnevaluatedItems,
  getSchemaUnevaluatedProperties,
  getSchemaUniqueItems
};
class SchemaGenerator {
  static inferType(value) {
    if (Array.isArray(value)) return "array";
    if (value === null) return "null";
    return typeof value;
  }
  static generate(obj) {
    if (typeof obj !== "object" || obj === null) {
      return { type: this.inferType(obj) };
    }
    if (Array.isArray(obj)) {
      const itemSchemas = obj.map((item) => this.generate(item));
      return {
        type: "array",
        items: itemSchemas.length ? itemSchemas[0] : {}
      };
    }
    const properties2 = {};
    for (const key in obj) {
      properties2[key] = this.generate(obj[key]);
    }
    return {
      type: "object",
      properties: properties2
    };
  }
}
const SCHEMA_KEYWORDS = [
  "additionalProperties",
  "additionalItems",
  "items",
  "prefixItems",
  "contains",
  "not",
  "if",
  "then",
  "else",
  "propertyNames",
  "unevaluatedItems",
  "unevaluatedProperties",
  "contentSchema",
  "allOf",
  "anyOf",
  "oneOf",
  "properties",
  "$defs",
  "definitions",
  "patternProperties",
  "dependentSchemas",
  "dependencies"
];
const SCHEMA_MAPS = ["properties", "$defs", "definitions", "patternProperties", "dependentSchemas", "dependencies"];
const DRAFTS = {
  "json-schema.org/draft-04/schema": 4,
  "json-schema.org/draft-06/schema": 6,
  "json-schema.org/draft-07/schema": 7,
  "json-schema.org/draft/2019-09/schema": 2019,
  "json-schema.org/draft/2020-12/schema": 2020
};
function getDraft(schema) {
  if (!isObject$1(schema) || !isString(schema.$schema)) {
    return 2020;
  }
  return DRAFTS[schema.$schema.replace(/^https?:\/\//, "").replace(/#$/, "")] ?? 2020;
}
function normalizeNode(node, draft) {
  if (draft === 4 && isString(node.id) && !hasOwn(node, "$id")) {
    node.$id = node.id;
    delete node.id;
  }
  if (draft <= 7 && isString(node.$id) && node.$id.startsWith("#")) {
    node.$anchor = node.$id.slice(1);
    delete node.$id;
  }
  if (node.$ref === "") {
    node.$ref = "#";
  }
  if (isString(node.$ref) && node.$ref.includes("#")) {
    const hashIndex = node.$ref.indexOf("#");
    const fragment = node.$ref.slice(hashIndex).replace(/\/items\/([0-9]+)(?=\/|$)/g, "/prefixItems/$1");
    node.$ref = node.$ref.slice(0, hashIndex) + fragment;
  }
  if (draft === 4) {
    [["exclusiveMinimum", "minimum"], ["exclusiveMaximum", "maximum"]].forEach(([exclusive, limit]) => {
      if (isBoolean(node[exclusive])) {
        if (node[exclusive] && hasOwn(node, limit)) {
          node[exclusive] = node[limit];
          delete node[limit];
        } else {
          delete node[exclusive];
        }
      }
    });
  }
  if (isArray(node.items)) {
    node.prefixItems = node.items;
    if (hasOwn(node, "additionalItems")) {
      node.items = node.additionalItems;
    } else {
      delete node.items;
    }
  }
  delete node.additionalItems;
  if (isObject$1(node.dependencies)) {
    Object.entries(node.dependencies).forEach(([name, dependency]) => {
      const target = isArray(dependency) ? "dependentRequired" : "dependentSchemas";
      node[target] = node[target] ?? {};
      node[target][name] = dependency;
    });
    delete node.dependencies;
  }
}
function walk(node, draft, isMap = false) {
  if (isArray(node)) {
    node.forEach((child) => walk(child, draft));
    return;
  }
  if (!isObject$1(node)) {
    return;
  }
  if (isMap) {
    Object.values(node).forEach((child) => walk(child, draft));
    return;
  }
  normalizeNode(node, draft);
  SCHEMA_KEYWORDS.forEach((keyword) => {
    if (hasOwn(node, keyword)) {
      walk(node[keyword], draft, SCHEMA_MAPS.includes(keyword));
    }
  });
}
function normalizeSchema(schema, draft = getDraft(schema)) {
  walk(schema, draft);
  return schema;
}
function allOf(context) {
  let errors = [];
  const allOf2 = getSchemaAllOf(context.schema);
  if (isSet(allOf2)) {
    const enableSubErrors = getSchemaXOption(context.schema, "subErrors") ?? context.validator.subErrors;
    if (enableSubErrors) {
      const schemaResults = [];
      allOf2.forEach((schema, index2) => {
        const subSchemaErrors = context.validator.getErrors(context.value, schema, context.key, context.path);
        if (subSchemaErrors.length > 0) {
          schemaResults.push({ schemaIndex: index2, errors: subSchemaErrors });
        }
      });
      if (schemaResults.length > 0) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "allOf",
          subErrors: schemaResults
        });
      }
    } else {
      allOf2.forEach((schema) => {
        const subSchemaErrors = context.validator.getErrors(context.value, schema, context.key, context.path);
        subSchemaErrors.forEach((error) => {
          error.path = context.path;
        });
        errors.push(...subSchemaErrors);
      });
      errors = removeDuplicatesFromArray(errors);
    }
  }
  return errors;
}
function minLength(context) {
  const errors = [];
  const minLength2 = getSchemaMinLength(context.schema);
  if (isString(context.value) && isSet(minLength2)) {
    const invalid = [...context.value].length < minLength2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "minLength",
        messages: [
          compileTemplate(context.translator.translate("errorMinLength"), {
            minLength: minLength2
          })
        ]
      });
    }
  }
  return errors;
}
function _const(context) {
  const errors = [];
  const schemaConst = getSchemaConst(context.schema);
  if (isSet(schemaConst)) {
    const valueIsNotEqualConst = different(context.value, schemaConst);
    const invalid = valueIsNotEqualConst;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "const",
        messages: [
          compileTemplate(context.translator.translate("errorConst"), {
            const: JSON.stringify(schemaConst)
          })
        ]
      });
    }
  }
  return errors;
}
function contains(context) {
  const errors = [];
  const contains2 = getSchemaContains(context.schema);
  const minContains = getSchemaMinContains(context.schema);
  const maxContains = getSchemaMaxContains(context.schema);
  if (isArray(context.value) && isSet(contains2)) {
    let counter = 0;
    context.value.forEach((item, index2) => {
      const containsErrors = context.validator.getErrors(item, contains2, index2, context.path + "/" + index2);
      if (containsErrors.length === 0) {
        counter++;
      }
    });
    const containsInvalid = counter === 0;
    if (isSet(minContains)) {
      const minContainsInvalid = counter < minContains;
      if (minContainsInvalid) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "minContains",
          messages: [
            compileTemplate(context.translator.translate("errorMinContains"), {
              counter,
              minContains
            })
          ]
        });
      }
    } else {
      if (containsInvalid) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "contains",
          messages: [context.translator.translate("errorContains")]
        });
      }
    }
    if (isSet(maxContains)) {
      const maxContainsInvalid = counter > maxContains;
      if (maxContainsInvalid) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "maxContains",
          messages: [
            compileTemplate(context.translator.translate("errorMaxContains"), {
              counter,
              maxContains
            })
          ]
        });
      }
    }
  }
  return errors;
}
function anyOf(context) {
  const errors = [];
  const anyOf2 = getSchemaAnyOf(context.schema);
  if (isSet(anyOf2)) {
    const enableSubErrors = getSchemaXOption(context.schema, "subErrors") ?? context.validator.subErrors;
    let valid = false;
    if (enableSubErrors) {
      const schemaResults = [];
      anyOf2.forEach((schema, index2) => {
        const anyOfErrors = context.validator.getErrors(context.value, schema, context.key, context.path);
        if (anyOfErrors.length === 0) {
          valid = true;
        }
        schemaResults.push({ schemaIndex: index2, errors: anyOfErrors });
      });
      if (!valid) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "anyOf",
          messages: [
            context.translator.translate("errorAnyOf")
          ],
          subErrors: schemaResults.filter((r) => r.errors.length > 0)
        });
      }
    } else {
      for (const schema of anyOf2) {
        const anyOfErrors = context.validator.getErrors(context.value, schema, context.key, context.path);
        if (anyOfErrors.length === 0) {
          valid = true;
          break;
        }
      }
      if (!valid) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "anyOf",
          messages: [
            context.translator.translate("errorAnyOf")
          ]
        });
      }
    }
  }
  return errors;
}
function dependentRequired(context) {
  const errors = [];
  const dependentRequired2 = getSchemaDependentRequired(context.schema);
  if (isObject$1(context.value) && isSet(dependentRequired2)) {
    let missingProperties = [];
    Object.keys(dependentRequired2).forEach((key) => {
      if (isSet(context.value[key])) {
        const requiredProperties = dependentRequired2[key];
        if (isArray(requiredProperties)) {
          missingProperties = requiredProperties.filter((property) => {
            return !hasOwn(context.value, property);
          });
        }
      }
    });
    const invalid = missingProperties.length > 0;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "dependentRequired",
        messages: [
          compileTemplate(context.translator.translate("errorDependentRequired"), {
            dependentRequired: missingProperties.join(", ")
          })
        ]
      });
    }
  }
  return errors;
}
function dependentSchemas(context) {
  let errors = [];
  const dependentSchemas2 = getSchemaDependentSchemas(context.schema);
  if (isObject$1(context.value) && isSet(dependentSchemas2)) {
    Object.keys(dependentSchemas2).forEach((key) => {
      if (isSet(context.value[key])) {
        const dependentSchema = dependentSchemas2[key];
        const tmpErrors = context.validator.getErrors(context.value, dependentSchema, context.key, context.path);
        errors = [...errors, ...tmpErrors];
      }
    });
  }
  return errors;
}
function _enum(context) {
  const errors = [];
  const schemaEnum = context.schema.enum;
  if (isArray(schemaEnum)) {
    const invalid = !schemaEnum.some((e) => JSON.stringify(context.value) === JSON.stringify(e));
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "enum",
        messages: [
          compileTemplate(context.translator.translate("errorEnum"), {
            enum: JSON.stringify(schemaEnum)
          })
        ]
      });
    }
  }
  return errors;
}
function exclusiveMaximum(context) {
  const errors = [];
  const exclusiveMaximum2 = getSchemaExclusiveMaximum(context.schema);
  if (isNumber(context.value) && isSet(exclusiveMaximum2)) {
    const invalid = context.value >= exclusiveMaximum2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "exclusiveMaximum",
        messages: [
          compileTemplate(context.translator.translate("errorExclusiveMaximum"), {
            exclusiveMaximum: exclusiveMaximum2
          })
        ]
      });
    }
  }
  return errors;
}
function exclusiveMinimum(context) {
  const errors = [];
  const exclusiveMinimum2 = getSchemaExclusiveMinimum(context.schema);
  if (isNumber(context.value) && isSet(exclusiveMinimum2)) {
    const invalid = context.value <= exclusiveMinimum2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "exclusiveMinimum",
        messages: [
          compileTemplate(context.translator.translate("errorExclusiveMinimum"), {
            exclusiveMinimum: exclusiveMinimum2
          })
        ]
      });
    }
  }
  return errors;
}
const DATE = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;
const TIME = /^([0-9]{2}):([0-9]{2}):([0-9]{2})(?:\.[0-9]+)?(?:(z)|([+-])([0-9]{2}):([0-9]{2}))$/i;
function isLeapYear(year) {
  return year % 4 === 0 && year % 100 !== 0 || year % 400 === 0;
}
function isDate(value) {
  const match = DATE.exec(value);
  if (!match) {
    return false;
  }
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const daysInMonth = [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth[month - 1];
}
function isTime(value) {
  const match = TIME.exec(value);
  if (!match) {
    return false;
  }
  const [hour, minute, second] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const offsetHour = match[6] === void 0 ? 0 : Number(match[6]);
  const offsetMinute = match[7] === void 0 ? 0 : Number(match[7]);
  if (hour > 23 || minute > 59 || second > 60 || offsetHour > 23 || offsetMinute > 59) {
    return false;
  }
  if (second === 60) {
    const sign = match[5] === "-" ? -1 : 1;
    const utcMinutes = (hour * 60 + minute - sign * (offsetHour * 60 + offsetMinute) + 2880) % 1440;
    return utcMinutes === 1439;
  }
  return true;
}
function isDateTime(value) {
  const parts = value.split(/t/i);
  return parts.length === 2 && isDate(parts[0]) && isTime(parts[1]);
}
function isDuration(value) {
  const week = /^P[0-9]+W$/.test(value);
  const full = /^P(?:[0-9]+Y)?(?:[0-9]+M)?(?:[0-9]+D)?(?:T(?:[0-9]+H)?(?:[0-9]+M)?(?:[0-9]+S)?)?$/.test(value);
  return week || full && value !== "P" && !value.endsWith("T");
}
function isIpv4(value) {
  const parts = value.split(".");
  return parts.length === 4 && parts.every((part) => /^(0|[1-9][0-9]{0,2})$/.test(part) && Number(part) <= 255);
}
function isIpv6(value) {
  let address = value;
  let groupsNeeded = 8;
  const lastColon = address.lastIndexOf(":");
  const tail = address.slice(lastColon + 1);
  if (tail.includes(".")) {
    if (!isIpv4(tail)) {
      return false;
    }
    address = address.slice(0, lastColon + 1) + "0:0";
  }
  const halves = address.split("::");
  if (halves.length > 2) {
    return false;
  }
  const toGroups = (half) => half === "" ? [] : half.split(":");
  const groups = halves.flatMap(toGroups);
  if (!groups.every((group) => /^[0-9a-fA-F]{1,4}$/.test(group))) {
    return false;
  }
  if (halves.length === 2) {
    groupsNeeded = 7;
    return groups.length <= groupsNeeded;
  }
  return groups.length === groupsNeeded;
}
function isHostname(value) {
  if (value.length === 0 || value.length > 253) {
    return false;
  }
  return value.split(".").every((label) => {
    const validChars = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/.test(label);
    const reservedHyphens = label.slice(2, 4) === "--" && !/^xn--/i.test(label);
    return validChars && !reservedHyphens;
  });
}
const URI_CHARS = /^(?:[A-Za-z0-9\-._~:/?#[\]@!$&'()*+,;=]|%[0-9A-Fa-f]{2})*$/;
function hasValidAuthority(rest) {
  if (!rest.startsWith("//")) {
    return true;
  }
  const authority = rest.slice(2).split(/[/?#]/)[0];
  const host = authority.slice(authority.lastIndexOf("@") + 1);
  const userinfo = authority.slice(0, Math.max(authority.lastIndexOf("@"), 0));
  if (/[[\]@]/.test(userinfo)) {
    return false;
  }
  const bracket = /^\[([^\]]*)\](?::[0-9]*)?$/.exec(host);
  if (bracket) {
    return isIpv6(bracket[1]) || /^v[0-9a-fA-F]+\.[A-Za-z0-9\-._~!$&'()*+,;=:]+$/.test(bracket[1]);
  }
  return /^[^:[\]]*(?::[0-9]*)?$/.test(host);
}
function isUri(value) {
  const match = /^([A-Za-z][A-Za-z0-9+.-]*):(.*)$/s.exec(value);
  if (!match) {
    return false;
  }
  const rest = match[2];
  const fragmentIndex = rest.indexOf("#");
  if (fragmentIndex !== -1 && rest.indexOf("#", fragmentIndex + 1) !== -1) {
    return false;
  }
  return URI_CHARS.test(value) && hasValidAuthority(rest) && !/[[\]]/.test(rest.replace(/^\/\/[^/?#]*/, ""));
}
function isUriReference(value) {
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(value)) {
    return isUri(value);
  }
  if (/^[^/?#]*:/.test(value)) {
    return false;
  }
  return isUri("x:" + (value.startsWith("//") ? value : value.replace(/^/, "")));
}
function isUriTemplate(value) {
  return /^(?:[^{}\s]|\{[^{}\s]*\})*$/.test(value);
}
function isJsonPointer(value) {
  return /^(?:\/(?:[^~/]|~[01])*)*$/.test(value);
}
function isRelativeJsonPointer(value) {
  return /^(?:0|[1-9][0-9]*)(?:#|(?:\/(?:[^~/]|~[01])*)*)$/.test(value);
}
function isRegex(value) {
  try {
    new RegExp(value, "u");
    return true;
  } catch (error) {
    return false;
  }
}
const formatChecks = {
  date: isDate,
  time: isTime,
  "date-time": isDateTime,
  duration: isDuration,
  ipv4: isIpv4,
  ipv6: isIpv6,
  hostname: isHostname,
  uri: isUri,
  "uri-reference": isUriReference,
  "uri-template": isUriTemplate,
  "json-pointer": isJsonPointer,
  "relative-json-pointer": isRelativeJsonPointer,
  regex: isRegex
};
function isValidUrl(value) {
  if (/\s/.test(value)) {
    return false;
  }
  try {
    const url = new URL(value);
    return /^(https?|ftp):$/.test(url.protocol) && /(\.[a-z]{2,}\.?|^\d{1,3}(\.\d{1,3}){3})$/i.test(url.hostname);
  } catch (e) {
    return false;
  }
}
function format(context) {
  const errors = [];
  const format2 = getSchemaFormat(context.schema);
  const xAssertFormat = getSchemaXOption(context.schema, "assertFormat");
  const assertFormat = xAssertFormat !== void 0 ? xAssertFormat : context.validator.assertFormat;
  if (isSet(format2) && isString(context.value) && assertFormat) {
    let regexp;
    if (format2 === "email") {
      regexp = new RegExp(/^[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-zA-Z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?\.)+[a-zA-Z]{2,}$/i);
    }
    if (format2 === "uuid") {
      regexp = new RegExp(/^(?:urn:uuid:)?[0-9a-fA-F]{8}-(?:[0-9a-fA-F]{4}-){3}[0-9a-fA-F]{12}$/i);
    }
    let invalid = false;
    if (format2 === "url") {
      invalid = !isValidUrl(context.value);
    } else if (hasOwn(formatChecks, format2)) {
      invalid = !formatChecks[format2](context.value);
    } else if (isSet(regexp)) {
      invalid = !regexp.test(context.value);
    }
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "format",
        messages: [
          compileTemplate(context.translator.translate("errorFormat"), { format: format2 })
        ]
      });
    }
  }
  return errors;
}
function ifThenElse(context) {
  const schemaIf = getSchemaIf(context.schema);
  const schemaThen = getSchemaThen(context.schema);
  const schemaElse = getSchemaElse(context.schema);
  if (isSet(schemaIf)) {
    if (notSet(schemaThen) && notSet(schemaElse)) {
      return [];
    }
    if (schemaIf === true) {
      return isSet(schemaThen) ? context.validator.getErrors(context.value, schemaThen, context.key, context.path) : [];
    }
    if (schemaIf === false) {
      return isSet(schemaElse) ? context.validator.getErrors(context.value, schemaElse, context.key, context.path) : [];
    }
    const ifErrors = context.validator.getErrors(context.value, schemaIf, context.key, context.path);
    if (ifErrors.length === 0) {
      return isSet(schemaThen) ? context.validator.getErrors(context.value, schemaThen, context.key, context.path) : [];
    }
    return isSet(schemaElse) ? context.validator.getErrors(context.value, schemaElse, context.key, context.path) : [];
  }
  return [];
}
function items(context) {
  const errors = [];
  const items2 = getSchemaItems(context.schema);
  const prefixItems2 = getSchemaPrefixItems(context.schema);
  if (isArray(context.value) && isSet(items2)) {
    const prefixItemsSchemasCount = isSet(prefixItems2) ? prefixItems2.length : 0;
    if (items2 === false && context.value.length > 0 && context.value.length > prefixItemsSchemasCount) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "items",
        messages: [context.translator.translate("errorItems")]
      });
    } else if (isObject$1(items2)) {
      const enableSubErrors = getSchemaXOption(context.schema, "subErrors") ?? context.validator.subErrors;
      context.value.slice(prefixItemsSchemasCount).forEach((itemValue, i) => {
        const index2 = prefixItemsSchemasCount + i;
        const tmpErrors = context.validator.getErrors(itemValue, items2, index2, context.path + "/" + index2);
        if (tmpErrors.length > 0) {
          const error = {
            type: "error",
            path: context.path,
            constraint: "items",
            messages: [
              compileTemplate(context.translator.translate("errorItems"), { index: index2 })
            ]
          };
          if (enableSubErrors) {
            error.subErrors = tmpErrors;
          }
          errors.push(error);
        }
      });
    }
  }
  return errors;
}
function maxItems(context) {
  const errors = [];
  const maxItems2 = getSchemaMaxItems(context.schema);
  if (isArray(context.value) && isSet(maxItems2)) {
    const invalid = context.value.length > maxItems2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "maxItems",
        messages: [
          compileTemplate(context.translator.translate("errorMaxItems"), {
            maxItems: maxItems2
          })
        ]
      });
    }
  }
  return errors;
}
function maxLength(context) {
  const errors = [];
  const maxLength2 = getSchemaMaxLength(context.schema);
  if (isString(context.value) && isSet(maxLength2)) {
    const invalid = [...context.value].length > maxLength2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "maxLength",
        messages: [
          compileTemplate(context.translator.translate("errorMaxLength"), {
            maxLength: maxLength2
          })
        ]
      });
    }
  }
  return errors;
}
function maxProperties(context) {
  const errors = [];
  const maxProperties2 = getSchemaMaxProperties(context.schema);
  if (isObject$1(context.value) && isSet(maxProperties2)) {
    const propertiesCount = Object.keys(context.value).length;
    const invalid = propertiesCount > maxProperties2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "maxProperties",
        messages: [
          compileTemplate(context.translator.translate("errorMaxProperties"), {
            maxProperties: maxProperties2
          })
        ]
      });
    }
  }
  return errors;
}
function minimum(context) {
  const errors = [];
  const minimum2 = getSchemaMinimum(context.schema);
  if (isNumber(context.value) && isSet(minimum2)) {
    const invalid = context.value < minimum2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "minimum",
        messages: [
          compileTemplate(context.translator.translate("errorMinimum"), {
            minimum: minimum2
          })
        ]
      });
    }
  }
  return errors;
}
function minItems(context) {
  const errors = [];
  const minItems2 = getSchemaMinItems(context.schema);
  if (isArray(context.value) && isSet(minItems2)) {
    const invalid = context.value.length < minItems2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "minItems",
        messages: [
          compileTemplate(context.translator.translate("errorMinItems"), {
            minItems: minItems2
          })
        ]
      });
    }
  }
  return errors;
}
function minProperties(context) {
  const errors = [];
  const minProperties2 = getSchemaMinProperties(context.schema);
  if (isObject$1(context.value) && isSet(minProperties2)) {
    const propertiesCount = Object.keys(context.value).length;
    const invalid = propertiesCount < minProperties2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "minProperties",
        messages: [
          compileTemplate(context.translator.translate("errorMinProperties"), {
            minProperties: minProperties2
          })
        ]
      });
    }
  }
  return errors;
}
const decimals = (number) => {
  const match = /\.([0-9]+)$/.exec(String(number));
  return match ? match[1].length : 0;
};
function divides(value, multipleOf2) {
  const scale = Math.pow(10, Math.max(decimals(value), decimals(multipleOf2)));
  const scaledValue = Math.round(value * scale);
  const scaledMultipleOf = Math.round(multipleOf2 * scale);
  if (scale > 1 && Number.isSafeInteger(scaledValue) && Number.isSafeInteger(scaledMultipleOf) && scaledMultipleOf !== 0) {
    return scaledValue % scaledMultipleOf === 0;
  }
  return value / multipleOf2 === Math.floor(value / multipleOf2);
}
function multipleOf(context) {
  const errors = [];
  const multipleOf2 = getSchemaMultipleOf(context.schema);
  if (isNumber(context.value) && isSet(multipleOf2)) {
    if (context.value === 0) {
      return errors;
    }
    const isMultipleOf = divides(context.value, multipleOf2);
    const invalid = !isMultipleOf || context.value.toString().includes("e");
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "multipleOf",
        messages: [
          compileTemplate(context.translator.translate("errorMultipleOf"), {
            multipleOf: multipleOf2
          })
        ]
      });
    }
  }
  return errors;
}
function not(context) {
  const errors = [];
  const not2 = getSchemaNot(context.schema);
  if (isSet(not2)) {
    const notErrors = context.validator.getErrors(context.value, not2, context.key, context.path);
    const invalid = notErrors.length === 0;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "not",
        messages: [
          compileTemplate(context.translator.translate("errorNot"))
        ]
      });
    }
  }
  return errors;
}
function oneOf(context) {
  const errors = [];
  const oneOf2 = getSchemaOneOf(context.schema);
  if (isSet(oneOf2)) {
    let counter = 0;
    const enableSubErrors = getSchemaXOption(context.schema, "subErrors") ?? context.validator.subErrors;
    if (enableSubErrors) {
      const schemaResults = [];
      oneOf2.forEach((schema, index2) => {
        const oneOfErrors = context.validator.getErrors(context.value, schema, context.key, context.path);
        if (oneOfErrors.length === 0) {
          counter++;
          schemaResults.push({ schemaIndex: index2, matched: true, errors: [] });
        } else {
          schemaResults.push({ schemaIndex: index2, matched: false, errors: oneOfErrors });
        }
      });
      if (counter !== 1) {
        const error = {
          type: "error",
          path: context.path,
          constraint: "oneOf",
          messages: [
            compileTemplate(context.translator.translate("errorOneOf"), {
              counter
            })
          ]
        };
        if (counter === 0) {
          error.subErrors = schemaResults.filter((r) => !r.matched).map((r) => ({
            schemaIndex: r.schemaIndex,
            errors: r.errors
          }));
        } else {
          error.matchingSchemas = schemaResults.filter((r) => r.matched).map((r) => r.schemaIndex);
        }
        errors.push(error);
      }
    } else {
      const matchingSchemas = [];
      oneOf2.forEach((schema, index2) => {
        const oneOfErrors = context.validator.getErrors(context.value, schema, context.key, context.path);
        if (oneOfErrors.length === 0) {
          counter++;
          matchingSchemas.push(index2);
        }
      });
      if (counter !== 1) {
        const error = {
          type: "error",
          path: context.path,
          constraint: "oneOf",
          messages: [
            compileTemplate(context.translator.translate("errorOneOf"), {
              counter
            })
          ]
        };
        if (counter > 0) {
          error.matchingSchemas = matchingSchemas;
        }
        errors.push(error);
      }
    }
  }
  return errors;
}
function pattern(context) {
  const errors = [];
  const pattern2 = getSchemaPattern(context.schema);
  if (isString(context.value) && isSet(pattern2)) {
    const regexp = compilePattern(pattern2);
    const invalid = !regexp.test(context.value);
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "pattern",
        messages: [
          compileTemplate(context.translator.translate("errorPattern"), {
            pattern: pattern2
          })
        ]
      });
    }
  }
  return errors;
}
function patternProperties(context) {
  let errors = [];
  const patternProperties2 = getSchemaPatternProperties(context.schema);
  if (isObject$1(context.value) && isSet(patternProperties2)) {
    Object.keys(context.value).forEach((propertyName) => {
      Object.keys(patternProperties2).forEach((pattern2) => {
        const regexp = compilePattern(pattern2);
        if (regexp.test(propertyName)) {
          const schema = patternProperties2[pattern2];
          const editorErrors = context.validator.getErrors(context.value[propertyName], schema, propertyName, context.path + "/" + propertyName).map((error) => {
            return {
              type: "error",
              path: context.path + "/" + propertyName,
              constraint: "patternProperties",
              messages: error.messages
            };
          });
          errors = [...errors, ...editorErrors];
        }
      });
    });
  }
  return errors;
}
function prefixItems(context) {
  const errors = [];
  const prefixItems2 = getSchemaPrefixItems(context.schema);
  if (isArray(context.value) && isSet(prefixItems2)) {
    const enableSubErrors = getSchemaXOption(context.schema, "subErrors") ?? context.validator.subErrors;
    prefixItems2.forEach((itemSchema, index2) => {
      const itemValue = context.value[index2];
      if (isSet(itemValue)) {
        const tmpErrors = context.validator.getErrors(itemValue, itemSchema, index2, context.path + "/" + index2);
        if (tmpErrors.length > 0) {
          const error = {
            type: "error",
            path: context.path,
            constraint: "prefixItems",
            messages: [
              compileTemplate(context.translator.translate("errorPrefixItems"), {
                index: index2
              })
            ]
          };
          if (enableSubErrors) {
            error.subErrors = tmpErrors;
          }
          errors.push(error);
        }
      }
    });
  }
  return errors;
}
function propertyNames(context) {
  const errors = [];
  const schemaPropertyNames = getSchemaPropertyNames(context.schema);
  if (isObject$1(context.value) && isSet(schemaPropertyNames)) {
    Object.keys(context.value).forEach((propertyName) => {
      const invalid = context.validator.getErrors(propertyName, schemaPropertyNames, propertyName, context.path).length > 0;
      if (invalid) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "propertyNames",
          messages: [
            compileTemplate(context.translator.translate("errorPropertyNames"), { propertyName })
          ]
        });
      }
    });
  }
  return errors;
}
function properties(context) {
  const schemaProperties = getSchemaProperties(context.schema);
  const invalidProperties = [];
  const enableSubErrors = getSchemaXOption(context.schema, "subErrors") ?? context.validator.subErrors;
  const propertySubErrors = [];
  if (isObject$1(context.value) && isSet(schemaProperties)) {
    Object.keys(schemaProperties).forEach((propertyName) => {
      if (hasOwn(context.value, propertyName)) {
        const propertySchema = schemaProperties[propertyName];
        const propertyErrors = context.validator.getErrors(
          context.value[propertyName],
          propertySchema,
          propertyName,
          context.path + "/" + propertyName
        );
        if (propertyErrors.length > 0) {
          invalidProperties.push(propertyName);
          if (enableSubErrors) {
            propertySubErrors.push({ property: propertyName, errors: propertyErrors });
          }
        }
      }
    });
  }
  if (invalidProperties.length > 0) {
    const error = {
      type: "error",
      path: context.path,
      constraint: "properties",
      messages: [
        compileTemplate(context.translator.translate("errorProperties"), { properties: invalidProperties.join(", ") })
      ]
    };
    if (enableSubErrors) {
      error.subErrors = propertySubErrors;
    }
    return [error];
  }
  return [];
}
function required(context) {
  const errors = [];
  const required2 = getSchemaRequired(context.schema);
  if (isObject$1(context.value) && isSet(required2)) {
    const missingProperties = [];
    const keys = Object.keys(context.value);
    required2.forEach((key) => {
      if (!keys.includes(key)) {
        missingProperties.push(key);
      }
    });
    const invalid = missingProperties.length > 0;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "required",
        messages: [
          compileTemplate(context.translator.translate("errorRequired"), {
            required: missingProperties.join(", ")
          })
        ]
      });
    }
  }
  return errors;
}
function type(context) {
  const errors = [];
  const type2 = getSchemaType(context.schema);
  if (type2 === "any") {
    return errors;
  }
  if (isSet(type2)) {
    const types = {
      string: (value) => isString(value),
      number: (value) => isNumber(value),
      integer: (value) => isInteger(value),
      boolean: (value) => isBoolean(value),
      array: (value) => isArray(value),
      object: (value) => isObject$1(value),
      null: (value) => isNull(value)
    };
    let valid = true;
    if (isArray(type2)) {
      valid = type2.some((type3) => {
        return types[type3](context.value);
      });
    } else {
      valid = types[type2](context.value);
    }
    if (!valid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "type",
        messages: [
          compileTemplate(context.translator.translate("errorType"), {
            type: type2,
            valueType: getType(context.value)
          })
        ]
      });
    }
  }
  return errors;
}
function maximum(context) {
  const errors = [];
  const maximum2 = getSchemaMaximum(context.schema);
  if (isNumber(context.value) && isSet(maximum2)) {
    const invalid = context.value > maximum2;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "maximum",
        messages: [
          compileTemplate(context.translator.translate("errorMaximum"), {
            maximum: maximum2
          })
        ]
      });
    }
  }
  return errors;
}
function uniqueItems(context) {
  const errors = [];
  const uniqueItems2 = getSchemaUniqueItems(context.schema);
  if (isArray(context.value) && isSet(uniqueItems2) && uniqueItems2 === true) {
    const seen = [];
    let hasDuplicatedItems = false;
    for (let i = 0; i < context.value.length; i++) {
      let item = context.value[i];
      if (isObject$1(item)) {
        item = sortObject(item);
      }
      const itemStringified = JSON.stringify(item);
      hasDuplicatedItems = seen.some((seen2) => seen2 === itemStringified);
      if (hasDuplicatedItems) {
        break;
      } else {
        seen.push(itemStringified);
      }
    }
    const invalid = hasDuplicatedItems;
    if (invalid) {
      errors.push({
        type: "error",
        path: context.path,
        constraint: "uniqueItems",
        messages: [
          context.translator.translate("errorUniqueItems")
        ]
      });
    }
  }
  return errors;
}
function additionalProperties(context) {
  const errors = [];
  const schemaAdditionalProperties = getSchemaAdditionalProperties(context.schema);
  const schemaPatternProperties = getSchemaPatternProperties(context.schema);
  const schemaProperties = getSchemaProperties(context.schema);
  if (isObject$1(context.value) && isSet(schemaAdditionalProperties)) {
    const properties2 = schemaProperties || {};
    const additionalProperties2 = schemaAdditionalProperties;
    const patternProperties2 = schemaPatternProperties || {};
    Object.keys(context.value).forEach((property) => {
      const definedInPatternProperty = Object.keys(patternProperties2).some((pattern2) => {
        const regexp = compilePattern(pattern2);
        return regexp.test(property);
      });
      const isDefinedInProperties = hasOwn(properties2, property);
      if (!definedInPatternProperty && !isDefinedInProperties) {
        if (additionalProperties2 === false) {
          errors.push({
            type: "error",
            path: context.path,
            constraint: "additionalProperties",
            messages: [
              compileTemplate(context.translator.translate("errorAdditionalProperties"), { property })
            ]
          });
        } else if (isObject$1(additionalProperties2)) {
          const additionalPropertyErrors = context.validator.getErrors(context.value[property], additionalProperties2, property, context.path + "/" + property).map((error) => ({
            type: "error",
            path: `${context.path}.${property}`,
            constraint: "additionalProperties",
            messages: error.messages
          }));
          errors.push(...additionalPropertyErrors);
        }
      }
    });
  }
  return errors;
}
function collectEvaluated$1(context, schema, evaluated, includeOwnUnevaluated) {
  if (isBoolean(schema)) {
    return;
  }
  if (context.validator.refParser && hasOwn(schema, "$ref")) {
    const { $ref, ...siblings } = schema;
    collectEvaluated$1(context, context.validator.refParser.expand({ $ref }), evaluated, true);
    schema = siblings;
  }
  const indexes = context.value.map((item, index2) => index2);
  const isValid = (subschema) => context.validator.getErrors(context.value, subschema, context.key, context.path).length === 0;
  const merge = (subschema) => collectEvaluated$1(context, subschema, evaluated, true);
  const prefixItems2 = getSchemaPrefixItems(schema);
  if (isSet(prefixItems2)) {
    indexes.slice(0, prefixItems2.length).forEach((index2) => evaluated.add(index2));
  }
  if (isSet(getSchemaItems(schema)) || includeOwnUnevaluated && isSet(getSchemaUnevaluatedItems(schema))) {
    indexes.forEach((index2) => evaluated.add(index2));
  }
  const contains2 = getSchemaContains(schema);
  if (isSet(contains2)) {
    context.value.forEach((item, index2) => {
      if (context.validator.getErrors(item, contains2, index2, context.path + "/" + index2).length === 0) {
        evaluated.add(index2);
      }
    });
  }
  const allOf2 = getSchemaAllOf(schema);
  if (isSet(allOf2)) {
    allOf2.forEach(merge);
  }
  [getSchemaAnyOf(schema), getSchemaOneOf(schema)].forEach((subschemas) => {
    if (isSet(subschemas)) {
      subschemas.filter(isValid).forEach(merge);
    }
  });
  const schemaIf = getSchemaIf(schema);
  if (isSet(schemaIf)) {
    const schemaThen = getSchemaThen(schema);
    const schemaElse = getSchemaElse(schema);
    if (isValid(schemaIf)) {
      merge(schemaIf);
      if (isSet(schemaThen)) {
        merge(schemaThen);
      }
    } else if (isSet(schemaElse)) {
      merge(schemaElse);
    }
  }
}
function unevaluatedItems(context) {
  let errors = [];
  const unevaluatedSchema = getSchemaUnevaluatedItems(context.schema);
  if (isArray(context.value) && isSet(unevaluatedSchema)) {
    const evaluated = /* @__PURE__ */ new Set();
    collectEvaluated$1(context, context.schema, evaluated, false);
    context.value.forEach((item, index2) => {
      if (evaluated.has(index2)) {
        return;
      }
      if (unevaluatedSchema === false) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "unevaluatedItems",
          messages: [
            compileTemplate(context.translator.translate("errorUnevaluatedItems"), { index: index2 })
          ]
        });
      } else if (isObject$1(unevaluatedSchema)) {
        const itemErrors = context.validator.getErrors(item, unevaluatedSchema, index2, context.path + "/" + index2).map((error) => {
          return {
            type: "error",
            path: context.path + "/" + index2,
            constraint: "unevaluatedItems",
            messages: error.messages
          };
        });
        errors = [...errors, ...itemErrors];
      }
    });
  }
  return errors;
}
function collectEvaluated(context, schema, evaluated, includeOwnUnevaluated) {
  if (isBoolean(schema)) {
    return;
  }
  if (context.validator.refParser && hasOwn(schema, "$ref")) {
    schema = context.validator.refParser.expand(schema);
  }
  const names = Object.keys(context.value);
  const isValid = (subschema) => context.validator.getErrors(context.value, subschema, context.key, context.path).length === 0;
  const merge = (subschema) => collectEvaluated(context, subschema, evaluated, true);
  const properties2 = getSchemaProperties(schema);
  const patternProperties2 = getSchemaPatternProperties(schema);
  names.forEach((name) => {
    const inProperties = isSet(properties2) && hasOwn(properties2, name);
    const inPatternProperties = isSet(patternProperties2) && Object.keys(patternProperties2).some((pattern2) => compilePattern(pattern2).test(name));
    if (inProperties || inPatternProperties) {
      evaluated.add(name);
    }
  });
  if (isSet(getSchemaAdditionalProperties(schema)) || includeOwnUnevaluated && isSet(getSchemaUnevaluatedProperties(schema))) {
    names.forEach((name) => evaluated.add(name));
  }
  const allOf2 = getSchemaAllOf(schema);
  if (isSet(allOf2)) {
    allOf2.forEach(merge);
  }
  const anyOf2 = getSchemaAnyOf(schema);
  const oneOf2 = getSchemaOneOf(schema);
  [anyOf2, oneOf2].forEach((subschemas) => {
    if (isSet(subschemas)) {
      subschemas.filter(isValid).forEach(merge);
    }
  });
  const schemaIf = getSchemaIf(schema);
  if (isSet(schemaIf)) {
    const schemaThen = getSchemaThen(schema);
    const schemaElse = getSchemaElse(schema);
    if (isValid(schemaIf)) {
      merge(schemaIf);
      if (isSet(schemaThen)) {
        merge(schemaThen);
      }
    } else if (isSet(schemaElse)) {
      merge(schemaElse);
    }
  }
  const dependentSchemas2 = getSchemaDependentSchemas(schema);
  if (isSet(dependentSchemas2)) {
    Object.keys(dependentSchemas2).filter((name) => hasOwn(context.value, name)).forEach((name) => merge(dependentSchemas2[name]));
  }
}
function unevaluatedProperties(context) {
  let errors = [];
  const unevaluatedSchema = getSchemaUnevaluatedProperties(context.schema);
  if (isObject$1(context.value) && isSet(unevaluatedSchema)) {
    const evaluated = /* @__PURE__ */ new Set();
    collectEvaluated(context, context.schema, evaluated, false);
    Object.keys(context.value).filter((property) => !evaluated.has(property)).forEach((property) => {
      if (unevaluatedSchema === false) {
        errors.push({
          type: "error",
          path: context.path,
          constraint: "unevaluatedProperties",
          messages: [
            compileTemplate(context.translator.translate("errorUnevaluatedProperties"), {
              property
            })
          ]
        });
      } else if (isObject$1(unevaluatedSchema)) {
        const propertyErrors = context.validator.getErrors(context.value[property], unevaluatedSchema, property, context.path + "/" + property).map((error) => {
          return {
            type: "error",
            path: context.path + "/" + property,
            constraint: "unevaluatedProperties",
            messages: error.messages
          };
        });
        errors = [...errors, ...propertyErrors];
      }
    });
  }
  return errors;
}
const constraints = {
  additionalProperties,
  allOf,
  anyOf,
  const: _const,
  contains,
  dependentRequired,
  dependentSchemas,
  enum: _enum,
  exclusiveMaximum,
  exclusiveMinimum,
  format,
  if: ifThenElse,
  items,
  maximum,
  maxItems,
  maxLength,
  maxProperties,
  minimum,
  minItems,
  minLength,
  minProperties,
  multipleOf,
  not,
  oneOf,
  pattern,
  patternProperties,
  prefixItems,
  propertyNames,
  properties,
  required,
  type,
  unevaluatedItems,
  unevaluatedProperties,
  uniqueItems
};
class Validator {
  constructor(config = {}) {
    this.refParser = config.refParser;
    this.constraints = config.constraints ?? {};
    if (isArray(this.constraints)) {
      console.warn('Jedison: option "constraints" must be an object keyed by constraint name, not an array. Ignoring the value.');
      this.constraints = {};
    }
    this.assertFormat = config.assertFormat ? config.assertFormat : false;
    this.translator = config.translator ? config.translator : false;
    this.subErrors = config.subErrors ?? false;
    this.defaultConstraints = constraints;
  }
  /**
   * Validates a value against it's schema
   */
  getErrors(value, schema, key, path) {
    let schemaErrors = [];
    if (isBoolean(schema) && schema === true) {
      return schemaErrors;
    }
    if (isBoolean(schema) && schema === false) {
      return [{
        type: "error",
        messages: ["invalid"],
        path
      }];
    }
    if (this.refParser && isObject$1(schema) && hasOwn(schema, "$ref")) {
      schema = this.refParser.expand(schema);
    }
    const allConstraints = { ...this.defaultConstraints, ...this.constraints };
    for (const [constraintName, constraint] of Object.entries(allConstraints)) {
      if (hasOwn(schema, constraintName)) {
        const context = {
          validator: this,
          value,
          schema,
          key,
          path,
          translator: this.translator
        };
        const validatorErrors = constraint(context);
        if (validatorErrors) {
          schemaErrors = [...schemaErrors, ...validatorErrors];
        }
      }
    }
    const schemaOptionsMessages = getSchemaXOption(schema, "messages");
    if (isSet(schemaOptionsMessages)) {
      if (isObject$1(schemaOptionsMessages)) {
        schemaErrors.forEach((schemaError) => {
          var _a, _b;
          const schemaMessageListedByLanguage = (_b = schemaOptionsMessages == null ? void 0 : schemaOptionsMessages[(_a = this.translator) == null ? void 0 : _a.language]) == null ? void 0 : _b[schemaError == null ? void 0 : schemaError.constraint];
          const schemaMessageListedByConstraint = schemaOptionsMessages == null ? void 0 : schemaOptionsMessages[schemaError == null ? void 0 : schemaError.constraint];
          const schemaMessage = schemaMessageListedByLanguage ?? schemaMessageListedByConstraint;
          if (isSet(schemaMessage)) {
            schemaError.messages = [
              schemaMessage
            ];
          }
          return schemaError;
        });
      }
      if (isArray(schemaOptionsMessages) && schemaErrors.length > 0) {
        schemaErrors.forEach((schemaError) => {
          schemaError.messages = schemaOptionsMessages;
          return schemaError;
        });
      }
    }
    return schemaErrors;
  }
}
class EventEmitter {
  constructor() {
    this.listeners = /* @__PURE__ */ new Map();
  }
  /**
   * Adds a named event listener
   * @public
   * @param {string} name - The name of the event
   * @param {function} callback - A callback functions that will be executed when this event is emitted
   */
  on(name, callback) {
    let callbacks = this.listeners.get(name);
    if (!callbacks) {
      callbacks = [];
      this.listeners.set(name, callbacks);
    }
    callbacks.push(callback);
  }
  /**
   * Removes event listeners for a named event.
   * @public
   * @param {string} name - The name of the event
   * @param {function} [callback] - When given, only this specific callback is
   * removed; when omitted, all listeners for the event are removed.
   */
  off(name, callback) {
    if (typeof callback !== "function") {
      this.listeners.delete(name);
      return;
    }
    const callbacks = this.listeners.get(name);
    if (!callbacks) {
      return;
    }
    const remaining = callbacks.filter((cb) => cb !== callback);
    if (remaining.length === 0) {
      this.listeners.delete(name);
    } else {
      this.listeners.set(name, remaining);
    }
  }
  /**
   * Triggers the callback function of a named event listener
   * @public
   * @param {string} name - The name of the event to be emitted
   * @param {...*} args - Arguments to be passed to the callback function
   */
  emit(name, ...args) {
    const callbacks = this.listeners.get(name);
    if (callbacks) {
      for (const listener of callbacks) {
        try {
          listener(...args);
        } catch (error) {
          console.error(`Error in listener callback for event "${name}":`, error);
        }
      }
    }
  }
  /**
   * Deletes all properties of the class
   */
  destroy() {
    Object.keys(this).forEach((key) => {
      delete this[key];
    });
  }
}
class Instance extends EventEmitter {
  constructor(config) {
    super();
    this.jedison = config.jedison;
    this.path = config.path || this.jedison.rootName;
    this.schema = config.schema;
    this.originalSchema = config.originalSchema ?? clone(config.schema);
    this.value = isSet(config.value) ? config.value : void 0;
    this.hasInitialValue = isSet(config.value);
    this.isActive = true;
    this.parent = config.parent || null;
    this.children = [];
    this.ui = null;
    this.isDirty = false;
    this.watched = {};
    this.key = this.path.split(this.jedison.pathSeparator).pop();
    this.arrayTemplateData = config.arrayTemplateData || {};
    this.init();
  }
  /**
   * Initializes and register the instance
   */
  init() {
    this.register();
    this.setInitialValue();
    this.prepare();
    this.setDefaultValue();
    this.registerWatcher();
    this.setValueFormTemplate();
    if (this.jedison.getOption("container")) {
      this.setUI();
    }
    this.on("notifyParent", (initiator) => {
      if (this.parent) {
        this.parent.isDirty = true;
        this.parent.onChildChange(initiator);
      }
    });
  }
  /**
   * Sets the instance ui property. UI can be an editor instance or similar
   */
  setUI() {
    if (this.jedison.isEditor) {
      const EditorClass = this.jedison.uiResolver.getClass(this.schema);
      if (!EditorClass) {
        console.error(`Jedison: no editor could be resolved for the schema at "${this.path}". The field will not be rendered.`, this.schema);
        return;
      }
      this.ui = new EditorClass(this);
    }
  }
  /**
   * Return the last part of the instance JSON Pointer
   */
  getKey() {
    return this.key;
  }
  /**
   * Return the instance schema
   */
  getSchema() {
    return this.schema;
  }
  /**
   * Adds a child instance reference to the instance list
   */
  register() {
    this.jedison.register(this);
    const registerChildRecursive = (child) => {
      this.jedison.register(child);
      child.getRegistrableChildren().forEach(registerChildRecursive);
    };
    this.getRegistrableChildren().forEach(registerChildRecursive);
  }
  /**
   * The child instances that register and unregister together with this instance
   */
  getRegistrableChildren() {
    return this.children ?? [];
  }
  /**
   * Deletes a child instance reference from the instance list
   */
  unregister() {
    this.jedison.unregister(this);
    const unregisterChildRecursive = (child) => {
      this.jedison.unregister(child);
      child.getRegistrableChildren().forEach(unregisterChildRecursive);
    };
    this.getRegistrableChildren().forEach(unregisterChildRecursive);
  }
  /**
   * Sets the default value of the instance based on it's type
   */
  setInitialValue() {
    const enforceEnum = getSchemaXOption(this.schema, "enforceEnum") ?? this.jedison.getOption("enforceEnum");
    const schemaEnum = getSchemaEnum(this.schema);
    if (isSet(schemaEnum) && !schemaEnum.includes(this.getValueRaw()) && isSet(schemaEnum[0]) && enforceEnum) {
      this.setValue(schemaEnum[0], false);
    }
    if (notSet(this.value)) {
      let value;
      const schemaType = getSchemaType(this.schema);
      if (schemaType === "boolean") value = false;
      if (schemaType === "number") value = 0;
      if (schemaType === "integer") value = 0;
      if (schemaType === "string") value = "";
      if (schemaType === "array") value = [];
      if (schemaType === "object") value = {};
      if (schemaType === "null") value = null;
      this.value = value;
    }
  }
  setDefaultValue() {
    const schemaDefault = getSchemaDefault(this.schema);
    if (isSet(schemaDefault) && !this.hasInitialValue) {
      this.setValue(schemaDefault, false);
    }
    const enforceConst = getSchemaXOption(this.schema, "enforceConst") ?? this.jedison.getOption("enforceConst");
    if (isSet(enforceConst) && equal(enforceConst, true)) {
      const schemaConst = getSchemaConst(this.schema);
      if (isSet(schemaConst)) {
        this.setValue(schemaConst, false);
      }
    }
  }
  registerWatcher() {
    const watch = getSchemaXOption(this.schema, "watch");
    if (!isSet(watch)) return;
    Object.entries(watch).forEach(([name, path]) => {
      this.jedison.watch(path, () => {
        this.updateWatchedData(name, path);
      });
    });
  }
  updateWatchedData(name, path) {
    const instance = this.jedison.getInstance(path);
    if (!isSet(instance)) {
      return;
    }
    if (instance) {
      this.watched[name] = {
        value: instance.getValue(),
        schema: instance.getSchema(),
        properties: instance.schema.properties ? Object.keys(instance.schema.properties) : []
      };
    }
    this.setValueFormTemplate();
  }
  setValueFormTemplate() {
    const template = getSchemaXOption(this.schema, "template");
    if (!isSet(template)) return;
    if (template) {
      this.setValue(compileTemplate(template, this.watched));
    }
  }
  /**
   * Returns the value of the instance
   */
  getValue() {
    return clone(this.value);
  }
  /**
   * Returns the value of the instance without cloning (internal read-only use)
   */
  getValueRaw() {
    return this.value;
  }
  /**
   * Returns the data that will replace placeholders in titles, descriptions (e.g. "{{ i1 }} {{ value.title }}")
   */
  getTemplateData(template) {
    const templateData = {
      ...this.arrayTemplateData,
      value: this.getValueRaw(),
      settings: this.jedison.getOption("settings")
    };
    if (typeof this.value === "string") {
      templateData.length = this.value.length;
      if (typeof this.schema.maxLength === "number") {
        templateData.remaining = this.schema.maxLength - this.value.length;
      }
    }
    if (template == null ? void 0 : template.includes("{{ functions.")) {
      templateData.functions = this.resolveTemplateFunctions(
        this.jedison.getOption("functions")
      );
    }
    if (this.parent) {
      templateData.parent = this.parent.getTemplateData();
    }
    return templateData;
  }
  resolveTemplateFunctions(functionsObject = {}) {
    const context = {
      instance: this
    };
    return Object.fromEntries(Object.entries(functionsObject).map(([functionName, functionValue]) => [functionName, functionValue(context)]));
  }
  purify(value) {
    const purifyData = getSchemaXOption(this.schema, "purifyData") ?? this.jedison.getOption("purifyData");
    if (typeof value === "string" && purifyData && typeof window !== "undefined" && window.DOMPurify) {
      const clean = window.DOMPurify.sanitize(value);
      const cleanText = new window.DOMParser().parseFromString(clean, "text/html").body.textContent;
      value = cleanText === value ? value : clean;
    }
    return value;
  }
  /**
   * Sets the instance value
   * @returns {*} The final value after constraint enforcement
   */
  setValue(newValue, notifyParent = true, initiator = "api") {
    const wasInactive = !this.isActive;
    if (wasInactive) {
      this.isActive = true;
    }
    if (this.value === newValue && !wasInactive) {
      return this.value;
    }
    const purifiedValue = this.purify(newValue);
    const wasPurified = newValue !== purifiedValue;
    newValue = purifiedValue;
    const enforceConst = getSchemaXOption(this.schema, "enforceConst") ?? this.jedison.getOption("enforceConst");
    if (isSet(enforceConst) && equal(enforceConst, true)) {
      const schemaConst = getSchemaConst(this.schema);
      if (isSet(schemaConst)) {
        newValue = schemaConst;
      }
    }
    if (!wasPurified && !different(this.value, newValue) && !wasInactive) {
      return this.value;
    }
    this.value = newValue;
    this.isDirty = true;
    this.emit("set-value", newValue, initiator);
    this.emit("change", initiator);
    this.jedison.emit("instance-change", this, initiator);
    if (notifyParent) {
      this.emit("notifyParent", initiator);
    }
    return this.value;
  }
  /**
   * Fires when a child's instance state changes
   */
  onChildChange(initiator) {
  }
  /**
   * Returns an array of validation error messages
   */
  getErrors() {
    if (!this.isActive) {
      return [];
    }
    let ancestor = this.parent;
    while (ancestor) {
      if (!ancestor.isActive) {
        return [];
      }
      ancestor = ancestor.parent;
    }
    return removeDuplicatesFromArray(
      this.jedison.validator.getErrors(this.getValueRaw(), this.originalSchema, this.getKey(), this.path)
    );
  }
  /**
   * Returns true if any leaf descendant is showing validation errors.
   * Only checks leaves to avoid stale container-level constraint flags.
   */
  hasNestedValidationErrors() {
    if (this.children.length === 0) {
      return !!(this.ui && this.ui.showingValidationErrors);
    }
    return this.children.some((child) => child.hasNestedValidationErrors());
  }
  /**
   * Prepare data before building the editor
   */
  prepare() {
  }
  /**
   * Activates the instance
   */
  activate() {
    if (this.isActive === false) {
      this.isActive = true;
      this.emit("notifyParent");
    }
  }
  /**
   * Deactivates the instance
   */
  deactivate() {
    if (this.isActive === true) {
      this.isActive = false;
      this.emit("notifyParent");
    }
  }
  /**
   * Returns true if this instance is read only
   */
  isReadOnly() {
    if (getSchemaReadOnly(this.schema) === true) {
      return true;
    }
    return this.parent ? this.parent.isReadOnly() : this.jedison.getOption("readOnly") === true;
  }
  /**
   * Returns true if this instance's own schema is marked deprecated.
   * Unlike isReadOnly(), this does not cascade to/from the parent: per the
   * JSON Schema spec, "deprecated" applies only to the exact instance
   * location it's declared on.
   */
  isDeprecated() {
    return getSchemaDeprecated(this.schema) === true;
  }
  /**
   * Destroy the instance and it's children
   */
  destroy() {
    this.unregister();
    this.listeners = null;
    if (this.children.length > 0) {
      this.children.forEach((child) => child.destroy());
      this.children = [];
    }
    if (this.ui) {
      this.ui.destroy();
      this.ui = null;
    }
    Object.keys(this).forEach((key) => {
      this[key] = null;
    });
    super.destroy();
  }
}
class Editor {
  constructor(instance) {
    this.instance = instance;
    this.theme = null;
    this.control = null;
    this.disabled = false;
    this.readOnly = this.instance.isReadOnly();
    this.deprecated = this.instance.isDeprecated();
    this.showingValidationErrors = false;
    this.markdownEnabled = false;
    this.purifyEnabled = false;
    this.title = null;
    this.description = null;
    this.storedEventListeners = [];
    this.schemaButtonListeners = [];
    this.init();
    this.build();
    this.setAttributes();
    this.setReadOnlyAttribute();
    this.setDeprecatedAttribute();
    this.addEventListeners();
    this.setVisibility();
    this.setContainerAttributes();
    this.appendSchemaButtons();
    this.refreshUI();
    const alwaysShowErrors = this.instance.jedison.getOption("showErrors") === "always" || getSchemaXOption(this.instance.schema, "showErrors") === "always";
    if (alwaysShowErrors) {
      this.showValidationErrors(this.instance.getErrors());
    }
    const valueChangeHandler = () => {
      this.refreshUI();
      if (!this.instance.jedison.settingInitialData) {
        this.showValidationErrors(this.instance.getErrors());
      }
    };
    this.instance.on("change", valueChangeHandler);
  }
  static resolves(schema) {
  }
  /**
   * Resolution priority used by UiResolver to order candidate editors before
   * scanning them with resolves(). Higher values are tried first. Editors
   * that don't override this share the default and keep their relative
   * declaration order (stable sort).
   */
  static priority() {
    return 0;
  }
  /**
   * Whether this editor already renders a heading for each of its children
   * (e.g. an accordion toggle or a nav tab label), so a child editor can
   * skip drawing its own duplicate heading/panel when embedded here.
   */
  static providesChildHeading() {
    return false;
  }
  /**
   * Initializes the editor
   */
  init() {
    this.theme = this.instance.jedison.theme;
    const parseMarkdownOption = getSchemaXOption(this.instance.schema, "parseMarkdown") ?? this.instance.jedison.getOption("parseMarkdown");
    this.markdownEnabled = Boolean(parseMarkdownOption) && typeof window !== "undefined" && Boolean(window.marked);
    if (parseMarkdownOption && !this.markdownEnabled && typeof window !== "undefined") {
      console.warn("Jedison: parseMarkdown is enabled but window.marked was not found. Markdown will not be parsed.");
    }
    this.purifyEnabled = getSchemaXOption(this.instance.schema, "purifyHtml") ?? this.instance.jedison.getOption("purifyHtml");
    this.markdownCache = /* @__PURE__ */ new Map();
    this.purifyCache = /* @__PURE__ */ new Map();
  }
  /**
   * Gets the JSON Pointer level by counting how many "/" it has
   */
  getLevel() {
    return (this.instance.path.match(/\//g) || []).length;
  }
  setVisibility() {
    const schemaOptionHidden = getSchemaXOption(this.instance.schema, "hidden");
    if (isSet(schemaOptionHidden) && schemaOptionHidden === true) {
      this.control.container.style.display = "none";
      this.control.container.setAttribute("aria-hidden", "true");
    }
  }
  /**
   * Sets container attributes like data-path and data-type
   */
  setContainerAttributes() {
    this.control.container.setAttribute("data-level", this.getLevel());
    this.control.container.setAttribute("data-path", this.instance.path);
    this.control.container.setAttribute("data-type", getSchemaType(this.instance.schema));
    const schemaContainerAttributes = getSchemaXOption(this.instance.schema, "containerAttributes");
    if (isSet(schemaContainerAttributes) && isObject$1(schemaContainerAttributes)) {
      for (const [key, value] of Object.entries(schemaContainerAttributes)) {
        if (key === "class") {
          const classes = value.split(" ");
          classes.forEach((cls) => {
            this.control.container.classList.add(cls);
          });
        } else {
          this.control.container.setAttribute(key, value);
        }
      }
    }
  }
  /**
   * Renders schema-defined action buttons (the `x-buttons` keyword) into the
   * editor container. Works for every editor because it lives on the base
   * class, next to setAttributes()/setContainerAttributes(). Both `x-buttons`
   * and `x-options.buttons` spellings resolve through getSchemaXOption().
   *
   * Security decisions from issue #62:
   * - The label is HTML sanitized through the existing DOMPurify pipeline
   *   (purifyContent(), decision 9c / F6) before being handed to the theme.
   * - The `attributes` bag is filtered against an allowlist (filterAttributes(),
   *   decision 6a / F1); `always-enabled` / `always-disabled` are intentionally
   *   allowed (decision 6b, trusted-schema stance).
   * - Each button emits a `jedison:<name>` event on the root Jedison instance
   *   through the internal EventEmitter (decision 1c / 2), carrying a live
   *   payload `{ jedison, editor, path }` (decision 8). Consumers subscribe with
   *   `jedison.on('jedison:<name>', ({ jedison, editor, path }) => ...)`. The
   *   listener map is private to the instance, so the payload is not exposed to
   *   unrelated scripts on the page (F3 contained).
   * - Click listeners are registered through schemaButtonListeners so
   *   destroy() cleans them up, without being cleared by an editor's
   *   refreshUI() in the meantime (issue #79).
   */
  appendSchemaButtons() {
    const buttons = getSchemaXOption(this.instance.schema, "buttons");
    if (!isArray(buttons)) {
      return;
    }
    const domPurifyOptions = this.instance.jedison.getOption("domPurifyOptions");
    buttons.forEach((config) => {
      if (!isObject$1(config)) {
        return;
      }
      const rawLabel = isString(config.label) ? config.label : "";
      const label = this.purifyEnabled ? this.purifyContent(rawLabel, domPurifyOptions) : rawLabel;
      const attributes = filterAttributes(config.attributes);
      const button = this.theme.getXButton({ label, attributes });
      this.control.container.appendChild(button);
      const eventName = isObject$1(config.event) && isString(config.event.name) ? config.event.name : null;
      if (!eventName) {
        return;
      }
      const handler = () => {
        const jedison = this.instance.jedison;
        jedison.emit("jedison:" + eventName, {
          jedison,
          editor: this,
          path: this.instance.path
        });
      };
      button.addEventListener("click", handler);
      this.schemaButtonListeners.push({
        element: button,
        eventType: "click",
        handler
      });
    });
  }
  /**
   * Builds the editor control and appends it to the editor container
   */
  build() {
  }
  adaptForTable() {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontal(labelCol, inputCol) {
  }
  /**
   * Adds attributes to generated html elements if specified in schema x-options
   */
  setAttributes() {
    const input = this.control.input;
    if (isSet(input)) {
      const inputAttributes = getSchemaXOption(this.instance.schema, "inputAttributes");
      if (isObject$1(inputAttributes)) {
        for (const [key, value] of Object.entries(inputAttributes)) {
          input.setAttribute(key, value);
        }
      }
    }
  }
  /**
   * Text-like fields honour the native `readonly` attribute (focusable and
   * copyable); selects, checkboxes, radios and the like do not.
   */
  isTextLike(element) {
    if (element.tagName === "TEXTAREA") {
      return true;
    }
    return element.tagName === "INPUT" && !["checkbox", "radio", "range", "color", "file", "button", "submit", "reset", "image", "hidden"].includes(element.type);
  }
  setReadOnlyAttribute() {
    if (this.readOnly) {
      const inputElements = this.control.container.querySelectorAll("input, textarea, select");
      inputElements.forEach((element) => {
        if (this.isTextLike(element)) {
          element.setAttribute("readonly", "");
        } else {
          element.setAttribute("always-disabled", "");
        }
      });
    }
  }
  /**
   * Marks the control container so integrators can target deprecated fields
   * via CSS/JS and decide what to do with them (badge, hide, warn, etc.).
   * Theme-agnostic: operates on the built DOM rather than the theme's
   * control-building methods, so it applies uniformly across all themes.
   */
  setDeprecatedAttribute() {
    if (this.deprecated) {
      this.control.container.classList.add("jedi-deprecated");
    }
  }
  getIdFromPath(path) {
    const optionId = this.instance.jedison.getOption("id");
    return optionId ? optionId + "-" + pathToAttribute(path) : pathToAttribute(path);
  }
  /**
   * Determines the event type to use for validation trigger based on showErrors option
   * @returns {string} - 'input' or 'change'
   */
  getValidationEventType() {
    const showErrors = getSchemaXOption(this.instance.schema, "showErrors") ?? this.instance.jedison.getOption("showErrors");
    return showErrors === "input" ? "input" : "change";
  }
  /**
   * Add event listeners to ui elements
   */
  addEventListeners() {
  }
  /**
   * Clears any stored event listeners that might persist
   * This method can be overridden by subclasses to provide custom cleanup logic
   */
  clearStoredEventListeners() {
    if (this.storedEventListeners) {
      this.storedEventListeners.forEach((listener) => {
        if (listener.element && listener.handler) {
          listener.element.removeEventListener(listener.eventType || "click", listener.handler);
        }
      });
    }
    this.storedEventListeners = [];
  }
  /**
   * Clears the click listeners registered by appendSchemaButtons(). Separate
   * from clearStoredEventListeners() so editors that clear the latter on
   * every refreshUI() (e.g. EditorArrayNav) don't also detach the schema
   * buttons, which are only ever appended once and never rebuilt (issue #79).
   */
  clearSchemaButtonListeners() {
    if (this.schemaButtonListeners) {
      this.schemaButtonListeners.forEach((listener) => {
        if (listener.element && listener.handler) {
          listener.element.removeEventListener(listener.eventType || "click", listener.handler);
        }
      });
    }
    this.schemaButtonListeners = [];
  }
  /**
   * Shows validation error messages in the editor container.
   */
  showValidationErrors(errors, force = false) {
    errors = errors.filter((error) => {
      return error.path === this.instance.path;
    });
    this.control.messages.innerHTML = "";
    this.showingValidationErrors = false;
    this.setAriaInvalid(false);
    const neverShowErrors = this.instance.jedison.getOption("showErrors") === "never" || getSchemaXOption(this.instance.schema, "showErrors") === "never";
    if (neverShowErrors && !force || errors.length === 0) {
      return;
    }
    const muteValidationMessages = getSchemaXOption(this.instance.schema, "muteValidationMessages") ?? this.instance.jedison.getOption("muteValidationMessages") ?? [];
    let hasErrors = false;
    errors.forEach((error) => {
      if (muteValidationMessages.includes(error.constraint)) {
        return;
      }
      error.messages.forEach((message) => {
        let invalidFeedback;
        if (error.type === "error") {
          hasErrors = true;
          invalidFeedback = this.getErrorFeedback({
            message: this.purifyMessage(message)
          });
        } else {
          invalidFeedback = this.getWarningFeedback({
            message: this.purifyMessage(message)
          });
        }
        this.control.messages.appendChild(invalidFeedback);
      });
    });
    if (hasErrors) {
      this.setAriaInvalid(true);
    }
    this.showingValidationErrors = true;
  }
  setAriaInvalid(invalid) {
    if (this.control.input) {
      if (invalid) {
        this.control.input.setAttribute("aria-invalid", "true");
      } else {
        this.control.input.removeAttribute("aria-invalid");
      }
    }
  }
  /**
   * Get an error message container
   */
  getErrorFeedback(config) {
    return this.theme.getErrorFeedback(config);
  }
  /**
   * Get an error message container
   */
  getWarningFeedback(config) {
    return this.theme.getWarningFeedback(config);
  }
  /**
   * Disables the editor
   */
  disable() {
    this.disabled = true;
    this.refreshUI();
  }
  /**
   * Enables the editor
   */
  enable() {
    this.disabled = false;
    this.refreshUI();
  }
  /**
   * Messages can contain data, like property names, so they are purified like titles are
   */
  purifyMessage(message) {
    return this.purifyEnabled ? this.purifyContent(message, this.instance.jedison.getOption("domPurifyOptions")) : message;
  }
  /**
   * Clean out HTML tags from txt
   */
  purifyContent(content, domPurifyOptions) {
    if (this.instance.jedison.getOption("purifyHtml") && typeof window !== "undefined" && window.DOMPurify) {
      const cacheKey = JSON.stringify([content, domPurifyOptions]);
      if (this.purifyCache.has(cacheKey)) {
        return this.purifyCache.get(cacheKey);
      }
      const clean = window.DOMPurify.sanitize(content, domPurifyOptions);
      this.purifyCache.set(cacheKey, clean);
      return clean;
    } else {
      return new window.DOMParser().parseFromString(content, "text/html").body.textContent;
    }
  }
  getHtmlFromMarkdown(content) {
    if (this.markdownCache.has(content)) {
      return this.markdownCache.get(content);
    }
    const html = window.marked.parse(content);
    this.markdownCache.set(content, html);
    return html;
  }
  getTitle() {
    let titleFromSchema = false;
    const key = this.instance.getKey();
    this.title = isSet(key) ? escapeHtml(key) : key;
    const schemaTitle = getSchemaTitle(this.instance.schema);
    if (isSet(schemaTitle)) {
      this.title = schemaTitle;
      titleFromSchema = true;
    }
    if (titleFromSchema) {
      this.title = compileTemplate(this.title, this.instance.getTemplateData(this.title));
      this.title = this.markdownEnabled ? this.getHtmlFromMarkdown(this.title) : this.title;
      const domPurifyOptions = combineDeep({}, this.instance.jedison.getOption("domPurifyOptions"), {
        FORBID_TAGS: ["p"]
      });
      this.title = this.purifyEnabled ? this.purifyContent(this.title, domPurifyOptions) : this.title;
    }
    return this.title;
  }
  getDescription() {
    const summary = getSchemaSummary(this.instance.schema);
    const fullDescription = this.instance.schema.description;
    if (isSet(summary) && isString(fullDescription) && fullDescription !== summary) {
      const domPurifyOptions = this.instance.jedison.getOption("domPurifyOptions");
      const summaryPurifyOptions = combineDeep({}, domPurifyOptions, { FORBID_TAGS: ["p"] });
      this.description = '<details class="jedi-summary"><summary>' + this.renderAnnotation(summary, summaryPurifyOptions) + "</summary>" + this.renderAnnotation(fullDescription, domPurifyOptions) + "</details>";
      return this.description;
    }
    const schemaDescription = getSchemaDescription(this.instance.schema);
    if (isSet(schemaDescription)) {
      this.description = this.renderAnnotation(schemaDescription, this.instance.jedison.getOption("domPurifyOptions"));
    }
    return this.description;
  }
  renderAnnotation(text, domPurifyOptions) {
    let html = compileTemplate(text, this.instance.getTemplateData(this.description));
    html = this.markdownEnabled ? this.getHtmlFromMarkdown(html) : html;
    return this.purifyEnabled ? this.purifyContent(html, domPurifyOptions) : html;
  }
  getInfo(schema = null) {
    const _schema = schema ?? this.instance.schema;
    const schemaInfo = getSchemaXOption(_schema, "info");
    if (!isSet(schemaInfo)) {
      return schemaInfo;
    }
    const domPurifyOptions = this.instance.jedison.getOption("domPurifyOptions");
    if (isSet(schemaInfo.title)) {
      schemaInfo.title = this.markdownEnabled ? this.getHtmlFromMarkdown(schemaInfo.title) : schemaInfo.title;
      schemaInfo.title = this.purifyEnabled ? this.purifyContent(schemaInfo.title, domPurifyOptions) : schemaInfo.title;
    }
    if (isSet(schemaInfo.content)) {
      schemaInfo.content = this.markdownEnabled ? this.getHtmlFromMarkdown(schemaInfo.content) : schemaInfo.content;
      schemaInfo.content = this.purifyEnabled ? this.purifyContent(schemaInfo.content, domPurifyOptions) : schemaInfo.content;
    }
    return schemaInfo;
  }
  // Per-path view state on the shared root, so it survives an editor being
  // rebuilt or replaced (e.g. an if/then/else branch swap).
  getPersistentState(key, fallback) {
    const pathState = this.instance.jedison.persistentState[this.instance.path];
    const value = isSet(pathState) ? pathState[key] : void 0;
    return isSet(value) ? value : fallback;
  }
  setPersistentState(key, value) {
    const store = this.instance.jedison.persistentState;
    if (!isSet(store[this.instance.path])) {
      store[this.instance.path] = {};
    }
    store[this.instance.path][key] = value;
  }
  refreshLegendWarning() {
  }
  /**
   * Updates control UI when its state changes
   */
  refreshUI() {
    this.refreshDisabledState();
    this.refreshTemplates();
  }
  refreshDisabledState() {
    const interactiveElements = this.control.container.querySelectorAll("button, input, select, textarea");
    interactiveElements.forEach((element) => {
      if (this.disabled || this.readOnly && !this.isTextLike(element) || element.hasAttribute("always-disabled")) {
        element.setAttribute("disabled", "");
      } else {
        element.removeAttribute("disabled", "");
      }
      if (element.hasAttribute("always-enabled")) {
        element.removeAttribute("disabled", "");
      }
    });
    if (this.control.jsonData && this.control.jsonData.input) {
      this.control.jsonData.input.readOnly = this.disabled || this.readOnly;
    }
  }
  refreshTemplates() {
    if (this.control.legendText && this.getTitle()) {
      this.control.legendText.innerHTML = this.getTitle();
    }
    if (this.control.labelText && this.getTitle()) {
      this.control.labelText.innerHTML = this.getTitle();
    }
    if (this.control.description && this.getDescription()) {
      this.control.description.innerHTML = this.getDescription();
    }
  }
  /**
   * Transforms the input value if necessary before value set
   */
  sanitize(value) {
    return value;
  }
  /**
   * Refreshes the JSON data input size to match content
   */
  refreshJsonDataInputSize() {
    if (this.control && this.control.jsonData && this.control.jsonData.input) {
      const input = this.control.jsonData.input;
      input.style.height = "auto";
      input.style.height = input.scrollHeight + "px";
      setTimeout(() => {
        if (input) {
          input.scrollTop = 0;
        }
      });
    }
  }
  /**
   * Refreshes the JSON data input with current instance value
   */
  refreshJsonData() {
    if (this.control && this.control.jsonData && this.control.jsonData.input) {
      this.control.jsonData.input.value = JSON.stringify(this.instance.getValue(), null, 2);
    }
  }
  getNextChildPath(path) {
    const currentDepth = this.instance.path.split(this.instance.jedison.pathSeparator).length;
    const targetSegments = path.split(this.instance.jedison.pathSeparator);
    if (targetSegments.length <= currentDepth) return null;
    return targetSegments.slice(0, currentDepth + 1).join(this.instance.jedison.pathSeparator);
  }
  navigateTo(path) {
    if (path === this.instance.path) {
      this.control.container.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }
    const nextChildPath = this.getNextChildPath(path);
    if (!nextChildPath) return;
    const child = this.instance.children.find((c) => c.path === nextChildPath);
    if (child == null ? void 0 : child.ui) {
      child.ui.navigateTo(path);
    }
  }
  /**
   * Destroys the editor
   */
  destroy() {
    this.clearStoredEventListeners();
    this.clearSchemaButtonListeners();
    if (this.control.container && this.control.container.parentNode) {
      this.control.container.parentNode.removeChild(this.control.container);
    }
    Object.keys(this).forEach((key) => {
      delete this[key];
    });
  }
}
class EditorIfThenElse extends Editor {
  static resolves(schema) {
    const schemaIf = getSchemaIf(schema);
    return isSet(schemaIf);
  }
  build() {
    this.control = this.theme.getIfThenElseControl({
      title: "Options",
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      id: this.getIdFromPath(this.instance.path),
      description: getSchemaDescription(this.instance.schema)
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    const activeContainer = this.instance.activeInstance.ui.control.container;
    if (this.control.childrenSlot.firstChild !== activeContainer) {
      this.control.childrenSlot.innerHTML = "";
      this.control.childrenSlot.appendChild(activeContainer);
    }
    this.control.switcherSlot = this.instance.activeInstance.ui.control.switcherSlot;
    if (this.disabled || this.instance.isReadOnly()) {
      this.instance.activeInstance.ui.disable();
    } else {
      this.instance.activeInstance.ui.enable();
    }
  }
  getErrorFeedback(config) {
    return this.theme.getAlert(config);
  }
}
class InstanceIfThenElse extends Instance {
  setUI() {
    this.ui = new EditorIfThenElse(this);
  }
  prepare() {
    this.instances = [];
    this.instanceStartingValues = [];
    this.instanceWithoutIf = null;
    this.activeInstance = null;
    this.index = 0;
    this.schemas = [];
    this.ifThenElseSchemas = [];
    this.schema = clone(this.schema);
    this.traverseSchema(this.schema);
    delete this.schema.if;
    delete this.schema.then;
    delete this.schema.else;
    this.ifThenElseSchemas.forEach((item) => {
      if (isSet(item.then)) {
        this.schemas.push(mergeDeep({}, clone(this.schema), item.then));
      }
      if (isSet(item.else)) {
        this.schemas.push(mergeDeep({}, clone(this.schema), item.else));
      }
    });
    const schemaClone = clone(this.schema);
    delete schemaClone.if;
    delete schemaClone.then;
    delete schemaClone.else;
    this.instanceWithoutIf = this.jedison.createInstance({
      jedison: this.jedison,
      schema: schemaClone,
      originalSchema: this.originalSchema,
      path: this.path,
      parent: this.parent,
      arrayTemplateData: this.arrayTemplateData
    });
    this.schemas.forEach((schema) => {
      const instance = this.jedison.createInstance({
        jedison: this.jedison,
        schema,
        originalSchema: this.originalSchema,
        path: this.path,
        parent: this.parent,
        arrayTemplateData: this.arrayTemplateData
      });
      this.instanceStartingValues.push(instance.getValue());
      this.instances.push(instance);
    });
    this.on("set-value", (value, initiator) => {
      this.changeValue(value, initiator);
    });
    const ifValue = this.instanceWithoutIf.getValueRaw();
    this.changeValue(ifValue);
  }
  changeValue(value, initiator = "api") {
    const withoutIf = this.getWithoutIfValueFromValue(value);
    const fittestIndex = this.getFittestIndex(withoutIf);
    const indexChanged = fittestIndex !== this.index;
    this.index = fittestIndex;
    this.activeInstance = this.instances[fittestIndex];
    this.activeInstance.register();
    this.instances.forEach((instance, index2) => {
      instance.off("notifyParent");
      if (instance.children && isObject$1(value)) {
        instance.children.forEach((child) => {
          const shouldUpdateValue = child.isMultiple && hasOwn(value, child.getKey());
          if (shouldUpdateValue) {
            child.setValue(value[child.getKey()], true, "api");
          }
        });
      }
      const startingValue = this.instanceStartingValues[index2];
      let instanceValue = value;
      if (isObject$1(startingValue) && isObject$1(value)) {
        if (indexChanged && initiator !== "api") {
          instanceValue = overwriteExistingProperties(startingValue, withoutIf);
        } else {
          const audacity = this.jedison.getOption("audacity");
          if (audacity && initiator === "api" && index2 === fittestIndex) {
            const prePassValue = mergeDeep({}, instance.getValue(), value);
            instance.setValue(prePassValue, false, "api");
          }
          const currentValue = instance.getValue();
          instanceValue = overwriteExistingProperties(currentValue, value);
        }
      }
      if (indexChanged) {
        this.jedison.updateInstancesWatchedData();
      }
      instance.setValue(instanceValue, false, initiator);
      instance.on("notifyParent", (initiator2) => {
        const value2 = instance.getValueRaw();
        this.changeValue(value2, initiator2);
        this.emit("notifyParent", initiator2);
        this.emit("change", initiator2);
      });
    });
    if (initiator === "api" && this.hasNullableFields(this.activeInstance)) {
      this.activeInstance.setValue(value, false, "secondary");
    }
    this.activeInstance.register();
    this.value = this.activeInstance.getValueRaw();
  }
  getWithoutIfValueFromValue(value) {
    let withoutIf = this.instanceWithoutIf.getValue();
    if (isObject$1(withoutIf) && isObject$1(value)) {
      withoutIf = overwriteExistingProperties(withoutIf, value);
      this.ifThenElseSchemas.forEach((item) => {
        var _a;
        Object.keys(((_a = item.if) == null ? void 0 : _a.properties) ?? {}).forEach((key) => {
          if (hasOwn(value, key)) {
            withoutIf[key] = value[key];
          }
        });
      });
      return withoutIf;
    }
    return value;
  }
  traverseSchema(schema) {
    const schemaIf = getSchemaIf(schema);
    if (isSet(schemaIf)) {
      const schemaThen = getSchemaThen(schema);
      const schemaElse = getSchemaElse(schema);
      this.ifThenElseSchemas.push({
        if: schemaIf,
        then: isSet(schemaThen) ? schemaThen : {}
      });
      this.ifThenElseSchemas.push({
        if: schemaIf,
        else: isSet(schemaElse) ? schemaElse : {}
      });
    }
  }
  /**
   * Check if an instance has nullable fields in its schema or children
   */
  hasNullableFields(instance) {
    if (!instance) return false;
    if (this.isNullableSchema(instance.schema)) {
      return true;
    }
    if (instance.children) {
      return instance.children.some((child) => this.hasNullableFields(child));
    }
    return false;
  }
  /**
   * Check if a schema is nullable (has x-format: 'number-nullable' or similar nullable formats)
   */
  isNullableSchema(schema) {
    if (!schema) return false;
    if (schema["x-format"] && schema["x-format"].includes("nullable")) {
      return true;
    }
    if (Array.isArray(schema.type) && schema.type.includes("null")) {
      return true;
    }
    if (schema.properties) {
      return Object.values(schema.properties).some((prop) => this.isNullableSchema(prop));
    }
    return false;
  }
  /**
   * Returns the index of the instance that has less validation errors
   */
  getFittestIndex(value) {
    let fittestIndex = this.index;
    const key = this.getKey();
    this.ifThenElseSchemas.forEach((schema, index2) => {
      if (schema.if === true) {
        fittestIndex = 0;
      } else if (schema.if === false) {
        fittestIndex = 1;
      } else {
        const testSchema = isSet(this.schema.type) ? { ...schema.if, type: this.schema.type } : schema.if;
        const ifErrors = this.jedison.validator.getErrors(value, testSchema, key, this.path);
        if (ifErrors.length === 0 && schema.then) {
          fittestIndex = index2;
        }
        if (ifErrors.length > 0 && schema.else) {
          fittestIndex = index2;
        }
      }
    });
    return fittestIndex;
  }
  hasNestedValidationErrors() {
    return this.activeInstance ? this.activeInstance.hasNestedValidationErrors() : false;
  }
  destroy() {
    if (this.instanceWithoutIf) {
      this.instanceWithoutIf.destroy();
    }
    this.instances.forEach((instance) => {
      instance.destroy();
    });
    super.destroy();
  }
}
class InstanceMultiple extends Instance {
  // A Multiple's real value always comes from resolving the active branch
  // (see switchInstance()) - never from its own wrapper schema. The base
  // class's type-based placeholder (e.g. {} when the wrapper also declares
  // "type": "object" alongside oneOf, a common x-discriminator pattern) is
  // not real data, but prepare()/switchInstance() below can't tell it apart
  // from one - propagating it stomps the freshly built branch's own
  // x-defaultProperties-activated children right after creation.
  setInitialValue() {
  }
  prepare() {
    this.instances = [];
    this.activeInstance = null;
    this.index = 0;
    this.schemas = [];
    this.switcherOptionValues = [];
    this.switcherOptionsLabels = [];
    this.isMultiple = true;
    this.on("set-value", () => {
      this.onSetValue();
    });
    const schemaType = getSchemaType(this.schema);
    if (isSet(getSchemaAnyOf(this.schema)) || isSet(getSchemaOneOf(this.schema))) {
      const schemasOf = isSet(getSchemaAnyOf(this.schema)) ? getSchemaAnyOf(this.schema) : getSchemaOneOf(this.schema);
      const schemaCopy = clone(this.schema);
      delete schemaCopy["anyOf"];
      delete schemaCopy["oneOf"];
      delete schemaCopy["options"];
      schemasOf.forEach((schema, index2) => {
        schema = { ...schemaCopy, ...schema };
        let switcherOptionsLabel = "Option-" + (index2 + 1);
        const switcherTitle = getSchemaXOption(schema, "switcherTitle");
        const schemaTitle = getSchemaTitle(schema);
        const schemaDescription = getSchemaDescription(schema);
        if (isSet(schemaDescription)) {
          switcherOptionsLabel = schemaDescription;
        }
        if (isSet(schemaTitle)) {
          switcherOptionsLabel = schemaTitle;
        }
        if (isSet(switcherTitle)) {
          switcherOptionsLabel = switcherTitle;
        }
        this.switcherOptionValues.push(index2);
        this.switcherOptionsLabels.push(switcherOptionsLabel);
        this.schemas.push(schema);
      });
    } else if (isArray(schemaType)) {
      schemaType.forEach((type2, index2) => {
        const schemaClone = mergeDeep(this.schema);
        const schema = {
          ...schemaClone,
          ...{ type: type2, title: type2[0].toUpperCase() + type2.slice(1) }
        };
        if (isSet(schemaClone.title)) {
          schema.title = schemaClone.title;
        }
        this.switcherOptionValues.push(index2);
        this.switcherOptionsLabels.push(type2.charAt(0).toUpperCase() + type2.slice(1));
        this.schemas.push(schema);
      });
    } else if (schemaType === "any" || !schemaType) {
      const schemaClone = clone(this.schema);
      this.schemas = [
        { ...schemaClone, ...{ type: "string" } },
        { ...schemaClone, ...{ type: "boolean" } },
        { ...schemaClone, ...{ type: "integer" } },
        { ...schemaClone, ...{ type: "number" } },
        { ...schemaClone, ...{ type: "array" } },
        { ...schemaClone, ...{ type: "object" } },
        { ...schemaClone, ...{ type: "null" } }
      ];
      this.schemas.forEach((schema, index2) => {
        this.switcherOptionValues.push(index2);
      });
      this.switcherOptionsLabels = [
        "String",
        "Boolean",
        "Integer",
        "Number",
        "Array",
        "Object",
        "Null"
      ];
    }
    const switcherTypeLabels = getSchemaXOption(this.schema, "switcherTypeLabels") ?? this.jedison.getOption("switcherTypeLabels");
    if (switcherTypeLabels && typeof switcherTypeLabels === "object") {
      this.switcherOptionsLabels = this.switcherOptionsLabels.map(
        (label) => hasOwn(switcherTypeLabels, label) ? switcherTypeLabels[label] : label
      );
    }
    this.schemas.forEach((schema) => {
      if (isSet(schema.default) && isString(schema.type)) {
        const defaultType = getType(schema.default);
        const fits = defaultType === schema.type || defaultType === "integer" && schema.type === "number";
        if (!fits) {
          delete schema.default;
        }
      }
    });
    this.schemas.forEach((schema) => {
      const instance = this.jedison.createInstance({
        jedison: this.jedison,
        schema,
        path: this.path,
        parent: this.parent,
        value: clone(this.value)
      });
      if (isSet(this.value)) {
        instance.setValue(this.value, false);
      }
      instance.unregister();
      instance.off("notifyParent");
      instance.on("notifyParent", (initiator) => {
        this.value = this.activeInstance.getValueRaw();
        this.emit("change", initiator);
        this.emit("notifyParent", initiator);
      });
      this.instances.push(instance);
      this.register();
    });
    const fittestIndex = this.getFittestIndex(this.value);
    this.switchInstance(fittestIndex, this.value);
  }
  switchInstance(index2, value, initiator = "api") {
    if (this.activeInstance) {
      this.activeInstance.children.forEach((child) => child.unregister());
    }
    this.index = index2;
    this.activeInstance = this.instances[index2];
    if (isSet(value)) {
      this.activeInstance.setValue(value, false, initiator);
    }
    this.activeInstance.children.forEach((child) => child.register());
    const newValue = this.activeInstance.getValueRaw();
    const valueWillChange = different(this.value, newValue);
    this.setValue(newValue, true, initiator);
    if (!valueWillChange) {
      this.emit("change", initiator);
    }
  }
  onSetValue() {
    if (different(this.activeInstance.getValueRaw(), this.value)) {
      const fittestIndex = this.getFittestIndex(this.value);
      this.switchInstance(fittestIndex, this.value);
    }
  }
  /**
   * Returns the index of the instance that has less validation errors
   */
  getRegistrableChildren() {
    return this.activeInstance ? this.activeInstance.getRegistrableChildren() : [];
  }
  getFittestIndex(value) {
    const discriminator = getSchemaXOption(this.schema, "discriminator");
    if (isSet(discriminator) && isObject$1(value)) {
      const propName = isString(discriminator) ? discriminator : discriminator.propertyName;
      const discriminatorValue = value[propName];
      if (isSet(discriminatorValue)) {
        for (let index2 = 0; index2 < this.schemas.length; index2++) {
          const schema = this.schemas[index2];
          const propSchema = schema.properties && schema.properties[propName];
          if (propSchema) {
            const propErrors = this.jedison.validator.getErrors(discriminatorValue, propSchema, propName, this.path);
            if (propErrors.length === 0) return index2;
          }
        }
      }
    }
    let fittestIndex;
    let championErrors;
    for (let index2 = 0; index2 < this.instances.length; index2++) {
      const instance = this.instances[index2];
      const testValue = isSet(value) ? value : instance.getValueRaw();
      const instanceErrors = this.jedison.validator.getErrors(testValue, instance.schema, this.getKey(), this.path);
      if (instanceErrors.length === 0) {
        fittestIndex = index2;
        break;
      }
      if (fittestIndex === void 0 || championErrors === void 0 || instanceErrors.length < championErrors.length) {
        fittestIndex = index2;
        championErrors = instanceErrors;
      }
    }
    return fittestIndex;
  }
  hasNestedValidationErrors() {
    return this.activeInstance ? this.activeInstance.hasNestedValidationErrors() : false;
  }
  destroy() {
    this.instances.forEach((instance) => {
      instance.destroy();
    });
    super.destroy();
  }
}
class InstanceBoolean extends Instance {
}
class InstanceObject extends Instance {
  prepare() {
    this.properties = {};
    this.requiredProperties = /* @__PURE__ */ new Set();
    this.schemaPatternProperties = getSchemaPatternProperties(this.schema);
    this.schemaAdditionalProperties = getSchemaAdditionalProperties(this.schema);
    const schemaProperties = getSchemaProperties(this.schema);
    const schemaRequired = getSchemaRequired(this.schema);
    const initialValue = clone(this.value);
    if (isSet(schemaProperties)) {
      Object.keys(schemaProperties).forEach((key) => {
        let schema = schemaProperties[key];
        if (isObject$1(schema) && this.jedison.refParser && this.jedison.refParser.hasRef(schema) && !schema["x-recursive"]) {
          schema = this.jedison.refParser.expand(schema);
          schemaProperties[key] = schema;
        }
        this.properties[key] = { schema };
        let musstCreateChild = true;
        const isRecursive = isSet(schema["x-recursive"]);
        const optionsDeactivateNonRequired = this.jedison.getOption("deactivateNonRequired");
        const deactivateNonRequired = getSchemaXOption(this.schema, "deactivateNonRequired");
        const schemaDeactivateNonRequired = getSchemaXOption(schema, "deactivateNonRequired");
        const isReq = this.isRequired(key);
        if (!isReq && isSet(optionsDeactivateNonRequired) && optionsDeactivateNonRequired === true) {
          musstCreateChild = false;
        }
        if (!isReq && isSet(deactivateNonRequired) && deactivateNonRequired === true) {
          musstCreateChild = false;
        }
        if (!isReq && isSet(schemaDeactivateNonRequired) && schemaDeactivateNonRequired === true) {
          musstCreateChild = false;
        }
        if (!isReq && isRecursive) {
          musstCreateChild = false;
        }
        const defaultProperties = getSchemaXOption(this.schema, "defaultProperties");
        const hasDefaultProperties = isArray(defaultProperties);
        const propertyDefaultProperty = getSchemaXOption(schema, "defaultProperty");
        const hasPropertyDefaultProperty = isSet(propertyDefaultProperty);
        const isDefaultProperty = hasPropertyDefaultProperty ? propertyDefaultProperty === true : hasDefaultProperties && defaultProperties.includes(key);
        if (!isReq && (hasDefaultProperties || hasPropertyDefaultProperty) && !isDefaultProperty) {
          musstCreateChild = false;
        }
        if (!isReq && !isRecursive && isDefaultProperty) {
          musstCreateChild = true;
        }
        if (musstCreateChild) {
          this.createChild(schema, key, hasOwn(initialValue, key) ? initialValue[key] : void 0, isDefaultProperty);
        }
      });
    }
    if (isSet(schemaRequired) && this.jedison.isEditor && this.jedison.getOption("enforceRequired") === true) {
      schemaRequired.forEach((requiredProperty) => {
        this.requiredProperties.add(requiredProperty);
        if (!hasOwn(this.properties, requiredProperty)) {
          this.properties[requiredProperty] = {};
          this.createChild({}, requiredProperty, hasOwn(initialValue, requiredProperty) ? initialValue[requiredProperty] : void 0);
        }
      });
    }
    this.refreshInstances();
    this.on("set-value", (value, initiator) => {
      this.addMissingRequiredPropertiesToValue(value);
      this.removeNotListedPropertiesFromValue(value);
      this.refreshInstances(initiator);
    });
  }
  removeNotListedPropertiesFromValue(value) {
    const schemaEnforceAdditionalProperties = getSchemaXOption(this.schema, "enforceAdditionalProperties");
    const enforceAdditionalProperties = isSet(schemaEnforceAdditionalProperties) ? schemaEnforceAdditionalProperties : this.jedison.getOption("enforceAdditionalProperties");
    const schemaAdditionalProperties = this.schemaAdditionalProperties;
    const schemaPatternProperties = this.schemaPatternProperties || {};
    if (this.jedison.isEditor && enforceAdditionalProperties && isSet(schemaAdditionalProperties) && schemaAdditionalProperties === false) {
      const compiledPatterns2 = Object.keys(schemaPatternProperties).map((p) => compilePattern(p));
      Object.keys(value).forEach((propertyName) => {
        const matchesPattern = compiledPatterns2.some((re) => re.test(propertyName));
        if (!hasOwn(this.properties, propertyName) && !matchesPattern) {
          delete value[propertyName];
        }
      });
    }
  }
  addMissingRequiredPropertiesToValue(value) {
    const enforceRequired = getSchemaXOption(this.schema, "enforceRequired") ?? this.jedison.getOption("enforceRequired");
    if (this.jedison.isEditor && enforceRequired) {
      this.requiredProperties.forEach((propertyName) => {
        if (!hasOwn(value, propertyName)) {
          value[propertyName] = this.getChild(propertyName).getValue();
        }
      });
    }
  }
  /**
   * Returns true if the property is required
   */
  isRequired(property) {
    const schemaRequired = getSchemaRequired(this.schema);
    const inSchemaRequired = isSet(schemaRequired) && schemaRequired.includes(property);
    const inSchemaDependentRequired = this.isDependentRequired(property);
    return inSchemaRequired || inSchemaDependentRequired;
  }
  /**
   * Returns true if the property is dependent required
   */
  isDependentRequired(property) {
    const dependentRequired2 = getSchemaDependentRequired(this.schema);
    if (isSet(dependentRequired2)) {
      let missingProperties = [];
      Object.keys(dependentRequired2).forEach((key) => {
        if (isSet(this.value[key])) {
          const requiredProperties = dependentRequired2[key];
          if (isArray(requiredProperties)) {
            missingProperties = requiredProperties.filter((property2) => {
              return !hasOwn(this.value, property2);
            });
          }
        }
      });
      return missingProperties.includes(property);
    }
    return false;
  }
  createChild(schema, key, value, activate = false) {
    const instance = this.jedison.createInstance({
      jedison: this.jedison,
      schema,
      path: this.path + this.jedison.pathSeparator + key,
      parent: this,
      value: clone(value)
    });
    this.children.push(instance);
    this.sortChildrenByPropertyOrder();
    this.value[key] = instance.getValue();
    const deactivateNonRequired = getSchemaXOption(this.schema, "deactivateNonRequired") ?? this.jedison.getOption("deactivateNonRequired");
    if (!this.isRequired(key) && isSet(deactivateNonRequired) && deactivateNonRequired === true && !activate) {
      instance.deactivate();
    }
    this.onChildChange();
    return instance;
  }
  deleteChild(key) {
    for (let i = this.children.length - 1; i >= 0; i--) {
      const instance = this.children[i];
      if (instance.getKey() === key) {
        instance.destroy();
        this.children.splice(i, 1);
        this.onChildChange();
      }
    }
  }
  getChild(key) {
    return this.children.find((instance) => {
      return key === instance.getKey().split(this.jedison.pathSeparator).pop();
    });
  }
  getPropertySchema(propertyName) {
    let schema;
    const schemaAdditionalProperties = this.schemaAdditionalProperties;
    const schemaProperties = getSchemaProperties(this.schema);
    const schemaPatternProperties = this.schemaPatternProperties;
    if (isSet(schemaProperties) && hasOwn(schemaProperties, propertyName)) {
      schema = schemaProperties[propertyName];
    } else if (isSet(schemaPatternProperties)) {
      for (const pattern2 of Object.keys(schemaPatternProperties)) {
        if (compilePattern(pattern2).test(propertyName)) {
          schema = schemaPatternProperties[pattern2];
          break;
        }
      }
    }
    if (notSet(schema) && isSet(schemaAdditionalProperties)) {
      schema = schemaAdditionalProperties;
    }
    if (notSet(schema)) {
      schema = {};
    }
    return schema;
  }
  onChildChange(initiator) {
    const value = {};
    this.children.forEach((child) => {
      if (child.isActive) {
        const propertyName = child.getKey();
        if (propertyName === "__proto__") {
          Object.defineProperty(value, propertyName, {
            value: child.getValueRaw(),
            enumerable: true
          });
        } else {
          value[propertyName] = child.getValueRaw();
        }
      }
    });
    this.value = value;
    this.jedison.emit("instance-change", this, initiator);
    this.emit("change", initiator);
    if (!this.refreshingInstances) {
      this.emit("notifyParent", initiator);
    }
  }
  /**
   * Sorts the children of the current instance based on their `propertyOrder` value in ascending order.
   * The sorting is done using the `propertyOrder` obtained from each child's schema, which should be a number.
   * If a child does not have a valid `propertyOrder` (i.e., the value is not a number), it will be placed after the child with a valid `propertyOrder`.
   * @returns {void} This function modifies the `children` array of the instance in place.
   */
  sortChildrenByPropertyOrder() {
    this.children = this.children.sort((a, b) => {
      const propertyOrderA = getSchemaXOption(a.schema, "propertyOrder");
      const propertyOrderB = getSchemaXOption(b.schema, "propertyOrder");
      const isValidNumberA = isNumber(propertyOrderA);
      const isValidNumberB = isNumber(propertyOrderB);
      if (!isValidNumberA && isValidNumberB) {
        return 1;
      }
      if (isValidNumberA && !isValidNumberB) {
        return -1;
      }
      if (propertyOrderA < propertyOrderB) {
        return -1;
      }
      if (propertyOrderA > propertyOrderB) {
        return 1;
      }
      return 0;
    });
  }
  refreshInstances(initiator) {
    const wasRefreshing = this.refreshingInstances;
    this.refreshingInstances = true;
    const value = this.getValue();
    if (!isObject$1(value)) {
      this.refreshingInstances = wasRefreshing;
      return;
    }
    const childMap = /* @__PURE__ */ new Map();
    for (const child of this.children) {
      childMap.set(child.getKey(), child);
    }
    Object.keys(value).forEach((propertyName) => {
      const child = childMap.get(propertyName);
      if (child) {
        child.activate();
        const oldValue = child.getValueRaw();
        const newValue = value[propertyName];
        if (different(oldValue, newValue)) {
          const finalValue = child.setValue(newValue, false, initiator);
          value[propertyName] = finalValue;
        }
      } else {
        const schema = this.getPropertySchema(propertyName);
        this.createChild(schema, propertyName, value[propertyName], true);
      }
    });
    const keepMissingSchemaFields = this.jedison.getOption("keepMissingSchemaFields");
    for (let i = this.children.length - 1; i >= 0; i--) {
      const instance = this.children[i];
      const propertyName = instance.getKey();
      if (notSet(value[propertyName])) {
        const isSchemaProperty = hasOwn(this.properties, propertyName);
        if (isSchemaProperty && keepMissingSchemaFields) {
          continue;
        }
        if (childMap.has(propertyName)) {
          instance.deactivate();
        } else {
          this.deleteChild(propertyName);
        }
      }
    }
    this.sortChildrenByPropertyOrder();
    this.value = value;
    this.refreshingInstances = wasRefreshing;
  }
}
class InstanceArray extends Instance {
  prepare() {
    this.schemaItems = getSchemaItems(this.schema);
    if (isObject$1(this.schemaItems) && this.jedison.refParser && this.jedison.refParser.hasRef(this.schemaItems) && !this.schemaItems["x-recursive"]) {
      this.schemaItems = this.jedison.refParser.expand(this.schemaItems);
      this.schema.items = this.schemaItems;
    }
    this.schemaPrefixItems = getSchemaPrefixItems(this.schema);
    const schemaMinItems = getSchemaMinItems(this.schema);
    const schemaEnforceMinItems = getSchemaXOption(this.schema, "enforceMinItems");
    const enforceMinItems = isSet(schemaEnforceMinItems) ? schemaEnforceMinItems : this.jedison.getOption("enforceMinItems");
    const isEditor = this.jedison.isEditor;
    const hasEnforceMinItems = isSet(enforceMinItems) && enforceMinItems === true;
    const hasMinItems = isSet(schemaMinItems);
    if (isEditor && hasEnforceMinItems && hasMinItems) {
      for (let i = 0; i < schemaMinItems; i++) {
        this.addItem();
      }
    }
    this.refreshChildren();
    this.on("set-value", () => {
      this.refreshChildren();
    });
  }
  createItemInstance(index2) {
    let schema;
    const itemsCount = this.children.length;
    const schemaItems = this.schemaItems;
    const schemaPrefixItems = this.schemaPrefixItems;
    schema = isSet(schemaItems) ? schemaItems : {};
    const hasPrefixItemsSchema = isSet(schemaPrefixItems) && isSet(schemaPrefixItems[itemsCount]);
    if (hasPrefixItemsSchema) {
      schema = schemaPrefixItems[itemsCount];
    }
    return this.jedison.createInstance({
      jedison: this.jedison,
      schema,
      path: this.path + this.jedison.pathSeparator + itemsCount,
      parent: this,
      arrayTemplateData: {
        i0: index2,
        i1: index2 + 1
      }
    });
  }
  setDefaultValue() {
    const schemaDefault = getSchemaDefault(this.schema);
    if (isSet(schemaDefault) && !this.hasInitialValue) {
      this.setValue(schemaDefault);
    }
  }
  move(fromIndex, toIndex, initiator) {
    const raw = this.getValueRaw();
    if (!isArray(raw)) {
      return;
    }
    const value = clone(raw);
    const item = value[fromIndex];
    value.splice(fromIndex, 1);
    value.splice(toIndex, 0, item);
    this.setValue(value, true, initiator);
    this.emit("item-move", initiator);
    this.jedison.emit("item-move", initiator);
  }
  addItem(initiator) {
    const tempEditor = this.createItemInstance();
    const raw = this.getValueRaw();
    const value = isArray(raw) ? clone(raw) : [];
    value.push(tempEditor.getValueRaw());
    tempEditor.destroy();
    this.setValue(value, true, initiator);
    const instance = this.children[this.children.length - 1];
    this.emit("item-add", initiator, instance);
    this.jedison.emit("item-add", initiator, instance);
  }
  addItemAfter(afterIndex, initiator) {
    const tempEditor = this.createItemInstance();
    const raw = this.getValueRaw();
    const value = isArray(raw) ? clone(raw) : [];
    value.splice(afterIndex + 1, 0, tempEditor.getValueRaw());
    tempEditor.destroy();
    this.setValue(value, true, initiator);
    const instance = this.children[afterIndex + 1];
    this.emit("item-add", initiator, instance);
    this.jedison.emit("item-add", initiator, instance);
  }
  deleteItem(itemIndex, initiator) {
    const raw = this.getValueRaw();
    if (!isArray(raw)) {
      return;
    }
    const currentValue = clone(raw);
    const newValue = currentValue.filter((item, index2) => index2 !== itemIndex);
    this.setValue(newValue, true, initiator);
    this.emit("item-delete", initiator);
    this.jedison.emit("item-delete", initiator);
  }
  onChildChange(initiator) {
    const value = [];
    this.children.forEach((child) => {
      value.push(child.getValueRaw());
    });
    this.value = value;
    this.jedison.emit("instance-change", this, initiator);
    this.emit("change", initiator);
    this.emit("notifyParent", initiator);
  }
  refreshChildren() {
    const value = this.getValueRaw();
    if (!isArray(value)) {
      this.children.forEach((child) => child.destroy());
      this.children = [];
      return;
    }
    const surplus = this.children.splice(value.length);
    surplus.forEach((child) => child.destroy());
    const correctedValues = [];
    value.forEach((itemValue, index2) => {
      let child = this.children[index2];
      if (!child) {
        child = this.createItemInstance(index2);
        this.children.push(child);
      }
      correctedValues.push(child.setValue(itemValue, false));
    });
    this.value = correctedValues;
  }
}
class InstanceString extends Instance {
}
class InstanceNumber extends Instance {
}
class InstanceNull extends Instance {
}
const glyphicons = {
  properties: "glyphicon glyphicon-list",
  delete: "glyphicon glyphicon-trash",
  add: "glyphicon glyphicon-plus",
  addProperty: "glyphicon glyphicon-plus-sign",
  moveUp: "glyphicon glyphicon-arrow-up",
  moveDown: "glyphicon glyphicon-arrow-down",
  collapse: "glyphicon glyphicon-chevron-down",
  expand: "glyphicon glyphicon-plus",
  // Expand set to plus
  drag: "glyphicon glyphicon-th",
  info: "glyphicon glyphicon-question-sign",
  close: "glyphicon glyphicon-remove",
  edit: "glyphicon glyphicon-pencil",
  view: "glyphicon glyphicon-eye-open",
  save: "glyphicon glyphicon-floppy-disk",
  copy: "glyphicon glyphicon-copy",
  switcher: "glyphicon glyphicon-chevron-down"
};
const bootstrapIcons = {
  properties: "bi bi-card-list",
  delete: "bi bi-trash2",
  add: "bi bi-plus",
  addProperty: "bi bi-plus-circle",
  moveUp: "bi bi-arrow-up",
  moveDown: "bi bi-arrow-down",
  collapse: "bi bi-chevron-down",
  expand: "bi bi-plus",
  drag: "bi bi-grip-vertical",
  info: "bi bi-question-circle",
  close: "bi bi-x",
  edit: "bi bi-pencil",
  view: "bi bi-eye",
  save: "bi bi-floppy",
  copy: "bi bi-clipboard",
  switcher: "bi bi-chevron-down"
};
const fontAwesome3 = {
  properties: "icon-list",
  delete: "icon-trash",
  add: "icon-plus",
  addProperty: "icon-plus-sign",
  moveUp: "icon-arrow-up",
  moveDown: "icon-arrow-down",
  collapse: "icon-chevron-down",
  expand: "icon-plus",
  drag: "icon-th",
  info: "icon-question-sign",
  close: "icon-remove",
  edit: "icon-pencil",
  view: "icon-eye-open",
  save: "icon-save",
  copy: "icon-copy",
  switcher: "icon-chevron-down"
};
const fontAwesome4 = {
  properties: "fa fa-list",
  delete: "fa fa-trash-o",
  add: "fa fa-plus",
  addProperty: "fa fa-plus-circle",
  moveUp: "fa fa-arrow-up",
  moveDown: "fa fa-arrow-down",
  collapse: "fa fa-chevron-down",
  expand: "fa fa-plus",
  drag: "fa fa-th",
  info: "fa fa-question-circle",
  close: "fa fa-times",
  edit: "fa fa-pencil",
  view: "fa fa-eye",
  save: "fa fa-floppy-o",
  copy: "fa fa-clipboard",
  switcher: "fa fa-chevron-down"
};
const fontAwesome5 = {
  properties: "fas fa-list",
  delete: "fas fa-trash",
  add: "fas fa-plus",
  addProperty: "fas fa-plus-circle",
  moveUp: "fas fa-arrow-up",
  moveDown: "fas fa-arrow-down",
  collapse: "fas fa-chevron-down",
  expand: "fas fa-plus",
  drag: "fas fa-grip-vertical",
  info: "fas fa-question-circle",
  close: "fas fa-times",
  edit: "fas fa-pencil-alt",
  view: "fas fa-eye",
  save: "fas fa-save",
  copy: "fas fa-clipboard",
  switcher: "fas fa-chevron-down"
};
const fontAwesome6 = {
  properties: "fa-solid fa-list",
  delete: "fa-solid fa-trash",
  add: "fa-solid fa-plus",
  addProperty: "fa-solid fa-circle-plus",
  moveUp: "fa-solid fa-arrow-up",
  moveDown: "fa-solid fa-arrow-down",
  collapse: "fa-solid fa-chevron-down",
  expand: "fa-solid fa-plus",
  drag: "fa-solid fa-grip-vertical",
  info: "fa-solid fa-circle-question",
  close: "fa-solid fa-xmark",
  edit: "fa-solid fa-pencil",
  view: "fa-solid fa-eye",
  save: "fa-solid fa-floppy-disk",
  copy: "fa-solid fa-clipboard",
  switcher: "fa-solid fa-chevron-down"
};
class EditorBoolean extends Editor {
  sanitize(value) {
    return Boolean(value);
  }
}
class EditorRadios extends EditorBoolean {
  static resolves(schema) {
    return getSchemaType(schema) === "boolean" && (getSchemaXOption(schema, "format") === "radios" || getSchemaXOption(schema, "format") === "radios-inline");
  }
  build() {
    this.control = this.theme.getRadiosControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values: ["false", "true"],
      titles: getSchemaXOption(this.instance.schema, "enumTitles") || ["false", "true"],
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      inline: getSchemaXOption(this.instance.schema, "format") === "radios-inline",
      info: this.getInfo()
    });
  }
  adaptForTable() {
    this.theme.adaptForTableRadiosControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalRadiosControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        const radioValue = radio.value === "true";
        this.instance.setValue(radioValue, true, "user");
      });
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.radios.forEach((radio) => {
      const radioValue = radio.value === "true";
      radio.checked = radioValue === this.instance.getValue();
    });
  }
  setAriaInvalid(invalid) {
    this.control.radios.forEach((radio) => {
      if (invalid) {
        radio.setAttribute("aria-invalid", "true");
      } else {
        radio.removeAttribute("aria-invalid");
      }
    });
  }
}
class EditorBooleanSelect extends EditorBoolean {
  static resolves(schema) {
    return getSchemaType(schema) === "boolean";
  }
  build() {
    this.control = this.theme.getSelectControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values: ["false", "true"],
      titles: getSchemaXOption(this.instance.schema, "enumTitles") || ["false", "true"],
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
  }
  adaptForTable() {
    this.theme.adaptForTableSelectControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalSelectControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      const value = this.control.input.value === "true";
      this.instance.setValue(value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.input.value = this.instance.getValue() === true ? "true" : "false";
  }
}
class EditorBooleanCheckbox extends EditorBoolean {
  static resolves(schema) {
    return getSchemaType(schema) === "boolean" && getSchemaXOption(schema, "format") === "checkbox";
  }
  build() {
    this.control = this.theme.getCheckboxControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      info: this.getInfo()
    });
  }
  adaptForTable(td) {
    this.theme.adaptForTableCheckboxControl(this.control, td);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalCheckboxControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      this.instance.setValue(this.control.input.checked, true, "user");
    });
  }
  sanitize(value) {
    return Boolean(value);
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.input.checked = this.instance.getValue();
  }
}
class EditorString extends Editor {
  sanitize(value) {
    return String(value);
  }
}
class EditorStringRadios extends EditorString {
  static resolves(schema) {
    return getSchemaType(schema) === "string" && (getSchemaXOption(schema, "format") === "radios" || getSchemaXOption(schema, "format") === "radios-inline");
  }
  init() {
    super.init();
    this.setupEnumSource();
  }
  setupEnumSource() {
    const enumSourceRaw = getSchemaXOption(this.instance.schema, "enumSource");
    if (!isSet(enumSourceRaw)) return;
    const enumSource = resolveInstancePath(this.instance.path, enumSourceRaw);
    const src = this.instance.jedison.getInstance(enumSource);
    if (src) this.enumSourceValues = src.getValue();
    this.instance.jedison.watch(enumSource, () => {
      if (!this.control) return;
      const s = this.instance.jedison.getInstance(enumSource);
      if (s) {
        this.enumSourceValues = s.getValue();
        this.refreshOptions();
      }
    });
  }
  getEnumSourceValues() {
    if (this.enumSourceValues !== void 0) {
      if (isArray(this.enumSourceValues)) return this.enumSourceValues;
      if (isObject$1(this.enumSourceValues)) return Object.keys(this.enumSourceValues);
      return [];
    }
    return getSchemaEnum(this.instance.schema) || [];
  }
  build() {
    const values = this.getEnumSourceValues();
    this.control = this.theme.getRadiosControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values,
      titles: getSchemaXOption(this.instance.schema, "enumTitles") || values,
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      inline: getSchemaXOption(this.instance.schema, "format") === "radios-inline",
      info: this.getInfo()
    });
  }
  refreshOptions() {
    const values = this.getEnumSourceValues();
    const titles = getSchemaXOption(this.instance.schema, "enumTitles") || values;
    const id = this.getIdFromPath(this.instance.path);
    const messagesId = id + "-messages";
    const descriptionId = id + "-description";
    const describedBy = messagesId + " " + descriptionId;
    this.control.radioControls.forEach((rc) => {
      if (rc.parentNode) rc.parentNode.removeChild(rc);
    });
    this.control.radios = [];
    this.control.labels = [];
    this.control.radioControls = [];
    this.control.labelTexts = [];
    values.forEach((value, index2) => {
      const radioControl = document.createElement("div");
      const radio = document.createElement("input");
      const label = document.createElement("label");
      const labelText = document.createElement("span");
      radio.setAttribute("type", "radio");
      radio.setAttribute("id", id + "-" + index2);
      radio.setAttribute("name", id);
      radio.setAttribute("value", value);
      radio.setAttribute("aria-describedby", describedBy);
      label.setAttribute("for", id + "-" + index2);
      label.classList.add("jedi-title");
      label.classList.add("jedi-label");
      labelText.textContent = titles && titles[index2] !== void 0 ? titles[index2] : value;
      radioControl.appendChild(radio);
      radioControl.appendChild(label);
      label.appendChild(labelText);
      this.control.radios.push(radio);
      this.control.labels.push(label);
      this.control.labelTexts.push(labelText);
      this.control.radioControls.push(radioControl);
      this.control.fieldset.insertBefore(radioControl, this.control.description);
    });
    this.addEventListeners();
    this.refreshUI();
  }
  adaptForTable() {
    this.theme.adaptForTableRadiosControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalRadiosControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        this.instance.setValue(radio.value, true, "user");
      });
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.radios.forEach((radio) => {
      radio.checked = radio.value === this.instance.getValue();
    });
  }
  setAriaInvalid(invalid) {
    this.control.radios.forEach((radio) => {
      if (invalid) {
        radio.setAttribute("aria-invalid", "true");
      } else {
        radio.removeAttribute("aria-invalid");
      }
    });
  }
}
class EditorStringSelect extends EditorString {
  static resolves(schema) {
    return getSchemaType(schema) === "string" && (isSet(getSchemaEnum(schema)) || isSet(getSchemaXOption(schema, "enumSource")));
  }
  init() {
    super.init();
    this.setupEnumSource();
  }
  setupEnumSource() {
    const enumSourceRaw = getSchemaXOption(this.instance.schema, "enumSource");
    if (!isSet(enumSourceRaw)) return;
    const enumSource = resolveInstancePath(this.instance.path, enumSourceRaw);
    const src = this.instance.jedison.getInstance(enumSource);
    if (src) this.enumSourceValues = src.getValue();
    this.instance.jedison.watch(enumSource, () => {
      if (!this.control) return;
      const s = this.instance.jedison.getInstance(enumSource);
      if (s) {
        this.enumSourceValues = s.getValue();
        this.refreshOptions();
      }
    });
  }
  getEnumSourceValues() {
    if (this.enumSourceValues !== void 0) {
      if (isArray(this.enumSourceValues)) return this.enumSourceValues;
      if (isObject$1(this.enumSourceValues)) return Object.keys(this.enumSourceValues);
      return [];
    }
    return getSchemaEnum(this.instance.schema) || [];
  }
  build() {
    const values = this.getEnumSourceValues();
    this.control = this.theme.getSelectControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values,
      titles: getSchemaXOption(this.instance.schema, "enumTitles") || values,
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
  }
  refreshOptions() {
    const values = this.getEnumSourceValues();
    const titles = getSchemaXOption(this.instance.schema, "enumTitles") || values;
    const select = this.control.input;
    select.innerHTML = "";
    values.forEach((value, i) => {
      const option = document.createElement("option");
      option.setAttribute("value", value);
      option.textContent = titles && titles[i] !== void 0 ? titles[i] : value;
      select.appendChild(option);
    });
    this.refreshUI();
  }
  adaptForTable() {
    this.theme.adaptForTableSelectControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalSelectControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      this.instance.setValue(this.control.input.value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.input.value = this.instance.getValue();
  }
}
class EditorStringTextarea extends EditorString {
  static resolves(schema) {
    return getSchemaType(schema) === "string" && getSchemaXOption(schema, "format") === "textarea";
  }
  build() {
    this.control = this.theme.getTextareaControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    const useConstraintAttributes = getSchemaXOption(this.instance.schema, "useConstraintAttributes") ?? this.instance.jedison.getOption("useConstraintAttributes");
    if (useConstraintAttributes === true) {
      const schemaMinLength = getSchemaMinLength(this.instance.schema);
      const schemaMaxLength = getSchemaMaxLength(this.instance.schema);
      if (isSet(schemaMinLength)) {
        this.control.input.setAttribute("minlength", schemaMinLength);
      }
      if (isSet(schemaMaxLength)) {
        this.control.input.setAttribute("maxlength", schemaMaxLength);
      }
    }
  }
  adaptForTable() {
    this.theme.adaptForTableTextareaControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalTextareaControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    const eventType = this.getValidationEventType();
    this.control.input.addEventListener(eventType, () => {
      this.instance.setValue(this.control.input.value, true, "user");
    });
  }
  refreshUI() {
    super.refreshUI();
    this.control.input.value = this.instance.getValue();
  }
}
class EditorStringAwesomplete extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "awesomplete" && window.Awesomplete && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "text",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const awesompleteOptions = getSchemaXOption(this.instance.schema, "awesomplete") ?? {};
      this.awesomplete = new window.Awesomplete(this.control.input, awesompleteOptions);
      this.control.container.querySelector(".awesomplete").style.display = "block";
    } catch (e) {
      console.error("Awesomplete is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    const eventType = this.getValidationEventType();
    this.control.input.addEventListener(eventType, () => {
      this.instance.setValue(this.control.input.value, true, "user");
    });
    this.control.input.addEventListener("awesomplete-selectcomplete", () => {
      this.instance.setValue(this.control.input.value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.input.value = this.instance.getValue();
  }
  destroy() {
    this.awesomplete.destroy();
    super.destroy();
  }
}
class EditorStringEmojiButton extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "emojiButton" && window.EmojiButton && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getInputControl({
      type: "button",
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    this.control.input.classList.add("jedi-emoji-button");
    this.control.input.value = "😀";
    const emojiButtonOptions = getSchemaXOption(this.instance.schema, "emojiButton") ?? {};
    const options = Object.assign({
      theme: "auto",
      autoHide: true,
      showPreview: false,
      showSearch: true,
      zIndex: 1e4,
      position: "auto"
    }, emojiButtonOptions);
    this.emojiButton = new window.EmojiButton(options);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.emojiButton.on("emoji", (emoji) => {
      this.control.input.value = emoji;
      let value = emoji;
      if (typeof emoji === "object") {
        value = emoji.emoji;
      }
      this.instance.setValue(value, true, "user");
    });
    this.control.input.addEventListener("click", () => {
      this.emojiButton.togglePicker(this.control.input);
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.input.value = this.instance.getValue();
  }
  destroy() {
    if (this.emojiButton) {
      this.emojiButton = null;
    }
    super.destroy();
  }
}
class EditorStringInput extends EditorString {
  static resolves(schema) {
    return getSchemaType(schema) === "string";
  }
  static getTypes() {
    return ["hidden", "color", "date", "datetime-local", "email", "number", "month", "password", "search", "time", "tel", "text", "url", "week"];
  }
  build() {
    const optionFormat = getSchemaXOption(this.instance.schema, "format");
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: EditorStringInput.getTypes().includes(optionFormat) ? optionFormat : "text",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden") || optionFormat === "hidden",
      info: this.getInfo()
    });
    if (optionFormat === "color" && this.instance.value.length === 0) {
      this.instance.setValue("#000000", false, "user");
    }
    const useConstraintAttributes = getSchemaXOption(this.instance.schema, "useConstraintAttributes") ?? this.instance.jedison.getOption("useConstraintAttributes");
    if (useConstraintAttributes === true) {
      const schemaMinLength = getSchemaMinLength(this.instance.schema);
      const schemaMaxLength = getSchemaMaxLength(this.instance.schema);
      const schemaPattern = getSchemaPattern(this.instance.schema);
      if (isSet(schemaMinLength)) {
        this.control.input.setAttribute("minlength", schemaMinLength);
      }
      if (isSet(schemaMaxLength)) {
        this.control.input.setAttribute("maxlength", schemaMaxLength);
      }
      if (isSet(schemaPattern)) {
        this.control.input.setAttribute("pattern", schemaPattern);
      }
    }
  }
  adaptForTable() {
    this.theme.adaptForTableInputControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    const eventType = this.getValidationEventType();
    this.control.input.addEventListener(eventType, () => {
      this.instance.setValue(this.control.input.value, true, "user");
    });
  }
  sanitize(value) {
    return String(value);
  }
  refreshUI() {
    super.refreshUI();
    this.control.input.value = this.instance.getValue();
  }
}
class EditorNumber extends Editor {
  sanitize(value) {
    if (getSchemaType(this.instance.schema) === "integer") {
      return Math.floor(Number(value));
    } else {
      return Number(value);
    }
  }
}
class EditorNumberRadios extends EditorNumber {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const schemaEnum = getSchemaEnum(schema);
    const optionFormat = getSchemaXOption(schema, "format");
    const typeIsNumeric = schemaType === "number" || schemaType === "integer";
    return typeIsNumeric && isSet(schemaEnum) && (optionFormat === "radios" || optionFormat === "radios-inline");
  }
  build() {
    this.control = this.theme.getRadiosControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values: getSchemaEnum(this.instance.schema),
      titles: getSchemaXOption(this.instance.schema, "enumTitles") || getSchemaEnum(this.instance.schema),
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      inline: getSchemaXOption(this.instance.schema, "format") === "radios-inline",
      info: this.getInfo()
    });
  }
  adaptForTable() {
    this.theme.adaptForTableRadiosControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalRadiosControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        const value = this.sanitize(radio.value);
        this.instance.setValue(value, true, "user");
      });
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.control.radios.forEach((radio) => {
      radio.checked = Number(radio.value) === Number(this.instance.getValue());
    });
  }
  setAriaInvalid(invalid) {
    this.control.radios.forEach((radio) => {
      if (invalid) {
        radio.setAttribute("aria-invalid", "true");
      } else {
        radio.removeAttribute("aria-invalid");
      }
    });
  }
}
class EditorNumberSelect extends EditorNumber {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const typeIsNumeric = schemaType === "number" || schemaType === "integer";
    return typeIsNumeric && (isSet(getSchemaEnum(schema)) || isSet(getSchemaXOption(schema, "enumSource")));
  }
  init() {
    super.init();
    this.setupEnumSource();
  }
  setupEnumSource() {
    const enumSourceRaw = getSchemaXOption(this.instance.schema, "enumSource");
    if (!isSet(enumSourceRaw)) return;
    const enumSource = resolveInstancePath(this.instance.path, enumSourceRaw);
    const src = this.instance.jedison.getInstance(enumSource);
    if (src) this.enumSourceValues = src.getValue();
    this.instance.jedison.watch(enumSource, () => {
      if (!this.control) return;
      const s = this.instance.jedison.getInstance(enumSource);
      if (s) {
        this.enumSourceValues = s.getValue();
        this.refreshOptions();
      }
    });
  }
  getEnumSourceValues() {
    if (this.enumSourceValues !== void 0) {
      if (isArray(this.enumSourceValues)) return this.enumSourceValues;
      if (isObject$1(this.enumSourceValues)) return Object.keys(this.enumSourceValues);
      return [];
    }
    return getSchemaEnum(this.instance.schema) || [];
  }
  build() {
    const values = this.getEnumSourceValues();
    this.control = this.theme.getSelectControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values,
      titles: getSchemaXOption(this.instance.schema, "enumTitles") || values,
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
  }
  refreshOptions() {
    const values = this.getEnumSourceValues();
    const titles = getSchemaXOption(this.instance.schema, "enumTitles") || values;
    const select = this.control.input;
    select.innerHTML = "";
    values.forEach((value, i) => {
      const option = document.createElement("option");
      option.setAttribute("value", value);
      option.textContent = titles && titles[i] !== void 0 ? titles[i] : value;
      select.appendChild(option);
    });
    this.refreshUI();
  }
  adaptForTable() {
    this.theme.adaptForTableSelectControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalSelectControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      const value = this.sanitize(this.control.input.value);
      this.instance.setValue(value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    const value = this.instance.getValue();
    if (isNumber(value)) {
      this.control.input.value = this.instance.getValue();
    }
  }
}
class EditorNumberInput extends EditorNumber {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    return schemaType === "number" || schemaType === "integer";
  }
  build() {
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "number",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden") || getSchemaXOption(this.instance.schema, "format") === "hidden",
      info: this.getInfo()
    });
    this.control.input.setAttribute("step", "any");
    const useConstraintAttributes = getSchemaXOption(this.instance.schema, "useConstraintAttributes") ?? this.instance.jedison.getOption("useConstraintAttributes");
    if (useConstraintAttributes === true) {
      const schemaMinimum = getSchemaMinimum(this.instance.schema);
      const schemaMaximum = getSchemaMaximum(this.instance.schema);
      if (isSet(schemaMinimum)) {
        this.control.input.setAttribute("min", schemaMinimum);
      }
      if (isSet(schemaMaximum)) {
        this.control.input.setAttribute("max", schemaMaximum);
      }
    }
  }
  adaptForTable() {
    this.theme.adaptForTableInputControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    const eventType = this.getValidationEventType();
    this.control.input.addEventListener(eventType, () => {
      const value = this.sanitize(this.control.input.value);
      this.instance.setValue(value, true, "user");
    });
    this.control.input.addEventListener("focus", () => {
      if (this.control.input.value === "0") {
        this.control.input.value = this.instance.getValue().toString();
      }
    });
    this.control.input.addEventListener("blur", () => {
      this.refreshUI();
    });
  }
  refreshUI() {
    super.refreshUI();
    const value = this.instance.getValue();
    if (isNumber(value)) {
      this.control.input.value = value;
    }
  }
}
class EditorNumberInputNullable extends EditorNumberInput {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "number-nullable" && isSet(schemaType) && isArray(schemaType) && schemaType.length === 2 && schemaType.includes("null") && (schemaType.includes("number") || schemaType.includes("integer"));
  }
  addEventListeners() {
    const eventType = this.getValidationEventType();
    this.control.input.addEventListener(eventType, () => {
      const value = this.sanitize(this.control.input.value);
      this.instance.setValue(value, true, "user");
    });
  }
  sanitize(value) {
    if (value === "") {
      return null;
    }
    const schemaType = getSchemaType(this.instance.schema);
    if (schemaType.includes("integer")) {
      return Math.floor(Number(value));
    } else {
      return Number(value);
    }
  }
  refreshUI() {
    super.refreshUI();
    const value = this.instance.getValue();
    if (value === null) {
      this.control.input.value = "";
    }
    if (isNumber(value)) {
      const schemaType = getSchemaType(this.instance.schema);
      if (schemaType.includes("integer")) {
        this.control.input.value = Math.floor(Number(value));
      } else {
        this.control.input.value = value;
      }
    }
  }
}
class EditorObject extends Editor {
  static resolves(schema) {
    return getSchemaType(schema) === "object";
  }
  getObjectControlConfig() {
    let addProperty = true;
    const additionalProperties2 = getSchemaAdditionalProperties(this.instance.schema);
    const patternProperties2 = getSchemaPatternProperties(this.instance.schema);
    if (isSet(additionalProperties2) && additionalProperties2 === false && !isSet(patternProperties2)) {
      addProperty = false;
    }
    const objectAdd = getSchemaXOption(this.instance.schema, "objectAdd") ?? this.instance.jedison.getOption("objectAdd");
    if (isSet(objectAdd) && objectAdd === false) {
      addProperty = false;
    }
    let enablePropertiesToggle = false;
    if (isSet(this.instance.jedison.getOption("enablePropertiesToggle"))) {
      enablePropertiesToggle = this.instance.jedison.getOption("enablePropertiesToggle");
    }
    const schemaEnablePropertiesToggle = getSchemaXOption(this.instance.schema, "enablePropertiesToggle");
    if (isSet(schemaEnablePropertiesToggle)) {
      enablePropertiesToggle = schemaEnablePropertiesToggle;
    }
    return {
      title: this.getTitle(),
      description: this.getDescription(),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden") ?? this.isEmbeddedInParentChrome(),
      id: this.getIdFromPath(this.instance.path),
      enablePropertiesToggle,
      addProperty,
      enableCollapseToggle: getSchemaXOption(this.instance.schema, "enableCollapseToggle") ?? this.instance.jedison.getOption("enableCollapseToggle"),
      startCollapsed: getSchemaXOption(this.instance.schema, "startCollapsed") ?? this.instance.jedison.getOption("startCollapsed"),
      readOnly: this.instance.isReadOnly(),
      info: this.getInfo(),
      editJsonData: getSchemaXOption(this.instance.schema, "editJsonData") ?? this.instance.jedison.getOption("editJsonData"),
      jsonDataContent: this.instance.jedison.translator.translate(this.instance.isReadOnly() ? "viewJson" : "editJson"),
      propertiesToggleContent: getSchemaXOption(this.instance.schema, "propertiesToggleContent") ?? this.instance.jedison.translator.translate("propertiesToggle"),
      collapseToggleContent: getSchemaXOption(this.instance.schema, "collapseToggleContent") ?? this.instance.jedison.translator.translate("collapseToggle"),
      addPropertyContent: getSchemaXOption(this.instance.schema, "addPropertyContent") ?? this.instance.jedison.translator.translate("objectAddProperty"),
      isAccordion: false,
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass")
    };
  }
  isEmbeddedInParentChrome() {
    var _a;
    const autoFlat = getSchemaXOption(this.instance.schema, "autoFlat") ?? this.instance.jedison.getOption("autoFlat");
    if (!autoFlat) return false;
    const parentInstance = this.instance.parent;
    if (!parentInstance) return false;
    const ParentEditorClass = this.instance.jedison.uiResolver.getClass(parentInstance.schema);
    return !!((_a = ParentEditorClass == null ? void 0 : ParentEditorClass.providesChildHeading) == null ? void 0 : _a.call(ParentEditorClass));
  }
  build() {
    this.propertyActivators = {};
    const explicitCard = getSchemaXOption(this.instance.schema, "card");
    const globalCard = this.instance.jedison.getOption("card");
    const card = explicitCard ?? (this.isEmbeddedInParentChrome() ? false : globalCard);
    const config = this.getObjectControlConfig();
    this.control = card === false ? this.theme.getObjectControlFlat(config) : this.theme.getObjectControl(config);
    this.control.jsonData.input.value = JSON.stringify(this.instance.getValue(), null, 2);
  }
  announcePropertyAdded(propertyName, child) {
    const schemaTitle = getSchemaTitle(child.schema);
    const label = isSet(schemaTitle) ? schemaTitle : propertyName;
    const ariaLiveMessage = this.theme.getAriaLiveMessage();
    ariaLiveMessage.textContent = label + " " + this.instance.jedison.translator.translate("objectPropertyAdded");
    this.control.ariaLive.appendChild(ariaLiveMessage);
  }
  /**
   * A name is only rejected when `additionalProperties: false` is enforced and the
   * name matches neither `properties` nor `patternProperties` (issue #82) - mirrors
   * the check InstanceObject.removeNotListedPropertiesFromValue() applies on setValue.
   */
  isAddPropertyNameAllowed(propertyName) {
    const additionalProperties2 = getSchemaAdditionalProperties(this.instance.schema);
    if (!isSet(additionalProperties2) || additionalProperties2 !== false) {
      return true;
    }
    const schemaEnforceAdditionalProperties = getSchemaXOption(this.instance.schema, "enforceAdditionalProperties");
    const enforceAdditionalProperties = isSet(schemaEnforceAdditionalProperties) ? schemaEnforceAdditionalProperties : this.instance.jedison.getOption("enforceAdditionalProperties");
    if (!enforceAdditionalProperties) {
      return true;
    }
    const declaredProperties = getSchemaProperties(this.instance.schema) || {};
    if (hasOwn(declaredProperties, propertyName)) {
      return true;
    }
    const patternProperties2 = getSchemaPatternProperties(this.instance.schema) || {};
    return Object.keys(patternProperties2).some((pattern2) => compilePattern(pattern2).test(propertyName));
  }
  addProperty(input, postAction) {
    const propertyName = input.value.split(" ").join("");
    if (propertyName.length === 0) return;
    if (isSet(this.instance.value[propertyName])) return;
    this.control.quickAddPropertyControl.messages.replaceChildren();
    if (!this.isAddPropertyNameAllowed(propertyName)) {
      const message = compileTemplate(this.instance.jedison.translator.translate("errorAddPropertyPatternMismatch"), { property: propertyName });
      this.control.quickAddPropertyControl.messages.appendChild(this.getErrorFeedback({ message: this.purifyMessage(message) }));
      return;
    }
    const schema = this.instance.getPropertySchema(propertyName);
    const child = this.instance.createChild(schema, propertyName);
    child.activate();
    this.instance.setValue(this.instance.value, true, "user");
    input.value = "";
    this.announcePropertyAdded(propertyName, child);
    postAction();
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalObjectControl(this.control, labelCol, inputCol, this.getTitle());
  }
  addEventListeners() {
    this.control.quickAddPropertyBtn.addEventListener("click", () => {
      this.addProperty(this.control.quickAddPropertyControl.input, () => {
        this.control.quickAddPropertyContainer.close();
      });
    });
    this.control.jsonData.saveBtn.addEventListener("click", () => {
      try {
        const inputValue = JSON.parse(this.control.jsonData.input.value);
        this.instance.setValue(inputValue, true, "user");
        this.control.jsonData.dialog.close();
      } catch (error) {
        alert("Invalid JSON");
      }
    });
    this.control.jsonData.copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(this.control.jsonData.input.value);
    });
    this.control.jsonData.toggle.addEventListener("click", () => {
      this.refreshJsonDataInputSize();
    });
  }
  sanitize(value) {
    if (isObject$1(value)) {
      return value;
    }
    return {};
  }
  getErrorFeedback(config) {
    return this.theme.getAlert(config);
  }
  refreshPropertiesSlot() {
    const schemaOptionEnablePropertiesToggle = getSchemaXOption(this.instance.schema, "enablePropertiesToggle") ?? this.instance.jedison.getOption("enablePropertiesToggle");
    if (equal(schemaOptionEnablePropertiesToggle, true)) {
      const declaredProperties = Object.keys(this.instance.properties);
      const instanceProperties = this.instance.children.map((child) => child.getKey());
      const properties2 = [.../* @__PURE__ */ new Set([...declaredProperties, ...instanceProperties])];
      this.control.propertiesActivators.replaceChildren();
      const {
        container: defaultGroupContainer,
        group: defaultGroup
      } = this.theme.getPropertiesGroup();
      this.control.propertiesActivators.appendChild(defaultGroupContainer);
      const propertiesGroups = {};
      const currentValue = this.instance.getValue();
      properties2.forEach((property) => {
        const isRequired = this.instance.isRequired(property);
        const ariaLive = this.control.ariaLive;
        const schema = this.instance.getPropertySchema(property);
        const schemaTitle = getSchemaTitle(schema);
        const path = this.instance.path + this.instance.jedison.pathSeparator + property;
        const id = pathToAttribute(path) + "-activator";
        const domPurifyOptions = this.instance.jedison.getOption("domPurifyOptions");
        const title = isSet(schemaTitle) ? this.purifyEnabled ? this.purifyContent(schemaTitle, domPurifyOptions) : schemaTitle : escapeHtml(property);
        const plainTitle = isSet(schemaTitle) ? schemaTitle : property;
        const checkboxControl = this.theme.getCheckboxControl({
          id,
          title,
          titleHidden: false
        });
        const checkbox = checkboxControl.input;
        this.propertyActivators[property] = checkbox;
        checkbox.addEventListener("change", () => {
          ariaLive.innerHTML = "";
          const ariaLiveMessage = this.theme.getAriaLiveMessage();
          if (checkbox.checked) {
            const child = this.instance.getChild(property);
            if (!child) {
              this.instance.createChild(schema, property);
            }
            this.instance.getChild(property).activate();
            ariaLiveMessage.textContent = plainTitle + " " + this.instance.jedison.translator.translate("objectPropertyAdded");
            ariaLive.appendChild(ariaLiveMessage);
          } else {
            this.instance.getChild(property).deactivate();
            ariaLiveMessage.textContent = plainTitle + " " + this.instance.jedison.translator.translate("objectPropertyRemoved");
            ariaLive.appendChild(ariaLiveMessage);
          }
          this.control.propertiesContainer.close();
          this.control.propertiesContainer.showModal();
        });
        const propGroup = getSchemaXOption(schema, "propGroup");
        if (isSet(propGroup) && isString(propGroup)) {
          let propertiesGroup = propertiesGroups[propGroup];
          if (!isSet(propertiesGroup)) {
            propertiesGroup = this.theme.getPropertiesGroup({ name: propGroup });
            propertiesGroups[propGroup] = propertiesGroup;
          }
          propertiesGroup.group.appendChild(checkboxControl.container);
          this.control.propertiesActivators.appendChild(propertiesGroup.container);
        } else {
          defaultGroup.appendChild(checkboxControl.container);
        }
        checkbox.disabled = this.disabled || isRequired;
        checkbox.checked = hasOwn(currentValue, property);
        if (isRequired) {
          checkbox.setAttribute("always-disabled", "");
        } else {
          checkbox.removeAttribute("always-disabled");
        }
      });
      const propGroupOrder = getSchemaXOption(this.instance.schema, "propGroupOrder");
      if (isSet(propGroupOrder) && Array.isArray(propGroupOrder)) {
        const orderedContainers = [defaultGroupContainer];
        propGroupOrder.forEach((groupName) => {
          if (isSet(propertiesGroups[groupName])) {
            orderedContainers.push(propertiesGroups[groupName].container);
          }
        });
        Object.keys(propertiesGroups).forEach((groupName) => {
          if (!propGroupOrder.includes(groupName)) {
            orderedContainers.push(propertiesGroups[groupName].container);
          }
        });
        this.control.propertiesActivators.replaceChildren();
        orderedContainers.forEach((container) => {
          this.control.propertiesActivators.appendChild(container);
        });
      }
    }
  }
  refreshEditors() {
    const slot = this.control.childrenSlot;
    const active = this.instance.children.filter((child) => child.isActive).map((child) => child.ui.control.container);
    const inPlace = slot.children.length === active.length && active.every((container, index2) => slot.children[index2] === container);
    if (!inPlace) {
      slot.replaceChildren();
    }
    this.instance.children.forEach((child) => {
      const optIn = this.theme.getCheckboxControl({
        id: child.path + "-opt-in",
        title: escapeHtml(child.path + "-opt-in"),
        titleHidden: true
      });
      optIn.input.checked = child.isActive;
      optIn.input.addEventListener("change", () => {
        if (child.isActive) {
          child.deactivate();
        } else {
          child.activate();
        }
      });
      if (child.isActive) {
        if (child.ui.control.container.parentNode === null) {
          this.control.childrenSlot.appendChild(child.ui.control.container);
          if (child.ui.control.optInContainer) {
            child.ui.control.optInContainer.appendChild(optIn.container);
          }
        }
        if (this.disabled || this.instance.isReadOnly()) {
          child.ui.disable();
        } else {
          child.ui.enable();
        }
      } else {
        if (child.ui.control.container.parentNode) {
          child.ui.control.container.parentNode.removeChild(child.ui.control.container);
        }
      }
    });
  }
  refreshLegendWarning() {
    if (!this.control.legendText) return;
    const navWarning = getSchemaXOption(this.instance.schema, "navWarning") ?? true;
    const hasErrors = navWarning && this.instance.hasNestedValidationErrors();
    const existing = this.control.legendText.querySelector(".jedi-legend-warning");
    if (existing) existing.parentNode.removeChild(existing);
    if (hasErrors) {
      const warning = document.createElement("span");
      warning.classList.add("jedi-legend-warning");
      warning.textContent = "⚠";
      const navWarningMessage = getSchemaXOption(this.instance.schema, "navWarningMessage");
      if (navWarningMessage) warning.setAttribute("title", navWarningMessage);
      this.theme.styleLegendWarning(warning);
      this.control.legendText.appendChild(warning);
    }
  }
  showValidationErrors(errors, force = false) {
    super.showValidationErrors(errors, force);
    this.refreshLegendWarning();
  }
  refreshUI() {
    super.refreshUI();
    this.refreshPropertiesSlot();
    this.refreshEditors();
    this.refreshJsonData();
    this.refreshLegendWarning();
  }
}
class EditorObjectGrid extends EditorObject {
  static resolves(schema) {
    return getSchemaType(schema) === "object" && getSchemaXOption(schema, "format") === "grid";
  }
  refreshEditors() {
    var _a;
    if (getSchemaXOption(((_a = this.instance.parent) == null ? void 0 : _a.schema) ?? {}, "format") === "table-object") {
      super.refreshEditors();
      return;
    }
    while (this.control.childrenSlot.firstChild) {
      this.control.childrenSlot.removeChild(this.control.childrenSlot.lastChild);
    }
    let row = this.theme.getRow();
    this.control.childrenSlot.appendChild(row);
    this.instance.children.forEach((child) => {
      if (child.isActive) {
        const childGridOptions = getSchemaXOption(child.schema, "grid") || {};
        const gridColumns = getSchemaXOption(child.schema, "gridColumns") ?? void 0;
        const gridOffset = getSchemaXOption(child.schema, "gridOffset") ?? 0;
        const columnsMdRetro = childGridOptions.columns ?? void 0;
        const columnsXs = childGridOptions.columnsXs ?? gridColumns ?? 12;
        const columnsSm = childGridOptions.columnsSm ?? gridColumns ?? columnsXs;
        const columnsMd = childGridOptions.columnsMd ?? columnsMdRetro ?? gridColumns ?? columnsSm;
        const columnsLg = childGridOptions.columnsLg ?? gridColumns ?? columnsMd;
        const offset = childGridOptions.offset ?? gridOffset;
        const col = this.theme.getCol(columnsXs, columnsSm, columnsMd, columnsLg, offset);
        const newRow = childGridOptions.newRow || false;
        if (newRow) {
          row = this.theme.getRow();
          this.control.childrenSlot.appendChild(row);
        }
        row.appendChild(col);
        col.appendChild(child.ui.control.container);
        if (this.disabled || this.instance.isReadOnly()) {
          child.ui.disable();
        } else {
          child.ui.enable();
        }
      }
    });
  }
}
class EditorObjectCategories extends EditorObject {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    const regex = /^categories-(horizontal|vertical)$/;
    return getSchemaType(schema) === "object" && regex.test(format2);
  }
  init() {
    super.init();
    this.activeCategoryName = null;
    this.userSelectedCategory = false;
  }
  navigateTo(path) {
    const nextChildPath = this.getNextChildPath(path);
    if (nextChildPath) {
      const child = this.instance.children.find((c) => c.path === nextChildPath);
      if (child) {
        const defaultLabel = getSchemaXOption(this.instance.schema, "categoriesDefaultLabel") ?? "Basic";
        const childSchemaType = getSchemaType(child.schema);
        const xCategory = getSchemaXOption(child.schema, "category");
        let categoryName;
        if (isSet(xCategory)) {
          categoryName = xCategory;
        } else if (childSchemaType === "object" || childSchemaType === "array") {
          const schemaTitle = getSchemaTitle(child.schema);
          categoryName = isSet(schemaTitle) ? schemaTitle : child.getKey();
        } else {
          categoryName = defaultLabel;
        }
        this.activeCategoryName = categoryName;
        this.userSelectedCategory = true;
        this.refreshUI();
      }
    }
    super.navigateTo(path);
  }
  refreshEditors() {
    while (this.control.childrenSlot.firstChild) {
      this.control.childrenSlot.removeChild(this.control.childrenSlot.lastChild);
    }
    const format2 = getSchemaXOption(this.instance.schema, "format");
    const formatParts = format2.split("-");
    const variant = formatParts[1];
    const navMinWidth = getSchemaXOption(this.instance.schema, "navMinWidth");
    const navMaxWidth = getSchemaXOption(this.instance.schema, "navMaxWidth");
    const { row, tabListCol, tabContentCol } = this.theme.getNavRow(variant, { minWidth: navMinWidth, maxWidth: navMaxWidth });
    const tabContent = this.theme.getTabContent();
    const tabList = this.theme.getTabList({
      variant
    });
    this.control.childrenSlot.appendChild(row);
    row.appendChild(tabListCol);
    row.appendChild(tabContentCol);
    tabListCol.appendChild(tabList);
    tabContentCol.appendChild(tabContent);
    const navWarning = getSchemaXOption(this.instance.schema, "navWarning") ?? true;
    const navWarningMessage = getSchemaXOption(this.instance.schema, "navWarningMessage");
    const defaultLabel = getSchemaXOption(this.instance.schema, "categoriesDefaultLabel") ?? "Basic";
    const categoriesMap = /* @__PURE__ */ new Map();
    this.instance.children.forEach((child) => {
      if (!child.isActive) return;
      const hidden = getSchemaXOption(child.schema, "hidden");
      if (isSet(hidden) && hidden === true) return;
      const childSchemaType = getSchemaType(child.schema);
      const xCategory = getSchemaXOption(child.schema, "category");
      let categoryName;
      if (isSet(xCategory)) {
        categoryName = xCategory;
      } else if (childSchemaType === "object" || childSchemaType === "array") {
        const schemaTitle = getSchemaTitle(child.schema);
        categoryName = isSet(schemaTitle) ? schemaTitle : child.getKey();
      } else {
        categoryName = defaultLabel;
      }
      if (!categoriesMap.has(categoryName)) {
        categoriesMap.set(categoryName, { children: [], id: this.getIdFromPath(child.path) });
      }
      categoriesMap.get(categoryName).children.push(child);
    });
    const categoryOrder = getSchemaXOption(this.instance.schema, "categoryOrder");
    const allNames = Array.from(categoriesMap.keys());
    let orderedCategoryNames = allNames;
    if (isSet(categoryOrder) && isArray(categoryOrder)) {
      const specifiedFirst = categoryOrder.filter((name) => categoriesMap.has(name));
      const unspecified = allNames.filter((name) => !categoryOrder.includes(name));
      orderedCategoryNames = [...specifiedFirst, ...unspecified];
    }
    if (!this.userSelectedCategory || !categoriesMap.has(this.activeCategoryName)) {
      this.activeCategoryName = orderedCategoryNames[0];
    }
    orderedCategoryNames.forEach((categoryName) => {
      const category = categoriesMap.get(categoryName);
      const active = categoryName === this.activeCategoryName;
      const { children, id } = category;
      const hasErrors = navWarning && children.some((child) => child.hasNestedValidationErrors());
      const tab = this.theme.getTab({
        hasErrors,
        navWarningMessage,
        title: categoryName,
        id,
        active
      });
      tab.list.addEventListener("click", () => {
        this.activeCategoryName = categoryName;
        this.userSelectedCategory = true;
      });
      const pane = document.createElement("div");
      this.theme.setTabPaneAttributes(pane, active, id);
      children.forEach((child) => {
        pane.appendChild(child.ui.control.container);
        if (this.disabled || this.instance.isReadOnly()) {
          child.ui.disable();
        } else {
          child.ui.enable();
        }
      });
      tabList.appendChild(tab.list);
      tabContent.appendChild(pane);
    });
  }
}
class EditorObjectNav extends EditorObject {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    const regex = /^nav-(horizontal|vertical)$/;
    const hasNavFormat = regex.test(format2);
    return getSchemaType(schema) === "object" && hasNavFormat;
  }
  static providesChildHeading() {
    return true;
  }
  init() {
    super.init();
    this.activeTabIndex = 0;
    this.navTabs = /* @__PURE__ */ new Map();
  }
  // Persisted so the tab survives an if/then/else branch swap (issue #65).
  setActiveTabIndex(index2) {
    this.activeTabIndex = index2;
    this.setPersistentState("activeTab", index2);
  }
  isChildVisible(child) {
    if (!child.isActive) return false;
    const hidden = getSchemaXOption(child.schema, "hidden");
    return !(isSet(hidden) && hidden === true);
  }
  getVisibleChildIndices() {
    return this.instance.children.reduce((indices, child, index2) => {
      if (this.isChildVisible(child)) indices.push(index2);
      return indices;
    }, []);
  }
  ensureActiveTabIsVisible(visibleIndices) {
    if (!visibleIndices.includes(this.activeTabIndex)) {
      this.setActiveTabIndex(visibleIndices[0] ?? 0);
    }
  }
  navigateTo(path) {
    const nextChildPath = this.getNextChildPath(path);
    if (nextChildPath) {
      const childIndex = this.instance.children.findIndex((c) => c.path === nextChildPath);
      if (childIndex !== -1) {
        this.setActiveTabIndex(childIndex);
        this.refreshUI();
      }
    }
    super.navigateTo(path);
  }
  buildNavShell() {
    const format2 = getSchemaXOption(this.instance.schema, "format");
    const formatParts = format2.split("-");
    const variant = formatParts[1];
    const navMinWidth = getSchemaXOption(this.instance.schema, "navMinWidth");
    const navMaxWidth = getSchemaXOption(this.instance.schema, "navMaxWidth");
    const { row, tabListCol, tabContentCol } = this.theme.getNavRow(variant, { minWidth: navMinWidth, maxWidth: navMaxWidth });
    this.navTabContent = this.theme.getTabContent();
    this.navTabList = this.theme.getTabList({ variant });
    row.appendChild(tabListCol);
    row.appendChild(tabContentCol);
    tabListCol.appendChild(this.navTabList);
    tabContentCol.appendChild(this.navTabContent);
    this.control.childrenSlot.appendChild(row);
  }
  createTab(child) {
    const tab = this.theme.getTab({
      title: this.getChildTitle(child),
      id: this.getIdFromPath(child.path)
    });
    tab.list.addEventListener("click", () => {
      this.setActiveTabIndex(this.instance.children.indexOf(child));
    });
    return tab;
  }
  getChildTitle(child) {
    const schemaTitle = getSchemaTitle(child.schema);
    return isSet(schemaTitle) ? schemaTitle : child.getKey();
  }
  updateTab(tab, child, active) {
    tab.list.classList.toggle("active", active);
    tab.link.classList.toggle("active", active);
    tab.text.textContent = this.getChildTitle(child);
    const navWarning = getSchemaXOption(this.instance.schema, "navWarning") ?? true;
    const navWarningMessage = getSchemaXOption(this.instance.schema, "navWarningMessage");
    const hasErrors = navWarning && child.hasNestedValidationErrors();
    const existing = tab.link.querySelector(".jedi-nav-warning");
    if (existing) existing.parentNode.removeChild(existing);
    if (hasErrors) {
      const warning = document.createElement("span");
      warning.classList.add("jedi-nav-warning");
      warning.textContent = "⚠ ";
      tab.link.appendChild(warning);
      if (navWarningMessage) tab.list.setAttribute("title", navWarningMessage);
    } else {
      tab.list.removeAttribute("title");
    }
  }
  refreshEditors() {
    this.activeTabIndex = this.getPersistentState("activeTab", this.activeTabIndex);
    if (!this.navTabContent) this.buildNavShell();
    const visibleIndices = this.getVisibleChildIndices();
    this.ensureActiveTabIsVisible(visibleIndices);
    const currentPaths = new Set(this.instance.children.map((child) => child.path));
    this.instance.children.forEach((child, index2) => {
      let tab = this.navTabs.get(child.path);
      if (!this.isChildVisible(child)) {
        if (tab && tab.list.parentNode) tab.list.parentNode.removeChild(tab.list);
        if (child.ui.control.container.parentNode === this.navTabContent) {
          this.navTabContent.removeChild(child.ui.control.container);
        }
        return;
      }
      if (!tab) {
        tab = this.createTab(child);
        this.navTabs.set(child.path, tab);
      }
      const active = index2 === this.activeTabIndex;
      this.updateTab(tab, child, active);
      this.theme.setTabPaneAttributes(child.ui.control.container, active, this.getIdFromPath(child.path));
      if (tab.list.parentNode !== this.navTabList) this.navTabList.appendChild(tab.list);
      if (child.ui.control.container.parentNode !== this.navTabContent) {
        this.navTabContent.appendChild(child.ui.control.container);
      }
      if (this.disabled || this.instance.isReadOnly()) {
        child.ui.disable();
      } else {
        child.ui.enable();
      }
    });
    this.navTabs.forEach((tab, path) => {
      if (!currentPaths.has(path)) {
        if (tab.list.parentNode) tab.list.parentNode.removeChild(tab.list);
        this.navTabs.delete(path);
      }
    });
  }
}
class EditorObjectAccordion extends EditorObject {
  static resolves(schema) {
    return getSchemaType(schema) === "object" && getSchemaXOption(schema, "format") === "accordion";
  }
  static providesChildHeading() {
    return true;
  }
  getObjectControlConfig() {
    return { ...super.getObjectControlConfig(), isAccordionProperties: true };
  }
  refreshAccordionWarnings() {
    if (!this.accordionToggles) return;
    const navWarning = getSchemaXOption(this.instance.schema, "navWarning") ?? true;
    const navWarningMessage = getSchemaXOption(this.instance.schema, "navWarningMessage");
    this.instance.children.forEach((child) => {
      if (!child.isActive) return;
      const toggle = this.accordionToggles[child.getKey()];
      if (!toggle) return;
      const existing = toggle.querySelector(".jedi-legend-warning");
      if (existing) existing.parentNode.removeChild(existing);
      if (navWarning && child.hasNestedValidationErrors()) {
        const warning = document.createElement("span");
        warning.classList.add("jedi-legend-warning");
        warning.textContent = "⚠";
        if (navWarningMessage) warning.setAttribute("title", navWarningMessage);
        this.theme.styleLegendWarning(warning);
        toggle.appendChild(warning);
      }
    });
  }
  refreshEditors() {
    this.control.childrenSlot.replaceChildren();
    this.accordionToggles = {};
    const accordionId = this.control.childrenSlot.id;
    this.instance.children.forEach((child) => {
      if (!child.isActive) return;
      const schemaTitle = getSchemaTitle(child.schema);
      const title = isSet(schemaTitle) ? schemaTitle : child.getKey();
      const id = this.getIdFromPath(child.path);
      const accordionItem = this.theme.getAccordionItem({ title, id, accordionId });
      accordionItem.body.appendChild(child.ui.control.container);
      this.control.childrenSlot.appendChild(accordionItem.container);
      this.accordionToggles[child.getKey()] = accordionItem.toggle;
      if (this.disabled || this.instance.isReadOnly()) {
        child.ui.disable();
      } else {
        child.ui.enable();
      }
    });
    this.refreshAccordionWarnings();
  }
  showValidationErrors(errors, force = false) {
    super.showValidationErrors(errors, force);
    this.refreshAccordionWarnings();
  }
}
class EditorObjectHorizontal extends EditorObject {
  static resolves(schema) {
    return getSchemaType(schema) === "object" && getSchemaXOption(schema, "format") === "horizontal";
  }
  build() {
    super.build();
    this.theme.initHorizontalObject(this.control.container);
  }
  refreshEditors() {
    const labelColumns = getSchemaXOption(this.instance.schema, "labelColumns");
    const inputColumns = getSchemaXOption(this.instance.schema, "inputColumns");
    super.refreshEditors();
    this.instance.children.forEach((child) => {
      if (child.isActive) {
        child.ui.adaptForHorizontal(labelColumns, inputColumns);
      }
    });
  }
}
class EditorObjectRadios extends Editor {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return getSchemaType(schema) === "object" && (format2 === "radios" || format2 === "radios-inline") && isSet(getSchemaEnum(schema));
  }
  build() {
    const enumValues = getSchemaEnum(this.instance.schema);
    const enumTitles = getSchemaXOption(this.instance.schema, "enumTitles") || enumValues.map((v) => JSON.stringify(v));
    const inline = getSchemaXOption(this.instance.schema, "format") === "radios-inline";
    this.control = this.theme.getRadiosControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values: enumTitles,
      titles: enumTitles,
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      inline,
      info: this.getInfo()
    });
    this.control.radios.forEach((radio, index2) => {
      radio._enumValue = enumValues[index2];
    });
  }
  addEventListeners() {
    this.control.radios.forEach((radio) => {
      radio.addEventListener("change", () => {
        this.instance.setValue(radio._enumValue, true, "user");
      });
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    const currentValue = this.instance.getValue();
    this.control.radios.forEach((radio) => {
      radio.checked = equal(radio._enumValue, currentValue);
    });
  }
  setAriaInvalid(invalid) {
    this.control.radios.forEach((radio) => {
      if (invalid) {
        radio.setAttribute("aria-invalid", "true");
      } else {
        radio.removeAttribute("aria-invalid");
      }
    });
  }
  adaptForTable() {
    this.theme.adaptForTableRadiosControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalRadiosControl(this.control, labelCol, inputCol);
  }
}
class EditorArray extends Editor {
  static resolves(schema) {
    return getSchemaType(schema) === "array";
  }
  init() {
    super.init();
    this.activeItemIndex = 0;
  }
  // Persisted so EditorArrayNav's item survives an if/then/else swap (issue #65).
  setActiveItemIndex(index2) {
    this.activeItemIndex = index2;
    this.setPersistentState("activeItem", index2);
  }
  build() {
    const card = getSchemaXOption(this.instance.schema, "card") ?? this.instance.jedison.getOption("card");
    const getControl = card === false ? "getArrayControlFlat" : "getArrayControl";
    this.control = this.theme[getControl]({
      title: this.getTitle(),
      description: this.getDescription(),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      id: this.getIdFromPath(this.instance.path),
      enableCollapseToggle: getSchemaXOption(this.instance.schema, "enableCollapseToggle") ?? this.instance.jedison.getOption("enableCollapseToggle"),
      startCollapsed: getSchemaXOption(this.instance.schema, "startCollapsed") ?? this.instance.jedison.getOption("startCollapsed"),
      readOnly: this.instance.isReadOnly(),
      info: this.getInfo(),
      editJsonData: getSchemaXOption(this.instance.schema, "editJsonData") ?? this.instance.jedison.getOption("editJsonData"),
      jsonDataContent: this.instance.jedison.translator.translate(this.instance.isReadOnly() ? "viewJson" : "editJson"),
      arrayAdd: getSchemaXOption(this.instance.schema, "arrayAdd") ?? this.instance.jedison.getOption("arrayAdd"),
      arrayAddContent: getSchemaXOption(this.instance.schema, "arrayAddContent") ?? this.instance.jedison.translator.translate("arrayAdd"),
      arrayFooterAdd: getSchemaXOption(this.instance.schema, "arrayFooterAdd") ?? this.instance.jedison.getOption("arrayFooterAdd"),
      arrayFooterAddContent: getSchemaXOption(this.instance.schema, "arrayFooterAddContent") ?? this.instance.jedison.translator.translate("arrayAdd"),
      arrayFooterButtonsPosition: getSchemaXOption(this.instance.schema, "arrayFooterButtonsPosition") ?? this.instance.jedison.getOption("arrayFooterButtonsPosition"),
      arrayDeleteAll: getSchemaXOption(this.instance.schema, "arrayDeleteAll") ?? this.instance.jedison.getOption("arrayDeleteAll"),
      arrayDeleteAllContent: getSchemaXOption(this.instance.schema, "arrayDeleteAllContent") ?? this.instance.jedison.translator.translate("arrayDeleteAll"),
      arrayFooterDeleteAll: getSchemaXOption(this.instance.schema, "arrayFooterDeleteAll") ?? this.instance.jedison.getOption("arrayFooterDeleteAll"),
      arrayFooterDeleteAllContent: getSchemaXOption(this.instance.schema, "arrayFooterDeleteAllContent") ?? this.instance.jedison.translator.translate("arrayDeleteAll"),
      collapseToggleContent: getSchemaXOption(this.instance.schema, "collapseToggleContent") ?? this.instance.jedison.translator.translate("collapseToggle"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass")
    });
    this.control.jsonData.input.value = JSON.stringify(this.instance.getValue(), null, 2);
  }
  deleteAllItems() {
    const schemaConfirm = getSchemaXOption(this.instance.schema, "arrayDeleteConfirm");
    const globalConfirm = this.instance.jedison.getOption("arrayDeleteConfirm");
    const shouldConfirm = isSet(schemaConfirm) ? schemaConfirm : globalConfirm;
    const doDeleteAll = () => {
      this.instance.setValue([], true, "user");
    };
    if (shouldConfirm) {
      if (window.confirm(this.instance.jedison.translator.translate("arrayConfirmDeleteAll"))) {
        doDeleteAll();
      }
    } else {
      doDeleteAll();
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalArrayControl(this.control, labelCol, inputCol, this.getTitle());
  }
  addEventListeners() {
    this.control.addBtn.addEventListener("click", () => {
      this.instance.addItem("user");
    });
    this.control.footerAddBtn.addEventListener("click", () => {
      this.instance.addItem("user");
    });
    if (this.control.deleteAllBtn) {
      this.control.deleteAllBtn.addEventListener("click", () => {
        this.deleteAllItems();
      });
    }
    if (this.control.footerDeleteAllBtn) {
      this.control.footerDeleteAllBtn.addEventListener("click", () => {
        this.deleteAllItems();
      });
    }
    this.addJsonDataEventListeners();
  }
  addJsonDataEventListeners() {
    this.control.jsonData.copyBtn.addEventListener("click", () => {
      navigator.clipboard.writeText(this.control.jsonData.input.value);
    });
    this.control.jsonData.saveBtn.addEventListener("click", () => {
      try {
        const inputValue = JSON.parse(this.control.jsonData.input.value);
        this.instance.setValue(inputValue, true, "user");
        this.control.jsonData.dialog.close();
      } catch (error) {
        alert("Invalid JSON");
      }
    });
    this.control.jsonData.toggle.addEventListener("click", () => {
      this.refreshJsonDataInputSize();
    });
  }
  getErrorFeedback(config) {
    return this.theme.getAlert(config);
  }
  sanitize(value) {
    if (isArray(value)) {
      return value;
    }
    return [];
  }
  getButtons(index2) {
    const schemaDeleteContent = getSchemaXOption(this.instance.schema, "arrayDeleteContent");
    const schemaMoveUpContent = getSchemaXOption(this.instance.schema, "arrayMoveUpContent");
    const schemaMoveDownContent = getSchemaXOption(this.instance.schema, "arrayMoveDownContent");
    const schemaDragContent = getSchemaXOption(this.instance.schema, "arrayDragContent");
    const schemaAddAfterContent = getSchemaXOption(this.instance.schema, "arrayAddAfterContent");
    const deleteBtn = this.theme.getDeleteItemBtn({
      content: schemaDeleteContent ?? this.instance.jedison.translator.translate("arrayDelete")
    });
    const moveUpBtn = this.theme.getMoveUpItemBtn({
      content: schemaMoveUpContent ?? this.instance.jedison.translator.translate("arrayMoveUp")
    });
    const moveDownBtn = this.theme.getMoveDownItemBtn({
      content: schemaMoveDownContent ?? this.instance.jedison.translator.translate("arrayMoveDown")
    });
    const dragBtn = this.theme.getDragItemBtn({
      content: schemaDragContent ?? this.instance.jedison.translator.translate("arrayDrag")
    });
    const addAfterBtn = this.theme.getAddAfterItemBtn({
      content: schemaAddAfterContent ?? this.instance.jedison.translator.translate("arrayAddAfter")
    });
    const btnGroup = this.theme.getBtnGroup();
    deleteBtn.addEventListener("click", () => {
      const schemaConfirm = getSchemaXOption(this.instance.schema, "arrayDeleteConfirm");
      const globalConfirm = this.instance.jedison.getOption("arrayDeleteConfirm");
      const shouldConfirm = isSet(schemaConfirm) ? schemaConfirm : globalConfirm;
      const doDelete = () => {
        this.setActiveItemIndex(clamp(index2 - 1, 0, this.instance.value.length - 1));
        this.instance.deleteItem(index2, "user");
      };
      if (shouldConfirm) {
        if (window.confirm(this.instance.jedison.translator.translate("arrayConfirmDelete"))) {
          doDelete();
        }
      } else {
        doDelete();
      }
    });
    moveUpBtn.addEventListener("click", () => {
      const toIndex = index2 - 1;
      this.setActiveItemIndex(toIndex);
      this.instance.move(index2, toIndex, "user");
    });
    moveDownBtn.addEventListener("click", () => {
      const toIndex = index2 + 1;
      this.setActiveItemIndex(toIndex);
      this.instance.move(index2, toIndex, "user");
    });
    addAfterBtn.addEventListener("click", () => {
      this.setActiveItemIndex(index2 + 1);
      this.instance.addItemAfter(index2, "user");
    });
    if (index2 === 0) {
      moveUpBtn.setAttribute("always-disabled", true);
    }
    if (index2 === this.instance.children.length - 1) {
      moveDownBtn.setAttribute("always-disabled", true);
    }
    return { deleteBtn, moveUpBtn, moveDownBtn, btnGroup, dragBtn, addAfterBtn };
  }
  isSortable() {
    return window.Sortable && isSet(getSchemaXOption(this.instance.schema, "sortable"));
  }
  refreshSortable(container) {
    if (this.isSortable()) {
      if (this.sortable) {
        this.sortable.destroy();
      }
      this.sortable = window.Sortable.create(container, {
        animation: 150,
        handle: ".jedi-array-drag",
        disabled: this.disabled || this.readOnly,
        onEnd: (evt) => {
          this.renderedInstances = null;
          this.instance.move(evt.oldIndex, evt.newIndex);
        }
      });
    }
  }
  refreshDeleteAllBtn() {
    if (!this.control.deleteAllBtn && !this.control.footerDeleteAllBtn) return;
    const isEmpty = this.instance.value.length === 0;
    const cannotDeleteAll = isEmpty;
    const btns = [this.control.deleteAllBtn, this.control.footerDeleteAllBtn].filter(Boolean);
    if (cannotDeleteAll || this.disabled || this.readOnly) {
      btns.forEach((btn) => {
        btn.setAttribute("disabled", "");
        btn.setAttribute("always-disabled", true);
      });
    } else {
      if (!this.disabled && !this.readOnly) {
        btns.forEach((btn) => {
          btn.removeAttribute("disabled");
          btn.removeAttribute("always-disabled");
        });
      }
    }
  }
  refreshAddBtn() {
    const maxItems2 = getSchemaMaxItems(this.instance.schema);
    const enforceMaxItems = getSchemaXOption(this.instance.schema, "enforceMaxItems") ?? this.instance.jedison.getOption("enforceMaxItems");
    if (isSet(maxItems2) && enforceMaxItems && maxItems2 <= this.instance.value.length) {
      this.control.addBtn.setAttribute("disabled", "");
      this.control.addBtn.setAttribute("always-disabled", true);
      this.control.footerAddBtn.setAttribute("disabled", "");
      this.control.footerAddBtn.setAttribute("always-disabled", true);
      this.control.childrenSlot.querySelectorAll(".jedi-array-add-after").forEach((btn) => {
        btn.setAttribute("disabled", "");
        btn.setAttribute("always-disabled", true);
      });
    } else {
      if (!this.disabled && !this.readOnly) {
        this.control.addBtn.removeAttribute("disabled");
        this.control.addBtn.removeAttribute("always-disabled");
        this.control.footerAddBtn.removeAttribute("disabled");
        this.control.footerAddBtn.removeAttribute("always-disabled");
        this.control.childrenSlot.querySelectorAll(".jedi-array-add-after").forEach((btn) => {
          btn.removeAttribute("disabled");
          btn.removeAttribute("always-disabled");
        });
      }
    }
  }
  refreshUI() {
    super.refreshUI();
    const minItems2 = getSchemaMinItems(this.instance.schema);
    const arrayDelete = getSchemaXOption(this.instance.schema, "arrayDelete") ?? this.instance.jedison.getOption("arrayDelete");
    const arrayMove = getSchemaXOption(this.instance.schema, "arrayMove") ?? this.instance.jedison.getOption("arrayMove");
    const arrayAddAfter = getSchemaXOption(this.instance.schema, "arrayAddAfter") ?? this.instance.jedison.getOption("arrayAddAfter");
    if (this.isRenderCurrent()) {
      this.refreshAddBtn();
      this.refreshDeleteAllBtn();
      this.refreshJsonData();
      this.refreshLegendWarning();
      return;
    }
    this.control.childrenSlot.innerHTML = "";
    this.instance.children.forEach((child, index2) => {
      const { deleteBtn, moveUpBtn, moveDownBtn, dragBtn, btnGroup, addAfterBtn } = this.getButtons(index2);
      const { container, arrayActions, body } = this.theme.getArrayItem({
        readOnly: this.instance.isReadOnly(),
        index: index2
      });
      arrayActions.appendChild(btnGroup);
      const readOnly = this.instance.isReadOnly();
      if (isSet(arrayDelete) && arrayDelete === true && !readOnly) {
        btnGroup.appendChild(deleteBtn);
      }
      if (isSet(arrayMove) && arrayMove === true && !readOnly) {
        btnGroup.appendChild(moveUpBtn);
        btnGroup.appendChild(moveDownBtn);
      }
      if (this.isSortable() && !readOnly) {
        btnGroup.appendChild(dragBtn);
      }
      if (isSet(arrayAddAfter) && arrayAddAfter === true && !this.instance.isReadOnly()) {
        btnGroup.appendChild(addAfterBtn);
      }
      this.control.childrenSlot.appendChild(container);
      body.appendChild(child.ui.control.container);
      if (this.disabled || this.instance.isReadOnly()) {
        child.ui.disable();
      } else {
        child.ui.enable();
      }
      if (isSet(minItems2) && this.instance.value.length <= minItems2) {
        deleteBtn.setAttribute("disabled", "");
      }
    });
    this.refreshDisabledState();
    this.refreshSortable(this.control.childrenSlot);
    this.instance.children.forEach((child) => {
      child.ui.refreshUI();
    });
    this.markRendered();
    this.refreshAddBtn();
    this.refreshDeleteAllBtn();
    this.refreshJsonData();
    this.refreshLegendWarning();
  }
  /**
   * Instances whose editors the current DOM is built from. Editors that also
   * render deeper instances (e.g. table cells) override this.
   */
  getRenderedInstances() {
    return this.instance.children;
  }
  markRendered() {
    this.renderedInstances = [...this.getRenderedInstances()];
    this.renderedLocked = this.disabled || this.instance.isReadOnly();
  }
  /**
   * True when the DOM was built from the same instances in the same order, so
   * a change only touched values and a rebuild would produce the same DOM.
   */
  isRenderCurrent() {
    const rendered = this.renderedInstances;
    const current = this.getRenderedInstances();
    return isArray(rendered) && rendered.length === current.length && rendered.every((instance, index2) => instance === current[index2]) && this.renderedLocked === (this.disabled || this.instance.isReadOnly());
  }
  refreshLegendWarning() {
    if (!this.control.legendText) return;
    const navWarning = getSchemaXOption(this.instance.schema, "navWarning") ?? true;
    const hasErrors = navWarning && this.instance.hasNestedValidationErrors();
    const existing = this.control.legendText.querySelector(".jedi-legend-warning");
    if (existing) existing.parentNode.removeChild(existing);
    if (hasErrors) {
      const warning = document.createElement("span");
      warning.classList.add("jedi-legend-warning");
      warning.textContent = "⚠";
      const navWarningMessage = getSchemaXOption(this.instance.schema, "navWarningMessage");
      if (navWarningMessage) warning.setAttribute("title", navWarningMessage);
      this.theme.styleLegendWarning(warning);
      this.control.legendText.appendChild(warning);
    }
  }
  showValidationErrors(errors, force = false) {
    super.showValidationErrors(errors, force);
    this.refreshLegendWarning();
  }
}
class EditorArrayTuple extends EditorArray {
  static resolves(schema) {
    const type2 = getSchemaType(schema);
    const format2 = getSchemaX(schema, "format");
    const prefixItems2 = getSchemaPrefixItems(schema);
    return type2 === "array" && format2 === "tuple" && isSet(prefixItems2);
  }
  build() {
    super.build();
    this.control.addBtn.style.display = "none";
  }
  addEventListeners() {
    this.addJsonDataEventListeners();
  }
  refreshUI() {
    this.control.childrenSlot.innerHTML = "";
    const table = this.theme.getTable();
    this.control.childrenSlot.appendChild(table.container);
    const theadRow = document.createElement("tr");
    table.thead.appendChild(theadRow);
    const schemaPrefixItems = getSchemaPrefixItems(this.instance.schema);
    schemaPrefixItems.forEach((prefixItemSchema) => {
      const th = this.theme.getTableHeader();
      const { label } = this.theme.getFakeLabel({
        content: getSchemaTitle(prefixItemSchema) ?? ""
      });
      th.appendChild(label);
      theadRow.appendChild(th);
    });
    const tbodyRow = document.createElement("tr");
    this.instance.children.forEach((child) => {
      const td = this.theme.getTableDefinition();
      child.ui.adaptForTable(child, td);
      td.appendChild(child.ui.control.container);
      tbodyRow.appendChild(td);
    });
    table.tbody.appendChild(tbodyRow);
    this.refreshJsonData();
    this.refreshDisabledState();
  }
}
class EditorArrayTable extends EditorArray {
  static resolves(schema, refParser) {
    return getSchemaType(schema) === "array" && getSchemaXOption(schema, "format") === "table";
  }
  addEventListeners() {
    this.control.addBtn.addEventListener("click", () => {
      this.activeItemIndex = this.instance.value.length;
      this.instance.addItem("user");
    });
    this.control.footerAddBtn.addEventListener("click", () => {
      this.activeItemIndex = this.instance.value.length;
      this.instance.addItem("user");
    });
    if (this.control.deleteAllBtn) {
      this.control.deleteAllBtn.addEventListener("click", () => {
        this.deleteAllItems();
      });
    }
    if (this.control.footerDeleteAllBtn) {
      this.control.footerDeleteAllBtn.addEventListener("click", () => {
        this.deleteAllItems();
      });
    }
    this.addJsonDataEventListeners();
  }
  isSortable() {
    return window.Sortable && isSet(getSchemaXOption(this.instance.schema, "sortable"));
  }
  refreshUI() {
    if (this.isRenderCurrent()) {
      this.refreshAddBtn();
      this.refreshDeleteAllBtn();
      this.refreshJsonData();
      return;
    }
    this.control.childrenSlot.innerHTML = "";
    const table = this.theme.getTable();
    this.control.childrenSlot.appendChild(table.container);
    const theadRow = document.createElement("tr");
    table.thead.appendChild(theadRow);
    const readOnly = this.instance.isReadOnly();
    const arrayDelete = getSchemaXOption(this.instance.schema, "arrayDelete") ?? this.instance.jedison.getOption("arrayDelete");
    const arrayMove = getSchemaXOption(this.instance.schema, "arrayMove") ?? this.instance.jedison.getOption("arrayMove");
    const arrayButtonsPosition = getSchemaXOption(this.instance.schema, "arrayButtonsPosition") ?? this.instance.jedison.getOption("arrayButtonsPosition");
    const arrayAddAfter = getSchemaXOption(this.instance.schema, "arrayAddAfter") ?? this.instance.jedison.getOption("arrayAddAfter");
    const showButtons = !readOnly && (arrayDelete === true || arrayMove === true || arrayAddAfter === true || this.isSortable());
    const th = this.theme.getTableHeader();
    const { label } = this.theme.getFakeLabel({
      content: "Controls",
      visuallyHidden: true
    });
    th.appendChild(label);
    if (arrayButtonsPosition === "left" && showButtons) {
      theadRow.appendChild(th);
    }
    if (this.instance.children.length) {
      const schemaItems = getSchemaItems(this.instance.schema);
      const thTitle = this.theme.getTableHeader();
      if (schemaItems) {
        if (schemaItems.title) {
          const fakeLabel = this.theme.getFakeLabel({
            content: schemaItems.title
          });
          thTitle.appendChild(fakeLabel.label);
        }
        const schemaXInfo = getSchemaXOption(schemaItems, "info");
        if (isSet(schemaXInfo)) {
          const infoContent = this.getInfo(schemaItems);
          const info = this.theme.getInfo(infoContent);
          if (schemaXInfo.variant === "modal") {
            this.theme.infoAsModal(info, this.getIdFromPath(this.instance.path) + "-item", infoContent);
          }
          thTitle.appendChild(info.container);
        }
      }
      theadRow.appendChild(thTitle);
    }
    if (arrayButtonsPosition === "right" && showButtons) {
      theadRow.appendChild(th);
    }
    this.instance.children.forEach((child, index2) => {
      var _a, _b;
      const tbodyRow = document.createElement("tr");
      const buttonsTd = this.theme.getTableDefinition({ isButtonColumn: true });
      const { deleteBtn, moveUpBtn, moveDownBtn, dragBtn, btnGroup, addAfterBtn } = this.getButtons(index2);
      if (this.isSortable() && !readOnly) {
        btnGroup.appendChild(dragBtn);
      }
      if (isSet(arrayDelete) && arrayDelete === true && !readOnly) {
        btnGroup.appendChild(deleteBtn);
      }
      if (isSet(arrayMove) && arrayMove === true && !readOnly) {
        btnGroup.appendChild(moveUpBtn);
        btnGroup.appendChild(moveDownBtn);
      }
      if (isSet(arrayAddAfter) && arrayAddAfter === true && !readOnly) {
        btnGroup.appendChild(addAfterBtn);
      }
      buttonsTd.appendChild(btnGroup);
      if (arrayButtonsPosition === "left" && showButtons) {
        tbodyRow.appendChild(buttonsTd);
      }
      const td = this.theme.getTableDefinition();
      child.ui.adaptForTable(child, td);
      (_b = (_a = child.ui.control.info) == null ? void 0 : _a.container) == null ? void 0 : _b.remove();
      td.appendChild(child.ui.control.container);
      tbodyRow.appendChild(td);
      if (arrayButtonsPosition === "right" && showButtons) {
        tbodyRow.appendChild(buttonsTd);
      }
      table.tbody.appendChild(tbodyRow);
    });
    this.refreshSortable(table.tbody);
    this.refreshAddBtn();
    this.refreshDeleteAllBtn();
    this.refreshJsonData();
    this.refreshDisabledState();
    this.refreshScrollPosition(table.container);
    this.markRendered();
    table.container.addEventListener("scroll", () => {
      this.lastScrollTop = table.container.scrollTop;
      this.lastScrollLeft = table.container.scrollLeft;
    });
  }
  refreshScrollPosition(element) {
    element.scroll({
      top: this.lastScrollTop,
      left: this.lastScrollLeft
    });
  }
}
class EditorArrayTableObject extends EditorArray {
  static resolves(schema, refParser) {
    let schemaItems = getSchemaItems(schema);
    if (!schemaItems) {
      return false;
    }
    if (refParser) {
      schemaItems = refParser.expand(schemaItems);
    }
    const itemType = getSchemaType(schemaItems);
    if (!itemType) {
      return false;
    }
    return getSchemaType(schema) === "array" && itemType === "object" && getSchemaXOption(schema, "format") === "table-object";
  }
  addEventListeners() {
    this.control.addBtn.addEventListener("click", () => {
      this.activeItemIndex = this.instance.value.length;
      this.instance.addItem("user");
    });
    this.control.footerAddBtn.addEventListener("click", () => {
      this.activeItemIndex = this.instance.value.length;
      this.instance.addItem("user");
    });
    if (this.control.deleteAllBtn) {
      this.control.deleteAllBtn.addEventListener("click", () => {
        this.deleteAllItems();
      });
    }
    if (this.control.footerDeleteAllBtn) {
      this.control.footerDeleteAllBtn.addEventListener("click", () => {
        this.deleteAllItems();
      });
    }
    this.addJsonDataEventListeners();
  }
  isSortable() {
    return window.Sortable && isSet(getSchemaXOption(this.instance.schema, "sortable"));
  }
  getRenderedInstances() {
    return this.instance.children.flatMap((child) => [child, ...child.children]);
  }
  refreshUI() {
    if (this.isRenderCurrent()) {
      this.refreshAddBtn();
      this.refreshDeleteAllBtn();
      this.refreshJsonData();
      return;
    }
    this.control.childrenSlot.innerHTML = "";
    const table = this.theme.getTable();
    this.control.childrenSlot.appendChild(table.container);
    const theadRow = document.createElement("tr");
    table.thead.appendChild(theadRow);
    const readOnly = this.instance.isReadOnly();
    const arrayDelete = getSchemaXOption(this.instance.schema, "arrayDelete") ?? this.instance.jedison.getOption("arrayDelete");
    const arrayMove = getSchemaXOption(this.instance.schema, "arrayMove") ?? this.instance.jedison.getOption("arrayMove");
    const arrayButtonsPosition = getSchemaXOption(this.instance.schema, "arrayButtonsPosition") ?? this.instance.jedison.getOption("arrayButtonsPosition");
    const arrayAddAfter = getSchemaXOption(this.instance.schema, "arrayAddAfter") ?? this.instance.jedison.getOption("arrayAddAfter");
    const showButtons = !readOnly && (arrayDelete === true || arrayMove === true || arrayAddAfter === true || this.isSortable());
    const th = this.theme.getTableHeader();
    const { label } = this.theme.getFakeLabel({
      content: "Controls",
      visuallyHidden: true
    });
    th.appendChild(label);
    if (arrayButtonsPosition === "left" && showButtons) {
      theadRow.appendChild(th);
    }
    const value = this.instance.getValue();
    if (!isArray(value) || value.length === 0) {
      table.table.removeChild(table.thead);
    }
    let schemaItems = getSchemaItems(this.instance.schema);
    if (this.instance.jedison.refParser) {
      schemaItems = this.instance.jedison.refParser.expand(schemaItems);
    }
    const itemProperties = getSchemaProperties(schemaItems);
    Object.entries(itemProperties).forEach(([propertyKey, propertySchema]) => {
      const th2 = this.theme.getTableHeader();
      if (propertySchema.title) {
        const fakeLabel = this.theme.getFakeLabel({
          content: propertySchema.title
        });
        th2.appendChild(fakeLabel.label);
      }
      const schemaXInfo = getSchemaXOption(propertySchema, "info");
      if (isSet(schemaXInfo)) {
        const infoContent = this.getInfo(propertySchema);
        const info = this.theme.getInfo(infoContent);
        if (schemaXInfo.variant === "modal") {
          this.theme.infoAsModal(info, this.getIdFromPath(this.instance.path) + "-" + propertyKey, infoContent);
        }
        th2.appendChild(info.container);
      }
      theadRow.appendChild(th2);
    });
    if (arrayButtonsPosition === "right" && showButtons) {
      theadRow.appendChild(th);
    }
    this.instance.children.forEach((child, index2) => {
      var _a, _b;
      const tbodyRow = document.createElement("tr");
      const buttonsTd = this.theme.getTableDefinition({ isButtonColumn: true });
      const { deleteBtn, moveUpBtn, moveDownBtn, dragBtn, btnGroup, addAfterBtn } = this.getButtons(index2);
      if (this.isSortable() && !readOnly) {
        btnGroup.appendChild(dragBtn);
      }
      if (isSet(arrayDelete) && arrayDelete === true && !readOnly) {
        btnGroup.appendChild(deleteBtn);
      }
      if (isSet(arrayMove) && arrayMove === true && !readOnly) {
        btnGroup.appendChild(moveUpBtn);
        btnGroup.appendChild(moveDownBtn);
      }
      if (isSet(arrayAddAfter) && arrayAddAfter === true && !readOnly) {
        btnGroup.appendChild(addAfterBtn);
      }
      buttonsTd.appendChild(btnGroup);
      if (arrayButtonsPosition === "left" && showButtons) {
        tbodyRow.appendChild(buttonsTd);
      }
      if (child.children.length) {
        child.children.forEach((grandchild) => {
          var _a2, _b2;
          const td = this.theme.getTableDefinition();
          grandchild.ui.adaptForTable(td);
          (_b2 = (_a2 = grandchild.ui.control.info) == null ? void 0 : _a2.container) == null ? void 0 : _b2.remove();
          td.appendChild(grandchild.ui.control.container);
          tbodyRow.appendChild(td);
        });
      } else {
        const td = this.theme.getTableDefinition();
        child.ui.adaptForTable(td);
        (_b = (_a = child.ui.control.info) == null ? void 0 : _a.container) == null ? void 0 : _b.remove();
        td.appendChild(child.ui.control.container);
        tbodyRow.appendChild(td);
      }
      if (arrayButtonsPosition === "right" && showButtons) {
        tbodyRow.appendChild(buttonsTd);
      }
      table.tbody.appendChild(tbodyRow);
    });
    this.refreshSortable(table.tbody);
    this.refreshAddBtn();
    this.refreshDeleteAllBtn();
    this.refreshJsonData();
    this.refreshDisabledState();
    this.refreshScrollPosition(table.container);
    this.markRendered();
    table.container.addEventListener("scroll", () => {
      this.lastScrollTop = table.container.scrollTop;
      this.lastScrollLeft = table.container.scrollLeft;
    });
  }
  refreshScrollPosition(element) {
    element.scroll({
      top: this.lastScrollTop,
      left: this.lastScrollLeft
    });
  }
}
class EditorArrayChoices extends Editor {
  static resolves(schema) {
    const hasChoicesFormat = getSchemaXOption(schema, "format") === "choices";
    const choicesInstalled = window.Choices;
    const schemaType = getSchemaType(schema);
    const schemaItems = getSchemaItems(schema);
    const schemaItemsType = isSet(schemaItems) && getSchemaType(schemaItems);
    const isArrayType = isSet(schemaType) && schemaType === "array";
    const isUniqueItems = getSchemaUniqueItems(schema) === true;
    const hasTypes = isSet(schemaItems) && isSet(schemaItemsType);
    const validTypes = ["string", "number", "integer"];
    const hasValidItemType = isSet(schemaItems) && isSet(schemaItemsType) && (validTypes.includes(schemaItemsType) || isArray(schemaItemsType) && schemaItemsType.some((type2) => validTypes.includes(type2)));
    return hasChoicesFormat && choicesInstalled && isArrayType && isUniqueItems && hasTypes && hasValidItemType;
  }
  init() {
    super.init();
    this.setupEnumSource();
  }
  setupEnumSource() {
    const enumSourceRaw = getSchemaXOption(this.instance.schema, "enumSource");
    if (!isSet(enumSourceRaw)) return;
    const enumSource = resolveInstancePath(this.instance.path, enumSourceRaw);
    const src = this.instance.jedison.getInstance(enumSource);
    if (src) this.enumSourceValues = src.getValue();
    this.instance.jedison.watch(enumSource, () => {
      if (!this.control) return;
      const s = this.instance.jedison.getInstance(enumSource);
      if (s) {
        this.enumSourceValues = s.getValue();
        this.refreshOptions();
      }
    });
  }
  getEnumSourceValues() {
    if (this.enumSourceValues !== void 0) {
      if (isArray(this.enumSourceValues)) return this.enumSourceValues;
      if (isObject$1(this.enumSourceValues)) return Object.keys(this.enumSourceValues);
      return [];
    }
    return this.instance.schema.items && this.instance.schema.items.enum || [];
  }
  refreshOptions() {
    if (!this.choicesInstance) return;
    const values = this.getEnumSourceValues();
    const currentValue = this.instance.getValue();
    const itemEnumTitles = getSchemaXOption(this.instance.schema.items || {}, "enumTitles") || [];
    const choices = values.map((item, index2) => ({
      value: item,
      label: itemEnumTitles[index2] || item,
      selected: isArray(currentValue) && currentValue.includes(item)
    }));
    this.choicesInstance.setChoices(choices, "value", "label", true);
  }
  build() {
    this.control = this.theme.getSelectControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values: [],
      titles: [],
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    this.control.input.setAttribute("multiple", "");
    try {
      const value = this.instance.getValue();
      const itemEnum = this.getEnumSourceValues();
      const itemEnumTitles = getSchemaXOption(this.instance.schema.items || {}, "enumTitles") || [];
      const choicesOptions = getSchemaXOption(this.instance.schema, "choicesOptions") ?? {};
      if (this.choicesInstance) {
        this.choicesInstance.destroy();
      }
      this.choices = itemEnum.map((item, index2) => ({
        value: item,
        label: itemEnumTitles[index2] || item,
        selected: isArray(value) && value.includes(item)
      }));
      this.choicesInstance = new window.Choices(this.control.input, {
        duplicateItemsAllowed: false,
        removeItemButton: true,
        choices: this.choices,
        ...choicesOptions
      });
    } catch (e) {
      console.error("Choices is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalSelectControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      const value = this.choicesInstance.getValue(true);
      if (value !== this.instance.getValue()) {
        this.instance.setValue(value, true, "user");
      }
    });
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      this.choicesInstance.disable();
    } else {
      this.choicesInstance.enable();
    }
  }
  refreshUI() {
    super.refreshUI();
    const value = this.instance.getValue();
    this.choicesInstance.removeActiveItems();
    if (Array.isArray(value)) {
      value.forEach((val) => {
        this.choicesInstance.setChoiceByValue(val);
      });
    }
  }
  destroy() {
    this.choicesInstance.destroy();
    super.destroy();
  }
}
class EditorArrayTomSelect extends Editor {
  static resolves(schema) {
    const hasTomSelectFormat = getSchemaXOption(schema, "format") === "tom-select";
    const tomSelectInstalled = window.TomSelect;
    const schemaType = getSchemaType(schema);
    const schemaItems = getSchemaItems(schema);
    const schemaItemsType = isSet(schemaItems) && getSchemaType(schemaItems);
    const isArrayType = isSet(schemaType) && schemaType === "array";
    const isUniqueItems = getSchemaUniqueItems(schema) === true;
    const hasTypes = isSet(schemaItems) && isSet(schemaItemsType);
    const validTypes = ["string", "number", "integer"];
    const hasValidItemType = isSet(schemaItems) && isSet(schemaItemsType) && (validTypes.includes(schemaItemsType) || isArray(schemaItemsType) && schemaItemsType.some((type2) => validTypes.includes(type2)));
    return hasTomSelectFormat && tomSelectInstalled && isArrayType && isUniqueItems && hasTypes && hasValidItemType;
  }
  init() {
    super.init();
    this.setupEnumSource();
  }
  setupEnumSource() {
    const enumSourceRaw = getSchemaXOption(this.instance.schema, "enumSource");
    if (!isSet(enumSourceRaw)) return;
    const enumSource = resolveInstancePath(this.instance.path, enumSourceRaw);
    const src = this.instance.jedison.getInstance(enumSource);
    if (src) this.enumSourceValues = src.getValue();
    this.instance.jedison.watch(enumSource, () => {
      if (!this.control) return;
      const s = this.instance.jedison.getInstance(enumSource);
      if (s) {
        this.enumSourceValues = s.getValue();
        this.refreshOptions();
      }
    });
  }
  getEnumSourceValues() {
    if (this.enumSourceValues !== void 0) {
      if (isArray(this.enumSourceValues)) return this.enumSourceValues;
      if (isObject$1(this.enumSourceValues)) return Object.keys(this.enumSourceValues);
      return [];
    }
    return this.instance.schema.items && this.instance.schema.items.enum || [];
  }
  refreshOptions() {
    if (!this.tomSelectInstance) return;
    const values = this.getEnumSourceValues();
    const currentValue = this.instance.getValue();
    const itemEnumTitles = getSchemaXOption(this.instance.schema.items || {}, "enumTitles") || [];
    const options = values.map((item, index2) => ({
      value: item,
      text: itemEnumTitles[index2] || item
    }));
    this.tomSelectInstance.clearOptions();
    this.tomSelectInstance.addOptions(options);
    this.tomSelectInstance.setValue(isArray(currentValue) ? currentValue : [], true);
  }
  build() {
    this.control = this.theme.getSelectControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values: [],
      titles: [],
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    this.control.input.setAttribute("multiple", "");
    try {
      const value = this.instance.getValue();
      const itemEnum = this.getEnumSourceValues();
      const itemEnumTitles = getSchemaXOption(this.instance.schema.items || {}, "enumTitles") || [];
      const tomSelectOptions = getSchemaXOption(this.instance.schema, "tomSelectOptions") ?? {};
      if (this.tomSelectInstance) {
        this.tomSelectInstance.destroy();
      }
      this.options = itemEnum.map((item, index2) => ({
        value: item,
        text: itemEnumTitles[index2] || item
      }));
      this.tomSelectInstance = new window.TomSelect(this.control.input, {
        plugins: ["drag_drop", "remove_button", "caret_position"],
        options: this.options,
        items: isArray(value) ? value : [],
        ...tomSelectOptions
      });
    } catch (e) {
      console.error("Tom Select is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalSelectControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.tomSelectInstance.on("change", (value) => {
      if (JSON.stringify(value) !== JSON.stringify(this.instance.getValue())) {
        this.instance.setValue(value, true, "user");
      }
    });
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      this.tomSelectInstance.disable();
    } else {
      this.tomSelectInstance.enable();
    }
  }
  refreshUI() {
    super.refreshUI();
    const value = this.instance.getValue();
    this.tomSelectInstance.setValue(isArray(value) ? value : [], true);
  }
  destroy() {
    this.tomSelectInstance.destroy();
    super.destroy();
  }
}
class EditorArrayNav extends EditorArray {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    const regex = /^nav-(horizontal|vertical)$/;
    const hasNavFormat = regex.test(format2);
    return getSchemaType(schema) === "array" && hasNavFormat;
  }
  static providesChildHeading() {
    return true;
  }
  navigateTo(path) {
    const nextChildPath = this.getNextChildPath(path);
    if (nextChildPath) {
      const childIndex = this.instance.children.findIndex((c) => c.path === nextChildPath);
      if (childIndex !== -1) {
        this.setActiveItemIndex(childIndex);
        this.refreshUI();
      }
    }
    super.navigateTo(path);
  }
  addEventListeners() {
    this.control.addBtn.addEventListener("click", () => {
      this.setActiveItemIndex(this.instance.value.length);
      this.instance.addItem("user");
    });
    this.control.footerAddBtn.addEventListener("click", () => {
      this.setActiveItemIndex(this.instance.value.length);
      this.instance.addItem("user");
    });
    if (this.control.deleteAllBtn) {
      this.control.deleteAllBtn.addEventListener("click", () => {
        this.setActiveItemIndex(0);
        this.deleteAllItems();
      });
    }
    if (this.control.footerDeleteAllBtn) {
      this.control.footerDeleteAllBtn.addEventListener("click", () => {
        this.setActiveItemIndex(0);
        this.deleteAllItems();
      });
    }
    this.addJsonDataEventListeners();
  }
  refreshUI() {
    this.activeItemIndex = this.getPersistentState("activeItem", this.activeItemIndex);
    const lastIndex = this.instance.children.length - 1;
    if (this.activeItemIndex > lastIndex) {
      this.setActiveItemIndex(lastIndex < 0 ? 0 : lastIndex);
    }
    this.control.childrenSlot.innerHTML = "";
    this.clearStoredEventListeners();
    const format2 = getSchemaXOption(this.instance.schema, "format");
    const formatParts = format2.split("-");
    const variant = formatParts[1];
    const navMinWidth = getSchemaXOption(this.instance.schema, "navMinWidth");
    const navMaxWidth = getSchemaXOption(this.instance.schema, "navMaxWidth");
    const { row, tabListCol, tabContentCol } = this.theme.getNavRow(variant, { minWidth: navMinWidth, maxWidth: navMaxWidth });
    const tabContent = this.theme.getTabContent();
    const tabList = this.theme.getTabList({
      variant
    });
    const readOnly = this.instance.isReadOnly();
    const arrayDelete = getSchemaXOption(this.instance.schema, "arrayDelete") ?? this.instance.jedison.getOption("arrayDelete");
    const arrayMove = getSchemaXOption(this.instance.schema, "arrayMove") ?? this.instance.jedison.getOption("arrayMove");
    const arrayAddAfter = getSchemaXOption(this.instance.schema, "arrayAddAfter") ?? this.instance.jedison.getOption("arrayAddAfter");
    this.control.childrenSlot.appendChild(row);
    row.appendChild(tabListCol);
    row.appendChild(tabContentCol);
    tabListCol.appendChild(tabList);
    tabContentCol.appendChild(tabContent);
    this.instance.children.forEach((child, index2) => {
      const { deleteBtn, moveUpBtn, moveDownBtn, dragBtn, btnGroup, addAfterBtn } = this.getButtons(index2);
      if (isSet(arrayDelete) && arrayDelete === true && !readOnly) {
        btnGroup.appendChild(deleteBtn);
      }
      if (isSet(arrayMove) && arrayMove === true && !readOnly) {
        btnGroup.appendChild(moveUpBtn);
        btnGroup.appendChild(moveDownBtn);
      }
      if (isSet(arrayAddAfter) && arrayAddAfter === true && !readOnly) {
        btnGroup.appendChild(addAfterBtn);
      }
      if (this.isSortable() && !readOnly) {
        btnGroup.appendChild(dragBtn);
      }
      this.control.childrenSlot.appendChild(child.ui.control.container);
      const schemaTitle = getSchemaTitle(child.schema);
      const childTitle = isSet(schemaTitle) ? schemaTitle + " " + (index2 + 1) : child.getKey();
      let titleTemplate;
      const schemaOptionTitleTemplate = getSchemaXOption(this.instance.schema, "titleTemplate");
      if (schemaOptionTitleTemplate) {
        const template = schemaOptionTitleTemplate;
        const data = child.getTemplateData(template);
        titleTemplate = compileTemplate(template, data) ?? childTitle;
      }
      const active = index2 === this.activeItemIndex;
      const id = this.getIdFromPath(child.path);
      const navWarning = getSchemaXOption(this.instance.schema, "navWarning") ?? true;
      const navWarningMessage = getSchemaXOption(this.instance.schema, "navWarningMessage");
      const { list, arrayActions } = this.theme.getTab({
        hasErrors: navWarning && child.hasNestedValidationErrors(),
        navWarningMessage,
        title: (titleTemplate == null ? void 0 : titleTemplate.length) ? titleTemplate : childTitle,
        id,
        active
      });
      arrayActions.appendChild(btnGroup);
      const clickHandler = () => {
        this.setActiveItemIndex(index2);
      };
      list.addEventListener("click", clickHandler);
      this.storedEventListeners.push({
        element: list,
        handler: clickHandler,
        eventType: "click"
      });
      this.theme.setTabPaneAttributes(child.ui.control.container, active, id);
      tabList.appendChild(list);
      tabContent.appendChild(child.ui.control.container);
      if (this.disabled || this.instance.isReadOnly()) {
        child.ui.disable();
      } else {
        child.ui.enable();
      }
      if (index2 === 0) {
        moveUpBtn.setAttribute("disabled", "");
      }
      if (this.instance.value.length - 1 === index2) {
        moveDownBtn.setAttribute("disabled", "");
      }
    });
    this.refreshSortable(tabList);
    this.refreshDisabledState();
    this.refreshTemplates();
    this.refreshAddBtn();
    this.refreshDeleteAllBtn();
    this.refreshJsonData();
  }
  showValidationErrors(errors, force = false) {
    super.showValidationErrors(errors, force);
    this.refreshUI();
  }
  refreshSortable(container) {
    if (this.isSortable()) {
      if (this.sortable) {
        this.sortable.destroy();
      }
      this.sortable = window.Sortable.create(container, {
        animation: 150,
        handle: ".jedi-array-drag",
        disabled: this.disabled || this.readOnly,
        onEnd: (evt) => {
          this.setActiveItemIndex(evt.newIndex);
          this.instance.move(evt.oldIndex, evt.newIndex);
        }
      });
    }
  }
}
class EditorMultiple extends Editor {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const schemaOneOf = getSchemaOneOf(schema);
    const schemaAnyOf = getSchemaAnyOf(schema);
    return isSet(schemaAnyOf) || isSet(schemaOneOf) || schemaType === "any" || isArray(schemaType) || notSet(schemaType);
  }
  build() {
    this.switcherInput = getSchemaXOption(this.instance.schema, "switcherInput") ?? this.instance.jedison.getOption("switcherInput");
    this.embedSwitcher = this.instance.jedison.getOption("embedSwitcher");
    this.control = this.theme.getMultipleControl({
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      id: this.getIdFromPath(this.instance.path),
      switcherOptionValues: this.instance.switcherOptionValues,
      switcherOptionsLabels: this.instance.switcherOptionsLabels,
      switcher: this.switcherInput,
      readOnly: this.instance.isReadOnly()
    });
    if (this.embedSwitcher) {
      this.control.header.style.display = "none";
    }
    this.switcherWrapper = this.theme.getSwitcherOwner();
    this.instance.on("change", (initiator) => {
      if (initiator === "api") return;
      const jedison = this.instance.jedison;
      const errors = jedison.getErrors(["error", "warning"]);
      const prefix = this.instance.path + "/";
      const matching = [];
      for (const inst of jedison.instances.values()) {
        if (inst.ui && inst.path.startsWith(prefix)) {
          matching.push(inst);
        }
      }
      for (const inst of matching.reverse()) {
        inst.ui.showValidationErrors(errors);
      }
    });
  }
  adaptForTable(td) {
    this.theme.adaptForTableMultipleControl(this.control, td);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalMultipleControl(this.control, labelCol, inputCol, this.getTitle());
  }
  addEventListeners() {
    if (this.switcherInput === "select") {
      this.control.switcher.input.addEventListener("change", () => {
        const index2 = Number(this.control.switcher.input.value);
        this.instance.switchInstance(index2, void 0, "user");
      });
    }
    if (this.switcherInput === "radios" || this.switcherInput === "radios-inline") {
      this.control.switcher.radios.forEach((radio) => {
        radio.addEventListener("change", () => {
          const index2 = Number(radio.value);
          this.instance.switchInstance(index2, void 0, "user");
        });
      });
    }
    if (this.switcherInput === "modal") {
      this.control.switcher.optionButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const index2 = Number(btn.dataset.switcherValue);
          this.control.switcher.dialog.close();
          this.instance.switchInstance(index2, void 0, "user");
        });
      });
    }
    if (this.switcherInput === "select-inline") {
      this.control.switcher.input.addEventListener("change", () => {
        const index2 = Number(this.control.switcher.input.value);
        this.instance.switchInstance(index2, void 0, "user");
      });
    }
  }
  refreshUI() {
    this.refreshDisabledState();
    const activeContainer = this.instance.activeInstance.ui.control.container;
    if (this.control.childrenSlot.firstChild !== activeContainer) {
      this.control.childrenSlot.innerHTML = "";
      this.control.childrenSlot.appendChild(activeContainer);
    }
    const slot = this.instance.activeInstance.ui.control.switcherSlot;
    this.control.switcherSlot = slot;
    if (this.embedSwitcher || this.switcherInput === "modal" || this.switcherInput === "select-inline") {
      if (slot) {
        this.switcherWrapper.innerHTML = "";
        this.switcherWrapper.appendChild(this.control.switcher.container);
        this.insertBySwitcherDepth(slot, this.switcherWrapper, this.getNestedSwitcherDepth(this.instance.activeInstance));
        this.control.header.style.display = "none";
      } else {
        this.control.header.style.display = "";
        this.control.header.appendChild(this.control.switcher.container);
      }
    }
    if (this.switcherInput === "select") {
      this.control.switcher.input.value = this.instance.index;
    }
    if (this.switcherInput === "select-inline") {
      this.control.switcher.input.value = this.instance.index;
    }
    if (this.switcherInput === "radios" || this.switcherInput === "radios-inline") {
      this.control.switcher.radios.forEach((radio) => {
        const radioIndex = Number(radio.value);
        radio.checked = radioIndex === this.instance.index;
      });
    }
    if (this.switcherInput === "modal") {
      this.control.switcher.triggerText.textContent = this.instance.switcherOptionsLabels[this.instance.index];
      this.control.switcher.optionButtons.forEach((btn, index2) => {
        this.theme.setSwitcherOptionActive(btn, index2 === this.instance.index);
      });
    }
    this.control.switcher.container.style.display = this.instance.isReadOnly() ? "none" : "";
    if (this.disabled || this.instance.isReadOnly()) {
      this.instance.activeInstance.ui.disable();
    } else {
      this.instance.activeInstance.ui.enable();
    }
  }
  getErrorFeedback(config) {
    return this.theme.getAlert(config);
  }
  // Counts how many EditorMultiple owners sit between `instance` and the real
  // leaf control, so stacked switchers in a shared slot can be ordered
  // outer-first instead of shuffling with every refresh.
  getNestedSwitcherDepth(instance) {
    if (!instance || !instance.activeInstance) return 0;
    const childDepth = this.getNestedSwitcherDepth(instance.activeInstance);
    return instance.ui.switcherWrapper ? childDepth + 1 : childDepth;
  }
  insertBySwitcherDepth(slot, wrapper, depth) {
    wrapper.dataset.switcherDepth = depth;
    const sibling = Array.from(slot.children).find((child) => Number(child.dataset.switcherDepth) < depth);
    if (sibling) {
      slot.insertBefore(wrapper, sibling);
    } else {
      slot.appendChild(wrapper);
    }
  }
}
class EditorNull extends Editor {
  static resolves(schema) {
    return getSchemaType(schema) === "null";
  }
  build() {
    this.control = this.theme.getNullControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden") || getSchemaXOption(this.instance.schema, "format") === "hidden",
      info: this.getInfo()
    });
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  sanitize() {
    return null;
  }
}
class EditorStringSimpleMDE extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "simplemde" && window.SimpleMDE && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getTextareaControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const simplemdeOptions = clone(getSchemaXOption(this.instance.schema, "simplemde") ?? {});
      simplemdeOptions.element = this.control.input;
      this.simplemde = new window.SimpleMDE(simplemdeOptions);
    } catch (e) {
      console.error("simpleMDE is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalTextareaControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.simplemde.codemirror.on("blur", () => {
      const mdeText = this.simplemde.value();
      if (mdeText !== this.instance.getValue()) {
        this.instance.setValue(mdeText, true, "user");
      }
    });
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      if (!this.simplemde.isPreviewActive()) {
        this.simplemde.togglePreview();
        this.control.container.querySelector(".editor-toolbar").style.display = "none";
      }
    } else {
      if (this.simplemde.isPreviewActive()) {
        this.simplemde.togglePreview();
        this.control.container.querySelector(".editor-toolbar").style.display = "block";
      }
    }
  }
  refreshUI() {
    super.refreshUI();
    this.simplemde.value(this.instance.getValue());
  }
  destroy() {
    if (this.aceEditor) {
      this.aceEditor.destroy();
      this.aceEditor.container.remove();
    }
    super.destroy();
  }
}
class EditorStringMilkdown extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "milkdown" && window.Milkdown && window.Milkdown.Crepe && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getPlaceholderControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    this.mounted = false;
    try {
      const milkdownOptions = getSchemaXOption(this.instance.schema, "milkdown") ?? {};
      const { Crepe } = window.Milkdown;
      this.crepe = new Crepe({
        ...milkdownOptions,
        root: this.control.placeholder,
        defaultValue: this.instance.getValue() ?? ""
      });
      this.crepe.on((api) => {
        api.markdownUpdated((ctx, markdown) => {
          if (markdown !== this.instance.getValue()) {
            this.syncingFromEditor = true;
            this.instance.setValue(markdown, true, "user");
            this.syncingFromEditor = false;
          }
        });
      });
      this.crepe.create().then(() => {
        this.mounted = true;
        this.refreshDisabledState();
      }).catch((e) => console.error("Milkdown failed to mount.", e));
    } catch (e) {
      console.error("Milkdown is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
  }
  refreshDisabledState() {
    if (this.crepe && this.mounted) {
      this.crepe.setReadonly(this.disabled || this.readOnly);
    }
  }
  refreshUI() {
    super.refreshUI();
    if (!this.crepe || !this.mounted || this.syncingFromEditor) {
      return;
    }
    const value = this.instance.getValue() ?? "";
    if (value !== this.crepe.getMarkdown()) {
      try {
        const { replaceAll: replaceAll2 } = window.Milkdown;
        this.crepe.editor.action(replaceAll2(value));
      } catch (e) {
        console.error("Milkdown could not apply the updated value.", e);
      }
    }
  }
  destroy() {
    if (this.crepe) {
      this.crepe.destroy().catch(() => {
      });
    }
    super.destroy();
  }
}
class EditorStringQuill extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "quill" && window.Quill && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getPlaceholderControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const quillOptions = getSchemaXOption(this.instance.schema, "quill") ?? {};
      this.quill = new window.Quill(this.control.placeholder, quillOptions);
    } catch (e) {
      console.error("Quill is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.quill.root.addEventListener("blur", () => {
      const quillText = this.quill.getText();
      if (quillText !== this.instance.getValue()) {
        this.instance.setValue(quillText, true, "user");
      }
    });
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      this.quill.disable();
    } else {
      this.quill.enable();
    }
  }
  refreshUI() {
    super.refreshUI();
    this.quill.setText(this.instance.getValue());
  }
}
class EditorStringJodit extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "jodit" && window.Jodit && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getTextareaControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const joditDefaultOptions = {
        showCharsCounter: false,
        showWordsCounter: false,
        showXPathInStatusbar: false,
        toolbarAdaptive: false,
        buttons: [
          "bold",
          "italic",
          "underline",
          "strikethrough",
          "|",
          "ul",
          "ol",
          "|",
          "link",
          "|",
          "source",
          "preview"
        ]
      };
      const joditSchemaOptions = getSchemaXOption(this.instance.schema, "jodit") ?? {};
      const joditOptions = Object.assign({}, joditDefaultOptions, joditSchemaOptions);
      this.jodit = window.Jodit.make(this.control.input, joditOptions);
    } catch (e) {
      console.error("Jodit is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalTextareaControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.jodit.events.on("change", () => {
      const joditValue = this.jodit.value;
      if (joditValue !== this.instance.getValue()) {
        const savedSelection = this.jodit.selection.save();
        this.instance.setValue(joditValue, true, "user");
        this.jodit.selection.restore(savedSelection);
      }
    });
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      this.jodit.setReadOnly(true);
    } else {
      this.jodit.setReadOnly(false);
    }
  }
  refreshUI() {
    super.refreshUI();
    const joditInstanceValue = this.instance.getValue();
    if (this.jodit.value !== joditInstanceValue) {
      this.jodit.value = joditInstanceValue;
    }
  }
  destroy() {
    this.jodit.destruct();
    super.destroy();
  }
}
class EditorStringPickr extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "pickr" && window.Pickr && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getPlaceholderControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    const pickrOptions = getSchemaXOption(this.instance.schema, "pickr") ?? {};
    try {
      this.pickr = window.Pickr.create({
        el: this.control.placeholder,
        default: this.instance.getValue() || "#000000",
        comparison: false,
        ...pickrOptions
      });
      const updateValue = (color) => {
        const value = color ? color.toHEXA().toString() : "";
        this.updatingFromPickr = true;
        this.instance.setValue(value, true, "user");
        this.updatingFromPickr = false;
      };
      this.pickr.on("change", (color) => {
        updateValue(color);
        this.pickr.applyColor(true);
      });
      this.pickr.on("save", updateValue);
      this.pickr.on("hide", () => updateValue(this.pickr.getColor()));
      this.refreshUI();
    } catch (e) {
      console.error("Pickr is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
  }
  refreshUI() {
    if (!this.pickr) return;
    this.refreshTemplates();
    if (this.disabled || this.readOnly) {
      this.pickr.disable();
    } else {
      this.pickr.enable();
    }
    if (!this.updatingFromPickr) {
      const value = this.instance.getValue();
      if (value) {
        this.pickr.setColor(value, true);
      }
    }
  }
  destroy() {
    if (this.pickr) {
      this.pickr.destroyAndRemove();
    }
    super.destroy();
  }
}
class EditorStringFlatpickr extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "flatpickr" && window.flatpickr && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "text",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const flatpickrOptions = getSchemaXOption(this.instance.schema, "flatpickr") ?? {};
      this.flatpickr = window.flatpickr(this.control.input, flatpickrOptions);
    } catch (e) {
      console.error("Flatpickr is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      this.instance.setValue(this.control.input.value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.flatpickr.setDate(this.instance.getValue());
  }
  destroy() {
    this.flatpickr.destroy();
    super.destroy();
  }
}
class EditorStringIMask extends EditorString {
  static resolves(schema) {
    const hasSchemaTypeString = getSchemaType(schema) === "string";
    const imaskAvailable = window.IMask;
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "imask" && hasSchemaTypeString && imaskAvailable;
  }
  build() {
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "text",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const schemaImask = getSchemaXOption(this.instance.schema, "imask") ?? {};
      const schemaImaskSettings = schemaImask["x-settings"];
      const settings = schemaImaskSettings && this.instance.jedison.getOption("settings")[schemaImaskSettings] ? this.instance.jedison.getOption("settings")[schemaImaskSettings] : {};
      const imaskOptions = { ...schemaImask, ...settings };
      this.imask = window.IMask(this.control.input, imaskOptions);
      this.useMaskedValue = schemaImask["x-masked"] ?? false;
    } catch (e) {
      console.error("IMask is not available or not loaded or configured correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.imask.on("accept", () => {
      const value = this.useMaskedValue ? this.imask.value : this.imask.unmaskedValue;
      this.instance.setValue(value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    this.imask.value = this.instance.getValue();
  }
  destroy() {
    this.imask.destroy();
    super.destroy();
  }
}
class EditorNumberIMask extends EditorNumber {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const imaskAvailable = window.IMask;
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "imask" && schemaType === "number" && imaskAvailable;
  }
  build() {
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "text",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const schemaImask = getSchemaXOption(this.instance.schema, "imask") ?? {};
      const schemaImaskSettings = schemaImask["x-settings"];
      const settings = schemaImaskSettings && this.instance.jedison.getOption("settings")[schemaImaskSettings] ? this.instance.jedison.getOption("settings")[schemaImaskSettings] : {};
      const imaskOptions = {
        mask: Number,
        ...schemaImask,
        ...settings
      };
      this.imask = window.IMask(this.control.input, imaskOptions);
      this.useMaskedValue = schemaImask["x-masked"] ?? false;
    } catch (e) {
      console.error("IMask is not available or not loaded or configured correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.imask.on("accept", () => {
      const value = this.imask.typedValue;
      this.instance.setValue(value, true, "user");
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    const val = this.instance.getValue();
    this.imask.value = val != null ? String(val) : "";
  }
  destroy() {
    this.imask.destroy();
    super.destroy();
  }
}
class EditorNumberRaty extends EditorNumber {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "raty" && typeof Raty !== "undefined" && getSchemaType(schema) === "number";
  }
  build() {
    this.control = this.theme.getPlaceholderControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const ratyOptions = getSchemaXOption(this.instance.schema, "raty") ?? {};
      this.raty = new Raty(this.control.placeholder, Object.assign({}, ratyOptions, {
        click: (score) => {
          this.instance.setValue(score, true, "user");
        }
      }));
      this.raty.init();
    } catch (e) {
      console.error("Raty is not available or not loaded correctly.", e);
    }
  }
  adaptForTable() {
    this.theme.visuallyHidden(this.control.label);
    this.theme.visuallyHidden(this.control.description);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      this.raty.readOnly(true);
    } else {
      this.raty.readOnly(false);
    }
  }
  refreshUI() {
    super.refreshUI();
    this.raty.score(this.instance.getValue());
  }
}
class EditorAnyJson extends Editor {
  static resolves(schema) {
    return getSchemaXOption(schema, "format") === "json";
  }
  build() {
    this.control = this.theme.getTextareaControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    this.jsonErrorEl = document.createElement("div");
    this.jsonErrorEl.style.color = "red";
    this.control.container.appendChild(this.jsonErrorEl);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalTextareaControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("change", () => {
      try {
        const parsed = JSON.parse(this.control.input.value);
        this.jsonErrorEl.textContent = "";
        this.instance.setValue(parsed, true, "user");
      } catch (e) {
        this.jsonErrorEl.textContent = e.message;
      }
    });
  }
  refreshUI() {
    this.control.input.value = JSON.stringify(this.instance.getValue(), null, 2);
  }
}
class EditorArrayCheckboxes extends Editor {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const schemaItems = getSchemaItems(schema);
    const schemaItemsType = isSet(schemaItems) && getSchemaType(schemaItems);
    const isArrayType = isSet(schemaType) && schemaType === "array";
    const isUniqueItems = getSchemaUniqueItems(schema) === true;
    const hasEnum = isSet(schemaItems) && isSet(getSchemaEnum(schema.items));
    const hasTypes = isSet(schemaItems) && isSet(schemaItemsType);
    const hasEnumSource = isSet(getSchemaXOption(schema, "enumSource"));
    const validTypes = ["string", "number", "integer"];
    const hasValidItemType = isSet(schemaItems) && isSet(schemaItemsType) && (validTypes.includes(schemaItemsType) || isArray(schemaItemsType) && schemaItemsType.some((type2) => validTypes.includes(type2)));
    return isArrayType && isUniqueItems && (hasEnumSource || hasEnum && hasTypes && hasValidItemType);
  }
  init() {
    super.init();
    this.setupEnumSource();
  }
  setupEnumSource() {
    const enumSourceRaw = getSchemaXOption(this.instance.schema, "enumSource");
    if (!isSet(enumSourceRaw)) return;
    const enumSource = resolveInstancePath(this.instance.path, enumSourceRaw);
    const src = this.instance.jedison.getInstance(enumSource);
    if (src) this.enumSourceValues = src.getValue();
    this.instance.jedison.watch(enumSource, () => {
      if (!this.control) return;
      const s = this.instance.jedison.getInstance(enumSource);
      if (s) {
        this.enumSourceValues = s.getValue();
        this.refreshOptions();
      }
    });
  }
  getEnumSourceValues() {
    if (this.enumSourceValues !== void 0) {
      if (isArray(this.enumSourceValues)) return this.enumSourceValues;
      if (isObject$1(this.enumSourceValues)) return Object.keys(this.enumSourceValues);
      return [];
    }
    return getSchemaEnum(this.instance.schema.items) || [];
  }
  isSortable() {
    return window.Sortable && isSet(getSchemaXOption(this.instance.schema, "sortable"));
  }
  addDragHandles() {
    if (!this.isSortable() || this.readOnly) return;
    this.control.checkboxControls.forEach((checkboxControl, index2) => {
      if (checkboxControl.classList.contains("jedi-checkbox-control")) return;
      const wrapper = document.createElement("div");
      wrapper.classList.add("jedi-checkbox-control");
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "baseline";
      const dragBtn = this.theme.getDragItemBtn({
        content: this.instance.jedison.translator.translate("arrayDrag")
      });
      checkboxControl.parentNode.insertBefore(wrapper, checkboxControl);
      wrapper.appendChild(dragBtn);
      wrapper.appendChild(checkboxControl);
      this.control.checkboxControls[index2] = wrapper;
    });
  }
  refreshSortable() {
    if (this.isSortable()) {
      if (this.sortable) {
        this.sortable.destroy();
      }
      this.sortable = window.Sortable.create(this.control.fieldset, {
        animation: 150,
        handle: ".jedi-array-drag",
        draggable: ".jedi-checkbox-control",
        disabled: this.disabled || this.readOnly,
        onEnd: () => {
          const sorted = Array.from(this.control.fieldset.querySelectorAll(".jedi-checkbox-control"));
          this.control.checkboxControls = sorted;
          this.control.checkboxes = sorted.map((cc) => cc.querySelector('input[type="checkbox"]'));
          this.control.labels = sorted.map((cc) => cc.querySelector("label"));
          this.control.labelTexts = sorted.map((cc) => cc.querySelector("label span"));
          const newValue = this.control.checkboxes.filter((cb) => cb.checked).map((cb) => cb.value);
          this.instance.setValue(newValue, true, "user");
        }
      });
    }
  }
  build() {
    const values = this.getEnumSourceValues();
    const schemaItems = this.instance.schema.items || {};
    const titles = getSchemaXOption(schemaItems, "enumTitles") || values;
    this.control = this.theme.getCheckboxesControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values,
      titles,
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      inline: getSchemaXOption(this.instance.schema, "format") === "checkboxes-inline",
      info: this.getInfo()
    });
    this.addDragHandles();
  }
  refreshOptions() {
    const values = this.getEnumSourceValues();
    const schemaItems = this.instance.schema.items || {};
    const titles = getSchemaXOption(schemaItems, "enumTitles") || values;
    this.control.checkboxControls.forEach((cc) => {
      if (cc.parentNode) cc.parentNode.removeChild(cc);
    });
    const rebuilt = this.theme.getCheckboxesControl({
      title: this.getTitle(),
      description: this.getDescription(),
      values,
      titles,
      id: this.getIdFromPath(this.instance.path),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      inline: getSchemaXOption(this.instance.schema, "format") === "checkboxes-inline",
      info: this.getInfo()
    });
    this.control.checkboxes = rebuilt.checkboxes;
    this.control.labels = rebuilt.labels;
    this.control.labelTexts = rebuilt.labelTexts;
    this.control.checkboxControls = rebuilt.checkboxControls;
    this.control.checkboxControls.forEach((checkboxControl) => {
      this.control.fieldset.insertBefore(checkboxControl, this.control.description);
    });
    this.addDragHandles();
    this.addEventListeners();
    this.refreshUI();
  }
  adaptForTable(td) {
    this.theme.adaptForTableCheckboxesControl(this.control, td);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalCheckboxesControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.checkboxes.forEach((checkbox) => {
      checkbox.addEventListener("change", () => {
        let value = this.instance.getValue();
        if (!isArray(value)) {
          value = [];
        }
        if (checkbox.checked) {
          value.push(checkbox.value);
        } else {
          const index2 = value.indexOf(checkbox.value);
          if (index2 > -1) {
            value.splice(index2, 1);
          }
        }
        this.instance.setValue(value, true, "user");
      });
    });
  }
  refreshUI() {
    this.refreshDisabledState();
    const value = this.instance.getValue();
    if (!isArray(value)) {
      return;
    }
    this.control.checkboxes.forEach((checkbox) => {
      checkbox.checked = value.includes(checkbox.value);
    });
    this.refreshSortable();
  }
  setAriaInvalid(invalid) {
    this.control.checkboxes.forEach((checkbox) => {
      if (invalid) {
        checkbox.setAttribute("aria-invalid", "true");
      } else {
        checkbox.removeAttribute("aria-invalid");
      }
    });
  }
}
class EditorNumberRange extends EditorNumber {
  static resolves(schema) {
    const schemaType = getSchemaType(schema);
    const isNumericType = schemaType === "number" || schemaType === "integer";
    if (!isNumericType) {
      return false;
    }
    const hasFormatRange = getSchemaXOption(schema, "format") === "range";
    return isNumericType && hasFormatRange;
  }
  build() {
    let optionMin = 0;
    let optionMax = 100;
    if (isSet(this.instance.schema.minimum)) {
      optionMin = this.instance.schema.minimum;
    } else if (isSet(this.instance.schema.exclusiveMinimum)) {
      optionMin = this.instance.schema.exclusiveMinimum + 0.01;
    }
    if (isSet(this.instance.schema.maximum)) {
      optionMax = this.instance.schema.maximum;
    } else if (isSet(this.instance.schema.exclusiveMaximum)) {
      optionMax = this.instance.schema.exclusiveMaximum - 0.01;
    }
    let optionStep;
    const schemaType = getSchemaType(this.instance.schema);
    const multipleOf2 = this.instance.schema.multipleOf;
    if (isSet(multipleOf2)) {
      optionStep = multipleOf2;
    } else if (schemaType === "integer") {
      optionStep = 1;
    } else {
      optionStep = 0.01;
    }
    this.control = this.theme.getInputRangeControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "range",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    const useConstraintAttributes = getSchemaXOption(this.instance.schema, "useConstraintAttributes") ?? this.instance.jedison.getOption("useConstraintAttributes");
    if (useConstraintAttributes === true) {
      this.control.input.setAttribute("min", optionMin);
      this.control.input.setAttribute("max", optionMax);
    }
    this.control.input.setAttribute("step", optionStep);
    const inputAttributes = getSchemaXOption(this.instance.schema, "inputAttributes");
    if (inputAttributes && typeof inputAttributes === "object") {
      Object.keys(inputAttributes).forEach((attr) => {
        this.control.input.setAttribute(attr, inputAttributes[attr]);
      });
    }
    const currentValue = this.instance.getValue();
    this.control.output.textContent = currentValue !== void 0 ? currentValue : optionMin;
  }
  adaptForTable() {
    this.theme.adaptForTableInputControl(this.control);
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    this.control.input.addEventListener("input", () => {
      this.control.output.textContent = parseFloat(this.control.input.value);
    });
    const eventType = this.getValidationEventType();
    this.control.input.addEventListener(eventType, () => {
      const value = parseFloat(this.control.input.value);
      this.control.output.textContent = value;
      this.instance.setValue(value, true, "user");
    });
  }
  sanitize(value) {
    const schemaType = getSchemaType(this.instance.schema);
    const numValue = Number(value);
    if (schemaType === "integer") {
      return Math.round(numValue);
    }
    return numValue;
  }
  refreshUI() {
    super.refreshUI();
    const currentValue = this.instance.getValue();
    this.control.input.value = currentValue !== void 0 ? currentValue : 0;
    if (this.control.output) {
      this.control.output.textContent = currentValue !== void 0 ? currentValue : 0;
    }
  }
}
class EditorStringAce extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "ace" && window.ace && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getTextareaControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const aceOptions = getSchemaXOption(this.instance.schema, "ace") ?? {};
      const mode = aceOptions.mode || "text";
      this.aceContainer = document.createElement("div");
      const height = aceOptions.height || "300px";
      const width = aceOptions.width || "100%";
      const minHeight = aceOptions.minHeight;
      const maxHeight = aceOptions.maxHeight;
      const minWidth = aceOptions.minWidth;
      const maxWidth = aceOptions.maxWidth;
      this.aceContainer.style.height = height;
      this.aceContainer.style.width = width;
      if (minHeight) this.aceContainer.style.minHeight = minHeight;
      if (maxHeight) this.aceContainer.style.maxHeight = maxHeight;
      if (minWidth) this.aceContainer.style.minWidth = minWidth;
      if (maxWidth) this.aceContainer.style.maxWidth = maxWidth;
      this.control.input.style.display = "none";
      this.control.input.parentNode.insertBefore(this.aceContainer, this.control.input);
      this.aceEditor = window.ace.edit(this.aceContainer);
      this.aceEditor.setTheme(aceOptions.theme || "ace/theme/chrome");
      try {
        this.aceEditor.session.setMode(`ace/mode/${mode}`);
      } catch {
        console.warn(`Ace mode "${mode}" not loaded`);
      }
      if (isObject$1(aceOptions.options)) {
        this.aceEditor.setOptions(aceOptions.options);
      }
      const initialValue = this.instance.getValue();
      this.aceEditor.setValue(typeof initialValue === "string" ? initialValue : "");
      this.aceEditor.clearSelection();
    } catch (e) {
      console.error("Ace editor is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalTextareaControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
    if (!this.aceEditor) return;
    this.aceEditor.on("blur", () => {
      const aceText = this.aceEditor.getValue();
      const currentValue = this.instance.getValue();
      if (aceText !== currentValue) {
        this.instance.setValue(aceText, true, "user");
      }
    });
  }
  refreshDisabledState() {
    if (this.disabled || this.readOnly) {
      this.aceEditor.setReadOnly(true);
      this.aceContainer.style.opacity = "0.6";
      this.aceContainer.classList.add("ace-disabled");
    } else {
      this.aceEditor.setReadOnly(false);
      this.aceContainer.style.opacity = "1";
      this.aceContainer.classList.remove("ace-disabled");
    }
  }
  refreshUI() {
    super.refreshUI();
    const value = this.instance.getValue();
    const stringValue = typeof value === "string" ? value : String(value || "");
    if (this.aceEditor.getValue() !== stringValue) {
      this.aceEditor.setValue(stringValue);
      this.aceEditor.clearSelection();
    }
  }
}
class EditorStringBpmn extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "bpmn" && window.BpmnJS && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getTextareaControl({
      title: this.getTitle(),
      description: this.getDescription(),
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    const options = getSchemaXOption(this.instance.schema, "bpmn") ?? {};
    this.bpmnContainer = document.createElement("div");
    this.bpmnContainer.style.height = options.height || "400px";
    this.bpmnContainer.style.width = options.width || "100%";
    this.bpmnContainer.style.border = "1px solid #ced4da";
    this.control.input.style.display = "none";
    this.control.input.parentNode.insertBefore(this.bpmnContainer, this.control.input);
    this.bpmn = new window.BpmnJS({ container: this.bpmnContainer });
    this.lastXml = null;
    this.buildToolbar(options);
    this.importValue(this.instance.getValue());
  }
  buildToolbar(options) {
    this.fileName = options.fileName || "diagram.bpmn";
    this.importError = document.createElement("div");
    const toolbar = this.theme.getBtnGroup();
    this.importBtn = this.getTextButton("Import");
    this.exportBtn = this.getTextButton("Export");
    this.exportSvgBtn = this.getTextButton("Export SVG");
    this.fileInput = document.createElement("input");
    this.fileInput.type = "file";
    this.fileInput.accept = ".bpmn,.xml";
    this.fileInput.style.display = "none";
    if (options.import !== false) toolbar.appendChild(this.importBtn);
    if (options.export !== false) {
      toolbar.appendChild(this.exportBtn);
      toolbar.appendChild(this.exportSvgBtn);
    }
    toolbar.style.display = "block";
    toolbar.style.marginTop = "0.5rem";
    this.bpmnContainer.after(toolbar, this.fileInput, this.importError);
  }
  // The themes have no upload/download icons, so the label must stay visible
  // even when btnContents is off (icon-only buttons).
  getTextButton(content) {
    const button = this.theme.getButton({ content });
    button.textContent = content;
    return button;
  }
  showImportError(message) {
    this.importError.innerHTML = "";
    if (message) {
      this.importError.appendChild(this.theme.getErrorFeedback({ message }));
    }
  }
  download(content, fileName, type2) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([content], { type: type2 }));
    link.download = fileName;
    link.click();
    URL.revokeObjectURL(link.href);
  }
  async importValue(value) {
    const xml = typeof value === "string" ? value : "";
    this.lastXml = xml;
    try {
      if (xml) {
        await this.bpmn.importXML(xml);
      } else {
        await this.bpmn.createDiagram();
      }
      window.requestAnimationFrame(() => this.bpmn.get("canvas").zoom("fit-viewport", "auto"));
      this.showImportError("");
      return true;
    } catch (e) {
      console.error("BPMN diagram could not be imported.", e);
      this.showImportError("The BPMN diagram could not be imported: " + e.message.split("\n")[0]);
      return false;
    }
  }
  addEventListeners() {
    this.bpmn.on("commandStack.changed", async () => {
      try {
        const { xml } = await this.bpmn.saveXML({ format: true });
        this.lastXml = xml;
        if (xml !== this.instance.getValue()) {
          this.instance.setValue(xml, true, "user");
        }
      } catch (e) {
        console.error("BPMN diagram could not be exported.", e);
      }
    });
    this.importBtn.addEventListener("click", () => this.fileInput.click());
    this.fileInput.addEventListener("change", async () => {
      const file = this.fileInput.files[0];
      this.fileInput.value = "";
      if (!file) return;
      const xml = await file.text();
      if (await this.importValue(xml)) {
        this.instance.setValue(xml, true, "user");
      }
    });
    this.exportBtn.addEventListener("click", async () => {
      const { xml } = await this.bpmn.saveXML({ format: true });
      this.download(xml, this.fileName, "application/xml");
    });
    this.exportSvgBtn.addEventListener("click", async () => {
      const { svg } = await this.bpmn.saveSVG();
      this.download(svg, this.fileName.replace(/\.[^.]+$/, "") + ".svg", "image/svg+xml");
    });
  }
  refreshDisabledState() {
    const locked = this.disabled || this.readOnly;
    this.bpmnContainer.style.pointerEvents = locked ? "none" : "";
    this.bpmnContainer.style.opacity = locked ? "0.6" : "1";
    this.importBtn.disabled = locked;
  }
  refreshUI() {
    super.refreshUI();
    const value = this.instance.getValue();
    const xml = typeof value === "string" ? value : "";
    if (xml !== this.lastXml) {
      this.importValue(xml);
    }
  }
  destroy() {
    this.bpmn.destroy();
    super.destroy();
  }
}
class EditorStringFilepond extends EditorString {
  static resolves(schema) {
    const format2 = getSchemaXOption(schema, "format");
    return isSet(format2) && format2 === "filepond" && window.FilePond && getSchemaType(schema) === "string";
  }
  build() {
    this.control = this.theme.getInputControl({
      title: this.getTitle(),
      description: this.getDescription(),
      type: "file",
      id: this.getIdFromPath(this.instance.path),
      titleIconClass: getSchemaXOption(this.instance.schema, "titleIconClass"),
      titleHidden: getSchemaXOption(this.instance.schema, "titleHidden"),
      info: this.getInfo()
    });
    try {
      const schemaFilepond = getSchemaXOption(this.instance.schema, "filepond") ?? {};
      const settingsKey = schemaFilepond["x-settings"];
      const settings = settingsKey && this.instance.jedison.getOption("settings")[settingsKey] ? this.instance.jedison.getOption("settings")[settingsKey] : {};
      const filepondOptions = { ...schemaFilepond, ...settings };
      this.hasServer = !!filepondOptions.server;
      this.filepond = window.FilePond.create(this.control.input, filepondOptions);
      this.filepond.on("processfile", (error, file) => {
        if (error) return;
        const serverIds = this.filepond.getFiles().filter((f) => f.serverId).map((f) => f.serverId);
        this.instance.setValue(serverIds.join(", "), true, "user");
      });
      this.filepond.on("addfile", (error) => {
        if (error || this.hasServer) return;
        const names = this.filepond.getFiles().map((f) => f.filename).join(", ");
        this.instance.setValue(names, true, "user");
      });
      this.filepond.on("processfilerevert", () => {
        const serverIds = this.filepond.getFiles().filter((f) => f.serverId).map((f) => f.serverId);
        this.instance.setValue(serverIds.join(", "), true, "user");
      });
      this.filepond.on("removefile", () => {
        const remaining = this.filepond.getFiles();
        if (this.hasServer) {
          const serverIds = remaining.filter((f) => f.serverId).map((f) => f.serverId);
          this.instance.setValue(serverIds.join(", "), true, "user");
        } else {
          this.instance.setValue(remaining.map((f) => f.filename).join(", "), true, "user");
        }
      });
    } catch (e) {
      console.error("FilePond is not available or not loaded correctly.", e);
    }
  }
  adaptForHorizontal(labelCol, inputCol) {
    this.theme.adaptForHorizontalInputControl(this.control, labelCol, inputCol);
  }
  addEventListeners() {
  }
  refreshUI() {
    if (!this.filepond) return;
    this.refreshTemplates();
    this.filepond.setOptions({ disabled: this.disabled || this.readOnly });
  }
  destroy() {
    if (this.filepond) {
      this.filepond.destroy();
    }
    super.destroy();
  }
}
function byPriorityDescending(a, b) {
  return b.priority() - a.priority();
}
class UiResolver {
  constructor(options) {
    this.customEditors = [...options.customEditors ?? []].sort(byPriorityDescending);
    this.refParser = options.refParser ?? null;
    this.editors = [
      EditorNumberInputNullable,
      EditorMultiple,
      EditorIfThenElse,
      EditorAnyJson,
      EditorRadios,
      EditorBooleanCheckbox,
      EditorBooleanSelect,
      EditorStringRadios,
      EditorStringSelect,
      EditorStringTextarea,
      EditorStringAwesomplete,
      EditorStringEmojiButton,
      EditorStringSimpleMDE,
      EditorStringMilkdown,
      EditorStringQuill,
      EditorStringJodit,
      EditorStringPickr,
      EditorStringFlatpickr,
      EditorStringIMask,
      EditorStringAce,
      EditorStringBpmn,
      EditorStringFilepond,
      EditorStringInput,
      EditorNumberIMask,
      EditorNumberRaty,
      EditorNumberRange,
      EditorNumberRadios,
      EditorNumberSelect,
      EditorNumberInput,
      EditorObjectGrid,
      EditorObjectCategories,
      EditorObjectNav,
      EditorObjectAccordion,
      EditorObjectHorizontal,
      EditorObjectRadios,
      EditorObject,
      EditorArrayChoices,
      EditorArrayTomSelect,
      EditorArrayCheckboxes,
      EditorArrayTuple,
      EditorArrayTableObject,
      EditorArrayTable,
      EditorArrayNav,
      EditorArray,
      EditorNull
    ].sort(byPriorityDescending);
  }
  getClass(schema) {
    for (const editor of this.customEditors) {
      try {
        if (editor.resolves(schema, this.refParser)) {
          return editor;
        }
      } catch (e) {
        console.error(`Editor "${editor.name || "custom editor"}" threw while resolving the schema and will be skipped.`, e);
      }
    }
    for (const editor of this.editors) {
      try {
        if (editor.resolves(schema, this.refParser)) {
          return editor;
        }
      } catch (e) {
        console.error(`Editor "${editor.name || "built-in editor"}" threw while resolving the schema and will be skipped.`, e);
      }
    }
    return null;
  }
}
const defaultTranslations = {
  errorAddPropertyPatternMismatch: 'Property name "{{ property }}" does not match any allowed property or pattern.',
  errorAdditionalProperties: 'Has additional property "{{ property }}" but no additional properties are allowed.',
  errorAnyOf: "Must validate against at least one of the provided schemas.",
  errorConst: "Must have value of: {{ const }}.",
  errorContains: "Must contain at least one item matching the provided schema.",
  errorDependentRequired: "Must have the required properties: {{ dependentRequired }}.",
  errorEnum: "Must be one of the enumerated values: {{ enum }}.",
  errorExclusiveMaximum: "Must be less than {{ exclusiveMaximum }}.",
  errorExclusiveMinimum: "Must be greater than {{ exclusiveMinimum }}.",
  errorFormat: "Must be a valid {{ format }}.",
  errorItems: "Must have items that validate against the provided schema.",
  errorMaximum: "Must be at most {{ maximum }}.",
  errorMaxItems: "Must have at most {{ maxItems }} items.",
  errorMaxLength: "Must be at most {{ maxLength }} characters long.",
  errorMaxProperties: "Must have at most {{ maxProperties }} properties.",
  errorMaxContains: "Must contain at most {{ maxContains }} items matching the provided schema. It currently contains {{ counter }}.",
  errorMinContains: "Must contain at least {{ minContains }} items matching the provided schema. It currently contains {{ counter }}.",
  errorMinimum: "Must be at least {{ minimum }}.",
  errorMinItems: "Must have at least {{ minItems }} items.",
  errorMinLength: "Must be at least {{ minLength }} characters long.",
  errorMinProperties: "Must have at least {{ minProperties }} properties.",
  errorMultipleOf: "Must be multiple of {{ multipleOf }}.",
  errorNot: "Must not validate against the provided schema.",
  errorOneOf: "Must validate against exactly one of the provided schemas. It currently validates against {{ counter }} of the schemas.",
  errorPattern: 'Must match the pattern: "{{ pattern }}".',
  errorPrefixItems: "Item {{ index }} fails validation.",
  errorPropertyNames: 'Property name "{{ propertyName }}" fails validation.',
  errorProperties: "The following properties do not comply with their schemas: {{ properties }}",
  errorRequired: "Must have the required properties: {{ required }}.",
  errorType: "Must be of type {{ type }}.",
  errorUnevaluatedItems: "Has invalid unevaluated item at index {{ index }}",
  errorUnevaluatedProperties: 'Has invalid unevaluated property "{{ property }}"',
  errorUniqueItems: "Must have unique items.",
  arrayDelete: "Delete item",
  arrayMoveUp: "Move up",
  arrayMoveDown: "Move down",
  arrayDrag: "Drag",
  arrayAdd: "Add item",
  arrayAddAfter: "Add after",
  arrayConfirmDelete: "Are you sure you want to delete this item?",
  arrayDeleteAll: "Delete all items",
  arrayConfirmDeleteAll: "Are you sure you want to delete all items?",
  objectAddProperty: "Add property",
  objectPropertyAdded: "field was added to the form",
  objectPropertyRemoved: "field was removed from the form",
  propertiesToggle: "Properties",
  collapseToggle: "Collapse",
  editJson: "Edit JSON",
  viewJson: "View JSON"
};
const translations = {
  en: {
    errorAddPropertyPatternMismatch: 'Property name "{{ property }}" does not match any allowed property or pattern.',
    errorAdditionalProperties: 'Has additional property "{{ property }}" but no additional properties are allowed.',
    errorAnyOf: "Must validate against at least one of the provided schemas.",
    errorConst: "Must have value of: {{ const }}.",
    errorContains: "Must contain at least one item matching the provided schema.",
    errorDependentRequired: "Must have the required properties: {{ dependentRequired }}.",
    errorEnum: "Must be one of the enumerated values: {{ enum }}.",
    errorExclusiveMaximum: "Must be less than {{ exclusiveMaximum }}.",
    errorExclusiveMinimum: "Must be greater than {{ exclusiveMinimum }}.",
    errorFormat: "Invalid format: {{ format }}.",
    errorItems: "Must have items that validate against the provided schema.",
    errorMaximum: "Must be at most {{ maximum }}.",
    errorMaxItems: "Must have at most {{ maxItems }} items.",
    errorMaxLength: "Must be at most {{ maxLength }} characters long.",
    errorMaxProperties: "Must have at most {{ maxProperties }} properties.",
    errorMaxContains: "Must contain at most {{ maxContains }} items matching the provided schema. It currently contains {{ counter }}.",
    errorMinContains: "Must contain at least {{ minContains }} items matching the provided schema. It currently contains {{ counter }}.",
    errorMinimum: "Must be at least {{ minimum }}.",
    errorMinItems: "Must have at least {{ minItems }} items.",
    errorMinLength: "Must be at least {{ minLength }} characters long.",
    errorMinProperties: "Must have at least {{ minProperties }} properties.",
    errorMultipleOf: "Must be multiple of {{ multipleOf }}.",
    errorNot: "Must not validate against the provided schema.",
    errorOneOf: "Must validate against exactly one of the provided schemas. It currently validates against {{ counter }} of the schemas.",
    errorPattern: 'Must match the pattern: "{{ pattern }}".',
    errorPrefixItems: "Item {{ index }} fails validation.",
    errorPropertyNames: 'Property name "{{ propertyName }}" fails validation.',
    errorProperties: "The following properties do not comply with their schemas: {{ properties }}",
    errorRequired: "Must have the required properties: {{ required }}.",
    errorType: "Must be of type {{ type }}.",
    errorUnevaluatedItems: "Has invalid unevaluated item at index {{ index }}",
    errorUnevaluatedProperties: 'Has invalid unevaluated property "{{ property }}"',
    errorUniqueItems: "Must have unique items.",
    arrayDelete: "Delete item",
    arrayMoveUp: "Move up",
    arrayMoveDown: "Move down",
    arrayDrag: "Drag",
    arrayAdd: "Add item",
    arrayConfirmDelete: "Are you sure you want to delete this item?",
    arrayDeleteAll: "Delete all items",
    arrayConfirmDeleteAll: "Are you sure you want to delete all items?",
    objectAddProperty: "Add property",
    objectPropertyAdded: "field was added to the form",
    objectPropertyRemoved: "field was removed from the form",
    propertiesToggle: "Properties",
    collapseToggle: "Collapse",
    editJson: "Edit JSON",
    viewJson: "View JSON"
  },
  de: {
    errorAddPropertyPatternMismatch: 'Der Eigenschaftsname "{{ property }}" entspricht keiner erlaubten Eigenschaft oder keinem erlaubten Muster.',
    errorAdditionalProperties: 'Hat die zusätzliche Eigenschaft "{{ property }}", aber keine zusätzlichen Eigenschaften sind erlaubt.',
    errorAnyOf: "Muss mindestens einem der bereitgestellten Schemata entsprechen.",
    errorConst: "Muss den Wert {{ const }} haben.",
    errorContains: "Muss mindestens ein Element enthalten, das dem bereitgestellten Schema entspricht.",
    errorDependentRequired: "Muss die erforderlichen Eigenschaften haben: {{ dependentRequired }}.",
    errorEnum: "Muss einer der aufgeführten Werte sein: {{ enum }}.",
    errorExclusiveMaximum: "Muss kleiner als {{ exclusiveMaximum }} sein.",
    errorExclusiveMinimum: "Muss größer als {{ exclusiveMinimum }} sein.",
    errorFormat: "Ungültiges Format: {{ format }}.",
    errorItems: "Muss Elemente enthalten, die dem bereitgestellten Schema entsprechen.",
    errorMaximum: "Darf höchstens {{ maximum }} sein.",
    errorMaxItems: "Darf höchstens {{ maxItems }} Elemente enthalten.",
    errorMaxLength: "Darf höchstens {{ maxLength }} Zeichen lang sein.",
    errorMaxProperties: "Darf höchstens {{ maxProperties }} Eigenschaften haben.",
    errorMaxContains: "Darf höchstens {{ maxContains }} Elemente enthalten, die dem bereitgestellten Schema entsprechen. Aktuell enthält es {{ counter }}.",
    errorMinContains: "Muss mindestens {{ minContains }} Elemente enthalten, die dem bereitgestellten Schema entsprechen. Aktuell enthält es {{ counter }}.",
    errorMinimum: "Muss mindestens {{ minimum }} sein.",
    errorMinItems: "Muss mindestens {{ minItems }} Elemente enthalten.",
    errorMinLength: "Muss mindestens {{ minLength }} Zeichen lang sein.",
    errorMinProperties: "Muss mindestens {{ minProperties }} Eigenschaften haben.",
    errorMultipleOf: "Muss ein Vielfaches von {{ multipleOf }} sein.",
    errorNot: "Darf nicht dem bereitgestellten Schema entsprechen.",
    errorOneOf: "Muss genau einem der bereitgestellten Schemata entsprechen. Derzeit entspricht es {{ counter }} der Schemata.",
    errorPattern: 'Muss dem Muster "{{ pattern }}" entsprechen.',
    errorPrefixItems: "Element {{ index }} entspricht nicht der Validierung.",
    errorPropertyNames: 'Der Eigenschaftsname "{{ propertyName }}" entspricht nicht der Validierung.',
    errorProperties: "Die folgenden Eigenschaften entsprechen nicht ihren Schemata: {{ properties }}",
    errorRequired: "Muss die erforderlichen Eigenschaften haben: {{ required }}.",
    errorType: "Muss vom Typ {{ type }} sein.",
    errorUnevaluatedItems: "Hat ein ungültiges nicht bewertetes Element an Index {{ index }}",
    errorUnevaluatedProperties: 'Hat eine ungültige nicht bewertete Eigenschaft "{{ property }}"',
    errorUniqueItems: "Muss eindeutige Elemente haben.",
    arrayDelete: "Element löschen",
    arrayMoveUp: "Nach oben verschieben",
    arrayMoveDown: "Nach unten verschieben",
    arrayDrag: "Ziehen",
    arrayAdd: "Element hinzufügen",
    arrayConfirmDelete: "Möchten Sie dieses Element wirklich löschen?",
    arrayDeleteAll: "Alle Elemente löschen",
    arrayConfirmDeleteAll: "Möchten Sie wirklich alle Elemente löschen?",
    objectAddProperty: "Eigenschaft hinzufügen",
    objectPropertyAdded: "Feld wurde dem Formular hinzugefügt",
    objectPropertyRemoved: "Feld wurde aus dem Formular entfernt",
    propertiesToggle: "Eigenschaften",
    collapseToggle: "Einklappen",
    editJson: "JSON bearbeiten",
    viewJson: "JSON ansehen"
  },
  it: {
    errorAddPropertyPatternMismatch: 'Il nome della proprietà "{{ property }}" non corrisponde a nessuna proprietà o modello consentito.',
    errorAdditionalProperties: 'Ha la proprietà aggiuntiva "{{ property }}" ma non sono consentite proprietà aggiuntive.',
    errorAnyOf: "Deve rispettare almeno uno degli schemi forniti.",
    errorConst: "Deve avere il valore: {{ const }}.",
    errorContains: "Deve contenere almeno un elemento che rispetti lo schema fornito.",
    errorDependentRequired: "Deve avere le proprietà richieste: {{ dependentRequired }}.",
    errorEnum: "Deve essere uno dei valori elencati: {{ enum }}.",
    errorExclusiveMaximum: "Deve essere inferiore a {{ exclusiveMaximum }}.",
    errorExclusiveMinimum: "Deve essere maggiore di {{ exclusiveMinimum }}.",
    errorFormat: "Formato non valido: {{ format }}.",
    errorItems: "Deve avere elementi che rispettano lo schema fornito.",
    errorMaximum: "Deve essere al massimo {{ maximum }}.",
    errorMaxItems: "Deve avere al massimo {{ maxItems }} elementi.",
    errorMaxLength: "Deve avere al massimo {{ maxLength }} caratteri.",
    errorMaxProperties: "Deve avere al massimo {{ maxProperties }} proprietà.",
    errorMaxContains: "Deve contenere al massimo {{ maxContains }} elementi che rispettano lo schema fornito. Attualmente ne contiene {{ counter }}.",
    errorMinContains: "Deve contenere almeno {{ minContains }} elementi che rispettano lo schema fornito. Attualmente ne contiene {{ counter }}.",
    errorMinimum: "Deve essere almeno {{ minimum }}.",
    errorMinItems: "Deve avere almeno {{ minItems }} elementi.",
    errorMinLength: "Deve avere almeno {{ minLength }} caratteri.",
    errorMinProperties: "Deve avere almeno {{ minProperties }} proprietà.",
    errorMultipleOf: "Deve essere un multiplo di {{ multipleOf }}.",
    errorNot: "Non deve rispettare lo schema fornito.",
    errorOneOf: "Deve rispettare esattamente uno degli schemi forniti. Attualmente rispetta {{ counter }} degli schemi.",
    errorPattern: 'Deve rispettare il modello: "{{ pattern }}".',
    errorPrefixItems: "L'elemento {{ index }} non è valido.",
    errorPropertyNames: 'Il nome della proprietà "{{ propertyName }}" non è valido.',
    errorProperties: "Le seguenti proprietà non rispettano i loro schemi: {{ properties }}",
    errorRequired: "Deve avere le proprietà richieste: {{ required }}.",
    errorType: "Deve essere di tipo {{ type }}.",
    errorUnevaluatedItems: "Ha un elemento non valutato non valido all'indice {{ index }}",
    errorUnevaluatedProperties: 'Ha una proprietà non valutata non valida "{{ property }}"',
    errorUniqueItems: "Deve avere elementi univoci.",
    arrayDelete: "Elimina elemento",
    arrayMoveUp: "Sposta su",
    arrayMoveDown: "Sposta giù",
    arrayDrag: "Trascina",
    arrayAdd: "Aggiungi elemento",
    arrayConfirmDelete: "Sei sicuro di voler eliminare questo elemento?",
    arrayDeleteAll: "Elimina tutti gli elementi",
    arrayConfirmDeleteAll: "Sei sicuro di voler eliminare tutti gli elementi?",
    objectAddProperty: "Aggiungi proprietà",
    objectPropertyAdded: "Campo aggiunto al modulo",
    objectPropertyRemoved: "Campo rimosso dal modulo",
    propertiesToggle: "Proprietà",
    collapseToggle: "Comprimi",
    editJson: "Modifica JSON",
    viewJson: "Visualizza JSON"
  },
  es: {
    errorAddPropertyPatternMismatch: 'El nombre de propiedad "{{ property }}" no coincide con ninguna propiedad o patrón permitido.',
    errorAdditionalProperties: 'Tiene la propiedad adicional "{{ property }}" pero no se permiten propiedades adicionales.',
    errorAnyOf: "Debe cumplir con al menos uno de los esquemas proporcionados.",
    errorConst: "Debe tener el valor: {{ const }}.",
    errorContains: "Debe contener al menos un elemento que cumpla con el esquema proporcionado.",
    errorDependentRequired: "Debe tener las propiedades requeridas: {{ dependentRequired }}.",
    errorEnum: "Debe ser uno de los valores enumerados: {{ enum }}.",
    errorExclusiveMaximum: "Debe ser menor que {{ exclusiveMaximum }}.",
    errorExclusiveMinimum: "Debe ser mayor que {{ exclusiveMinimum }}.",
    errorFormat: "Formato no válido: {{ format }}.",
    errorItems: "Debe tener elementos que cumplan con el esquema proporcionado.",
    errorMaximum: "Debe ser como máximo {{ maximum }}.",
    errorMaxItems: "Debe tener como máximo {{ maxItems }} elementos.",
    errorMaxLength: "Debe tener como máximo {{ maxLength }} caracteres.",
    errorMaxProperties: "Debe tener como máximo {{ maxProperties }} propiedades.",
    errorMaxContains: "Debe contener como máximo {{ maxContains }} elementos que cumplan con el esquema proporcionado. Actualmente contiene {{ counter }}.",
    errorMinContains: "Debe contener al menos {{ minContains }} elementos que cumplan con el esquema proporcionado. Actualmente contiene {{ counter }}.",
    errorMinimum: "Debe ser al menos {{ minimum }}.",
    errorMinItems: "Debe tener al menos {{ minItems }} elementos.",
    errorMinLength: "Debe tener al menos {{ minLength }} caracteres.",
    errorMinProperties: "Debe tener al menos {{ minProperties }} propiedades.",
    errorMultipleOf: "Debe ser múltiplo de {{ multipleOf }}.",
    errorNot: "No debe cumplir con el esquema proporcionado.",
    errorOneOf: "Debe cumplir con exactamente uno de los esquemas proporcionados. Actualmente cumple con {{ counter }} de los esquemas.",
    errorPattern: 'Debe coincidir con el patrón: "{{ pattern }}".',
    errorPrefixItems: "El elemento {{ index }} no es válido.",
    errorPropertyNames: 'El nombre de la propiedad "{{ propertyName }}" no es válido.',
    errorProperties: "Las siguientes propiedades no cumplen con sus esquemas: {{ properties }}",
    errorRequired: "Debe tener las propiedades requeridas: {{ required }}.",
    errorType: "Debe ser del tipo {{ type }}.",
    errorUnevaluatedItems: "Tiene un elemento no evaluado no válido en el índice {{ index }}",
    errorUnevaluatedProperties: 'Tiene una propiedad no evaluada no válida "{{ property }}"',
    errorUniqueItems: "Debe tener elementos únicos.",
    arrayDelete: "Eliminar elemento",
    arrayMoveUp: "Mover hacia arriba",
    arrayMoveDown: "Mover hacia abajo",
    arrayDrag: "Arrastrar",
    arrayAdd: "Agregar elemento",
    arrayConfirmDelete: "¿Estás seguro de que deseas eliminar este elemento?",
    arrayDeleteAll: "Eliminar todos los elementos",
    arrayConfirmDeleteAll: "¿Está seguro de que desea eliminar todos los elementos?",
    objectAddProperty: "Agregar propiedad",
    objectPropertyAdded: "campo fue añadido al formulario",
    objectPropertyRemoved: "campo fue eliminado del formulario",
    propertiesToggle: "Propiedades",
    collapseToggle: "Colapsar",
    editJson: "Editar JSON",
    viewJson: "Ver JSON"
  }
};
class Translator {
  constructor(config) {
    this.language = config.language || "en";
    this.translations = mergeDeep({}, translations, config.translations);
    this.defaultTranslations = defaultTranslations;
  }
  translate(message) {
    var _a;
    let translation = (_a = this.translations[this.language]) == null ? void 0 : _a[message];
    if (notSet(translation)) {
      translation = this.defaultTranslations[message];
    }
    return translation;
  }
  /**
   * Deletes all properties of the class
   */
  destroy() {
    Object.keys(this).forEach((key) => {
      delete this[key];
    });
  }
}
class JsonWalker {
  constructor(maxDepth = 200) {
    this.maxDepth = maxDepth;
  }
  traverse(data, callback, node = data, path = "#", depth = 0, parent = null, key = null, customData = {}) {
    if (!node || typeof node !== "object" || depth > this.maxDepth) {
      return;
    }
    const newNode = callback(node, path, parent, key, depth, customData);
    if (newNode !== void 0) {
      if (parent && key !== null) {
        parent[key] = newNode;
      } else if (path === "#") {
        Object.keys(data).forEach((k) => delete data[k]);
        Object.assign(data, newNode);
      }
      node = newNode;
    }
    if (typeof node === "object" && node !== null) {
      Object.entries(node).forEach(
        ([k, v]) => this.traverse(data, callback, v, `${path}/${k}`, depth + 1, node, k, customData)
      );
    }
  }
}
const version = "1.32.5";
class Jedison extends EventEmitter {
  /**
   * Creates a Jedison instance.
   * @param {object} options - Options object
   * @param {object|boolean} options.schema - A JSON schema
   * @param {boolean} options.container - Where the UI controls will be rendered
   */
  constructor(options) {
    super();
    this.options = Object.assign({
      container: null,
      iconLib: null,
      theme: null,
      refParser: null,
      editJsonData: false,
      readOnly: false,
      enablePropertiesToggle: false,
      enableCollapseToggle: false,
      autoFlat: false,
      btnContents: true,
      btnIcons: true,
      arrayDelete: true,
      arrayDeleteConfirm: true,
      arrayMove: true,
      arrayAdd: true,
      arrayAddAfter: false,
      arrayFooterAdd: false,
      arrayFooterButtonsPosition: "right",
      arrayDeleteAll: false,
      arrayFooterDeleteAll: false,
      objectAdd: true,
      arrayButtonsPosition: "left",
      startCollapsed: false,
      deactivateNonRequired: false,
      schema: {},
      showErrors: "change",
      switcherInput: "select",
      embedSwitcher: false,
      data: void 0,
      assertFormat: false,
      customEditors: [],
      constraints: {},
      hiddenInputAttributes: {},
      id: "",
      radiosInline: false,
      language: "en",
      translations: {},
      settings: {},
      useConstraintAttributes: true,
      parseMarkdown: false,
      purifyHtml: true,
      purifyData: true,
      domPurifyOptions: {},
      mergeAllOf: false,
      enforceConst: false,
      enforceRequired: true,
      enforceAdditionalProperties: true,
      enforceMinItems: true,
      enforceMaxItems: true,
      enforceEnum: true,
      subErrors: false,
      debug: false,
      audacity: true,
      switcherTypeLabels: {},
      keepRefSiblings: false,
      // up to draft 7 the siblings of $ref are ignored, true keeps them (for backwards compatibility)
      keepMissingSchemaFields: false
      // for backwards compatibility
    }, options);
    this.rootName = "#";
    this.pathSeparator = "/";
    this.instances = /* @__PURE__ */ new Map();
    this.root = null;
    this.persistentState = {};
    this.translator = new Translator({
      language: this.options.language,
      translations: this.options.translations
    });
    this.validator = null;
    this.schema = {};
    this.watched = {};
    this.theme = null;
    this.uiResolver = null;
    this.refParser = this.options.refParser ? this.options.refParser : null;
    if (this.refParser && this.options.keepRefSiblings) {
      this.refParser.options.keepRefSiblings = true;
    }
    this.walker = new JsonWalker();
    this.lastFocusedId = null;
    this.isEditor = false;
    this.debug = false;
    this.init();
    this.bindEventListeners();
    this.updateInstancesWatchedData();
  }
  /**
   * Initializes instance properties
   */
  init() {
    if (this.options.container) {
      this.isEditor = true;
    }
    this.uiResolver = new UiResolver({
      customEditors: this.options.customEditors,
      refParser: this.refParser
    });
    this.theme = this.options.theme;
    if (this.theme) {
      this.theme.btnContents = this.options.btnContents;
      this.theme.btnIcons = this.options.btnIcons;
    }
    if (isSet(this.options.iconLib)) {
      switch (this.options.iconLib) {
        case "glyphicons":
          this.theme.icons = glyphicons;
          break;
        case "bootstrap-icons":
          this.theme.icons = bootstrapIcons;
          break;
        case "fontawesome3":
          this.theme.icons = fontAwesome3;
          break;
        case "fontawesome4":
          this.theme.icons = fontAwesome4;
          break;
        case "fontawesome5":
          this.theme.icons = fontAwesome5;
          break;
        case "fontawesome6":
          this.theme.icons = fontAwesome6;
          break;
      }
    }
    this.options.schema = normalizeSchema(clone(this.options.schema));
    this.schema = this.options.schema;
    this.validator = new Validator({
      refParser: this.refParser,
      assertFormat: this.options.assertFormat,
      translator: this.translator,
      constraints: this.options.constraints,
      subErrors: this.options.subErrors
    });
    this.root = this.createInstance({
      jedison: this,
      schema: this.options.schema,
      path: this.rootName
    });
    if (isSet(this.options.data)) {
      this.settingInitialData = true;
      this.root.setValue(this.options.data, false);
      this.settingInitialData = false;
    }
    if (this.options.container) {
      this.isEditor = true;
      this.container = this.options.container;
      this.appendHiddenInput();
      this.container.appendChild(this.root.ui.control.container);
      this.container.classList.add("jedi-ready");
    }
  }
  bindEventListeners() {
    this.bindRootEventListeners();
    this.on("instance-change", (instance) => {
      const callbacks = this.watched[instance.path];
      if (callbacks) {
        callbacks.forEach((callback) => {
          callback();
        });
      }
    });
    if (this.hiddenInput) {
      this.on("change", (initiator) => {
        this.hiddenInput.value = JSON.stringify(this.getValue());
        if (initiator === "user") {
          setTimeout(() => {
            this.refreshFocus();
          }, 0);
        }
      });
      this._onFocus = (event) => {
        this.lastKeyEvent = null;
        this.lastFocusedId = event.target.id;
      };
      this._onKeydown = (event) => {
        this.lastKeyEvent = event;
      };
      document.addEventListener("focus", this._onFocus, true);
      document.addEventListener("keydown", this._onKeydown);
    }
  }
  /**
   * Forwards root change events to jedison listeners
   */
  bindRootEventListeners() {
    if (this.root) {
      this.root.on("change", (initiator) => {
        this.emit("change", initiator);
      });
    }
  }
  updateInstancesWatchedData() {
    Object.values(this.watched).forEach((callbacks) => {
      callbacks.forEach((callback) => {
        callback();
      });
    });
  }
  /**
   * Reapplies focus to the element that was removed and re-appended to the DOM
   * @type String
   */
  refreshFocus() {
    if (!this.lastFocusedId) {
      return;
    }
    const el = document.getElementById(this.lastFocusedId);
    if (el) {
      el.focus();
      if (this.lastKeyEvent && this.lastKeyEvent.key === "Tab") {
        this.simulateTab(el, this.lastKeyEvent.shiftKey);
      }
    }
  }
  simulateTab(currentElement, shift) {
    const focusableElements = document.querySelectorAll('input, button, select, textarea, a[href], [tabindex]:not([tabindex="-1"])');
    const index2 = Array.prototype.indexOf.call(focusableElements, currentElement);
    if (index2 !== -1) {
      if (shift) {
        if (index2 > 0) {
          focusableElements[index2 - 1].focus();
        }
      } else {
        if (index2 + 1 < focusableElements.length) {
          focusableElements[index2 + 1].focus();
        }
      }
    }
  }
  /**
   * Appends a hidden input to the root container whose value will be the value
   * of the root instance.
   */
  appendHiddenInput() {
    const hiddenControl = this.theme.getInputControl({
      type: "hidden",
      id: "jedi-hidden-input"
    });
    this.hiddenInput = hiddenControl.input;
    this.hiddenInput.setAttribute("name", "json");
    this.hiddenInput.removeAttribute("aria-describedby");
    this.hiddenInput.removeAttribute("aria-hidden", "true");
    if (this.options.hiddenInputAttributes && isObject$1(this.options.hiddenInputAttributes)) {
      Object.keys(this.options.hiddenInputAttributes).forEach((attr) => {
        this.hiddenInput.setAttribute(attr, this.options.hiddenInputAttributes[attr]);
      });
    }
    this.container.appendChild(this.hiddenInput);
    this.hiddenInput.value = JSON.stringify(this.getValue());
  }
  /**
   * Adds a child instance reference to the instances list
   */
  register(instance) {
    this.instances.set(instance.path, instance);
  }
  /**
   * Deletes a child instance reference from the instances list
   */
  unregister(instance) {
    this.instances.delete(instance.path);
  }
  /**
   * Creates a json instance and dereference schema on the fly if needed.
   */
  createInstance(config) {
    if (this.refParser) {
      config.schema = this.refParser.expand(config.schema);
      this.walker.traverse(config.schema, (node) => {
        if (node.allOf && Array.isArray(node.allOf)) {
          node.allOf.forEach((subschema, index2) => {
            node.allOf[index2] = this.refParser.expand(subschema);
          });
        }
        if (node.oneOf && Array.isArray(node.oneOf)) {
          node.oneOf.forEach((subschema, index2) => {
            node.oneOf[index2] = this.refParser.expand(subschema);
          });
        }
        if (node.oneOf && Array.isArray(node.oneOf)) {
          node.oneOf.forEach((subschema, index2) => {
            node.oneOf[index2] = this.refParser.expand(subschema);
          });
        }
      });
    }
    if (this.isEditor) {
      this.walker.traverse(config.schema, (node) => {
        if (node.allOf && Array.isArray(node.allOf)) {
          if (isSet(node["x-allOf-merged"])) {
            return;
          }
          const mergeAllOf = getSchemaXOption(node, "mergeAllOf") ?? this.options.mergeAllOf;
          const conditionals = [];
          let nodeFinal = clone(node);
          node.allOf.forEach((subschema) => {
            if (subschema.if && subschema.then) {
              conditionals.push({
                if: subschema.if,
                then: subschema.then,
                else: subschema.else || null
              });
            } else {
              nodeFinal = mergeAllOf ? combineDeep({}, nodeFinal, subschema) : nodeFinal;
            }
          });
          nodeFinal["x-allOf-merged"] = true;
          let sequentialIfThenElse = null;
          for (let i = conditionals.length - 1; i >= 0; i--) {
            if (sequentialIfThenElse === null) {
              sequentialIfThenElse = conditionals[i];
            } else {
              const inner = sequentialIfThenElse;
              sequentialIfThenElse = {
                if: conditionals[i].if,
                then: combineDeep({}, conditionals[i].then || {}, inner),
                else: combineDeep({}, conditionals[i].else || {}, inner)
              };
            }
          }
          if (sequentialIfThenElse) {
            Object.assign(nodeFinal, sequentialIfThenElse);
          }
          return nodeFinal;
        }
      });
      this.walker.traverse(config.schema, (node) => {
        if (node.oneOf && Array.isArray(node.oneOf)) {
          const nodeClone = clone(node);
          delete nodeClone.oneOf;
          node.oneOf = node.oneOf.map((subschema) => {
            return combineDeep({}, nodeClone, subschema);
          });
        }
      });
      this.walker.traverse(config.schema, (node) => {
        if (node.anyOf && Array.isArray(node.anyOf)) {
          const nodeClone = clone(node);
          delete nodeClone.anyOf;
          node.anyOf = node.anyOf.map((subschema) => {
            return combineDeep({}, nodeClone, subschema);
          });
        }
      });
      this.walker.traverse(config.schema, (node) => {
        if (node.not && isObject$1(node.not)) {
          const nodeClone = clone(node);
          delete nodeClone.not;
          node.not = combineDeep({}, nodeClone, node.not);
        }
      });
    }
    if (this.isEditor) {
      const schemaTypeArray = getSchemaType(config.schema);
      if (isArray(schemaTypeArray)) {
        const inferTypeSource = getSchemaXOption(config.schema, "inferType");
        if (isSet(inferTypeSource)) {
          const siblingPath = resolveInstancePath(config.path, inferTypeSource);
          const siblingInstance = this.getInstance(siblingPath);
          const siblingValue = siblingInstance ? siblingInstance.getValue() : void 0;
          if (isSet(siblingValue) && schemaTypeArray.includes(siblingValue)) {
            config.schema = { ...config.schema, type: siblingValue };
          }
        }
      }
    }
    const schemaOneOf = getSchemaOneOf(config.schema);
    const schemaAnyOf = getSchemaAnyOf(config.schema);
    const schemaIf = getSchemaIf(config.schema);
    const schemaType = getSchemaType(config.schema);
    if (this.debug && notSet(schemaType) && !isSet(schemaOneOf) && !isSet(schemaAnyOf) && !isSet(schemaIf)) {
      console.warn("TYPE NOT SET", config.schema, config.path);
    }
    if (isSet(schemaAnyOf) || isSet(schemaOneOf) || schemaType === "any" || isArray(schemaType) || notSet(schemaType)) {
      return new InstanceMultiple(config);
    }
    if (isSet(schemaIf)) {
      return new InstanceIfThenElse(config);
    }
    if (schemaType === "object") {
      return new InstanceObject(config);
    }
    if (schemaType === "array") {
      return new InstanceArray(config);
    }
    if (schemaType === "string") {
      return new InstanceString(config);
    }
    if (schemaType === "number" || schemaType === "integer") {
      return new InstanceNumber(config);
    }
    if (schemaType === "boolean") {
      return new InstanceBoolean(config);
    }
    if (schemaType === "null") {
      return new InstanceNull(config);
    }
  }
  /**
   * Returns the value of the root instance
   * @return {*}
   */
  getValue() {
    return this.root.getValue();
  }
  /**
   * Sets the value of the root instance
   */
  setValue() {
    this.root.setValue(...arguments);
    this.updateInstancesWatchedData();
  }
  /**
   * Changes the language of UI texts and validation messages.
   * In editor mode the form is rebuilt, because button texts are translated when the editors are built.
   * @param {string} language
   */
  setLanguage(language) {
    this.translator.language = language;
    if (!this.isEditor) {
      return;
    }
    const value = this.getValue();
    this.root.destroy();
    this.root = this.createInstance({
      jedison: this,
      schema: this.schema,
      path: this.rootName
    });
    this.root.setValue(value, false);
    this.bindRootEventListeners();
    this.container.appendChild(this.root.ui.control.container);
    this.updateInstancesWatchedData();
  }
  /**
   * Returns an instance by JSON Pointer
   * @return {*}
   */
  getInstance(path) {
    return this.instances.get(path);
  }
  /**
   * Returns the value of a jedison option
   * @param {string} option
   * @return {*}
   */
  getOption(option) {
    const canonical = resolveAlias(option);
    if (canonical !== option) {
      console.warn(`Jedison: option "${option}" is deprecated. Use "${canonical}" instead.`);
    }
    return this.options[canonical];
  }
  /**
   * Navigates to a specific instance by JSON Pointer, activating any ancestor nav/categories tabs as needed.
   * @param {string} path - The instance JSON Pointer (e.g. '#/address/street')
   */
  navigateTo(path) {
    if (!this.isEditor) return;
    this.root.ui.navigateTo(path);
  }
  /**
   * Disables the root instance and it's children user interfaces
   */
  disable() {
    this.root.ui.disable();
  }
  /**
   * Enables the root instance and it's children user interfaces
   */
  enable() {
    this.root.ui.enable();
  }
  /**
   * Get an array of validation errors
   * @param {string[]} filters - Types to include, e.g., ['errors', 'warnings']
   * @returns {*[]}
   */
  getErrors(filters = ["error"]) {
    let results = [];
    for (const instance of this.instances.values()) {
      results = [...results, ...instance.getErrors()];
    }
    return results.filter((error) => {
      return filters.includes(error.type.toLowerCase());
    });
  }
  export() {
    const results = [];
    for (const instance of this.instances.values()) {
      results.push({
        path: instance.path ?? "-",
        type: instance.schema.type ?? "-",
        title: instance.ui.getTitle() ?? "-",
        value: instance.getValue() ?? "-"
      });
    }
    return results;
  }
  /**
   * Displays validation errors in the respective editors.
   * If an errors list is passed, it will display these errors;
   * otherwise, it will retrieve existing errors from the instance.
   *
   * @param {Array|null} errorsList - An optional array containing error messages.
   * @returns {boolean} Returns `true` if the container exists and errors are displayed,
   * or `false` if there is no container and thus no errors are displayed.
   */
  showValidationErrors(errorsList = null) {
    if (!this.options.container) {
      return false;
    }
    const errors = errorsList ?? this.getErrors();
    for (const instance of this.instances.values()) {
      instance.ui.showValidationErrors(errors, true);
    }
  }
  watch(path, callback) {
    if (!this.watched[path]) {
      this.watched[path] = [];
    }
    this.watched[path].push(callback);
  }
  unwatch(path, callback) {
    if (!this.watched[path]) {
      return;
    }
    this.watched[path] = this.watched[path].filter((cb) => cb !== callback);
    if (this.watched[path].length === 0) {
      delete this.watched[path];
    }
  }
  /**
   * Destroy the root instance and it's children
   */
  destroy() {
    if (this._onFocus) {
      document.removeEventListener("focus", this._onFocus, true);
      document.removeEventListener("keydown", this._onKeydown);
    }
    this.root.destroy();
    if (this.options.container) {
      this.container.innerHTML = "";
    }
    Object.keys(this).forEach((key) => {
      delete this[key];
    });
  }
}
Jedison.version = version;
const ANNOTATION_KEYWORDS = ["title", "description", "default", "examples", "deprecated", "readOnly", "writeOnly", "$comment", "$defs", "definitions", "$id", "$anchor", "$schema"];
const MERGED_KEYWORDS = ["properties", "patternProperties", "dependentSchemas", "dependentRequired", "required"];
class RefParser {
  constructor(options = {}) {
    this.options = Object.assign({
      detectRecursion: true,
      fetch: typeof fetch === "function" ? fetch.bind(globalThis) : void 0,
      fetchOptions: {},
      keepRefSiblings: false
      // up to draft 7 the siblings of $ref are ignored, true keeps them
    }, options);
    this.refs = {};
    this.data = {};
    this.resources = {};
    this.root = null;
    this.draft = 2020;
    this.iterations = 0;
    this.maxIterations = 1e3;
    this.cycles = [];
    this.walker = new JsonWalker();
  }
  async dereference(schema) {
    this.root = schema;
    this.draft = getDraft(schema);
    normalizeSchema(schema, this.draft);
    this.indexResources(schema);
    await this.collectRefs(schema);
    while (this.iterations < this.maxIterations) {
      if (this.refsResolved()) {
        break;
      }
      this.iterations++;
      await this.collectRefs(schema);
    }
    const missingRefs = Object.entries(this.refs).filter(([key, value]) => value === null).map(([key]) => key);
    if (missingRefs.length) {
      console.warn("Missing refs:", JSON.stringify(missingRefs));
    }
    if (this.options.detectRecursion) {
      this.cycles = this.findRecursiveRefs(this.refs);
      this.markRecursiveSchemas();
    }
  }
  refsResolved() {
    return Object.values(this.refs).every((value) => {
      return value !== null;
    });
  }
  /**
   * Traverses the given schema recursively and for each schema with $ref
   * add a new property in the this.refs object with key being the JSON Pointer to that schema.
   * If the ref has no value in data will be given a value of null. This value will be later
   * replaced in a future iteration. At that time the data will be available
   * @param schema
   * @param path
   */
  async collectRefs(schema, path = "#") {
    if (typeof schema !== "object" || schema === null) {
      return;
    }
    for (const [key, value] of Object.entries(schema)) {
      const nextPath = path ? `${path}/${key}` : `/${key}`;
      if (this.hasRef(schema)) {
        const ref = schema["$ref"];
        if (this.isExternalRef(ref) && this.lookup(ref) === null) {
          const uri = ref.split("#")[0];
          const loaded = await this.load(uri);
          const resolvedSchema = normalizeSchema(loaded, (loaded == null ? void 0 : loaded.$schema) ? getDraft(loaded) : this.draft);
          this.indexResources(resolvedSchema, uri);
          this.resources[uri] = this.resources[uri] ?? resolvedSchema;
          this.refs[ref] = this.lookup(ref);
          await this.collectRefs(resolvedSchema, nextPath);
        } else {
          this.refs[ref] = this.lookup(ref) ?? this.data[ref] ?? null;
        }
      }
      this.data[path] = schema;
      await this.collectRefs(value, nextPath);
    }
  }
  /**
   * Registers every $id and $anchor under its absolute URI. When the schema declares
   * any $id (or was loaded from a URI), all $ref values are rewritten to absolute URIs
   * so they resolve against the right base wherever they are expanded.
   * @param schema
   * @param baseUri URI the schema was loaded from, if any
   */
  indexResources(schema, baseUri = "") {
    const schemaKeywords = SCHEMA_KEYWORDS;
    const schemaMaps = SCHEMA_MAPS;
    const ignored = (node) => this.hasRef(node) && this.ignoresRefSiblings();
    const hasOwnId = (node) => typeof node.$id === "string" && !ignored(node);
    const strip = (uri) => uri.split("#")[0];
    const walk2 = (node, base, visit, isMap = false) => {
      if (!this.isObject(node)) {
        return;
      }
      if (Array.isArray(node)) {
        node.forEach((child) => walk2(child, base, visit));
        return;
      }
      if (isMap) {
        Object.values(node).forEach((child) => walk2(child, base, visit));
        return;
      }
      const nodeBase = hasOwnId(node) ? this.resolveUri(node.$id, base) : base;
      visit(node, nodeBase);
      for (const [key, value] of Object.entries(node)) {
        if (schemaKeywords.includes(key)) {
          walk2(value, nodeBase, visit, schemaMaps.includes(key));
        }
      }
    };
    let foundId = false;
    walk2(schema, baseUri, (node, base) => {
      if (hasOwnId(node)) {
        foundId = true;
        this.resources[strip(base)] = node;
      }
      if (typeof node.$anchor === "string" && !ignored(node)) {
        this.resources[strip(base) + "#" + node.$anchor] = node;
      }
    });
    if (foundId || baseUri !== "") {
      walk2(schema, baseUri, (node, base) => {
        if (this.hasRef(node)) {
          node.$ref = this.resolveUri(node.$ref, base);
        }
      });
    }
  }
  resolveUri(uri, base) {
    try {
      return new URL(uri, base || void 0).href;
    } catch (error) {
      return uri;
    }
  }
  /**
   * Finds the schema a $ref points to inside the registered resources, following
   * JSON Pointer escaping (~0, ~1) and percent-encoding. Returns null if not found.
   * @param ref
   */
  lookup(ref) {
    const hashIndex = ref.indexOf("#");
    const uri = hashIndex === -1 ? ref : ref.slice(0, hashIndex);
    const fragment = hashIndex === -1 ? "" : ref.slice(hashIndex + 1);
    const resource = uri === "" ? this.root : this.resources[uri];
    if (!this.isObject(resource)) {
      return null;
    }
    let target = resource;
    if (fragment === "") {
      return target;
    }
    if (!fragment.startsWith("/")) {
      return this.resources[uri + "#" + fragment] ?? null;
    }
    try {
      const tokens = fragment.slice(1).split("/").map((token) => {
        return decodeURIComponent(token).replace(/~1/g, "/").replace(/~0/g, "~");
      });
      for (const token of tokens) {
        target = this.isObject(target) && Object.prototype.hasOwnProperty.call(target, token) ? target[token] : void 0;
      }
    } catch (error) {
      return null;
    }
    return target === void 0 ? null : target;
  }
  hasRef(schema) {
    return typeof schema["$ref"] !== "undefined" && typeof schema["$ref"] === "string";
  }
  isExternalRef(ref) {
    if (typeof ref !== "string") {
      return false;
    }
    return ref.startsWith("http") || ref.startsWith("https");
  }
  isObject(value) {
    return value !== null && typeof value === "object";
  }
  findRecursiveRefs(defs) {
    const cycles = /* @__PURE__ */ new Set();
    function checkRef(path, visited, stack) {
      if (visited.has(path)) {
        const cycleStartIndex = stack.indexOf(path);
        if (cycleStartIndex !== -1) {
          const cyclePath = stack.slice(cycleStartIndex).concat(path);
          const minIndex = cyclePath.reduce((minIdx, ref, idx) => ref < cyclePath[minIdx] ? idx : minIdx, 0);
          const normalizedCycle = [...cyclePath.slice(minIndex), ...cyclePath.slice(0, minIndex)];
          const cycleSignature = normalizedCycle.join(" → ");
          cycles.add(cycleSignature);
        }
        return;
      }
      if (!defs[path]) return;
      visited.add(path);
      stack.push(path);
      function traverse(value) {
        if (typeof value === "object" && value !== null) {
          if (value.$ref) checkRef(value.$ref, visited, stack);
          for (const key in value) traverse(value[key]);
        }
      }
      traverse(defs[path]);
      visited.delete(path);
      stack.pop();
    }
    for (const key in defs) {
      checkRef(key, /* @__PURE__ */ new Set(), []);
    }
    return [...cycles];
  }
  hasRefCycles() {
    return this.options.detectRecursion && this.cycles.length > 0;
  }
  markRecursiveSchemas() {
    const cycleRefs = /* @__PURE__ */ new Set();
    this.cycles.forEach((cycle) => {
      cycle.split(" → ").forEach((ref) => cycleRefs.add(ref));
    });
    for (const schema of Object.values(this.data)) {
      if (schema && schema.$ref && cycleRefs.has(schema.$ref)) {
        schema["x-recursive"] = true;
      }
    }
  }
  ignoresRefSiblings() {
    return this.draft <= 7 && !this.options.keepRefSiblings;
  }
  expand(schema, seen = /* @__PURE__ */ new Set()) {
    const cloneSchema = JSON.parse(JSON.stringify(schema));
    if (this.isObject(cloneSchema) && this.hasRef(cloneSchema)) {
      const ref = cloneSchema.$ref;
      if (seen.has(ref)) {
        delete cloneSchema.$ref;
        return cloneSchema;
      }
      seen.add(ref);
      delete cloneSchema["$ref"];
      const target = this.refs[ref];
      if (this.ignoresRefSiblings()) {
        Object.keys(cloneSchema).forEach((key) => delete cloneSchema[key]);
      }
      if (target === false) {
        return { ...cloneSchema, not: {} };
      }
      if (target === true) {
        return this.expand(cloneSchema, seen);
      }
      if (this.mustApplySeparately(target, cloneSchema)) {
        return this.expand(this.applySeparately(target, cloneSchema), seen);
      }
      if (Array.isArray(target.required) && Array.isArray(cloneSchema.required)) {
        cloneSchema.required = [.../* @__PURE__ */ new Set([...target.required, ...cloneSchema.required])];
      }
      return this.expand(mergeDeep({}, target, cloneSchema), seen);
    }
    return cloneSchema;
  }
  /**
   * Siblings and a $ref target are merged, so that forms keep their `type` and `properties`.
   * Merging is not enough when both define the same keyword, or when the target decides
   * about unevaluated properties/items: the spec evaluates them as separate subschemas.
   * @param target
   * @param siblings
   * @returns {boolean}
   */
  mustApplySeparately(target, siblings) {
    if (!this.isObject(target)) {
      return false;
    }
    const annotation = (key) => ANNOTATION_KEYWORDS.includes(key) || key.startsWith("x-");
    const siblingKeys = Object.keys(siblings).filter((key) => !annotation(key));
    if (siblingKeys.length === 0) {
      return false;
    }
    return "unevaluatedProperties" in target || "unevaluatedItems" in target || siblingKeys.some((key) => !MERGED_KEYWORDS.includes(key) && key in target);
  }
  applySeparately(target, siblings) {
    const schema = { ...siblings, allOf: [...siblings.allOf || [], JSON.parse(JSON.stringify(target))] };
    if ("type" in target && !("type" in siblings)) {
      schema.type = target.type;
    }
    return schema;
  }
  expandRecursive(schema) {
    let mustContinue = true;
    while (mustContinue) {
      mustContinue = false;
      this.walker.traverse(schema, (node, path, parent, key) => {
        if (node.$ref && typeof node.$ref === "string" && parent && key !== null) {
          parent[key] = this.expand(node);
          mustContinue = true;
        }
      });
    }
  }
  /**
   * Loads a schema over HTTP. Uses options.fetch (defaults to the global fetch) and
   * options.fetchOptions, so callers needing auth (e.g. forwarding a session cookie
   * server-side) can supply headers/credentials, or swap in a custom fetch entirely.
   * @param uri
   * @returns {any}
   */
  async load(uri) {
    try {
      const response = await this.options.fetch(uri, this.options.fetchOptions);
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return await response.json();
    } catch (error) {
      console.error("Error loading", uri, error);
      throw error;
    }
  }
}
class Theme {
  constructor(icons = null) {
    this.icons = icons;
    this.useToggleEvents = true;
    this.btnContents = true;
    this.btnIcons = true;
    this.init();
  }
  /**
   * Inits some instance properties
   */
  init() {
    this.useToggleEvents = true;
  }
  /**
   * Used to wrap the editor UI elements
   */
  getEditorContainer() {
    const html = document.createElement("div");
    html.classList.add("jedi-editor-container");
    return html;
  }
  /**
   * Used to group several controls
   */
  getFieldset() {
    const html = document.createElement("fieldset");
    html.classList.add("jedi-editor-fieldset");
    html.setAttribute("role", "group");
    return html;
  }
  /**
   * Represents a caption for the content of its parent fieldset
   */
  getLegend(config) {
    const left = document.createElement("div");
    const right = document.createElement("div");
    const legend = document.createElement("legend");
    const legendText = document.createElement("label");
    const icon = document.createElement("i");
    const infoContainer = document.createElement("span");
    const dummyInput = document.createElement("input");
    const legendLabelId = "legend-label-" + config.id;
    const dummyInputId = "legend-dummy-input-" + config.id;
    left.classList.add("jedi-editor-legend-left");
    right.classList.add("jedi-editor-legend-right");
    right.style.display = "flex";
    right.style.alignItems = "center";
    legend.classList.add("jedi-editor-legend");
    legend.style.fontSize = "inherit";
    legend.setAttribute("aria-labelledby", legendLabelId);
    legendText.classList.add("jedi-title");
    legendText.classList.add("jedi-legend");
    legendText.setAttribute("id", legendLabelId);
    legendText.innerHTML = config.content;
    if (config.titleIconClass) {
      this.addIconClass(icon, config.titleIconClass);
      icon.style.marginRight = "4px";
    }
    legendText.style.marginRight = "4px";
    infoContainer.classList.add("jedi-editor-info-container");
    infoContainer.setAttribute("for", dummyInputId);
    dummyInput.setAttribute("aria-hidden", "true");
    dummyInput.setAttribute("type", "hidden");
    dummyInput.setAttribute("id", dummyInputId);
    this.visuallyHidden(dummyInput);
    if (config.titleHidden) {
      this.visuallyHidden(legendText);
    }
    legend.appendChild(left);
    legend.appendChild(right);
    if (config.titleIconClass) {
      left.appendChild(icon);
    }
    left.appendChild(legendText);
    left.appendChild(infoContainer);
    legendText.appendChild(dummyInput);
    return { left, right, legend, legendText, infoContainer };
  }
  /**
   * Used to group several controls
   */
  getRadioFieldset() {
    const fieldset = document.createElement("fieldset");
    fieldset.classList.add("jedi-editor-radio-fieldset");
    fieldset.setAttribute("role", "group");
    fieldset.style.marginBottom = "15px";
    fieldset.style.fontSize = "inherit";
    return fieldset;
  }
  /**
   * Represents a caption for the content of its parent fieldset
   */
  getRadioLegend(config) {
    const legendLabelId = "legend-label-" + config.id;
    const legend = document.createElement("legend");
    const legendText = document.createElement("label");
    const icon = document.createElement("i");
    const dummyInput = document.createElement("input");
    legend.classList.add("jedi-editor-legend");
    legend.style.fontSize = "inherit";
    legend.setAttribute("aria-labelledby", legendLabelId);
    legendText.classList.add("jedi-title");
    legendText.classList.add("jedi-label");
    legendText.innerHTML = config.content;
    legendText.setAttribute("id", legendLabelId);
    legendText.style.marginRight = "4px";
    dummyInput.setAttribute("aria-hidden", "true");
    dummyInput.setAttribute("type", "hidden");
    dummyInput.setAttribute("disabled", "");
    this.visuallyHidden(dummyInput);
    if (config.titleIconClass) {
      this.addIconClass(icon, config.titleIconClass);
      icon.style.marginRight = "4px";
      legend.appendChild(icon);
    }
    legend.appendChild(legendText);
    legendText.appendChild(dummyInput);
    return { legend, legendText, icon };
  }
  /**
   * Represents a caption for the content of its parent fieldset
   */
  getLabel(config) {
    const label = document.createElement("label");
    const labelText = document.createElement("span");
    const icon = document.createElement("i");
    label.setAttribute("for", config.for);
    label.classList.add("jedi-title");
    label.classList.add("jedi-label");
    labelText.innerHTML = config.text;
    if (config.visuallyHidden) {
      this.visuallyHidden(label);
    }
    if (config.titleIconClass) {
      this.addIconClass(icon, config.titleIconClass);
      icon.style.marginRight = "4px";
    }
    if (config.titleIconClass) {
      label.appendChild(icon);
    }
    labelText.style.marginRight = "4px";
    label.appendChild(labelText);
    return { label, labelText, icon };
  }
  getFakeLabel(config) {
    const label = document.createElement("label");
    const labelText = document.createElement("span");
    const icon = document.createElement("i");
    const dummyInput = document.createElement("input");
    label.setAttribute("for", config.for);
    label.classList.add("jedi-title");
    label.classList.add("jedi-label");
    if (config.visuallyHidden) {
      this.visuallyHidden(label);
    }
    labelText.innerHTML = config.content;
    if (config.titleIconClass) {
      this.addIconClass(icon, config.titleIconClass);
      icon.style.marginRight = "4px";
    }
    dummyInput.setAttribute("aria-hidden", "true");
    dummyInput.setAttribute("type", "hidden");
    dummyInput.setAttribute("disabled", "");
    dummyInput.setAttribute("id", config.for);
    this.visuallyHidden(dummyInput);
    if (config.titleIconClass) {
      label.appendChild(icon);
    }
    labelText.style.marginRight = "4px";
    label.appendChild(labelText);
    label.appendChild(dummyInput);
    return { label, labelText, icon, dummyInput };
  }
  /**
   * Returns a icon element
   */
  addIconClass(element, classes = "") {
    let iconClasses = classes.split(" ");
    iconClasses = iconClasses.filter((className) => className.length > 0);
    if (iconClasses) {
      iconClasses.forEach((className) => {
        element.classList.add(className);
      });
    }
  }
  getOptInWrapper() {
    const optInWrapper = document.createElement("span");
    const optInContainer = document.createElement("span");
    const otherContainer = document.createElement("span");
    optInWrapper.classList.add("jedi-opt-in-wrapper");
    optInWrapper.style.display = "flex";
    optInWrapper.style.alignItems = "center";
    optInContainer.classList.add("jedi-opt-in-container");
    otherContainer.classList.add("jedi-title-container");
    otherContainer.style.flexGrow = "1";
    optInWrapper.appendChild(otherContainer);
    optInWrapper.appendChild(optInContainer);
    return { optInWrapper, optInContainer, otherContainer };
  }
  /**
   * Container for complex editors like arrays and objects
   */
  getCard() {
    const html = document.createElement("div");
    html.classList.add("jedi-editor-card");
    return html;
  }
  /**
   * Header for cards
   */
  getCardHeader() {
    const html = document.createElement("div");
    html.classList.add("jedi-editor-card-header");
    return html;
  }
  /**
   * A body for the cards
   */
  getCardBody() {
    const html = document.createElement("div");
    html.classList.add("jedi-editor-card-body");
    return html;
  }
  /**
   * A footer for array cards
   */
  getArrayFooter() {
    const html = document.createElement("div");
    html.classList.add("jedi-array-footer");
    html.style.display = "flex";
    html.style.alignItems = "center";
    return html;
  }
  /**
   * Wrapper for editor actions buttons
   */
  getActionsSlot() {
    const html = document.createElement("div");
    html.classList.add("jedi-actions-slot");
    return html;
  }
  /**
   * Wrapper for editor array specific actions buttons
   */
  getArrayActionsSlot() {
    const html = document.createElement("span");
    html.classList.add("jedi-array-actions-slot");
    return html;
  }
  /**
   * Wrapper for child editors
   */
  getChildrenSlot() {
    const html = document.createElement("div");
    html.classList.add("jedi-children-slot");
    return html;
  }
  /**
   * Wrapper used by EditorMultiple to embed an inline switcher next to a control's title
   */
  getSwitcherSlot() {
    const html = document.createElement("span");
    html.classList.add("jedi-switcher-slot");
    return html;
  }
  /**
   * Per-owner wrapper inside a switcherSlot — lets more than one EditorMultiple
   * embed a switcher into the same slot (e.g. nested anyOf/oneOf) without one
   * overwriting the other.
   */
  getSwitcherOwner() {
    const html = document.createElement("span");
    html.classList.add("jedi-switcher-owner");
    html.style.marginInlineStart = "0.25rem";
    return html;
  }
  /**
   * Wrapper for error messages
   */
  getMessagesSlot(config = {}) {
    const html = document.createElement("div");
    html.classList.add("jedi-messages-slot");
    html.setAttribute("aria-atomic", "false");
    html.setAttribute("aria-live", "polite");
    if (config.id) {
      html.setAttribute("id", config.id);
    }
    return html;
  }
  /**
   * Wrapper for editor controls
   */
  getControlSlot() {
    const html = document.createElement("div");
    html.classList.add("jedi-control-slot");
    return html;
  }
  /**
   * Toggles the ObjectEditor properties wrapper visibility
   */
  getPropertiesToggle(config) {
    const toggle = this.getButton(config);
    toggle.classList.add("jedi-properties-toggle");
    toggle.addEventListener("click", () => {
      if (config.propertiesContainer.open) {
        config.propertiesContainer.close();
      } else {
        config.propertiesContainer.showModal();
        config.propertiesContainer.focus();
      }
    });
    return toggle;
  }
  getQuickAddPropertyToggle(config) {
    const toggle = this.getButton(config);
    toggle.classList.add("jedi-quick-add-property-toggle");
    toggle.addEventListener("click", () => {
      if (config.propertiesContainer.open) {
        config.propertiesContainer.close();
      } else {
        config.propertiesContainer.showModal();
      }
    });
    return toggle;
  }
  /**
   * Container that will collapse and expand to show and hide it contents
   */
  getCollapse(config) {
    const collapse = document.createElement("div");
    collapse.classList.add("jedi-collapse");
    collapse.setAttribute("id", config.id);
    if (this.useToggleEvents && config.startCollapsed) {
      collapse.style.display = "none";
    }
    return collapse;
  }
  /**
   * Toggle button for collapse
   */
  getCollapseToggle(config) {
    const toggle = this.getButton(config);
    toggle.classList.add("jedi-collapse-toggle");
    toggle.setAttribute("always-enabled", "");
    if (this.useToggleEvents) {
      toggle.addEventListener("click", () => {
        if (config.collapse.style.display === "none") {
          config.collapse.style.display = "block";
        } else {
          config.collapse.style.display = "none";
        }
      });
    }
    toggle.style.transition = "transform 0.1s ease";
    if (config.startCollapsed) {
      toggle.classList.add("collapsed");
    }
    const syncState = () => {
      const collapsed = toggle.classList.contains("collapsed");
      toggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
      toggle.style.transform = collapsed ? "rotate(90deg)" : "rotate(0deg)";
    };
    syncState();
    if (this.useToggleEvents) {
      toggle.addEventListener("click", () => toggle.classList.toggle("collapsed"));
    }
    new MutationObserver(syncState).observe(toggle, { attributes: true, attributeFilter: ["class"] });
    return toggle;
  }
  /**
   * Makes the whole editor header (legend) toggle the collapse, so users can
   * click the title or empty header area instead of only the small toggle
   * button. Clicks on interactive header items (buttons, links, form controls,
   * actions and switcher slots) are ignored so they keep their own behavior.
   */
  makeHeaderClickable(legend, collapseToggle) {
    legend.style.cursor = "pointer";
    legend.addEventListener("click", (event) => {
      if (event.target.closest(
        "button, a, input, select, textarea, [contenteditable], .jedi-actions-slot, .jedi-switcher-slot"
      )) {
        return;
      }
      collapseToggle.click();
    });
  }
  /**
   * Container for properties editing elements like property activators
   */
  getPropertiesSlot(config) {
    const html = this.getDialog();
    html.classList.add("jedi-properties-slot");
    html.setAttribute("id", config.id);
    html.addEventListener("click", (event) => {
      if (event.target === html) {
        html.close();
      }
    });
    return html;
  }
  getQuickAddPropertySlot(config) {
    const html = this.getDialog();
    html.classList.add("jedi-quick-add-property-slot");
    html.setAttribute("id", config.id);
    html.addEventListener("click", (event) => {
      if (event.target === html) {
        html.close();
      }
    });
    return html;
  }
  /**
   * Container for properties editing elements like property activators
   */
  getJsonData(config) {
    const dialog = this.getDialog();
    dialog.classList.add("jedi-json-data");
    dialog.setAttribute("id", config.id);
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
    const toggle = this.getButton({
      content: config.content,
      id: "jedi-json-data-toggle-" + config.id,
      icon: config.readOnly ? "view" : "edit"
    });
    if (config.content) {
      toggle.setAttribute("aria-label", config.content);
    }
    toggle.classList.add("jedi-json-data-toggle");
    toggle.setAttribute("always-enabled", "");
    toggle.addEventListener("click", () => {
      if (dialog.open) {
        dialog.close();
      } else {
        dialog.showModal();
      }
    });
    const control = document.createElement("div");
    const { label } = this.getLabel({
      for: "json-data-input-" + config.id,
      text: "JSON Data"
    });
    const input = document.createElement("textarea");
    input.setAttribute("id", "json-data-input-" + config.id);
    input.setAttribute("always-enabled", "");
    input.cols = 60;
    input.style.whiteSpace = "pre";
    input.style.overflowX = "auto";
    input.style.resize = "both";
    input.style.maxHeight = "60vh";
    const copyBtn = this.getButton({
      id: "jedi-json-data-copy-" + config.id,
      icon: "copy"
    });
    copyBtn.classList.add("jedi-json-data-copy");
    copyBtn.setAttribute("always-enabled", "");
    const saveBtn = this.getButton({
      // content: config.propertiesToggleContent, // todo: use text config or something
      id: "jedi-json-data-save-" + config.id,
      icon: "save"
    });
    dialog.appendChild(control);
    control.appendChild(label);
    control.appendChild(input);
    dialog.appendChild(copyBtn);
    if (!config.readOnly) {
      dialog.appendChild(saveBtn);
    }
    return {
      dialog,
      toggle,
      control,
      input,
      copyBtn,
      saveBtn
    };
  }
  /**
   * Container for screen reader announced messages
   */
  getPropertiesAriaLive() {
    const html = document.createElement("div");
    html.classList.add("jedi-properties-aria-live");
    html.setAttribute("role", "status");
    html.setAttribute("aria-live", "polite");
    return html;
  }
  /**
   * A message that will be announced by screen reader
   */
  getAriaLiveMessage(message) {
    const html = document.createElement("p");
    html.classList.add("jedi-aria-live-message");
    html.textContent = message;
    this.visuallyHidden(html);
    return html;
  }
  /**
   * Wrapper for property activators
   */
  getPropertiesActivators() {
    const html = document.createElement("div");
    html.classList.add("jedi-properties-activators");
    return html;
  }
  /**
   * Group for property activators
   */
  getPropertiesGroup(config = {}) {
    if (config.accordion && config.name) {
      const id = "jedi-prop-group-" + config.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const item = this.getAccordionItem({ title: config.name, id });
      return { container: item.container, group: item.body, name: item.toggle };
    }
    const container = document.createElement("div");
    container.classList.add("jedi-properties-group-container");
    const group = document.createElement("div");
    group.classList.add("jedi-properties-group");
    const name = document.createElement("p");
    name.classList.add("jedi-properties-group-name");
    name.textContent = config.name ?? "";
    container.appendChild(name);
    container.appendChild(group);
    return { container, group, name };
  }
  /**
   * Wrapper buttons
   */
  getBtnGroup() {
    const html = document.createElement("span");
    html.classList.add("jedi-btn-group");
    return html;
  }
  /**
   * A button
   */
  getButton(config = {}) {
    const button = document.createElement("button");
    const text = document.createElement("span");
    const icon = document.createElement("i");
    button.classList.add("jedi-btn");
    button.setAttribute("type", "button");
    if (config.value) {
      button.value = config.value;
    }
    if (config.id) {
      button.setAttribute("id", config.id);
    }
    text.textContent = " " + config.content;
    if (this.btnIcons && this.icons && config.icon) {
      this.addIconClass(icon, this.icons[config.icon]);
      icon.setAttribute("title", config.content);
    }
    if (!this.btnContents) {
      this.visuallyHidden(text);
    }
    if (this.icons && config.icon) {
      button.appendChild(icon);
    }
    button.appendChild(text);
    return button;
  }
  /**
   * A schema-defined action button (x-buttons keyword).
   *
   * This method only renders: the label is expected to be already sanitized by
   * the editor (Editor.purifyContent(), decision 9c) and the attributes are
   * expected to be already filtered against the allowlist by the editor
   * (utils.filterAttributes(), decision 6a). The theme does not sanitize or
   * filter. No theme styling is applied, only the unstyled `jedi-x-button` hook
   * class (decision 4).
   * @param {object} config - Button config
   * @param {string} [config.label] - Pre-sanitized HTML label
   * @param {object} [config.attributes] - Pre-filtered HTML attributes
   * @return {HTMLButtonElement}
   */
  getXButton(config = {}) {
    const button = document.createElement("button");
    const label = document.createElement("span");
    button.classList.add("jedi-x-button");
    button.setAttribute("type", "button");
    label.classList.add("jedi-x-button-label");
    label.innerHTML = config.label ?? "";
    button.appendChild(label);
    const attributes = isObject$1(config.attributes) ? config.attributes : {};
    for (const [key, value] of Object.entries(attributes)) {
      if (key === "class") {
        String(value).split(" ").forEach((cls) => {
          if (cls) {
            button.classList.add(cls);
          }
        });
      } else {
        button.setAttribute(key, value);
      }
    }
    return button;
  }
  getAddPropertyButton(config) {
    const html = this.getButton(config);
    html.classList.add("jedi-add-property-btn");
    return html;
  }
  /**
   * Array "add" item button
   */
  getArrayBtnAdd(config) {
    const html = this.getButton({
      content: config.content,
      icon: "add"
    });
    html.classList.add("jedi-array-add");
    return html;
  }
  /**
   * Array "delete all" button
   */
  getArrayBtnDeleteAll(config) {
    const html = this.getButton({
      content: config.content,
      icon: "delete"
    });
    html.classList.add("jedi-array-delete-all");
    return html;
  }
  /**
   * Array "add after" item button
   */
  getAddAfterItemBtn(config) {
    const addAfterItemBtn = this.getButton({
      content: config.content,
      icon: "add"
    });
    addAfterItemBtn.classList.add("jedi-array-add-after");
    return addAfterItemBtn;
  }
  /**
   * Array "delete" item button
   */
  getDeleteItemBtn(config) {
    const deleteItemBtn = this.getButton({
      content: config.content,
      icon: "delete"
    });
    deleteItemBtn.classList.add("jedi-array-delete");
    return deleteItemBtn;
  }
  /**
   * Array "move up" item button
   */
  getMoveUpItemBtn(config) {
    const moveUpItemBtn = this.getButton({
      content: config.content,
      icon: "moveUp"
    });
    moveUpItemBtn.classList.add("jedi-array-move-up");
    return moveUpItemBtn;
  }
  /**
   * Array "move down" item button
   */
  getMoveDownItemBtn(config) {
    const moveDownItemBtn = this.getButton({
      content: config.content,
      icon: "moveDown"
    });
    moveDownItemBtn.classList.add("jedi-array-move-down");
    return moveDownItemBtn;
  }
  getDragItemBtn(config) {
    const dragItemBtn = this.getButton({
      content: config.content,
      icon: "drag"
    });
    dragItemBtn.classList.add("jedi-array-drag");
    return dragItemBtn;
  }
  /**
   * Wrapper for the editor description
   */
  getDescription(config = {}) {
    const description = document.createElement("small");
    description.style.display = "block";
    description.classList.add("jedi-description");
    if (config.content) {
      description.innerHTML = config.content;
    }
    if (config.id) {
      description.setAttribute("id", config.id);
    }
    return description;
  }
  /**
   * Info button to display extra information
   */
  getInfo(config = {}) {
    const container = document.createElement("span");
    const info = document.createElement("a");
    const infoText = document.createElement("span");
    const icon = document.createElement("i");
    container.classList.add("jedi-info-button-container");
    container.style.display = "inline-block";
    info.setAttribute("href", "#");
    info.classList.add("jedi-info-button");
    if (isObject$1(config.attributes)) {
      for (const [key, value] of Object.entries(config.attributes)) {
        info.setAttribute(key, value);
      }
    }
    infoText.textContent = "Info";
    if (!this.btnContents && this.btnIcons) {
      this.visuallyHidden(infoText);
    }
    icon.setAttribute("title", "More information");
    if (this.icons) {
      this.addIconClass(icon, this.icons["info"]);
    }
    info.appendChild(icon);
    info.appendChild(infoText);
    container.appendChild(info);
    return { container, info };
  }
  /**
   * Creates a base native <dialog> element with shared styling
   */
  getDialog() {
    const dialog = document.createElement("dialog");
    dialog.classList.add("jedi-modal-dialog");
    dialog.style.border = "1px solid #6c757d";
    dialog.style.borderRadius = "4px";
    dialog.style.minWidth = "400px";
    dialog.style.maxWidth = "90vw";
    return dialog;
  }
  /**
   * Dialog or modal that contains extra information about the control
   */
  infoAsModal(info, id, config = {}) {
    const dialog = this.getDialog();
    const title = document.createElement("div");
    const content = document.createElement("div");
    const closeBtn = this.getButton({
      content: "Close",
      icon: "close"
    });
    dialog.setAttribute("id", id + "-modal");
    title.classList.add("jedi-modal-title");
    if (isString(config.title)) {
      title.innerHTML = config.title;
    }
    content.classList.add("jedi-modal-content");
    if (isString(config.content)) {
      content.innerHTML = config.content;
    }
    closeBtn.classList.add("jedi-modal-close");
    closeBtn.setAttribute("always-enabled", "");
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
    closeBtn.addEventListener("click", () => {
      dialog.close();
    });
    info.info.addEventListener("click", () => {
      dialog.showModal();
    });
    info.container.appendChild(dialog);
    dialog.appendChild(title);
    dialog.appendChild(content);
    dialog.appendChild(closeBtn);
  }
  getPlaceholderControl(config) {
    var _a;
    const descriptionId = config.id + "-description";
    const messagesId = config.id + "-messages";
    const container = document.createElement("div");
    const placeholder = document.createElement("div");
    const actions = this.getActionsSlot();
    const info = this.getInfo(config.info);
    const { label, labelText } = this.getLabel({
      for: config.id,
      text: config.title,
      visuallyHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    const switcherSlot = this.getSwitcherSlot();
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(label);
    if (isObject$1(config.info)) {
      container.appendChild(info.container);
    }
    container.appendChild(switcherSlot);
    container.appendChild(placeholder);
    container.appendChild(description);
    container.appendChild(messages);
    container.appendChild(actions);
    return { container, placeholder, label, info, labelText, description, messages, actions, switcherSlot };
  }
  /**
   * Object control is a card containing multiple editors.
   * Each editor is mapped to an object instance property.
   * Properties can be added, activated and deactivated depending on configuration
   */
  getObjectControl(config) {
    var _a;
    const collapseId = "collapse-" + config.id;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const body = this.getCardBody();
    const ariaLive = this.getPropertiesAriaLive();
    const messages = this.getMessagesSlot();
    const childrenSlot = this.getChildrenSlot();
    if (config.isAccordion || config.isAccordionProperties) {
      childrenSlot.id = "accordion-" + config.id;
    }
    const propertiesActivators = this.getPropertiesActivators();
    const info = this.getInfo(config.info);
    const description = this.getDescription({
      content: config.description
    });
    const jsonData = this.getJsonData({
      id: "json-data-" + config.id,
      readOnly: config.readOnly,
      content: config.jsonDataContent
    });
    const propertiesContainer = this.getPropertiesSlot({
      id: "properties-slot-" + config.id
    });
    const propertiesToggle = this.getPropertiesToggle({
      content: config.propertiesToggleContent,
      id: "properties-slot-toggle-" + config.id,
      icon: "properties",
      propertiesContainer
    });
    const collapse = this.getCollapse({
      id: collapseId,
      startCollapsed: config.startCollapsed
    });
    const collapseToggle = this.getCollapseToggle({
      content: config.collapseToggleContent,
      id: "collapse-toggle-" + config.id,
      icon: "collapse",
      collapseId,
      collapse,
      startCollapsed: config.startCollapsed
    });
    const quickAddPropertyContainer = this.getQuickAddPropertySlot({
      id: "quick-add-property-slot-" + config.id
    });
    const quickAddPropertyControl = this.getInputControl({
      type: "text",
      id: "jedi-quick-add-property-input-" + config.id,
      title: config.addPropertyContent
    });
    const quickAddPropertyBtn = this.getAddPropertyButton({
      content: config.addPropertyContent,
      icon: "addProperty"
    });
    const quickAddPropertyToggle = this.getQuickAddPropertyToggle({
      content: config.addPropertyContent,
      icon: "addProperty",
      propertiesContainer: quickAddPropertyContainer
    });
    const fieldset = this.getFieldset();
    const { legend, left, infoContainer, legendText, right } = this.getLegend({
      content: config.title,
      id: config.id,
      titleHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(fieldset);
    container.appendChild(propertiesContainer);
    container.appendChild(quickAddPropertyContainer);
    if (config.addProperty) {
      quickAddPropertyContainer.appendChild(quickAddPropertyControl.container);
      quickAddPropertyContainer.appendChild(quickAddPropertyBtn);
    }
    if (config.editJsonData) {
      container.appendChild(jsonData.dialog);
    }
    fieldset.appendChild(legend);
    if (isObject$1(config.info)) {
      while (info.container.firstChild) {
        infoContainer.appendChild(info.container.firstChild);
      }
    }
    fieldset.appendChild(collapse);
    collapse.appendChild(body);
    if (config.description) {
      body.appendChild(description);
    }
    body.appendChild(messages);
    const switcherSlot = this.getSwitcherSlot();
    left.appendChild(switcherSlot);
    right.appendChild(actions);
    body.appendChild(childrenSlot);
    if (config.editJsonData) {
      actions.appendChild(jsonData.toggle);
    }
    if (config.addProperty && !config.readOnly) {
      actions.appendChild(quickAddPropertyToggle);
    }
    if (config.enablePropertiesToggle && !config.readOnly) {
      actions.appendChild(propertiesToggle);
      propertiesContainer.appendChild(ariaLive);
      propertiesContainer.appendChild(propertiesActivators);
    }
    if (config.enableCollapseToggle) {
      actions.appendChild(collapseToggle);
      this.makeHeaderClickable(legend, collapseToggle);
    }
    return {
      container,
      collapse,
      collapseToggle,
      description,
      body,
      actions,
      messages,
      childrenSlot,
      propertiesToggle,
      jsonData,
      propertiesContainer,
      quickAddPropertyContainer,
      quickAddPropertyControl,
      quickAddPropertyBtn,
      quickAddPropertyToggle,
      ariaLive,
      propertiesActivators,
      legend,
      legendText,
      infoContainer,
      right,
      switcherSlot
    };
  }
  /**
   * Flat variant of getObjectControl — same interface but no fieldset/legend/collapse/panel-body.
   * Children render directly in a plain container div.
   */
  getObjectControlFlat(config) {
    var _a;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const body = document.createElement("div");
    const ariaLive = this.getPropertiesAriaLive();
    const messages = this.getMessagesSlot();
    const childrenSlot = this.getChildrenSlot();
    if (config.isAccordion || config.isAccordionProperties) {
      childrenSlot.id = "accordion-" + config.id;
    }
    const propertiesActivators = this.getPropertiesActivators();
    const info = this.getInfo(config.info);
    const description = this.getDescription({ content: config.description });
    const jsonData = this.getJsonData({ id: "json-data-" + config.id, readOnly: config.readOnly, content: config.jsonDataContent });
    const propertiesContainer = this.getPropertiesSlot({ id: "properties-slot-" + config.id });
    const propertiesToggle = this.getPropertiesToggle({
      content: config.propertiesToggleContent,
      id: "properties-slot-toggle-" + config.id,
      icon: "properties",
      propertiesContainer
    });
    const quickAddPropertyContainer = this.getQuickAddPropertySlot({ id: "quick-add-property-slot-" + config.id });
    const quickAddPropertyControl = this.getInputControl({
      type: "text",
      id: "jedi-quick-add-property-input-" + config.id,
      title: config.addPropertyContent
    });
    const quickAddPropertyBtn = this.getAddPropertyButton({ content: config.addPropertyContent, icon: "addProperty" });
    const quickAddPropertyToggle = this.getQuickAddPropertyToggle({
      content: config.addPropertyContent,
      icon: "addProperty",
      propertiesContainer: quickAddPropertyContainer
    });
    const collapse = document.createElement("div");
    const collapseToggle = document.createElement("div");
    const infoContainer = document.createElement("div");
    const switcherSlot = this.getSwitcherSlot();
    const legend = document.createElement("div");
    legend.classList.add("jedi-editor-legend");
    legend.style.display = "flex";
    legend.style.justifyContent = "space-between";
    legend.style.alignItems = "center";
    const left = document.createElement("div");
    left.classList.add("jedi-editor-legend-left");
    const right = document.createElement("div");
    right.classList.add("jedi-editor-legend-right");
    right.style.display = "flex";
    right.style.alignItems = "center";
    legend.appendChild(left);
    legend.appendChild(right);
    const legendText = document.createElement("label");
    legendText.classList.add("jedi-title", "jedi-legend");
    legendText.textContent = config.title || "";
    if (config.titleHidden) {
      this.visuallyHidden(legendText);
    }
    left.appendChild(legendText);
    left.appendChild(switcherSlot);
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    if (config.editJsonData) {
      container.appendChild(jsonData.dialog);
    }
    const innerWrapper = document.createElement("div");
    innerWrapper.appendChild(legend);
    container.appendChild(innerWrapper);
    if (config.addProperty) {
      quickAddPropertyContainer.appendChild(quickAddPropertyControl.container);
      quickAddPropertyContainer.appendChild(quickAddPropertyBtn);
    }
    if (config.description) {
      body.appendChild(description);
    }
    body.appendChild(messages);
    right.appendChild(actions);
    body.appendChild(childrenSlot);
    innerWrapper.appendChild(body);
    innerWrapper.appendChild(propertiesContainer);
    innerWrapper.appendChild(quickAddPropertyContainer);
    if (config.editJsonData) {
      actions.appendChild(jsonData.toggle);
    }
    if (config.addProperty && !config.readOnly) {
      actions.appendChild(quickAddPropertyToggle);
    }
    if (config.enablePropertiesToggle && !config.readOnly) {
      actions.appendChild(propertiesToggle);
      propertiesContainer.appendChild(ariaLive);
      propertiesContainer.appendChild(propertiesActivators);
    }
    if (config.enableCollapseToggle) {
      actions.appendChild(collapseToggle);
    }
    return {
      container,
      collapse,
      collapseToggle,
      description,
      body,
      actions,
      messages,
      childrenSlot,
      propertiesToggle,
      jsonData,
      propertiesContainer,
      quickAddPropertyContainer,
      quickAddPropertyControl,
      quickAddPropertyBtn,
      quickAddPropertyToggle,
      ariaLive,
      propertiesActivators,
      legend,
      legendText,
      infoContainer,
      right,
      switcherSlot,
      innerWrapper
    };
  }
  // eslint-disable-next-line no-unused-vars
  initHorizontalObject(container) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalInputControl(control, labelCol, inputCol) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalTextareaControl(control, labelCol, inputCol) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalSelectControl(control, labelCol, inputCol) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalCheckboxControl(control, labelCol, inputCol) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalRadiosControl(control, labelCol, inputCol) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalCheckboxesControl(control, labelCol, inputCol) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalArrayControl(control, labelCol, inputCol, title) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalObjectControl(control, labelCol, inputCol, title) {
  }
  // eslint-disable-next-line no-unused-vars
  adaptForHorizontalMultipleControl(control, labelCol, inputCol, title) {
  }
  /**
   * Returns an accordion item wrapping a child editor.
   * Used by EditorObjectAccordionProperties to wrap each property.
   */
  getAccordionItem(config) {
    const container = document.createElement("div");
    container.classList.add("jedi-accordion-item");
    const header = document.createElement("div");
    header.classList.add("jedi-accordion-header");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.setAttribute("always-enabled", "");
    toggle.classList.add("jedi-accordion-toggle", "collapsed");
    const chevron = document.createElement("i");
    chevron.classList.add("jedi-accordion-chevron");
    if (this.icons && this.icons["collapse"]) {
      this.addIconClass(chevron, this.icons["collapse"]);
    } else {
      chevron.textContent = "▾";
    }
    chevron.style.display = "inline-block";
    chevron.style.transition = "transform 0.1s ease";
    chevron.style.marginRight = "0.5em";
    const titleSpan = document.createElement("span");
    titleSpan.style.marginRight = "0.5em";
    titleSpan.textContent = config.title;
    toggle.appendChild(chevron);
    toggle.appendChild(titleSpan);
    const collapse = document.createElement("div");
    collapse.classList.add("jedi-accordion-collapse");
    collapse.style.display = "none";
    const body = document.createElement("div");
    body.classList.add("jedi-accordion-body");
    const syncState = () => {
      const collapsed = toggle.classList.contains("collapsed");
      chevron.style.transform = collapsed ? "rotate(0deg)" : "rotate(-180deg)";
    };
    syncState();
    if (this.useToggleEvents) {
      toggle.addEventListener("click", () => {
        if (collapse.style.display === "none") {
          collapse.style.display = "block";
        } else {
          collapse.style.display = "none";
        }
        toggle.classList.toggle("collapsed");
      });
    }
    new MutationObserver(syncState).observe(toggle, { attributes: true, attributeFilter: ["class"] });
    header.appendChild(toggle);
    collapse.appendChild(body);
    container.appendChild(header);
    container.appendChild(collapse);
    return { container, header, toggle, collapse, body };
  }
  /**
   * Array control is a card containing multiple editors.
   * Items can bve added, deleted or moved up or down.
   */
  getArrayControl(config) {
    var _a;
    const collapseId = "collapse-" + config.id;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const body = this.getCardBody();
    const messages = this.getMessagesSlot();
    const childrenSlot = this.getChildrenSlot();
    const btnGroup = this.getBtnGroup();
    const addBtn = this.getArrayBtnAdd({
      content: config.arrayAddContent
    });
    const footerAddBtn = this.getArrayBtnAdd({
      content: config.arrayFooterAddContent
    });
    const deleteAllBtn = config.arrayDeleteAll === true ? this.getArrayBtnDeleteAll({ content: config.arrayDeleteAllContent }) : null;
    const footerDeleteAllBtn = config.arrayFooterDeleteAll === true ? this.getArrayBtnDeleteAll({ content: config.arrayFooterDeleteAllContent }) : null;
    const footerBtnGroup = this.getBtnGroup();
    const footer = this.getArrayFooter();
    const fieldset = this.getFieldset();
    const info = this.getInfo(config.info);
    const { legend, left, legendText, infoContainer, right } = this.getLegend({
      content: config.title,
      id: config.id,
      titleHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const description = this.getDescription({
      content: config.description
    });
    const jsonData = this.getJsonData({
      id: "json-data-" + config.id,
      readOnly: config.readOnly,
      content: config.jsonDataContent
    });
    const collapse = this.getCollapse({
      id: collapseId,
      startCollapsed: config.startCollapsed
    });
    const collapseToggle = this.getCollapseToggle({
      content: config.collapseToggleContent,
      id: "collapse-toggle-" + config.id,
      icon: "collapse",
      collapseId,
      collapse,
      startCollapsed: config.startCollapsed
    });
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(fieldset);
    if (config.editJsonData) {
      container.appendChild(jsonData.dialog);
    }
    fieldset.appendChild(legend);
    if (isObject$1(config.info)) {
      while (info.container.firstChild) {
        infoContainer.appendChild(info.container.firstChild);
      }
    }
    fieldset.appendChild(collapse);
    collapse.appendChild(body);
    if (config.description) {
      body.appendChild(description);
    }
    body.appendChild(messages);
    const switcherSlot = this.getSwitcherSlot();
    left.appendChild(switcherSlot);
    right.appendChild(actions);
    actions.appendChild(btnGroup);
    if (config.editJsonData) {
      btnGroup.appendChild(jsonData.toggle);
    }
    if (deleteAllBtn && !config.readOnly) {
      btnGroup.appendChild(deleteAllBtn);
    }
    if (isSet(config.arrayAdd) && config.arrayAdd === true && !config.readOnly) {
      btnGroup.appendChild(addBtn);
    }
    body.appendChild(childrenSlot);
    if (config.enableCollapseToggle) {
      actions.appendChild(collapseToggle);
      this.makeHeaderClickable(legend, collapseToggle);
    }
    const showFooter = (config.arrayFooterAdd === true || config.arrayFooterDeleteAll === true) && config.readOnly === false;
    if (showFooter) {
      if (footerDeleteAllBtn) {
        footerBtnGroup.appendChild(footerDeleteAllBtn);
      }
      if (config.arrayFooterAdd === true) {
        footerBtnGroup.appendChild(footerAddBtn);
      }
      if (config.arrayFooterButtonsPosition === "right") {
        footerBtnGroup.style.marginLeft = "auto";
      }
      footer.appendChild(footerBtnGroup);
      collapse.appendChild(footer);
    }
    return {
      container,
      collapseToggle,
      collapse,
      body,
      actions,
      messages,
      childrenSlot,
      btnGroup,
      addBtn,
      jsonData,
      legend,
      legendText,
      infoContainer,
      switcherSlot,
      footerAddBtn,
      deleteAllBtn,
      footerDeleteAllBtn
    };
  }
  /**
   * Flat variant of getArrayControl — same interface but no fieldset/legend/collapse/card-body.
   */
  getArrayControlFlat(config) {
    var _a;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const body = document.createElement("div");
    const messages = this.getMessagesSlot();
    const childrenSlot = this.getChildrenSlot();
    const btnGroup = this.getBtnGroup();
    const addBtn = this.getArrayBtnAdd({ content: config.arrayAddContent });
    const footerAddBtn = this.getArrayBtnAdd({ content: config.arrayFooterAddContent });
    const deleteAllBtn = config.arrayDeleteAll === true ? this.getArrayBtnDeleteAll({ content: config.arrayDeleteAllContent }) : null;
    const footerDeleteAllBtn = config.arrayFooterDeleteAll === true ? this.getArrayBtnDeleteAll({ content: config.arrayFooterDeleteAllContent }) : null;
    const footerBtnGroup = this.getBtnGroup();
    const footer = this.getArrayFooter();
    const info = this.getInfo(config.info);
    const description = this.getDescription({ content: config.description });
    const jsonData = this.getJsonData({
      id: "json-data-" + config.id,
      readOnly: config.readOnly,
      content: config.jsonDataContent
    });
    const switcherSlot = this.getSwitcherSlot();
    const collapse = document.createElement("div");
    const collapseToggle = document.createElement("div");
    const infoContainer = document.createElement("div");
    const legend = document.createElement("div");
    legend.classList.add("jedi-editor-legend");
    legend.style.display = "flex";
    legend.style.justifyContent = "space-between";
    legend.style.alignItems = "center";
    const left = document.createElement("div");
    left.classList.add("jedi-editor-legend-left");
    const right = document.createElement("div");
    right.classList.add("jedi-editor-legend-right");
    right.style.display = "flex";
    right.style.alignItems = "center";
    legend.appendChild(left);
    legend.appendChild(right);
    const legendText = document.createElement("label");
    legendText.classList.add("jedi-title", "jedi-legend");
    legendText.textContent = config.title || "";
    if (config.titleHidden) {
      this.visuallyHidden(legendText);
    }
    left.appendChild(legendText);
    left.appendChild(switcherSlot);
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    if (config.editJsonData) {
      container.appendChild(jsonData.dialog);
    }
    if (isObject$1(config.info)) {
      while (info.container.firstChild) {
        infoContainer.appendChild(info.container.firstChild);
      }
    }
    const innerWrapper = document.createElement("div");
    innerWrapper.appendChild(legend);
    innerWrapper.appendChild(body);
    container.appendChild(innerWrapper);
    if (config.description) {
      body.appendChild(description);
    }
    body.appendChild(messages);
    right.appendChild(actions);
    actions.appendChild(btnGroup);
    if (config.editJsonData) {
      btnGroup.appendChild(jsonData.toggle);
    }
    if (deleteAllBtn && !config.readOnly) {
      btnGroup.appendChild(deleteAllBtn);
    }
    if (isSet(config.arrayAdd) && config.arrayAdd === true && !config.readOnly) {
      btnGroup.appendChild(addBtn);
    }
    body.appendChild(childrenSlot);
    const showFooter = (config.arrayFooterAdd === true || config.arrayFooterDeleteAll === true) && config.readOnly === false;
    if (showFooter) {
      if (footerDeleteAllBtn) {
        footerBtnGroup.appendChild(footerDeleteAllBtn);
      }
      if (config.arrayFooterAdd === true) {
        footerBtnGroup.appendChild(footerAddBtn);
      }
      if (config.arrayFooterButtonsPosition === "right") {
        footerBtnGroup.style.marginLeft = "auto";
      }
      footer.appendChild(footerBtnGroup);
      innerWrapper.appendChild(footer);
    }
    return {
      container,
      collapseToggle,
      collapse,
      body,
      actions,
      messages,
      childrenSlot,
      btnGroup,
      addBtn,
      jsonData,
      legend,
      legendText,
      infoContainer,
      switcherSlot,
      footerAddBtn,
      deleteAllBtn,
      footerDeleteAllBtn,
      innerWrapper
    };
  }
  getArrayItem(config = {}) {
    const container = document.createElement("div");
    const body = document.createElement("div");
    const actions = this.getActionsSlot();
    const arrayActions = this.getArrayActionsSlot();
    actions.style.textAlign = "right";
    container.classList.add("jedi-array-item");
    body.classList.add("jedi-array-item-body");
    if (isSet(config.index)) {
      container.setAttribute("jedi-array-item-index", config.index);
    }
    actions.appendChild(arrayActions);
    container.appendChild(actions);
    container.appendChild(body);
    return {
      container,
      actions,
      arrayActions,
      body
    };
  }
  /**
   * Multiple control is a card containing multiple editors options that can be
   * selected with a switcher control. Only one editor can be active/visible
   * at a time
   */
  getMultipleControl(config = {}) {
    const container = document.createElement("div");
    const header = document.createElement("div");
    const body = document.createElement("div");
    const messages = this.getMessagesSlot();
    const childrenSlot = this.getChildrenSlot();
    const randomId = generateRandomID(5);
    const knownSwitchers = ["select", "radios", "radios-inline", "modal", "select-inline"];
    const switcherType = knownSwitchers.includes(config.switcher) ? config.switcher : "select";
    let switcher;
    if (switcherType === "select") {
      switcher = this.getSwitcherSelect({
        values: config.switcherOptionValues,
        titles: config.switcherOptionsLabels,
        title: config.id + "-switcher",
        id: config.id + "-switcher-" + randomId,
        label: config.id + "-switcher-" + randomId,
        titleHidden: true,
        readOnly: config.readOnly,
        noSpacing: true
      });
    }
    if (switcherType === "radios" || switcherType === "radios-inline") {
      switcher = this.getSwitcherRadios({
        values: config.switcherOptionValues,
        titles: config.switcherOptionsLabels,
        title: config.id + "-switcher",
        id: config.id + "-switcher-" + randomId,
        label: config.id + "-switcher-" + randomId,
        titleHidden: true,
        readOnly: config.readOnly,
        inline: switcherType === "radios-inline",
        noSpacing: true
      });
    }
    if (switcherType === "modal") {
      switcher = this.getSwitcherModal({
        values: config.switcherOptionValues,
        titles: config.switcherOptionsLabels,
        id: config.id + "-switcher-" + randomId,
        readOnly: config.readOnly
      });
    }
    if (switcherType === "select-inline") {
      switcher = this.getSwitcherSelectInline({
        values: config.switcherOptionValues,
        titles: config.switcherOptionsLabels,
        id: config.id + "-switcher-" + randomId,
        readOnly: config.readOnly
      });
    }
    switcher.container.classList.add("jedi-switcher");
    container.appendChild(header);
    container.appendChild(body);
    header.appendChild(switcher.container);
    body.appendChild(messages);
    body.appendChild(childrenSlot);
    return {
      container,
      header,
      body,
      messages,
      childrenSlot,
      switcher
    };
  }
  adaptForTableMultipleControl(control, td) {
  }
  getIfThenElseControl(config) {
    const container = document.createElement("div");
    const card = this.getCard();
    const actions = this.getActionsSlot();
    const body = this.getCardBody();
    const messages = this.getMessagesSlot();
    const childrenSlot = this.getChildrenSlot();
    const header = this.getCardHeader({
      content: config.title,
      titleHidden: config.titleHidden
    });
    const description = this.getDescription({
      content: config.description
    });
    body.appendChild(description);
    container.appendChild(messages);
    container.appendChild(childrenSlot);
    return {
      container,
      card,
      header,
      body,
      actions,
      messages,
      childrenSlot
    };
  }
  /**
   * Control for NullEditor
   */
  getNullControl(config) {
    var _a;
    const descriptionId = config.id + "-description";
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const messages = this.getMessagesSlot();
    const br = document.createElement("br");
    const info = this.getInfo(config.info);
    const { label, labelText } = this.getFakeLabel({
      for: config.id,
      content: config.title,
      visuallyHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    const switcherSlot = this.getSwitcherSlot();
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(label);
    if (isObject$1(config.info)) {
      container.appendChild(info.container);
    }
    container.appendChild(switcherSlot);
    container.appendChild(br);
    container.appendChild(description);
    container.appendChild(messages);
    container.appendChild(actions);
    return { container, label, info, labelText, description, messages, actions, switcherSlot };
  }
  /**
   * A Textarea
   */
  getTextareaControl(config) {
    var _a;
    const descriptionId = config.id + "-description";
    const messagesId = config.id + "-messages";
    const describedBy = messagesId + " " + descriptionId;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const input = document.createElement("textarea");
    const info = this.getInfo(config.info);
    const { label, labelText } = this.getLabel({
      for: config.id,
      text: config.title,
      visuallyHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    const switcherSlot = this.getSwitcherSlot();
    input.setAttribute("aria-describedby", describedBy);
    input.setAttribute("id", config.id);
    input.setAttribute("name", config.id);
    input.style.width = "100%";
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(label);
    if (isObject$1(config.info)) {
      container.appendChild(info.container);
    }
    container.appendChild(switcherSlot);
    container.appendChild(input);
    container.appendChild(description);
    container.appendChild(messages);
    container.appendChild(actions);
    return { container, input, label, info, labelText, description, messages, actions, switcherSlot };
  }
  adaptForTableTextareaControl(control) {
    this.visuallyHidden(control.label);
    this.visuallyHidden(control.description);
    control.input.setAttribute("rows", "1");
  }
  /**
   * An Input control
   */
  getInputControl(config) {
    var _a;
    const messagesId = config.id + "-messages";
    const descriptionId = config.id + "-description";
    const describedBy = messagesId + " " + descriptionId;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const input = document.createElement("input");
    const info = this.getInfo(config.info);
    const { label, labelText } = this.getLabel({
      for: config.id,
      text: config.title,
      visuallyHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    const switcherSlot = this.getSwitcherSlot();
    input.setAttribute("aria-describedby", describedBy);
    input.setAttribute("type", config.type);
    input.setAttribute("id", config.id);
    input.setAttribute("name", config.id);
    input.style.width = "100%";
    container.appendChild(label);
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    if (isObject$1(config.info)) {
      container.appendChild(info.container);
    }
    container.appendChild(switcherSlot);
    container.appendChild(input);
    container.appendChild(description);
    container.appendChild(messages);
    container.appendChild(actions);
    return { container, input, label, info, labelText, description, messages, actions, switcherSlot };
  }
  getInputRangeControl(config) {
    const control = this.getInputControl(config);
    const output = document.createElement("output");
    output.className = "range-output";
    output.style.marginLeft = "10px";
    output.style.fontWeight = "bold";
    control.input.parentNode.insertBefore(output, control.input.nextSibling);
    return { ...control, output };
  }
  adaptForTableInputControl(control) {
    this.visuallyHidden(control.label);
    this.visuallyHidden(control.description);
  }
  /**
   * A radio group control
   */
  getRadiosControl(config) {
    var _a;
    const messagesId = config.id + "-messages";
    const descriptionId = config.id + "-description";
    const container = document.createElement("div");
    const fieldset = this.getRadioFieldset();
    const info = this.getInfo(config.info);
    const { legend, legendText } = this.getRadioLegend({
      content: config.title,
      id: config.id,
      for: config.id,
      titleIconClass: config.titleIconClass
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    if (config.titleHidden) {
      this.visuallyHidden(legend);
    }
    const radioControls = [];
    const radios = [];
    const labels = [];
    const labelTexts = [];
    config.values.forEach((value, index2) => {
      const describedBy = messagesId + " " + descriptionId;
      const radioControl = document.createElement("div");
      const radio = document.createElement("input");
      const label = document.createElement("label");
      const labelText = document.createElement("span");
      radio.setAttribute("type", "radio");
      radio.setAttribute("id", config.id + "-" + index2);
      radio.setAttribute("name", config.id);
      radio.setAttribute("value", value);
      radio.setAttribute("aria-describedby", describedBy);
      label.setAttribute("for", config.id + "-" + index2);
      label.classList.add("jedi-title");
      label.classList.add("jedi-label");
      labelTexts.push(labelText);
      if (isSet(config.titles) && isSet(config.titles[index2])) {
        labelText.textContent = config.titles[index2] ?? value;
      }
      radioControls.push(radioControl);
      radios.push(radio);
      labels.push(label);
    });
    const switcherSlot = this.getSwitcherSlot();
    container.appendChild(fieldset);
    fieldset.appendChild(legend);
    legend.appendChild(switcherSlot);
    if (isObject$1(config.info)) {
      legendText.after(info.container);
    }
    radioControls.forEach((radioControl, index2) => {
      fieldset.appendChild(radioControls[index2]);
      radioControl.appendChild(radios[index2]);
      radioControl.appendChild(labels[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    fieldset.appendChild(description);
    fieldset.appendChild(messages);
    return {
      container,
      fieldset,
      legend,
      legendText,
      info,
      radios,
      labels,
      labelTexts,
      radioControls,
      description,
      messages,
      switcherSlot
    };
  }
  adaptForTableRadiosControl(control) {
    this.visuallyHidden(control.legend);
    this.visuallyHidden(control.description);
  }
  /**
   * A checkbox control
   */
  getCheckboxControl(config) {
    var _a;
    const descriptionId = config.id + "-description";
    const messagesId = config.id + "-messages";
    const describedBy = messagesId + " " + descriptionId;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const formGroup = document.createElement("span");
    const input = document.createElement("input");
    const info = this.getInfo(config.info);
    const { label, labelText } = this.getLabel({
      for: config.id,
      text: config.title,
      visuallyHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    input.setAttribute("type", "checkbox");
    input.setAttribute("id", config.id);
    input.setAttribute("name", config.id);
    input.setAttribute("aria-describedby", describedBy);
    const switcherSlot = this.getSwitcherSlot();
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(formGroup);
    container.appendChild(actions);
    formGroup.appendChild(input);
    formGroup.appendChild(label);
    if (isObject$1(config.info)) {
      formGroup.appendChild(info.container);
    }
    formGroup.appendChild(switcherSlot);
    formGroup.appendChild(description);
    formGroup.appendChild(messages);
    return { container, formGroup, input, label, info, labelText, description, messages, actions, switcherSlot };
  }
  adaptForTableCheckboxControl(control, td) {
    this.visuallyHidden(control.label);
    this.visuallyHidden(control.description);
  }
  getCheckboxesControl(config) {
    var _a;
    const messagesId = config.id + "-messages";
    const descriptionId = config.id + "-description";
    const container = document.createElement("div");
    const fieldset = this.getRadioFieldset();
    const info = this.getInfo(config.info);
    const { legend, legendText } = this.getRadioLegend({
      content: config.title,
      id: config.id,
      for: config.id,
      titleIconClass: config.titleIconClass
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    if (config.titleHidden) {
      this.visuallyHidden(legend);
    }
    const checkboxControls = [];
    const checkboxes = [];
    const labels = [];
    const labelTexts = [];
    config.values.forEach((value, index2) => {
      const describedBy = messagesId + " " + descriptionId;
      const checkboxId = config.id + "-" + index2;
      const checkboxControl = document.createElement("div");
      const checkbox = document.createElement("input");
      const label = document.createElement("label");
      const labelText = document.createElement("span");
      checkbox.setAttribute("type", "checkbox");
      checkbox.setAttribute("id", checkboxId);
      checkbox.setAttribute("name", config.id);
      checkbox.setAttribute("value", value);
      checkbox.setAttribute("aria-describedby", describedBy);
      label.setAttribute("for", checkboxId);
      if (config.titles && config.titles[index2]) {
        labelText.textContent = config.titles[index2];
      }
      checkboxControls.push(checkboxControl);
      checkboxes.push(checkbox);
      labelTexts.push(labelText);
      labels.push(label);
    });
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    const switcherSlot = this.getSwitcherSlot();
    container.appendChild(fieldset);
    fieldset.appendChild(legend);
    legend.appendChild(switcherSlot);
    if (isObject$1(config.info)) {
      legendText.after(info.container);
    }
    checkboxControls.forEach((checkboxControl, index2) => {
      fieldset.appendChild(checkboxControls[index2]);
      checkboxControl.appendChild(checkboxes[index2]);
      checkboxControl.appendChild(labels[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    fieldset.appendChild(description);
    fieldset.appendChild(messages);
    return {
      container,
      fieldset,
      legend,
      legendText,
      checkboxes,
      labels,
      labelTexts,
      checkboxControls,
      description,
      messages,
      switcherSlot
    };
  }
  adaptForTableCheckboxesControl(control, td) {
    this.visuallyHidden(control.legend);
    this.visuallyHidden(control.description);
  }
  /**
   * A select control
   */
  getSelectControl(config) {
    var _a;
    const descriptionId = config.id + "-description";
    const messagesId = config.id + "-messages";
    const describedBy = messagesId + " " + descriptionId;
    const container = document.createElement("div");
    const actions = this.getActionsSlot();
    const input = document.createElement("select");
    const info = this.getInfo(config.info);
    const { label, labelText } = this.getLabel({
      for: config.id,
      text: config.title,
      visuallyHidden: config.titleHidden,
      titleIconClass: config.titleIconClass
    });
    const messages = this.getMessagesSlot({
      id: messagesId
    });
    const description = this.getDescription({
      content: config.description,
      id: descriptionId
    });
    input.setAttribute("id", config.id);
    input.setAttribute("name", config.id);
    input.setAttribute("aria-describedby", describedBy);
    config.values.forEach((value, index2) => {
      const option = document.createElement("option");
      option.setAttribute("value", value);
      if (config.titles && config.titles[index2]) {
        option.textContent = config.titles[index2];
      }
      input.appendChild(option);
    });
    const switcherSlot = this.getSwitcherSlot();
    if (((_a = config == null ? void 0 : config.info) == null ? void 0 : _a.variant) === "modal") {
      this.infoAsModal(info, config.id, config.info);
    }
    container.appendChild(label);
    if (isObject$1(config.info)) {
      container.appendChild(info.container);
    }
    container.appendChild(switcherSlot);
    container.appendChild(input);
    container.appendChild(description);
    container.appendChild(messages);
    container.appendChild(actions);
    return { container, input, label, info, labelText, description, messages, actions, switcherSlot };
  }
  adaptForTableSelectControl(control) {
    this.visuallyHidden(control.label);
    this.visuallyHidden(control.description);
  }
  /**
   * Control to switch between multiple editors options
   */
  getSwitcherSelect(config) {
    return this.getSelectControl(config);
  }
  /**
   * Control to switch between multiple editors options
   */
  getSwitcherRadios(config) {
    return this.getRadiosControl(config);
  }
  /**
   * Compact badge-button trigger that opens a modal to switch between multiple editors options
   */
  getSwitcherModal(config) {
    const container = document.createElement("span");
    const trigger = document.createElement("span");
    const dialog = this.getDialog();
    const dialogBody = document.createElement("div");
    const optionButtons = [];
    const triggerText = document.createElement("span");
    const triggerIcon = document.createElement("i");
    container.classList.add("jedi-switcher-modal");
    trigger.classList.add("jedi-switcher-modal-trigger");
    trigger.setAttribute("role", "button");
    trigger.setAttribute("tabindex", "0");
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-label", "Switch type");
    trigger.appendChild(triggerText);
    if (this.icons && this.icons.switcher) {
      this.addIconClass(triggerIcon, this.icons.switcher);
      trigger.appendChild(document.createTextNode(" "));
      trigger.appendChild(triggerIcon);
    }
    dialogBody.classList.add("jedi-modal-content");
    config.values.forEach((value, index2) => {
      const btn = document.createElement("button");
      btn.setAttribute("type", "button");
      btn.setAttribute("aria-label", `Select: ${config.titles[index2]}`);
      btn.textContent = config.titles[index2];
      btn.dataset.switcherValue = value;
      btn.classList.add("jedi-switcher-option-btn");
      optionButtons.push(btn);
      dialogBody.appendChild(btn);
    });
    trigger.addEventListener("click", () => {
      dialog.showModal();
    });
    trigger.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        dialog.showModal();
      }
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });
    container.appendChild(trigger);
    container.appendChild(dialog);
    dialog.appendChild(dialogBody);
    return { container, trigger, triggerText, dialog, dialogBody, optionButtons };
  }
  setSwitcherOptionActive(btn, active) {
    btn.classList.toggle("jedi-switcher-option-active", active);
  }
  /**
   * Compact inline <select> to switch between multiple editors options (no dialog)
   */
  getSwitcherSelectInline(config) {
    const container = document.createElement("span");
    const input = document.createElement("select");
    container.classList.add("jedi-switcher-select-inline");
    container.style.display = "inline-block";
    input.classList.add("jedi-switcher-select-inline-input");
    input.style.width = "auto";
    input.setAttribute("aria-label", "Switch type");
    if (config.readOnly) {
      input.setAttribute("disabled", "");
    }
    config.values.forEach((value, index2) => {
      const option = document.createElement("option");
      option.setAttribute("value", value);
      if (config.titles && config.titles[index2]) {
        option.textContent = config.titles[index2];
      }
      input.appendChild(option);
    });
    container.appendChild(input);
    return { container, input };
  }
  /**
   * Another type of error message container used for more complex editors like
   * object, array and multiple editors
   */
  getAlert(config) {
    return this.getErrorFeedback(config);
  }
  /**
   * Error messages
   * @public
   */
  getErrorFeedback(config) {
    const html = document.createElement("div");
    const invalidFeedbackText = document.createElement("small");
    const invalidFeedbackIcon = document.createElement("span");
    invalidFeedbackText.textContent = config.message;
    invalidFeedbackIcon.textContent = "⚠ ";
    invalidFeedbackIcon.setAttribute("aria-hidden", "true");
    html.classList.add("jedi-error-message");
    html.appendChild(invalidFeedbackIcon);
    html.appendChild(invalidFeedbackText);
    return html;
  }
  /**
   * Error messages
   * @public
   */
  getWarningFeedback(config) {
    const html = document.createElement("div");
    const invalidFeedbackText = document.createElement("small");
    const invalidFeedbackIcon = document.createElement("span");
    invalidFeedbackText.textContent = config.message;
    invalidFeedbackIcon.textContent = "⚠ ";
    invalidFeedbackIcon.classList.add("jedi-warning-message");
    invalidFeedbackIcon.setAttribute("aria-hidden", "true");
    html.classList.add("jedi-warning-message");
    html.appendChild(invalidFeedbackIcon);
    html.appendChild(invalidFeedbackText);
    return html;
  }
  /**
   * Container for columns
   */
  getRow() {
    const row = document.createElement("div");
    row.classList.add("jedi-row");
    return row;
  }
  /**
   * A column to contain content to a specific width
   */
  getCol(xs, sm, md, lg, offsetMd) {
    const col = document.createElement("div");
    col.classList.add("jedi-col");
    col.classList.add("jedi-col-xs-" + xs);
    col.classList.add("jedi-col-sm-" + sm);
    col.classList.add("jedi-col-md-" + md);
    col.classList.add("jedi-col-lg-" + lg);
    if (offsetMd) {
      col.classList.add("jedi-col-md-offset-" + offsetMd);
    }
    return col;
  }
  /**
   * Row + two columns for nav-style editors (object-nav, array-nav,
   * object-categories). Horizontal keeps the fixed full-width split (the
   * zero-width content col intentionally forces it onto a new flex line
   * below the full-width tab list) built on the regular getRow()/getCol()
   * grid. Vertical uses a plain (non-grid) flex row instead: Bootstrap's
   * `.row > *` rule forces `width: 100%` on grid columns, which would
   * fight flex-basis:auto's content-based sizing, so the shrink-to-fit nav
   * column can't share that grid. It hugs its widest pill on wider
   * containers (constrained by widthOptions.minWidth/maxWidth) and stacks
   * full-width below the container-query breakpoint in ensureNavStyles().
   */
  getNavRow(variant, widthOptions = {}) {
    if (variant === "horizontal") {
      const row2 = this.getRow();
      const tabListCol2 = this.getCol(12, 12, 12, 12);
      const tabContentCol2 = this.getCol(12, 12, 0, 0);
      return { row: row2, tabListCol: tabListCol2, tabContentCol: tabContentCol2 };
    }
    this.ensureNavStyles();
    const row = document.createElement("div");
    row.classList.add("jedi-nav-row");
    const tabListCol = document.createElement("div");
    tabListCol.classList.add("jedi-col");
    tabListCol.classList.add("jedi-nav-list-col");
    tabListCol.style.setProperty("--jedi-nav-max-width", widthOptions.maxWidth ?? "40%");
    if (widthOptions.minWidth) tabListCol.style.setProperty("--jedi-nav-min-width", widthOptions.minWidth);
    const tabContentCol = document.createElement("div");
    tabContentCol.classList.add("jedi-col");
    tabContentCol.classList.add("jedi-nav-content-col");
    return { row, tabListCol, tabContentCol };
  }
  /**
   * Mobile-first: the nav row stacks at 100% width by default; a container
   * query (not a viewport media query) switches to shrink-to-fit once the
   * row itself has >= 576px to work with, so a narrow embed (a modal, a
   * sidebar) gets the same treatment as a narrow viewport regardless of
   * how wide the page around it is. Injected once, same pattern as
   * bootstrap5.js's jedi-accordion-button-style, since inline styles can't
   * express @container.
   */
  ensureNavStyles() {
    if (document.getElementById("jedi-nav-styles")) return;
    const style = document.createElement("style");
    style.id = "jedi-nav-styles";
    style.textContent = `
      .jedi-nav-row { display: flex; flex-wrap: wrap; gap: 1rem; container-type: inline-size; }
      .jedi-nav-list-col { flex: 1 1 100%; width: 100%; max-width: 100%; }
      .jedi-nav-content-col { flex: 1 1 100%; width: 100%; min-width: 0; }
      @container (min-width: 576px) {
        .jedi-nav-list-col { flex: 0 1 auto; width: auto; max-width: var(--jedi-nav-max-width, 40%); min-width: var(--jedi-nav-min-width, auto); }
        .jedi-nav-content-col { flex: 1 1 0%; width: auto; }
      }
    `;
    document.head.appendChild(style);
  }
  /**
   * Clearfix fixes layout issues in some libraries like bootstrap 3
   */
  getClearfix() {
    const clearfix = document.createElement("div");
    clearfix.classList.add("clearfix");
    return clearfix;
  }
  /**
   * Tab list is a list of links that triggers tabs visibility ne at the time
   */
  getTabList() {
    const tabList = document.createElement("ul");
    tabList.classList.add("jedi-nav-list");
    return tabList;
  }
  styleLegendWarning(span) {
  }
  /**
   * A Tab is a wrapper for content
   */
  getTab(config) {
    const list = document.createElement("li");
    const link = document.createElement("a");
    const arrayActions = document.createElement("span");
    const text = document.createElement("span");
    link.classList.add("jedi-nav-link");
    link.setAttribute("href", "#tab-pane-" + config.id);
    text.classList.add("jedi-nav-text");
    text.textContent = config.title;
    if (config.hasErrors) {
      const warning = document.createElement("span");
      warning.classList.add("jedi-nav-warning");
      warning.textContent = "⚠ ";
      text.insertBefore(warning, text.firstChild);
      if (config.navWarningMessage) {
        list.setAttribute("title", config.navWarningMessage);
      }
    }
    link.appendChild(arrayActions);
    link.appendChild(text);
    list.appendChild(link);
    return { list, link, arrayActions, text };
  }
  /**
   * Wrapper for tabs
   */
  getTabContent() {
    const tabContent = document.createElement("div");
    tabContent.classList.add("tab-content");
    return tabContent;
  }
  /**
   * A simple table layout
   */
  getTable() {
    const container = document.createElement("div");
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
    return { container, table, thead, tbody };
  }
  /**
   * Returns a <td> element
   */
  getTableDefinition(config = {}) {
    const td = document.createElement("td");
    if (config.isButtonColumn) {
      td.style.width = "1%";
    }
    td.style.whiteSpace = "nowrap";
    return td;
  }
  /**
   * Returns a <th> element
   */
  getTableHeader(config = {}) {
    const th = document.createElement("th");
    th.style.paddingLeft = "12px";
    th.style.paddingRight = "12px";
    th.style.textWrap = "nowrap";
    th.style.verticalAlign = "bottom";
    if (config.minWidth) {
      th.style.minWidth = config.minWidth;
    }
    return th;
  }
  /**
   * Set tab attributes to make it toggleable
   */
  setTabPaneAttributes(element, active, id) {
    element.setAttribute("id", "tab-pane-" + id);
    element.classList.add("jedi-tab-pane");
  }
  /**
   * Makes an element visually hidden
   */
  visuallyHidden(element) {
    element.style.position = "absolute";
    element.style.width = "1px";
    element.style.height = "1px";
    element.style.padding = "0";
    element.style.margin = "-1px";
    element.style.overflow = "hidden";
    element.style.clip = "rect(0,0,0,0)";
    element.style.border = "0";
  }
  /**
   * Reveals a visually hidden element
   */
  visuallyVisible(element) {
    element.removeAttribute("style");
  }
  /**
   * Makes an element physically hidden
   */
  physicallyHidden(element) {
    element.style.display = "none";
  }
}
class ThemeBootstrap3 extends Theme {
  init() {
    this.useToggleEvents = false;
  }
  getAddPropertyButton(config) {
    const btn = super.getAddPropertyButton(config);
    btn.classList.add("btn-primary");
    btn.classList.add("btn-block");
    return btn;
  }
  getCollapseToggle(config) {
    const toggle = super.getCollapseToggle(config);
    toggle.setAttribute("href", "#" + config.collapseId);
    toggle.setAttribute("data-toggle", "collapse");
    toggle.setAttribute("always-enabled", "");
    return toggle;
  }
  getCollapse(config) {
    const collapse = super.getCollapse(config);
    collapse.classList.add("collapse");
    if (!config.startCollapsed) {
      collapse.classList.add("in");
    }
    return collapse;
  }
  getObjectControl(config) {
    const control = super.getObjectControl(config);
    if (config.isAccordion) {
      const { childrenSlot } = control;
      childrenSlot.classList.add("panel-group");
      const accordionId = childrenSlot.id;
      const originalAppendChild = childrenSlot.appendChild.bind(childrenSlot);
      childrenSlot.appendChild = (child) => {
        const collapse = child.querySelector(".collapse");
        if (collapse) {
          collapse.classList.remove("in");
          collapse.classList.add("panel-collapse");
        }
        const collapseToggle = child.querySelector(".jedi-collapse-toggle");
        if (collapseToggle) {
          collapseToggle.setAttribute("data-parent", "#" + accordionId);
        }
        return originalAppendChild(child);
      };
    }
    if (config.isAccordionProperties) {
      control.childrenSlot.classList.add("panel-group");
    }
    return control;
  }
  initHorizontalObject(container) {
    container.classList.add("form-horizontal");
  }
  _adaptHorizontalControl(control, labelCol, inputCol) {
    if (!control.label || control.label.classList.contains("control-label")) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("form-group");
    control.label.classList.add("control-label", `col-sm-${lc}`);
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    Array.from(control.container.children).filter((el) => el !== control.label).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalInputControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalTextareaControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalSelectControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalCheckboxControl(control, labelCol, inputCol) {
    if (control.formGroup.parentElement !== control.container) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("form-group");
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`, `col-sm-offset-${lc}`);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalRadiosControl(control, labelCol, inputCol) {
    if (control.legend.parentElement !== control.fieldset) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("form-group");
    control.legend.classList.add("control-label", `col-sm-${lc}`);
    control.container.insertBefore(control.legend, control.fieldset);
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    control.fieldset.replaceWith(wrapper);
    wrapper.appendChild(control.fieldset);
    control.fieldset.classList.remove("panel", "panel-default");
  }
  adaptForHorizontalCheckboxesControl(control, labelCol, inputCol) {
    this.adaptForHorizontalRadiosControl(control, labelCol, inputCol);
  }
  _adaptHorizontalComplexControl(control, labelCol, inputCol, title) {
    if (control.container.classList.contains("jedi-horizontal")) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    const fakeLabel = document.createElement("label");
    fakeLabel.classList.add("control-label", `col-sm-${lc}`);
    fakeLabel.textContent = title || "";
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.classList.add("form-group", "jedi-horizontal");
    control.container.appendChild(fakeLabel);
    control.container.appendChild(wrapper);
    if (control.legendText) {
      control.legendText.style.display = "none";
    }
  }
  adaptForHorizontalArrayControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalObjectControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalMultipleControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  getAccordionItem(config) {
    const collapseId = config.id + "-acc-collapse";
    const container = document.createElement("div");
    container.classList.add("panel", "panel-default");
    const header = document.createElement("div");
    header.classList.add("panel-heading", "collapsed");
    header.setAttribute("data-toggle", "collapse");
    header.setAttribute("data-parent", "#" + config.accordionId);
    header.setAttribute("href", "#" + collapseId);
    header.style.cursor = "pointer";
    const title = document.createElement("h4");
    title.classList.add("panel-title");
    const toggle = document.createElement("a");
    const chevron = document.createElement("i");
    chevron.classList.add("jedi-accordion-chevron");
    if (this.icons && this.icons["collapse"]) {
      this.addIconClass(chevron, this.icons["collapse"]);
    } else {
      chevron.textContent = "▾";
    }
    chevron.style.display = "inline-block";
    chevron.style.transition = "transform 0.1s ease";
    chevron.style.marginRight = "0.5em";
    const titleSpan = document.createElement("span");
    titleSpan.style.marginRight = "0.5em";
    titleSpan.textContent = config.title;
    toggle.appendChild(chevron);
    toggle.appendChild(titleSpan);
    const collapse = document.createElement("div");
    collapse.id = collapseId;
    collapse.classList.add("panel-collapse", "collapse");
    const syncState = () => {
      const collapsed = header.classList.contains("collapsed");
      chevron.style.transform = collapsed ? "rotate(-90deg)" : "rotate(0deg)";
    };
    syncState();
    new MutationObserver(syncState).observe(header, { attributes: true, attributeFilter: ["class"] });
    const body = document.createElement("div");
    body.classList.add("panel-body", "p-0");
    title.appendChild(toggle);
    header.appendChild(title);
    collapse.appendChild(body);
    container.appendChild(header);
    container.appendChild(collapse);
    return { container, header, toggle, collapse, body };
  }
  getJsonData(config) {
    const jsonData = super.getJsonData(config);
    jsonData.control.classList.add("form-group");
    jsonData.input.classList.add("form-control");
    jsonData.copyBtn.classList.add("btn-default");
    jsonData.copyBtn.classList.add("btn-block");
    jsonData.saveBtn.classList.add("btn-primary");
    jsonData.saveBtn.classList.add("btn-block");
    return jsonData;
  }
  getFieldset() {
    const fieldset = super.getFieldset();
    fieldset.classList.add("panel");
    fieldset.classList.add("panel-default");
    fieldset.style.marginBottom = "15px";
    return fieldset;
  }
  getLegend(config) {
    const superLegend = super.getLegend(config);
    const { legend, infoContainer } = superLegend;
    legend.classList.add("panel-heading");
    legend.classList.add("pull-left");
    legend.style.margin = "0";
    legend.style.display = "flex";
    legend.style.justifyContent = "space-between";
    legend.style.alignItems = "center";
    infoContainer.style.marginRight = "4px";
    return superLegend;
  }
  getRadioLegend(config) {
    const superRadioLegend = super.getRadioLegend(config);
    const { legend } = superRadioLegend;
    legend.style.fontWeight = "inherit";
    legend.style.border = "none";
    legend.style.marginBottom = "0";
    return superRadioLegend;
  }
  getLabel(config) {
    return super.getLabel(config);
  }
  getInfo(config = {}) {
    const info = super.getInfo(config);
    info.container.style.marginRight = "4px";
    return info;
  }
  getCard() {
    const card = super.getCard();
    card.classList.add("panel");
    card.classList.add("panel-default");
    return card;
  }
  getCardHeader(config) {
    const header = super.getCardHeader(config);
    header.classList.add("panel-heading");
    header.classList.add("text-right");
    return header;
  }
  getCardBody() {
    const html = super.getCardBody();
    html.classList.add("panel-body");
    html.style.clear = "both";
    html.style.paddingBottom = "0";
    return html;
  }
  getArrayFooter() {
    const footer = super.getArrayFooter();
    footer.classList.add("panel-footer");
    return footer;
  }
  getBtnGroup() {
    const html = super.getBtnGroup();
    html.classList.add("btn-group");
    html.style.display = "inline-flex";
    return html;
  }
  getButton(config) {
    const html = super.getButton(config);
    html.classList.add("btn");
    html.classList.add("btn-xs");
    html.classList.add("btn-default");
    return html;
  }
  getDescription(config) {
    const description = super.getDescription(config);
    description.classList.add("text-muted");
    description.style.marginBottom = "5px";
    return description;
  }
  getPropertiesGroup(config = {}) {
    const propertiesGroup = super.getPropertiesGroup(config);
    const br = document.createElement("br");
    propertiesGroup.container.appendChild(br);
    propertiesGroup.group.classList.add("pl-3");
    return propertiesGroup;
  }
  getTextareaControl(config) {
    const control = super.getTextareaControl(config);
    const { container, input, label } = control;
    container.classList.add("form-group");
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableTextareaControl(control) {
    super.adaptForTableTextareaControl(control);
    control.container.classList.remove("form-group");
  }
  getInputControl(config) {
    const control = super.getInputControl(config);
    const { container, input, label } = control;
    container.classList.add("form-group");
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  getInputRangeControl(config) {
    return super.getInputRangeControl(config);
  }
  adaptForTableInputControl(control, td) {
    super.adaptForTableInputControl(control, td);
    control.container.classList.remove("form-group");
  }
  getRadiosControl(config) {
    const control = super.getRadiosControl(config);
    const { fieldset, radios, labels, labelTexts, radioControls, description, messages } = control;
    radioControls.forEach((radioControl, index2) => {
      radioControl.classList.add("radio");
      if (config.inline) {
        radioControl.style.display = "inline-flex";
        radioControl.style.alignItems = "center";
        radioControl.style.paddingLeft = "0";
        radioControl.style.marginRight = "15px";
      }
      fieldset.appendChild(radioControls[index2]);
      radioControl.appendChild(labels[index2]);
      labels[index2].appendChild(radios[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    fieldset.appendChild(description);
    fieldset.appendChild(messages);
    return control;
  }
  adaptForTableRadiosControl(control, td) {
    super.adaptForTableRadiosControl(control, td);
    control.fieldset.classList.remove("panel");
    control.fieldset.classList.remove("panel-default");
    control.fieldset.style.marginBottom = "0";
  }
  getCheckboxesControl(config) {
    const control = super.getCheckboxesControl(config);
    const { fieldset, checkboxes, labels, labelTexts, checkboxControls } = control;
    checkboxControls.forEach((checkboxControl, index2) => {
      checkboxControl.classList.add("checkbox");
      if (config.inline) {
        checkboxControl.style.display = "inline-flex";
        checkboxControl.style.alignItems = "center";
        checkboxControl.style.paddingLeft = "0";
        checkboxControl.style.marginRight = "30px";
      }
      fieldset.appendChild(checkboxControls[index2]);
      checkboxControl.appendChild(labels[index2]);
      labels[index2].appendChild(checkboxes[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    return control;
  }
  adaptForTableCheckboxesControl(control, td) {
    super.adaptForTableCheckboxesControl(control, td);
    control.fieldset.classList.remove("panel");
    control.fieldset.classList.remove("panel-default");
    control.body.classList.remove("panel-body");
  }
  getCheckboxControl(config) {
    const control = super.getCheckboxControl(config);
    const { container, formGroup, description, messages } = control;
    container.appendChild(formGroup);
    container.appendChild(description);
    container.appendChild(messages);
    return control;
  }
  adaptForTableCheckboxControl(control, td) {
    super.adaptForTableCheckboxControl(control, td);
  }
  getSelectControl(config) {
    const control = super.getSelectControl(config);
    const { container, input, label } = control;
    if (!config.noSpacing) {
      container.classList.add("form-group");
    }
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableSelectControl(control, td) {
    super.adaptForTableSelectControl(control, td);
    control.container.classList.remove("form-group");
  }
  getSwitcherSelect(config) {
    const control = super.getSwitcherSelect(config);
    control.input.classList.add("input-sm");
    return control;
  }
  getSwitcherSelectInline(config) {
    const control = super.getSwitcherSelectInline(config);
    control.container.style.marginBottom = "5px";
    control.input.classList.add("input-sm");
    return control;
  }
  getSwitcherModal(config) {
    const control = super.getSwitcherModal(config);
    control.trigger.classList.add("label", "label-primary");
    control.dialogBody.classList.add("btn-group-vertical");
    control.dialogBody.style.width = "100%";
    control.optionButtons.forEach((btn) => {
      btn.classList.add("btn", "btn-default", "btn-block");
    });
    return control;
  }
  setSwitcherOptionActive(btn, active) {
    super.setSwitcherOptionActive(btn, active);
    btn.classList.toggle("btn-primary", active);
    btn.classList.toggle("btn-default", !active);
  }
  adaptForTableMultipleControl(control, td) {
    super.adaptForTableMultipleControl(control, td);
  }
  getAlert(config) {
    const html = super.getAlert(config);
    html.classList.add("alert");
    html.classList.add("alert-danger");
    return html;
  }
  getErrorFeedback(config) {
    const html = super.getErrorFeedback(config);
    html.classList.add("text-danger");
    return html;
  }
  getWarningFeedback(config) {
    const html = super.getWarningFeedback(config);
    html.classList.add("text-warning");
    return html;
  }
  getRow() {
    const row = super.getRow();
    row.classList.add("row");
    return row;
  }
  getCol(xs, sm, md, lg, offsetMd) {
    const col = super.getCol();
    col.classList.add("col-xs-" + xs);
    col.classList.add("col-sm-" + sm);
    col.classList.add("col-md-" + md);
    col.classList.add("col-lg-" + lg);
    if (offsetMd) {
      col.classList.add("col-md-offset-" + offsetMd);
    }
    return col;
  }
  getTabList(config) {
    const tabList = super.getTabList(config);
    tabList.classList.add("nav");
    tabList.style.marginBottom = "1rem";
    if (config.variant === "horizontal") {
      tabList.classList.add("nav-tabs");
    } else {
      tabList.classList.add("nav-pills");
      tabList.classList.add("nav-stacked");
    }
    return tabList;
  }
  getTab(config) {
    const tab = super.getTab(config);
    tab.link.style.display = "flex";
    tab.link.style.alignItems = "center";
    tab.arrayActions.style.flexShrink = "0";
    tab.arrayActions.classList.add("text-nowrap");
    tab.text.style.flex = "1";
    tab.text.style.marginLeft = "5px";
    tab.text.style.marginRight = "5px";
    if (config.hasErrors) {
      const warning = tab.text.querySelector(".jedi-nav-warning");
      if (warning) {
        tab.text.removeChild(warning);
        warning.style.flexShrink = "0";
        warning.classList.add("text-nowrap");
        tab.link.appendChild(warning);
      }
    }
    if (config.active) {
      tab.list.classList.add("active");
    }
    tab.link.setAttribute("data-toggle", "tab");
    return tab;
  }
  /**
   * A simple table layout
   */
  getTable() {
    const container = document.createElement("div");
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    container.classList.add("table-responsive");
    table.classList.add("table");
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
    return { container, table, thead, tbody };
  }
  setTabPaneAttributes(element, active, id) {
    super.setTabPaneAttributes(element, active, id);
    element.classList.add("tab-pane");
    element.classList.toggle("in", active);
    element.classList.toggle("active", active);
  }
  infoAsModal(info, id, config = {}) {
    const modal = document.createElement("div");
    const modalDialog = document.createElement("div");
    const modalContent = document.createElement("div");
    const modalHeader = document.createElement("div");
    const modalTitle = document.createElement("div");
    const modalBody = document.createElement("div");
    const closeBtn = this.getButton({
      content: "Close",
      icon: "close"
    });
    const modalId = id + "-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("id", modalId);
    closeBtn.setAttribute("data-dismiss", "modal");
    closeBtn.setAttribute("always-enabled", "");
    info.info.setAttribute("data-toggle", "modal");
    info.info.setAttribute("data-target", "#" + modalId);
    modal.classList.add("modal");
    modal.classList.add("fade");
    modalDialog.classList.add("modal-dialog");
    modalContent.classList.add("modal-content");
    modalHeader.classList.add("modal-header");
    modalTitle.classList.add("modal-title");
    modalBody.classList.add("modal-body");
    closeBtn.classList.add("jedi-modal-close");
    closeBtn.classList.add("close");
    if (isString(config.title)) {
      modalTitle.innerHTML = config.title;
    }
    if (isString(config.content)) {
      modalBody.innerHTML = config.content;
    }
    info.container.appendChild(modal);
    modal.appendChild(modalDialog);
    modalDialog.appendChild(modalContent);
    modalContent.appendChild(modalHeader);
    modalHeader.appendChild(closeBtn);
    modalHeader.appendChild(modalTitle);
    modalContent.appendChild(modalBody);
  }
  visuallyHidden(element) {
    element.classList.add("sr-only");
  }
  visuallyVisible(element) {
    element.classList.remove("sr-only");
  }
}
class ThemeBootstrap4 extends Theme {
  init() {
    this.useToggleEvents = false;
  }
  getAddPropertyButton(config) {
    const btn = super.getAddPropertyButton(config);
    btn.classList.add("btn-primary");
    btn.classList.add("btn-block");
    return btn;
  }
  getCollapseToggle(config) {
    const toggle = super.getCollapseToggle(config);
    toggle.setAttribute("href", "#" + config.collapseId);
    toggle.setAttribute("data-toggle", "collapse");
    toggle.setAttribute("always-enabled", "");
    return toggle;
  }
  getCollapse(config) {
    const collapse = super.getCollapse(config);
    collapse.classList.add("collapse");
    if (!config.startCollapsed) {
      collapse.classList.add("show");
    }
    return collapse;
  }
  getObjectControl(config) {
    const control = super.getObjectControl(config);
    if (config.isAccordion) {
      const { childrenSlot } = control;
      const accordionId = childrenSlot.id;
      const originalAppendChild = childrenSlot.appendChild.bind(childrenSlot);
      childrenSlot.appendChild = (child) => {
        const collapse = child.querySelector(".collapse");
        if (collapse) {
          collapse.classList.remove("show");
          collapse.setAttribute("data-parent", "#" + accordionId);
        }
        return originalAppendChild(child);
      };
    }
    if (config.isAccordionProperties) {
      control.childrenSlot.classList.add("accordion", "pb-3");
    }
    return control;
  }
  _adaptHorizontalControl(control, labelCol, inputCol) {
    if (!control.label || control.label.classList.contains("col-form-label")) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("row");
    control.label.classList.add("col-form-label", "text-sm-right", `col-sm-${lc}`);
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    Array.from(control.container.children).filter((el) => el !== control.label).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalInputControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalTextareaControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalSelectControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalCheckboxControl(control, labelCol, inputCol) {
    if (control.formGroup.parentElement !== control.container) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("row");
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`, `offset-sm-${lc}`);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalRadiosControl(control, labelCol, inputCol) {
    if (control.legend.parentElement !== control.fieldset) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("row");
    control.legend.classList.add("col-form-label", "text-sm-right", `col-sm-${lc}`);
    control.container.insertBefore(control.legend, control.fieldset);
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    control.fieldset.replaceWith(wrapper);
    wrapper.appendChild(control.fieldset);
  }
  adaptForHorizontalCheckboxesControl(control, labelCol, inputCol) {
    this.adaptForHorizontalRadiosControl(control, labelCol, inputCol);
  }
  _adaptHorizontalComplexControl(control, labelCol, inputCol, title) {
    if (control.container.classList.contains("jedi-horizontal")) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    const fakeLabel = document.createElement("label");
    fakeLabel.classList.add("col-form-label", "text-sm-right", `col-sm-${lc}`);
    fakeLabel.textContent = title || "";
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.classList.add("row", "jedi-horizontal");
    control.container.appendChild(fakeLabel);
    control.container.appendChild(wrapper);
    if (control.legendText) {
      control.legendText.style.display = "none";
    }
  }
  adaptForHorizontalArrayControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalObjectControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalMultipleControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  getAccordionItem(config) {
    const collapseId = config.id + "-acc-collapse";
    const container = document.createElement("div");
    container.classList.add("card", "mb-0");
    const header = document.createElement("div");
    header.classList.add("card-header", "p-0");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.setAttribute("always-enabled", "");
    toggle.classList.add("btn", "btn-link", "w-100", "text-left");
    toggle.setAttribute("data-toggle", "collapse");
    toggle.setAttribute("data-target", "#" + collapseId);
    toggle.setAttribute("data-parent", "#" + config.accordionId);
    toggle.classList.add("collapsed");
    const chevron = document.createElement("i");
    chevron.classList.add("jedi-accordion-chevron");
    if (this.icons && this.icons["collapse"]) {
      this.addIconClass(chevron, this.icons["collapse"]);
    } else {
      chevron.textContent = "▾";
    }
    chevron.classList.add("d-inline-block", "mr-2");
    chevron.style.transition = "transform 0.1s ease";
    const titleSpan = document.createElement("span");
    titleSpan.classList.add("mr-1");
    titleSpan.textContent = config.title;
    toggle.appendChild(chevron);
    toggle.appendChild(titleSpan);
    const collapse = document.createElement("div");
    collapse.id = collapseId;
    collapse.classList.add("collapse");
    collapse.setAttribute("data-parent", "#" + config.accordionId);
    const syncState = () => {
      const collapsed = toggle.classList.contains("collapsed");
      chevron.style.transform = collapsed ? "rotate(-90deg)" : "rotate(0deg)";
    };
    syncState();
    new MutationObserver(syncState).observe(toggle, { attributes: true, attributeFilter: ["class"] });
    const body = document.createElement("div");
    body.classList.add("card-body", "pb-0");
    header.appendChild(toggle);
    collapse.appendChild(body);
    container.appendChild(header);
    container.appendChild(collapse);
    return { container, header, toggle, collapse, body };
  }
  getJsonData(config) {
    const jsonData = super.getJsonData(config);
    jsonData.control.classList.add("form-group");
    jsonData.input.classList.add("form-control");
    jsonData.copyBtn.classList.add("btn-secondary");
    jsonData.copyBtn.classList.add("btn-block");
    jsonData.saveBtn.classList.add("btn-primary");
    jsonData.saveBtn.classList.add("btn-block");
    return jsonData;
  }
  getFieldset() {
    const fieldset = document.createElement("fieldset");
    fieldset.setAttribute("role", "group");
    fieldset.classList.add("card");
    fieldset.classList.add("mb-3");
    return fieldset;
  }
  getLegend(config) {
    const superLegend = super.getLegend(config);
    const { legend, infoContainer } = superLegend;
    legend.classList.add("card-header");
    legend.classList.add("d-flex");
    legend.classList.add("justify-content-between");
    legend.classList.add("align-items-center");
    legend.classList.add("float-left");
    legend.classList.add("py-2");
    infoContainer.classList.add("mr-1");
    return superLegend;
  }
  getLabel(config) {
    return super.getLabel(config);
  }
  getInfo(config = {}) {
    const info = super.getInfo(config);
    info.container.classList.add("mr-1");
    return info;
  }
  getCard() {
    const card = super.getCard();
    card.classList.add("card");
    card.classList.add("mb-3");
    return card;
  }
  getCardHeader(config) {
    const html = super.getCardHeader(config);
    html.classList.add("card-header");
    html.classList.add("d-flex");
    html.classList.add("justify-content-end");
    html.classList.add("align-items-center");
    html.classList.add("py-1");
    return html;
  }
  getCardBody() {
    const html = super.getCardBody();
    html.classList.add("card-body");
    html.classList.add("pb-0");
    return html;
  }
  getArrayFooter() {
    const footer = super.getArrayFooter();
    footer.classList.add("card-footer");
    return footer;
  }
  getBtnGroup() {
    const html = super.getBtnGroup();
    html.classList.add("btn-group");
    return html;
  }
  getButton(config) {
    const html = super.getButton(config);
    html.classList.add("btn");
    html.classList.add("btn-sm");
    return html;
  }
  getDescription(config) {
    const description = super.getDescription(config);
    description.classList.add("text-muted");
    description.classList.add("fs-sm");
    description.classList.add("mb-1");
    return description;
  }
  getPropertiesGroup(config = {}) {
    const propertiesGroup = super.getPropertiesGroup(config);
    propertiesGroup.group.classList.add("pl-3");
    propertiesGroup.name.classList.add("mb-3");
    propertiesGroup.container.classList.add("mb-4");
    return propertiesGroup;
  }
  getTextareaControl(config) {
    const control = super.getTextareaControl(config);
    const { container, input, label } = control;
    container.classList.add("form-group");
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableTextareaControl(control) {
    super.adaptForTableTextareaControl(control);
    control.container.classList.remove("form-group");
  }
  getInputControl(config) {
    const control = super.getInputControl(config);
    const { container, input, label } = control;
    container.classList.add("form-group");
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  getInputRangeControl(config) {
    const control = super.getInputRangeControl(config);
    const { container, input, label } = control;
    container.classList.add("form-group");
    input.classList.add("custom-range");
    input.classList.remove("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableInputControl(control, td) {
    super.adaptForTableInputControl(control, td);
    control.container.classList.remove("form-group");
  }
  getRadiosControl(config) {
    const control = super.getRadiosControl(config);
    const { container, fieldset, radios, labels, labelTexts, radioControls, description, messages } = control;
    if (!config.noSpacing) {
      container.classList.add("form-group");
    }
    radioControls.forEach((radioControl, index2) => {
      radioControl.classList.add("form-check");
      radios[index2].classList.add("form-check-input");
      labels[index2].classList.add("form-check-label");
      if (config.inline) {
        radioControl.classList.add("form-check-inline");
      }
      fieldset.appendChild(radioControls[index2]);
      radioControl.appendChild(radios[index2]);
      radioControl.appendChild(labels[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    fieldset.appendChild(description);
    fieldset.appendChild(messages);
    return control;
  }
  adaptForTableRadiosControl(control, td) {
    super.adaptForTableRadiosControl(control, td);
    control.container.classList.remove("form-group");
    control.fieldset.classList.remove("card");
    control.fieldset.classList.add("mb-0");
  }
  getCheckboxesControl(config) {
    const control = super.getCheckboxesControl(config);
    const { checkboxes, labels, checkboxControls } = control;
    checkboxControls.forEach((checkboxControl, index2) => {
      checkboxControl.classList.add("form-group");
      checkboxControl.classList.add("form-check");
      checkboxes[index2].classList.add("form-check-input");
      labels[index2].classList.add("form-check-label");
      if (config.inline) {
        checkboxControl.classList.add("form-check-inline");
      }
    });
    return control;
  }
  adaptForTableCheckboxesControl(control, td) {
    super.adaptForTableCheckboxesControl(control, td);
    control.container.classList.remove("form-group");
    control.fieldset.classList.remove("card");
    control.fieldset.classList.remove("mb-3");
    control.body.classList.remove("card-body");
    control.body.classList.remove("card-body");
  }
  getCheckboxControl(config) {
    const control = super.getCheckboxControl(config);
    const { container, formGroup, input, label, info, description, messages } = control;
    container.classList.add("form-group");
    formGroup.classList.add("form-check");
    input.classList.add("form-check-input");
    label.classList.add("form-check-label");
    container.appendChild(formGroup);
    formGroup.appendChild(input);
    formGroup.appendChild(label);
    if (isObject$1(config.info)) {
      label.appendChild(info.container);
    }
    container.appendChild(description);
    container.appendChild(messages);
    return control;
  }
  adaptForTableCheckboxControl(control, td) {
    super.adaptForTableCheckboxControl(control, td);
    control.container.classList.remove("form-group");
    control.formGroup.classList.remove("form-check");
    control.input.classList.remove("form-check-input");
    control.label.classList.remove("form-check-label");
  }
  getSelectControl(config) {
    const control = super.getSelectControl(config);
    const { container, input } = control;
    if (!config.noSpacing) {
      container.classList.add("form-group");
    }
    input.classList.add("form-control");
    return control;
  }
  adaptForTableSelectControl(control, td) {
    super.adaptForTableSelectControl(control, td);
    control.container.classList.remove("form-group");
  }
  getSwitcherSelect(config) {
    const control = super.getSwitcherSelect(config);
    control.input.classList.add("form-control-sm");
    return control;
  }
  getSwitcherSelectInline(config) {
    const control = super.getSwitcherSelectInline(config);
    control.container.classList.add("mb-2");
    control.input.classList.add("form-control", "form-control-sm");
    return control;
  }
  getSwitcherModal(config) {
    const control = super.getSwitcherModal(config);
    control.trigger.classList.add("badge", "badge-primary");
    control.dialogBody.classList.add("btn-group", "btn-group-vertical", "w-100");
    control.optionButtons.forEach((btn) => {
      btn.classList.add("btn", "btn-light");
    });
    return control;
  }
  setSwitcherOptionActive(btn, active) {
    super.setSwitcherOptionActive(btn, active);
    btn.classList.toggle("btn-primary", active);
    btn.classList.toggle("btn-light", !active);
  }
  adaptForTableMultipleControl(control, td) {
    super.adaptForTableMultipleControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getAlert(config) {
    const html = super.getAlert(config);
    html.classList.add("alert");
    html.classList.add("alert-danger");
    return html;
  }
  getErrorFeedback(config) {
    const html = super.getErrorFeedback(config);
    html.classList.add("text-danger");
    html.classList.add("form-text");
    html.classList.add("d-block");
    return html;
  }
  getWarningFeedback(config) {
    const html = super.getWarningFeedback(config);
    html.classList.add("text-warning");
    html.classList.add("form-text");
    html.classList.add("d-block");
    return html;
  }
  getColumnClass(size, cols) {
    return "col-" + size + "-" + cols;
  }
  getRow() {
    const row = super.getRow();
    row.classList.add("row");
    return row;
  }
  getCol(xs, sm, md, lg, offsetMd) {
    const col = super.getCol(xs, md, offsetMd);
    col.classList.add("col-" + xs);
    col.classList.add("col-sm" + sm);
    col.classList.add("col-md-" + md);
    col.classList.add("col-lg-" + lg);
    if (offsetMd) {
      col.classList.add("offset-md-" + offsetMd);
    }
    return col;
  }
  getTabList(config) {
    const tabList = super.getTabList();
    tabList.classList.add("nav");
    tabList.classList.add("mb-3");
    if (config.variant === "horizontal") {
      tabList.classList.add("nav-tabs");
    } else {
      tabList.classList.add("nav-pills");
      tabList.classList.add("flex-column");
    }
    return tabList;
  }
  getTab(config) {
    const tab = super.getTab(config);
    tab.list.classList.add("nav-item");
    tab.link.classList.add("nav-link");
    tab.link.classList.add("d-flex", "align-items-center");
    tab.arrayActions.classList.add("flex-shrink-0", "text-nowrap");
    tab.text.classList.add("flex-grow-1", "mx-2");
    if (config.hasErrors) {
      const warning = tab.text.querySelector(".jedi-nav-warning");
      if (warning) {
        tab.text.removeChild(warning);
        warning.classList.add("flex-shrink-0", "text-nowrap");
        tab.link.appendChild(warning);
      }
    }
    tab.link.setAttribute("data-toggle", "tab");
    if (config.active) {
      tab.link.classList.add("active");
    }
    return tab;
  }
  /**
   * A simple table layout
   */
  getTable() {
    const container = document.createElement("div");
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    container.classList.add("table-responsive");
    table.classList.add("table");
    table.classList.add("table-borderless");
    table.classList.add("table-sm");
    table.classList.add("align-middle");
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
    return { container, table, thead, tbody };
  }
  setTabPaneAttributes(element, active, id) {
    super.setTabPaneAttributes(element, active, id);
    element.classList.add("tab-pane");
    element.classList.toggle("active", active);
  }
  infoAsModal(info, id, config = {}) {
    const modal = document.createElement("div");
    const modalDialog = document.createElement("div");
    const modalContent = document.createElement("div");
    const modalHeader = document.createElement("div");
    const modalTitle = document.createElement("div");
    const modalBody = document.createElement("div");
    const closeBtn = this.getButton({
      content: "Close",
      icon: "close"
    });
    const modalId = id + "-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("id", modalId);
    closeBtn.setAttribute("data-dismiss", "modal");
    closeBtn.setAttribute("always-enabled", "");
    info.info.setAttribute("data-toggle", "modal");
    info.info.setAttribute("data-target", "#" + modalId);
    modal.classList.add("modal");
    modal.classList.add("fade");
    modalDialog.classList.add("modal-dialog");
    modalContent.classList.add("modal-content");
    modalHeader.classList.add("modal-header");
    modalTitle.classList.add("modal-title");
    modalBody.classList.add("modal-body");
    closeBtn.classList.add("jedi-modal-close");
    closeBtn.classList.add("close");
    if (isString(config.title)) {
      modalTitle.innerHTML = config.title;
    }
    if (isString(config.content)) {
      modalBody.innerHTML = config.content;
    }
    info.container.appendChild(modal);
    modal.appendChild(modalDialog);
    modalDialog.appendChild(modalContent);
    modalContent.appendChild(modalHeader);
    modalHeader.appendChild(modalTitle);
    modalHeader.appendChild(closeBtn);
    modalContent.appendChild(modalBody);
  }
  visuallyHidden(element) {
    element.classList.add("sr-only");
  }
  visuallyVisible(element) {
    element.classList.remove("sr-only");
  }
}
class ThemeBootstrap5 extends Theme {
  init() {
    this.useToggleEvents = false;
  }
  getAddPropertyButton(config) {
    const btn = super.getAddPropertyButton(config);
    btn.classList.add("btn-primary");
    btn.classList.add("w-100");
    return btn;
  }
  getCollapseToggle(config) {
    const toggle = super.getCollapseToggle(config);
    toggle.setAttribute("href", "#" + config.collapseId);
    toggle.setAttribute("data-bs-toggle", "collapse");
    toggle.setAttribute("always-enabled", "");
    return toggle;
  }
  getCollapse(config) {
    const collapse = super.getCollapse(config);
    collapse.classList.add("collapse");
    if (!config.startCollapsed) {
      collapse.classList.add("show");
    }
    return collapse;
  }
  getObjectControl(config) {
    const control = super.getObjectControl(config);
    if (config.isAccordion) {
      const { childrenSlot } = control;
      const accordionId = childrenSlot.id;
      const originalAppendChild = childrenSlot.appendChild.bind(childrenSlot);
      childrenSlot.appendChild = (child) => {
        const collapse = child.querySelector(".collapse");
        if (collapse) {
          collapse.classList.remove("show");
          collapse.setAttribute("data-bs-parent", "#" + accordionId);
        }
        return originalAppendChild(child);
      };
    }
    if (config.isAccordionProperties) {
      control.childrenSlot.classList.add("accordion", "pb-3");
    }
    return control;
  }
  _adaptHorizontalControl(control, labelCol, inputCol) {
    if (!control.label || control.label.classList.contains("col-form-label")) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("row");
    control.label.classList.add("col-form-label", "text-sm-end", `col-sm-${lc}`);
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    Array.from(control.container.children).filter((el) => el !== control.label).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalInputControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalTextareaControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalSelectControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalCheckboxControl(control, labelCol, inputCol) {
    if (control.formGroup.parentElement !== control.container) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("row");
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`, `offset-sm-${lc}`);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalRadiosControl(control, labelCol, inputCol) {
    if (control.legend.parentElement !== control.fieldset) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    control.container.classList.add("row");
    control.legend.classList.add("col-form-label", "text-sm-end", `col-sm-${lc}`);
    control.container.insertBefore(control.legend, control.fieldset);
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    control.fieldset.replaceWith(wrapper);
    wrapper.appendChild(control.fieldset);
  }
  adaptForHorizontalCheckboxesControl(control, labelCol, inputCol) {
    this.adaptForHorizontalRadiosControl(control, labelCol, inputCol);
  }
  _adaptHorizontalComplexControl(control, labelCol, inputCol, title) {
    if (control.container.classList.contains("jedi-horizontal")) return;
    const lc = labelCol ?? 3;
    const ic = inputCol ?? 6;
    const fakeLabel = document.createElement("label");
    fakeLabel.classList.add("col-form-label", "text-sm-end", `col-sm-${lc}`);
    fakeLabel.textContent = title || "";
    const wrapper = document.createElement("div");
    wrapper.classList.add(`col-sm-${ic}`);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.classList.add("row", "jedi-horizontal");
    control.container.appendChild(fakeLabel);
    control.container.appendChild(wrapper);
    if (control.legendText) {
      control.legendText.style.display = "none";
    }
  }
  adaptForHorizontalArrayControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalObjectControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalMultipleControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  getAccordionItem(config) {
    const collapseId = config.id + "-acc-collapse";
    const container = document.createElement("div");
    container.classList.add("accordion-item");
    const header = document.createElement("h2");
    header.classList.add("accordion-header");
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.setAttribute("always-enabled", "");
    toggle.classList.add("accordion-button", "collapsed");
    toggle.setAttribute("data-bs-toggle", "collapse");
    toggle.setAttribute("data-bs-target", "#" + collapseId);
    toggle.setAttribute("data-bs-parent", "#" + config.accordionId);
    toggle.classList.add("jedi-accordion-button");
    if (!document.getElementById("jedi-accordion-button-style")) {
      const style = document.createElement("style");
      style.id = "jedi-accordion-button-style";
      style.textContent = ".jedi-accordion-button::after { display: none !important; }";
      document.head.appendChild(style);
    }
    const chevron = document.createElement("i");
    chevron.classList.add("jedi-accordion-chevron");
    if (this.icons && this.icons["collapse"]) {
      this.addIconClass(chevron, this.icons["collapse"]);
    } else {
      chevron.textContent = "▾";
    }
    chevron.classList.add("d-inline-block", "me-2");
    chevron.style.transition = "transform 0.1s ease";
    const titleSpan = document.createElement("span");
    titleSpan.classList.add("me-1");
    titleSpan.textContent = config.title;
    toggle.appendChild(chevron);
    toggle.appendChild(titleSpan);
    const collapse = document.createElement("div");
    collapse.id = collapseId;
    collapse.classList.add("accordion-collapse", "collapse");
    collapse.setAttribute("data-bs-parent", "#" + config.accordionId);
    const syncState = () => {
      const collapsed = toggle.classList.contains("collapsed");
      chevron.style.transform = collapsed ? "rotate(-90deg)" : "rotate(0deg)";
    };
    syncState();
    new MutationObserver(syncState).observe(toggle, { attributes: true, attributeFilter: ["class"] });
    const body = document.createElement("div");
    body.classList.add("accordion-body", "pb-3");
    header.appendChild(toggle);
    collapse.appendChild(body);
    container.appendChild(header);
    container.appendChild(collapse);
    return { container, header, toggle, collapse, body };
  }
  getJsonData(config) {
    const jsonData = super.getJsonData(config);
    jsonData.control.classList.add("mb-3");
    jsonData.input.classList.add("form-control");
    jsonData.copyBtn.classList.add("btn-secondary");
    jsonData.copyBtn.classList.add("w-100");
    jsonData.saveBtn.classList.add("btn-primary");
    jsonData.saveBtn.classList.add("w-100");
    return jsonData;
  }
  getFieldset() {
    const fieldset = document.createElement("fieldset");
    fieldset.setAttribute("role", "group");
    fieldset.classList.add("card");
    fieldset.classList.add("d-block");
    fieldset.classList.add("mb-3");
    return fieldset;
  }
  getLegend(config) {
    const superLegend = super.getLegend(config);
    const { legend, infoContainer } = superLegend;
    legend.classList.add("card-header");
    legend.classList.add("d-flex");
    legend.classList.add("justify-content-between");
    legend.classList.add("align-items-center");
    legend.classList.add("py-2");
    infoContainer.classList.add("me-1");
    return superLegend;
  }
  styleLegendWarning(span) {
    span.classList.add("me-1");
  }
  getLabel(config) {
    const labelObj = super.getLabel(config);
    labelObj.label.classList.add("mb-1");
    return labelObj;
  }
  getInfo(config = {}) {
    const info = super.getInfo(config);
    info.container.classList.add("me-1");
    return info;
  }
  getCard() {
    const card = super.getCard();
    card.classList.add("card");
    card.classList.add("mb-3");
    return card;
  }
  getCardHeader(config) {
    const html = super.getCardHeader(config);
    html.classList.add("card-header");
    html.classList.add("d-flex");
    html.classList.add("justify-content-end");
    html.classList.add("align-items-center");
    html.classList.add("py-1");
    return html;
  }
  getCardBody() {
    const html = super.getCardBody();
    html.classList.add("card-body");
    html.classList.add("pb-0");
    return html;
  }
  getArrayFooter() {
    const footer = super.getArrayFooter();
    footer.classList.add("card-footer");
    return footer;
  }
  getControlSlot() {
    const controlSlot = super.getControlSlot();
    controlSlot.classList.add("mb-3");
    return controlSlot;
  }
  getBtnGroup() {
    const html = super.getBtnGroup();
    html.classList.add("btn-group");
    return html;
  }
  getButton(config) {
    const html = super.getButton(config);
    html.classList.add("btn");
    html.classList.add("btn-sm");
    return html;
  }
  getDescription(config) {
    const description = super.getDescription(config);
    description.classList.add("text-muted");
    description.classList.add("mb-1");
    return description;
  }
  getPropertiesGroup(config = {}) {
    const propertiesGroup = super.getPropertiesGroup(config);
    propertiesGroup.group.classList.add("ps-3");
    propertiesGroup.container.classList.add("mb-4");
    return propertiesGroup;
  }
  getTextareaControl(config) {
    const control = super.getTextareaControl(config);
    const { container, input, label } = control;
    container.classList.add("mb-3");
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableTextareaControl(control) {
    super.adaptForTableTextareaControl(control);
    control.container.classList.remove("mb-3");
  }
  getInputControl(config) {
    const control = super.getInputControl(config);
    const { container, input, label } = control;
    container.classList.add("mb-3");
    input.classList.add("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  getInputRangeControl(config) {
    const control = super.getInputRangeControl(config);
    const { container, input, label } = control;
    container.classList.add("mb-3");
    input.classList.add("form-range");
    input.classList.remove("form-control");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableInputControl(control, td) {
    super.adaptForTableInputControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getRadiosControl(config) {
    const control = super.getRadiosControl(config);
    const { container, fieldset, radios, labels, labelTexts, radioControls, description, messages } = control;
    if (!config.noSpacing) {
      container.classList.add("mb-3");
    }
    radioControls.forEach((radioControl, index2) => {
      radioControl.classList.add("form-check");
      radios[index2].classList.add("form-check-input");
      labels[index2].classList.add("form-check-label");
      if (config.inline) {
        radioControl.classList.add("form-check-inline");
      }
      fieldset.appendChild(radioControls[index2]);
      radioControl.appendChild(radios[index2]);
      radioControl.appendChild(labels[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    fieldset.appendChild(description);
    fieldset.appendChild(messages);
    return control;
  }
  adaptForTableRadiosControl(control, td) {
    super.adaptForTableRadiosControl(control, td);
    control.container.classList.remove("mb-3");
    control.fieldset.classList.remove("card");
    control.fieldset.classList.add("mb-0");
  }
  getCheckboxesControl(config) {
    const control = super.getCheckboxesControl(config);
    const { checkboxes, labels, checkboxControls } = control;
    checkboxControls.forEach((checkboxControl, index2) => {
      checkboxControl.classList.add("mb-3");
      checkboxControl.classList.add("form-check");
      checkboxes[index2].classList.add("form-check-input");
      labels[index2].classList.add("form-check-label");
      if (config.inline) {
        checkboxControl.classList.add("form-check-inline");
      }
    });
    return control;
  }
  getCheckboxControl(config) {
    const control = super.getCheckboxControl(config);
    const { container, formGroup, input, label, info, description, messages } = control;
    container.classList.add("mb-3");
    formGroup.classList.add("form-check");
    input.classList.add("form-check-input");
    label.classList.add("form-check-label");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    container.appendChild(formGroup);
    formGroup.appendChild(input);
    formGroup.appendChild(label);
    if (isObject$1(config.info)) {
      label.appendChild(info.container);
    }
    container.appendChild(description);
    container.appendChild(messages);
    return control;
  }
  adaptForTableCheckboxControl(control, td) {
    super.adaptForTableCheckboxControl(control, td);
    control.container.classList.remove("mb-3");
    control.formGroup.classList.remove("form-check");
  }
  getSelectControl(config) {
    const control = super.getSelectControl(config);
    const { container, input } = control;
    if (!config.noSpacing) {
      container.classList.add("mb-3");
    }
    input.classList.add("form-select");
    return control;
  }
  adaptForTableSelectControl(control, td) {
    super.adaptForTableSelectControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getSwitcherSelect(config) {
    const control = super.getSwitcherSelect(config);
    control.input.classList.add("form-select-sm");
    return control;
  }
  getSwitcherSelectInline(config) {
    const control = super.getSwitcherSelectInline(config);
    control.container.classList.add("mb-1");
    control.input.classList.add("form-select", "form-select-sm");
    return control;
  }
  getSwitcherModal(config) {
    const control = super.getSwitcherModal(config);
    control.trigger.classList.add("badge", "bg-primary");
    control.dialogBody.classList.add("btn-group", "btn-group-vertical", "w-100");
    control.optionButtons.forEach((btn) => {
      btn.classList.add("btn", "btn-light");
    });
    return control;
  }
  setSwitcherOptionActive(btn, active) {
    super.setSwitcherOptionActive(btn, active);
    btn.classList.toggle("btn-primary", active);
    btn.classList.toggle("btn-light", !active);
  }
  adaptForTableMultipleControl(control, td) {
    super.adaptForTableMultipleControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getAlert(config) {
    const html = super.getAlert(config);
    html.classList.add("alert");
    html.classList.add("alert-danger");
    return html;
  }
  getErrorFeedback(config) {
    const html = super.getErrorFeedback(config);
    html.classList.add("text-danger");
    html.classList.add("d-block");
    html.classList.add("form-text");
    return html;
  }
  getWarningFeedback(config) {
    const html = super.getWarningFeedback(config);
    html.classList.add("text-warning");
    html.classList.add("d-block");
    html.classList.add("form-text");
    return html;
  }
  getRow() {
    const row = super.getRow();
    row.classList.add("row");
    return row;
  }
  getCol(xs, sm, md, lg, offsetMd) {
    const col = super.getCol(xs, md, offsetMd);
    col.classList.add("col-" + xs);
    col.classList.add("col-sm" + sm);
    col.classList.add("col-md-" + md);
    col.classList.add("col-lg-" + lg);
    if (offsetMd) {
      col.classList.add("offset-md-" + offsetMd);
    }
    return col;
  }
  getTabList(config) {
    const tabList = super.getTabList(config);
    tabList.classList.add("nav");
    tabList.classList.add("mb-3");
    if (config.variant === "horizontal") {
      tabList.classList.add("nav-tabs");
    } else {
      tabList.classList.add("nav-pills");
      tabList.classList.add("flex-column");
    }
    return tabList;
  }
  getTab(config) {
    const tab = super.getTab(config);
    tab.list.classList.add("nav-item");
    tab.link.classList.add("nav-link");
    tab.link.classList.add("d-flex", "align-items-center");
    tab.arrayActions.classList.add("flex-shrink-0", "text-nowrap");
    tab.text.classList.add("flex-grow-1", "mx-2");
    if (config.hasErrors) {
      const warning = tab.text.querySelector(".jedi-nav-warning");
      if (warning) {
        tab.text.removeChild(warning);
        warning.classList.add("flex-shrink-0", "text-nowrap");
        tab.link.appendChild(warning);
      }
    }
    tab.link.setAttribute("data-bs-toggle", "tab");
    if (config.active) {
      tab.link.classList.add("active");
    }
    return tab;
  }
  /**
   * A simple table layout
   */
  getTable() {
    const container = document.createElement("div");
    const table = document.createElement("table");
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    container.classList.add("table-responsive");
    table.classList.add("table");
    table.classList.add("table-borderless");
    table.classList.add("table-sm");
    table.classList.add("align-middle");
    table.appendChild(thead);
    table.appendChild(tbody);
    container.appendChild(table);
    return { container, table, thead, tbody };
  }
  setTabPaneAttributes(element, active, id) {
    super.setTabPaneAttributes(element, active, id);
    element.classList.add("tab-pane");
    element.classList.toggle("active", active);
  }
  infoAsModal(info, id, config = {}) {
    const modal = document.createElement("div");
    const modalDialog = document.createElement("div");
    const modalContent = document.createElement("div");
    const modalHeader = document.createElement("div");
    const modalTitle = document.createElement("div");
    const modalBody = document.createElement("div");
    const closeBtn = this.getButton({
      content: "Close",
      icon: "close"
    });
    const modalId = id + "-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("id", modalId);
    closeBtn.setAttribute("data-bs-dismiss", "modal");
    closeBtn.setAttribute("always-enabled", "");
    info.info.setAttribute("data-bs-toggle", "modal");
    info.info.setAttribute("data-bs-target", "#" + modalId);
    modal.classList.add("modal");
    modal.classList.add("fade");
    modalDialog.classList.add("modal-dialog");
    modalContent.classList.add("modal-content");
    modalHeader.classList.add("modal-header");
    modalTitle.classList.add("modal-title");
    modalBody.classList.add("modal-body");
    closeBtn.classList.add("jedi-modal-close");
    if (isString(config.title)) {
      modalTitle.innerHTML = config.title;
    }
    if (isString(config.content)) {
      modalBody.innerHTML = config.content;
    }
    info.container.appendChild(modal);
    modal.appendChild(modalDialog);
    modalDialog.appendChild(modalContent);
    modalContent.appendChild(modalHeader);
    modalHeader.appendChild(modalTitle);
    modalHeader.appendChild(closeBtn);
    modalContent.appendChild(modalBody);
  }
  visuallyHidden(element) {
    element.classList.add("visually-hidden");
  }
  visuallyVisible(element) {
    element.classList.remove("visually-hidden");
  }
}
const COL_SPAN = [
  null,
  "col-span-1",
  "col-span-2",
  "col-span-3",
  "col-span-4",
  "col-span-5",
  "col-span-6",
  "col-span-7",
  "col-span-8",
  "col-span-9",
  "col-span-10",
  "col-span-11",
  "col-span-12"
];
const SM_COL_SPAN = [
  null,
  "sm:col-span-1",
  "sm:col-span-2",
  "sm:col-span-3",
  "sm:col-span-4",
  "sm:col-span-5",
  "sm:col-span-6",
  "sm:col-span-7",
  "sm:col-span-8",
  "sm:col-span-9",
  "sm:col-span-10",
  "sm:col-span-11",
  "sm:col-span-12"
];
const MD_COL_SPAN = [
  null,
  "md:col-span-1",
  "md:col-span-2",
  "md:col-span-3",
  "md:col-span-4",
  "md:col-span-5",
  "md:col-span-6",
  "md:col-span-7",
  "md:col-span-8",
  "md:col-span-9",
  "md:col-span-10",
  "md:col-span-11",
  "md:col-span-12"
];
const LG_COL_SPAN = [
  null,
  "lg:col-span-1",
  "lg:col-span-2",
  "lg:col-span-3",
  "lg:col-span-4",
  "lg:col-span-5",
  "lg:col-span-6",
  "lg:col-span-7",
  "lg:col-span-8",
  "lg:col-span-9",
  "lg:col-span-10",
  "lg:col-span-11",
  "lg:col-span-12"
];
const MD_COL_START = [
  null,
  "md:col-start-2",
  "md:col-start-3",
  "md:col-start-4",
  "md:col-start-5",
  "md:col-start-6",
  "md:col-start-7",
  "md:col-start-8",
  "md:col-start-9",
  "md:col-start-10",
  "md:col-start-11",
  "md:col-start-12"
];
const SM_COL_START = [
  null,
  "sm:col-start-2",
  "sm:col-start-3",
  "sm:col-start-4",
  "sm:col-start-5",
  "sm:col-start-6",
  "sm:col-start-7",
  "sm:col-start-8",
  "sm:col-start-9",
  "sm:col-start-10",
  "sm:col-start-11",
  "sm:col-start-12"
];
const FIELD = "block w-full rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:bg-gray-100 disabled:opacity-60";
const BTN = "inline-flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 disabled:pointer-events-none disabled:opacity-50";
const BTN_NEUTRAL = ["border-gray-300", "bg-white", "text-gray-700", "hover:bg-gray-50"];
const BTN_PRIMARY = ["border-blue-600", "bg-blue-600", "text-white", "hover:bg-blue-700"];
const CHECK = "size-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500";
const LABEL_COL = 3;
const INPUT_COL = 6;
const add = (element, classes) => {
  element.classList.add(...classes.split(" "));
  return element;
};
class ThemeTailwind4 extends Theme {
  makePrimary(button) {
    button.classList.remove(...BTN_NEUTRAL);
    button.classList.add(...BTN_PRIMARY);
    return button;
  }
  getAddPropertyButton(config) {
    const btn = super.getAddPropertyButton(config);
    this.makePrimary(btn);
    btn.classList.add("w-full", "justify-center");
    return btn;
  }
  getObjectControl(config) {
    const control = super.getObjectControl(config);
    if (config.isAccordionProperties) {
      control.childrenSlot.classList.add("pb-3");
    }
    return control;
  }
  _adaptHorizontalControl(control, labelCol, inputCol) {
    if (!control.label || control.label.classList.contains("jedi-horizontal-label")) return;
    control.container.classList.add("grid", "grid-cols-12", "gap-x-4", "items-start", "jedi-horizontal");
    add(control.label, "jedi-horizontal-label col-span-12 sm:text-right sm:pt-1.5");
    control.label.classList.add(SM_COL_SPAN[labelCol ?? LABEL_COL]);
    const wrapper = add(document.createElement("div"), "col-span-12");
    wrapper.classList.add(SM_COL_SPAN[inputCol ?? INPUT_COL]);
    Array.from(control.container.children).filter((el) => el !== control.label).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalInputControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalTextareaControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalSelectControl(control, labelCol, inputCol) {
    this._adaptHorizontalControl(control, labelCol, inputCol);
  }
  adaptForHorizontalCheckboxControl(control, labelCol, inputCol) {
    if (control.formGroup.parentElement !== control.container) return;
    control.container.classList.add("grid", "grid-cols-12", "gap-x-4");
    const wrapper = add(document.createElement("div"), "col-span-12");
    wrapper.classList.add(SM_COL_SPAN[inputCol ?? INPUT_COL], SM_COL_START[labelCol ?? LABEL_COL]);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    control.container.appendChild(wrapper);
  }
  adaptForHorizontalRadiosControl(control, labelCol, inputCol) {
    if (control.legend.parentElement !== control.fieldset) return;
    control.container.classList.add("grid", "grid-cols-12", "gap-x-4", "items-start");
    add(control.legend, "col-span-12 sm:text-right");
    control.legend.classList.add(SM_COL_SPAN[labelCol ?? LABEL_COL]);
    control.container.insertBefore(control.legend, control.fieldset);
    const wrapper = add(document.createElement("div"), "col-span-12");
    wrapper.classList.add(SM_COL_SPAN[inputCol ?? INPUT_COL]);
    control.fieldset.replaceWith(wrapper);
    wrapper.appendChild(control.fieldset);
  }
  adaptForHorizontalCheckboxesControl(control, labelCol, inputCol) {
    this.adaptForHorizontalRadiosControl(control, labelCol, inputCol);
  }
  _adaptHorizontalComplexControl(control, labelCol, inputCol, title) {
    if (control.container.classList.contains("jedi-horizontal")) return;
    const fakeLabel = add(document.createElement("label"), "col-span-12 text-sm font-medium text-gray-700 sm:text-right sm:pt-1.5");
    fakeLabel.classList.add(SM_COL_SPAN[labelCol ?? LABEL_COL]);
    fakeLabel.textContent = title || "";
    const wrapper = add(document.createElement("div"), "col-span-12");
    wrapper.classList.add(SM_COL_SPAN[inputCol ?? INPUT_COL]);
    Array.from(control.container.children).forEach((el) => wrapper.appendChild(el));
    add(control.container, "grid grid-cols-12 gap-x-4 items-start jedi-horizontal");
    control.container.appendChild(fakeLabel);
    control.container.appendChild(wrapper);
    if (control.legendText) {
      control.legendText.style.display = "none";
    }
  }
  adaptForHorizontalArrayControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalObjectControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  adaptForHorizontalMultipleControl(control, labelCol, inputCol, title) {
    this._adaptHorizontalComplexControl(control, labelCol, inputCol, title);
  }
  getAccordionItem(config) {
    const item = super.getAccordionItem(config);
    add(item.container, "mb-2 rounded-lg border border-gray-200 bg-white");
    add(item.toggle, "flex w-full items-center rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-800 hover:bg-gray-50");
    add(item.body, "px-3 pb-3");
    return item;
  }
  getJsonData(config) {
    const jsonData = super.getJsonData(config);
    jsonData.control.classList.add("mb-3");
    add(jsonData.input, FIELD);
    add(jsonData.copyBtn, "w-full justify-center");
    add(jsonData.saveBtn, "w-full justify-center");
    this.makePrimary(jsonData.saveBtn);
    return jsonData;
  }
  getFieldset() {
    this.ensureLegendStyle();
    const fieldset = super.getFieldset();
    add(fieldset, "mb-3 min-w-0 rounded-lg border border-gray-200 bg-white p-0");
    return fieldset;
  }
  /**
   * A floated legend lays out like a normal block (no border cut-out).
   * The sibling after it has to clear the float, which utilities can't
   * express, so a rule is injected once, like the nav styles in theme.js.
   */
  ensureLegendStyle() {
    if (document.getElementById("jedi-tailwind4-legend-style")) return;
    const style = document.createElement("style");
    style.id = "jedi-tailwind4-legend-style";
    style.textContent = "legend.jedi-tailwind4-legend + * { clear: left; }";
    document.head.appendChild(style);
  }
  getLegend(config) {
    const superLegend = super.getLegend(config);
    const { legend, infoContainer } = superLegend;
    add(legend, "jedi-tailwind4-legend float-left flex w-full items-center justify-between rounded-t-lg border-b border-gray-200 bg-gray-50 px-3 py-2 text-base font-medium");
    infoContainer.classList.add("mr-1");
    return superLegend;
  }
  styleLegendWarning(span) {
    span.classList.add("mr-1");
  }
  getRadioLegend(config) {
    const radioLegend = super.getRadioLegend(config);
    add(radioLegend.legendText, "mb-1 text-sm font-medium text-gray-700");
    return radioLegend;
  }
  getLabel(config) {
    const labelObj = super.getLabel(config);
    add(labelObj.label, "mb-1 inline-block text-sm font-medium text-gray-700");
    return labelObj;
  }
  getInfo(config = {}) {
    const info = super.getInfo(config);
    info.container.classList.add("mr-1");
    return info;
  }
  getDialog() {
    const dialog = super.getDialog();
    add(dialog, "m-auto rounded-lg p-4 shadow-xl backdrop:bg-black/40");
    return dialog;
  }
  infoAsModal(info, id, config = {}) {
    super.infoAsModal(info, id, config);
    const dialog = info.container.querySelector(".jedi-modal-dialog");
    add(dialog.querySelector(".jedi-modal-title"), "mb-2 text-lg font-semibold");
    add(dialog.querySelector(".jedi-modal-content"), "mb-4 text-sm");
  }
  getCard() {
    return add(super.getCard(), "mb-3 rounded-lg border border-gray-200 bg-white");
  }
  getCardHeader(config) {
    return add(super.getCardHeader(config), "flex items-center justify-end rounded-t-lg border-b border-gray-200 bg-gray-50 px-3 py-1");
  }
  getCardBody() {
    return add(super.getCardBody(), "p-3 pb-0");
  }
  getArrayFooter() {
    return add(super.getArrayFooter(), "rounded-b-lg border-t border-gray-200 bg-gray-50 px-3 py-2");
  }
  getControlSlot() {
    return add(super.getControlSlot(), "mb-3");
  }
  getBtnGroup() {
    return add(super.getBtnGroup(), "inline-flex gap-1");
  }
  getButton(config) {
    return add(super.getButton(config), BTN);
  }
  getDescription(config) {
    return add(super.getDescription(config), "mb-1 text-sm text-gray-500");
  }
  getPropertiesGroup(config = {}) {
    const propertiesGroup = super.getPropertiesGroup(config);
    propertiesGroup.group.classList.add("pl-4");
    propertiesGroup.container.classList.add("mb-4");
    return propertiesGroup;
  }
  getTextareaControl(config) {
    const control = super.getTextareaControl(config);
    const { container, input, label } = control;
    container.classList.add("mb-3");
    add(input, FIELD);
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableTextareaControl(control) {
    super.adaptForTableTextareaControl(control);
    control.container.classList.remove("mb-3");
  }
  getInputControl(config) {
    const control = super.getInputControl(config);
    const { container, input, label } = control;
    container.classList.add("mb-3");
    add(input, FIELD);
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  getInputRangeControl(config) {
    const control = super.getInputRangeControl(config);
    const { container, input, label } = control;
    container.classList.add("mb-3");
    add(input, "w-full accent-blue-600");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    return control;
  }
  adaptForTableInputControl(control, td) {
    super.adaptForTableInputControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getRadiosControl(config) {
    const control = super.getRadiosControl(config);
    const { container, fieldset, radios, labels, labelTexts, radioControls, description, messages } = control;
    if (!config.noSpacing) {
      container.classList.add("mb-3");
    }
    radioControls.forEach((radioControl, index2) => {
      add(radioControl, config.inline ? "mr-4 inline-flex items-center gap-2" : "flex items-center gap-2");
      add(radios[index2], CHECK);
      add(labels[index2], "text-sm text-gray-700");
      fieldset.appendChild(radioControls[index2]);
      radioControl.appendChild(radios[index2]);
      radioControl.appendChild(labels[index2]);
      labels[index2].appendChild(labelTexts[index2]);
    });
    fieldset.appendChild(description);
    fieldset.appendChild(messages);
    return control;
  }
  adaptForTableRadiosControl(control, td) {
    super.adaptForTableRadiosControl(control, td);
    control.container.classList.remove("mb-3");
    control.fieldset.classList.remove("mb-3", "rounded-lg", "border", "border-gray-200", "bg-white");
  }
  getCheckboxesControl(config) {
    const control = super.getCheckboxesControl(config);
    const { checkboxes, labels, checkboxControls } = control;
    checkboxControls.forEach((checkboxControl, index2) => {
      add(checkboxControl, config.inline ? "mb-3 mr-4 inline-flex items-center gap-2" : "mb-3 flex items-center gap-2");
      add(checkboxes[index2], CHECK);
      add(labels[index2], "text-sm text-gray-700");
    });
    return control;
  }
  getCheckboxControl(config) {
    const control = super.getCheckboxControl(config);
    const { container, formGroup, input, label, info, description, messages } = control;
    container.classList.add("mb-3");
    add(formGroup, "flex items-center gap-2");
    add(input, CHECK);
    add(label, "text-sm text-gray-700");
    if (config.titleHidden) {
      this.visuallyHidden(label);
    }
    container.appendChild(formGroup);
    formGroup.appendChild(input);
    formGroup.appendChild(label);
    if (isObject$1(config.info)) {
      label.appendChild(info.container);
    }
    container.appendChild(description);
    container.appendChild(messages);
    return control;
  }
  adaptForTableCheckboxControl(control, td) {
    super.adaptForTableCheckboxControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getSelectControl(config) {
    const control = super.getSelectControl(config);
    const { container, input } = control;
    if (!config.noSpacing) {
      container.classList.add("mb-3");
    }
    add(input, FIELD);
    return control;
  }
  adaptForTableSelectControl(control, td) {
    super.adaptForTableSelectControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getSwitcherSelect(config) {
    const control = super.getSwitcherSelect(config);
    add(control.input, FIELD);
    return control;
  }
  getSwitcherSelectInline(config) {
    const control = super.getSwitcherSelectInline(config);
    control.container.classList.add("mb-1");
    add(control.input, FIELD);
    return control;
  }
  getSwitcherModal(config) {
    const control = super.getSwitcherModal(config);
    add(control.trigger, "inline-flex items-center gap-1 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-medium text-white");
    add(control.dialogBody, "flex w-full flex-col gap-1");
    control.optionButtons.forEach((btn) => {
      add(btn, "w-full justify-center border-gray-100 bg-gray-100 px-3 py-1 text-sm text-gray-800 hover:bg-gray-200");
    });
    return control;
  }
  setSwitcherOptionActive(btn, active) {
    super.setSwitcherOptionActive(btn, active);
    btn.classList.toggle("bg-blue-600", active);
    btn.classList.toggle("border-blue-600", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("bg-gray-100", !active);
    btn.classList.toggle("border-gray-100", !active);
    btn.classList.toggle("text-gray-800", !active);
  }
  adaptForTableMultipleControl(control, td) {
    super.adaptForTableMultipleControl(control, td);
    control.container.classList.remove("mb-3");
  }
  getAlert(config) {
    return add(super.getAlert(config), "mb-3 rounded-md border border-red-200 bg-red-50 p-3");
  }
  getErrorFeedback(config) {
    return add(super.getErrorFeedback(config), "block break-words text-sm text-red-600");
  }
  getWarningFeedback(config) {
    return add(super.getWarningFeedback(config), "block break-words text-sm text-amber-600");
  }
  getRow() {
    return add(super.getRow(), "grid grid-cols-12 gap-x-4");
  }
  getCol(xs, sm, md, lg, offsetMd) {
    const col = super.getCol(xs, sm, md, lg, offsetMd);
    const classes = [COL_SPAN[xs], SM_COL_SPAN[sm], MD_COL_SPAN[md], LG_COL_SPAN[lg], MD_COL_START[offsetMd]];
    col.classList.add(...classes.filter(Boolean));
    return col;
  }
  /**
   * Vertical nav: stacked below the container's 36rem, side by side above it.
   * Uses Tailwind container queries instead of the injected nav styles.
   */
  getNavRow(variant, widthOptions = {}) {
    if (variant === "horizontal") {
      return super.getNavRow(variant, widthOptions);
    }
    const row = add(document.createElement("div"), "jedi-nav-row flex flex-wrap gap-4 @container");
    const tabListCol = add(document.createElement("div"), "jedi-col jedi-nav-list-col w-full @xl:w-auto @xl:max-w-(--jedi-nav-max-width) @xl:min-w-(--jedi-nav-min-width)");
    const tabContentCol = add(document.createElement("div"), "jedi-col jedi-nav-content-col w-full min-w-0 @xl:w-auto @xl:flex-1");
    tabListCol.style.setProperty("--jedi-nav-max-width", widthOptions.maxWidth ?? "40%");
    if (widthOptions.minWidth) tabListCol.style.setProperty("--jedi-nav-min-width", widthOptions.minWidth);
    return { row, tabListCol, tabContentCol };
  }
  getTabList(config) {
    const tabList = super.getTabList(config);
    tabList.classList.add("mb-3", "flex", "list-none", "gap-1", "p-0");
    if (config.variant === "horizontal") {
      tabList.classList.add("flex-wrap", "border-b", "border-gray-200", "pb-1");
    } else {
      tabList.classList.add("flex-col");
    }
    return tabList;
  }
  getTab(config) {
    const tab = super.getTab(config);
    add(tab.link, "flex items-center rounded-md px-3 py-2 text-sm text-gray-700 no-underline hover:bg-gray-100 [&.active]:bg-blue-600 [&.active]:text-white");
    add(tab.arrayActions, "shrink-0 whitespace-nowrap");
    add(tab.text, "mx-2 grow");
    if (config.hasErrors) {
      const warning = tab.text.querySelector(".jedi-nav-warning");
      if (warning) {
        tab.text.removeChild(warning);
        add(warning, "shrink-0 whitespace-nowrap");
        tab.link.appendChild(warning);
      }
    }
    if (config.active) {
      tab.link.classList.add("active");
    }
    tab.link.addEventListener("click", (event) => {
      event.preventDefault();
      this.activateTab(tab, tab.link.getAttribute("href").slice(1));
    });
    return tab;
  }
  activateTab(tab, paneId) {
    const pane = document.getElementById(paneId);
    if (!pane) return;
    Array.from(tab.list.parentElement.children).forEach((item) => {
      var _a;
      const active = item === tab.list;
      item.classList.toggle("active", active);
      (_a = item.firstElementChild) == null ? void 0 : _a.classList.toggle("active", active);
    });
    Array.from(pane.parentElement.children).filter((el) => el.classList.contains("jedi-tab-pane")).forEach((el) => {
      el.classList.toggle("hidden", el !== pane);
      el.classList.toggle("active", el === pane);
    });
  }
  getTable() {
    const table = super.getTable();
    add(table.container, "overflow-x-auto");
    add(table.table, "w-full text-sm align-middle");
    return table;
  }
  setTabPaneAttributes(element, active, id) {
    super.setTabPaneAttributes(element, active, id);
    element.classList.toggle("hidden", !active);
    element.classList.toggle("active", active);
  }
  visuallyHidden(element) {
    element.classList.add("sr-only");
  }
  visuallyVisible(element) {
    element.classList.remove("sr-only");
  }
}
function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isContainer(value) {
  return value !== null && typeof value === "object";
}
function unsupported(path, detail) {
  throw new Error(`Jedison: unsupported JSONPath "${path}" — ${detail}. Supported: $, .name, ['name'], [n], *, and .. (no filters, slices, or functions).`);
}
function splitUnion(content) {
  const parts = [];
  let current = "";
  let quote = null;
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (quote) {
      if (char === quote) quote = null;
      current += char;
    } else if (char === "'" || char === '"') {
      quote = char;
      current += char;
    } else if (char === ",") {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  parts.push(current);
  return parts;
}
function parseBracket(content, path) {
  const trimmed = content.trim();
  if (trimmed === "*") {
    return [{ type: "wildcard" }];
  }
  if (trimmed.includes("?")) unsupported(path, "filter expressions are not supported");
  if (trimmed.includes("(")) unsupported(path, "function extensions are not supported");
  return splitUnion(trimmed).map((raw) => {
    const part = raw.trim();
    if (part.startsWith("'") && part.endsWith("'") || part.startsWith('"') && part.endsWith('"')) {
      return { type: "name", value: part.slice(1, -1) };
    }
    if (/^-?\d+$/.test(part)) {
      return { type: "index", value: parseInt(part, 10) };
    }
    if (part.includes(":")) unsupported(path, "array slices are not supported");
    unsupported(path, `cannot parse selector "${part}"`);
  });
}
function tokenize(path) {
  if (typeof path !== "string" || path[0] !== "$") {
    unsupported(path, 'must start with "$"');
  }
  const steps = [];
  let i = 1;
  const readName = () => {
    const start = i;
    while (i < path.length && path[i] !== "." && path[i] !== "[") i++;
    const name = path.slice(start, i);
    if (name === "") unsupported(path, 'empty name after "."');
    if (name.includes("(")) unsupported(path, "function extensions are not supported");
    return name;
  };
  const readDotSelector = (descendant) => {
    if (path[i] === "*") {
      i++;
      steps.push({ descendant, selectors: [{ type: "wildcard" }] });
    } else {
      steps.push({ descendant, selectors: [{ type: "name", value: readName() }] });
    }
  };
  const readBracket = (descendant) => {
    i++;
    let content = "";
    let quote = null;
    while (i < path.length && (quote || path[i] !== "]")) {
      const char = path[i];
      if (quote) {
        if (char === quote) quote = null;
      } else if (char === "'" || char === '"') {
        quote = char;
      }
      content += char;
      i++;
    }
    if (path[i] !== "]") unsupported(path, 'unterminated "["');
    i++;
    steps.push({ descendant, selectors: parseBracket(content, path) });
  };
  while (i < path.length) {
    if (path[i] === "." && path[i + 1] === ".") {
      i += 2;
      if (path[i] === "[") readBracket(true);
      else readDotSelector(true);
    } else if (path[i] === ".") {
      i++;
      readDotSelector(false);
    } else if (path[i] === "[") {
      readBracket(false);
    } else {
      unsupported(path, `unexpected character "${path[i]}"`);
    }
  }
  return steps;
}
function withDescendants(nodeRef) {
  const list = [nodeRef];
  const walk2 = (container) => {
    if (Array.isArray(container)) {
      container.forEach((value, index2) => {
        list.push({ parent: container, key: index2, value });
        walk2(value);
      });
    } else if (isObject(container)) {
      Object.keys(container).forEach((key) => {
        list.push({ parent: container, key, value: container[key] });
        walk2(container[key]);
      });
    }
  };
  walk2(nodeRef.value);
  return list;
}
function applySelector(container, selector, out) {
  if (!isContainer(container)) return;
  if (selector.type === "wildcard") {
    if (Array.isArray(container)) {
      container.forEach((value, index2) => out.push({ parent: container, key: index2, value }));
    } else {
      Object.keys(container).forEach((key) => out.push({ parent: container, key, value: container[key] }));
    }
    return;
  }
  if (selector.type === "name") {
    if (isObject(container) && Object.prototype.hasOwnProperty.call(container, selector.value)) {
      out.push({ parent: container, key: selector.value, value: container[selector.value] });
    }
    return;
  }
  if (selector.type === "index") {
    if (Array.isArray(container)) {
      const index2 = selector.value < 0 ? container.length + selector.value : selector.value;
      if (index2 >= 0 && index2 < container.length) {
        out.push({ parent: container, key: index2, value: container[index2] });
      }
    }
  }
}
function selectNodes(root, path) {
  const steps = tokenize(path);
  let current = [{ parent: null, key: null, value: root }];
  for (const step of steps) {
    const bases = step.descendant ? current.flatMap(withDescendants) : current;
    const next = [];
    for (const node of bases) {
      for (const selector of step.selectors) {
        applySelector(node.value, selector, next);
      }
    }
    current = next;
  }
  return current;
}
function applyUpdate(nodeRef, update) {
  const { parent, key, value } = nodeRef;
  const incoming = clone(update);
  if (isArray(value)) {
    if (isArray(incoming)) value.push(...incoming);
    else value.push(incoming);
    return;
  }
  if (isObject$1(value) && isObject$1(incoming)) {
    combineDeep(value, incoming);
    return;
  }
  if (parent === null) {
    throw new Error("Jedison: overlay cannot replace the root schema with a non-object update.");
  }
  parent[key] = incoming;
}
function applyRemove(nodes) {
  if (nodes.some((node) => node.parent === null)) {
    throw new Error("Jedison: overlay cannot remove the root schema.");
  }
  nodes.filter((node) => node.parent && !isArray(node.parent)).forEach((node) => {
    delete node.parent[node.key];
  });
  const arrayGroups = /* @__PURE__ */ new Map();
  nodes.filter((node) => isArray(node.parent)).forEach((node) => {
    if (!arrayGroups.has(node.parent)) arrayGroups.set(node.parent, []);
    arrayGroups.get(node.parent).push(node.key);
  });
  arrayGroups.forEach((indices, array) => {
    indices.sort((a, b) => b - a).forEach((index2) => array.splice(index2, 1));
  });
}
function applyOverlay(schema, overlay) {
  const result = clone(schema);
  if (overlay === null || typeof overlay === "undefined") {
    return result;
  }
  if (!isObject$1(overlay) || !isArray(overlay.actions)) {
    throw new Error('Jedison: overlay must be an object with an "actions" array.');
  }
  overlay.actions.forEach((action, index2) => {
    if (!isObject$1(action) || typeof action.target !== "string") {
      throw new Error(`Jedison: overlay action ${index2} must be an object with a string "target".`);
    }
    const nodes = selectNodes(result, action.target);
    if (nodes.length === 0) return;
    if (action.remove === true) {
      applyRemove(nodes);
    } else if (typeof action.update !== "undefined") {
      nodes.forEach((node) => applyUpdate(node, action.update));
    }
  });
  return result;
}
const index = {
  Schema,
  Utils,
  Editor,
  EditorBoolean,
  EditorBooleanRadios: EditorRadios,
  EditorBooleanSelect,
  EditorBooleanCheckbox,
  EditorString,
  EditorStringRadios,
  EditorStringSelect,
  EditorStringTextarea,
  EditorStringAwesomplete,
  EditorStringPickr,
  EditorStringInput,
  EditorNumberRange,
  EditorNumber,
  EditorNumberRadios,
  EditorNumberSelect,
  EditorNumberInput,
  EditorObjectGrid,
  EditorObjectCategories,
  EditorObjectNav,
  EditorObjectAccordion,
  EditorObjectHorizontal,
  EditorObjectRadios,
  EditorObject,
  EditorArrayChoices,
  EditorArrayTomSelect,
  EditorArrayNav,
  EditorArray,
  EditorMultiple,
  EditorIfThenElse,
  EditorNull,
  Theme,
  ThemeBootstrap3,
  ThemeBootstrap4,
  ThemeBootstrap5,
  ThemeTailwind4,
  RefParser,
  Create: Jedison,
  version,
  SchemaGenerator,
  applyOverlay
};
export {
  index as default
};
//# sourceMappingURL=jedison.js.map
