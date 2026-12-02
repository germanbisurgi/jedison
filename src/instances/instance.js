import EventEmitter from '../event-emitter.js'

import {
  clone, compileTemplate, different,
  equal,
  isSet,
  notSet,
  removeDuplicatesFromArray
} from '../helpers/utils.js'

import {
  getSchemaConst,
  getSchemaDefault, getSchemaDeprecated, getSchemaEnum,
  getSchemaReadOnly,
  getSchemaType, getSchemaXOption
} from '../helpers/schema.js'

/**
 * Represents a JSON instance.
 */
class Instance extends EventEmitter {
  constructor (config) {
    super()

    /**
     * A reference to the Jedison instance to which this instance belongs.
     * @type {Jedison}
     */
    this.jedison = config.jedison

    /**
     * The JSON Pointer of this instance (e.g. "#/address/street").
     * @type {string}
     */
    this.path = config.path || this.jedison.rootName

    /**
     * A JSON schema.
     * @type {boolean|object}
     */
    this.schema = config.schema

    /**
     * Original unmodified schema clone for validation.
     * @type {boolean|object}
     */
    this.originalSchema = config.originalSchema ?? clone(config.schema)

    /**
     * The json value of this instance.
     * @type {*}
     */
    this.value = isSet(config.value) ? config.value : undefined

    /**
     * Whether a value was passed in. The schema default must not overwrite it (issue #91).
     * @type {boolean}
     */
    this.hasInitialValue = isSet(config.value)

    /**
     * The active state of this instance. If false the editor is not participating
     * in the value.
     * @type {boolean}
     */
    this.isActive = true

    /**
     * The Parent instance of this instance.
     * @type {Instance|null}
     */
    this.parent = config.parent || null

    /**
     * Child instances of this instance.
     * @type {Instance[]}
     */
    this.children = []

    /**
     * The editor controlling this Instance if any
     * @type {Editor|null}
     */
    this.ui = null

    /**
     * Indicates whether the instance value changed.
     * @type {boolean}
     */
    this.isDirty = false

    this.watched = {}

    this.key = this.path.split(this.jedison.pathSeparator).pop()

    /**
     * This property is set by it parent if it happens to be an array instance.
     * @type {object}
     */
    this.arrayTemplateData = config.arrayTemplateData || {}

    this.init()
  }

  /**
   * Initializes and register the instance
   */
  init () {
    this.register()
    this.setInitialValue()
    this.prepare()
    this.setDefaultValue()

    this.registerWatcher()
    this.setValueFormTemplate()

    if (this.jedison.getOption('container')) {
      this.setUI()
    }

    this.on('notifyParent', (initiator) => {
      if (this.parent) {
        this.parent.isDirty = true
        this.parent.onChildChange(initiator)
      }
    })
  }

  /**
   * Sets the instance ui property. UI can be an editor instance or similar
   */
  setUI () {
    if (this.jedison.isEditor) {
      const EditorClass = this.jedison.uiResolver.getClass(this.schema)

      if (!EditorClass) {
        console.error(`Jedison: no editor could be resolved for the schema at "${this.path}". The field will not be rendered.`, this.schema)
        return
      }

      this.ui = new EditorClass(this)
    }
  }

  /**
   * Return the last part of the instance JSON Pointer
   */
  getKey () {
    return this.key
  }

  /**
   * Return the instance schema
   */
  getSchema () {
    return this.schema
  }

  /**
   * Adds a child instance reference to the instance list
   */
  register () {
    this.jedison.register(this)

    const registerChildRecursive = (child) => {
      this.jedison.register(child)
      child.getRegistrableChildren().forEach(registerChildRecursive)
    }

    this.getRegistrableChildren().forEach(registerChildRecursive)
  }

  /**
   * The child instances that register and unregister together with this instance
   */
  getRegistrableChildren () {
    return this.children ?? []
  }

  /**
   * Deletes a child instance reference from the instance list
   */
  unregister () {
    this.jedison.unregister(this)

    const unregisterChildRecursive = (child) => {
      this.jedison.unregister(child)
      child.getRegistrableChildren().forEach(unregisterChildRecursive)
    }

    this.getRegistrableChildren().forEach(unregisterChildRecursive)
  }

  /**
   * Sets the default value of the instance based on it's type
   */
  setInitialValue () {
    const enforceEnum = getSchemaXOption(this.schema, 'enforceEnum') ?? this.jedison.getOption('enforceEnum')
    const schemaEnum = getSchemaEnum(this.schema)

    if (isSet(schemaEnum) && !schemaEnum.includes(this.getValueRaw()) && isSet(schemaEnum[0]) && enforceEnum) {
      this.setValue(schemaEnum[0], false)
    }

    if (notSet(this.value)) {
      let value
      const schemaType = getSchemaType(this.schema)

      if (schemaType === 'boolean') value = false
      if (schemaType === 'number') value = 0.0
      if (schemaType === 'integer') value = 0
      if (schemaType === 'string') value = ''
      if (schemaType === 'array') value = []
      if (schemaType === 'object') value = {}
      if (schemaType === 'null') value = null

      this.value = value
    }
  }

  setDefaultValue () {
    const schemaDefault = getSchemaDefault(this.schema)

    if (isSet(schemaDefault) && !this.hasInitialValue) {
      this.setValue(schemaDefault, false)
    }

    const enforceConst = getSchemaXOption(this.schema, 'enforceConst') ?? this.jedison.getOption('enforceConst')

    if (isSet(enforceConst) && equal(enforceConst, true)) {
      const schemaConst = getSchemaConst(this.schema)

      if (isSet(schemaConst)) {
        this.setValue(schemaConst, false)
      }
    }
  }

  registerWatcher () {
    const watch = getSchemaXOption(this.schema, 'watch')

    if (!isSet(watch)) return

    Object.entries(watch).forEach(([name, path]) => {
      this.jedison.watch(path, () => {
        this.updateWatchedData(name, path)
      })
    })
  }

  updateWatchedData (name, path) {
    const instance = this.jedison.getInstance(path)

    if (!isSet(instance)) {
      return
    }

    if (instance) {
      this.watched[name] = {
        value: instance.getValue(),
        schema: instance.getSchema(),
        properties: instance.schema.properties ? Object.keys(instance.schema.properties) : []
      }
    }

    this.setValueFormTemplate()
  }

  setValueFormTemplate () {
    const template = getSchemaXOption(this.schema, 'template')

    if (!isSet(template)) return

    if (template) {
      this.setValue(compileTemplate(template, this.watched))
    }
  }

  /**
   * Returns the value of the instance
   */
  getValue () {
    return clone(this.value)
  }

  /**
   * Returns the value of the instance without cloning (internal read-only use)
   */
  getValueRaw () {
    return this.value
  }

  /**
   * Returns the data that will replace placeholders in titles, descriptions (e.g. "{{ i1 }} {{ value.title }}")
   */
  getTemplateData (template) {
    const templateData = {
      ...this.arrayTemplateData,
      value: this.getValueRaw(),
      settings: this.jedison.getOption('settings')
    }

    // Add string length and remaining to template data
    if (typeof this.value === 'string') {
      templateData.length = this.value.length
      if (typeof this.schema.maxLength === 'number') {
        templateData.remaining = this.schema.maxLength - this.value.length
      }
    }

    if (template?.includes('{{ functions.')) {
      templateData.functions = this.resolveTemplateFunctions(
        this.jedison.getOption('functions')
      )
    }

    // Add parent data if parent exists
    if (this.parent) {
      templateData.parent = this.parent.getTemplateData()
    }

    return templateData
  }

  resolveTemplateFunctions (functionsObject = {}) {
    const context = {
      instance: this
    }

    return Object.fromEntries(Object.entries(functionsObject).map(([functionName, functionValue]) => [functionName, functionValue(context)]))
  }

  purify (value) {
    const purifyData = getSchemaXOption(this.schema, 'purifyData') ?? this.jedison.getOption('purifyData')

    if (typeof value === 'string' && purifyData && typeof window !== 'undefined' && window.DOMPurify) {
      const clean = window.DOMPurify.sanitize(value)

      // DOMPurify returns html, so plain text like "a < b" would come back as "a &lt; b".
      // When the text it holds is the same as the input, nothing was removed and the input stays.
      const cleanText = new window.DOMParser().parseFromString(clean, 'text/html').body.textContent
      value = cleanText === value ? value : clean
    }

    return value
  }

  /**
   * Sets the instance value
   * @returns {*} The final value after constraint enforcement
   */
  setValue (newValue, notifyParent = true, initiator = 'api') {
    // A value being set always implies the instance participates in the
    // result, even if it was previously deactivated (e.g. a non-required
    // property under x-deactivateNonRequired). Otherwise a setValue() call
    // reaching an inactive descendant directly (bypassing the parent's
    // refreshInstances(), which activates children explicitly) updates the
    // instance's own value while the parent's aggregation keeps ignoring it.
    const wasInactive = !this.isActive
    if (wasInactive) {
      this.isActive = true
    }

    // zero-cost bail-out
    if (this.value === newValue && !wasInactive) {
      return this.value
    }

    const purifiedValue = this.purify(newValue)
    const wasPurified = newValue !== purifiedValue
    newValue = purifiedValue

    // Only check const enforcement if necessary
    const enforceConst = getSchemaXOption(this.schema, 'enforceConst') ?? this.jedison.getOption('enforceConst')
    if (isSet(enforceConst) && equal(enforceConst, true)) {
      const schemaConst = getSchemaConst(this.schema)
      if (isSet(schemaConst)) {
        newValue = schemaConst
      }
    }

    // Only do expensive comparison if values might be different
    if (!wasPurified && !different(this.value, newValue) && !wasInactive) {
      return this.value
    }

    this.value = newValue
    this.isDirty = true

    // Only emit events if value actually changed
    this.emit('set-value', newValue, initiator)
    this.emit('change', initiator)
    this.jedison.emit('instance-change', this, initiator)

    if (notifyParent) {
      this.emit('notifyParent', initiator)
    }

    return this.value
  }

  /**
   * Fires when a child's instance state changes
   */
  onChildChange (initiator) {
  }

  /**
   * Returns an array of validation error messages
   */
  getErrors () {
    if (!this.isActive) {
      return []
    }

    let ancestor = this.parent
    while (ancestor) {
      if (!ancestor.isActive) {
        return []
      }
      ancestor = ancestor.parent
    }

    return removeDuplicatesFromArray(
      this.jedison.validator.getErrors(this.getValueRaw(), this.originalSchema, this.getKey(), this.path)
    )
  }

  /**
   * Returns true if any leaf descendant is showing validation errors.
   * Only checks leaves to avoid stale container-level constraint flags.
   */
  hasNestedValidationErrors () {
    if (this.children.length === 0) {
      return !!(this.ui && this.ui.showingValidationErrors)
    }
    return this.children.some(child => child.hasNestedValidationErrors())
  }

  /**
   * Prepare data before building the editor
   */
  prepare () {
  }

  /**
   * Activates the instance
   */
  activate () {
    if (this.isActive === false) {
      this.isActive = true
      this.emit('notifyParent')
    }
  }

  /**
   * Deactivates the instance
   */
  deactivate () {
    if (this.isActive === true) {
      this.isActive = false
      this.emit('notifyParent')
    }
  }

  /**
   * Returns true if this instance is read only
   */
  isReadOnly () {
    if (getSchemaReadOnly(this.schema) === true) {
      return true
    }

    return this.parent ? this.parent.isReadOnly() : this.jedison.getOption('readOnly') === true
  }

  /**
   * Returns true if this instance's own schema is marked deprecated.
   * Unlike isReadOnly(), this does not cascade to/from the parent: per the
   * JSON Schema spec, "deprecated" applies only to the exact instance
   * location it's declared on.
   */
  isDeprecated () {
    return getSchemaDeprecated(this.schema) === true
  }

  /**
   * Destroy the instance and it's children
   */
  destroy () {
    this.unregister()

    this.listeners = null

    if (this.children.length > 0) {
      this.children.forEach((child) => child.destroy())
      this.children = []
    }

    if (this.ui) {
      this.ui.destroy()
      this.ui = null
    }

    Object.keys(this).forEach((key) => {
      this[key] = null
    })

    super.destroy()
  }
}

export default Instance
