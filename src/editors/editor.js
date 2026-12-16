import { combineDeep, compileTemplate, escapeHtml, filterAttributes, isArray, isObject, isSet, isString, pathToAttribute } from '../helpers/utils.js'
import { getSchemaDescription, getSchemaSummary, getSchemaTitle, getSchemaType, getSchemaXOption } from '../helpers/schema.js'

/**
 * Represents an Editor instance.
 * @extends EventEmitter
 */
class Editor {
  constructor (instance) {
    /**
     * A reference to the Instance being controlled by this editor.
     * @type {Jedison}
     */
    this.instance = instance

    /**
     * Theme instance used to build the Editor user interface.
     * @type {Theme}
     */
    this.theme = null

    /**
     * The user interface html for this editor
     * @type {HTMLElement}
     */
    this.control = null

    /**
     * Disabled status for this editor user interface
     * @type {boolean}
     */
    this.disabled = false

    /**
     * Read only status for this editor user interface
     * @type {boolean}
     */
    this.readOnly = this.instance.isReadOnly()

    /**
     * Deprecated status for this editor user interface
     * @type {boolean}
     */
    this.deprecated = this.instance.isDeprecated()

    this.showingValidationErrors = false

    this.markdownEnabled = false
    this.purifyEnabled = false

    this.title = null
    this.description = null

    /**
     * Array to store event listeners for cleanup
     * @type {Array}
     */
    this.storedEventListeners = []

    /**
     * Event listeners for schema-defined buttons (`x-buttons`). Kept separate
     * from storedEventListeners because some editors' refreshUI() (e.g.
     * EditorArrayNav) clears that list on every refresh, while the buttons
     * live on control.container which refreshUI() never rebuilds - see
     * issue #79.
     * @type {Array}
     */
    this.schemaButtonListeners = []

    this.init()
    this.build()
    this.setAttributes()
    this.setReadOnlyAttribute()
    this.setDeprecatedAttribute()
    this.addEventListeners()
    this.setVisibility()
    this.setContainerAttributes()
    this.appendSchemaButtons()
    this.refreshUI()

    const alwaysShowErrors = this.instance.jedison.getOption('showErrors') === 'always' || getSchemaXOption(this.instance.schema, 'showErrors') === 'always'

    if (alwaysShowErrors) {
      this.showValidationErrors(this.instance.getErrors())
    }

    const valueChangeHandler = () => {
      this.refreshUI()
      if (!this.instance.jedison.settingInitialData) {
        this.showValidationErrors(this.instance.getErrors())
      }
    }

    this.instance.on('change', valueChangeHandler)
  }

  static resolves (schema) {}

  /**
   * Resolution priority used by UiResolver to order candidate editors before
   * scanning them with resolves(). Higher values are tried first. Editors
   * that don't override this share the default and keep their relative
   * declaration order (stable sort).
   */
  static priority () {
    return 0
  }

  /**
   * Whether this editor already renders a heading for each of its children
   * (e.g. an accordion toggle or a nav tab label), so a child editor can
   * skip drawing its own duplicate heading/panel when embedded here.
   */
  static providesChildHeading () {
    return false
  }

  /**
   * Initializes the editor
   */
  init () {
    this.theme = this.instance.jedison.theme
    const parseMarkdownOption = getSchemaXOption(this.instance.schema, 'parseMarkdown') ?? this.instance.jedison.getOption('parseMarkdown')
    this.markdownEnabled = Boolean(parseMarkdownOption) && typeof window !== 'undefined' && Boolean(window.marked)
    if (parseMarkdownOption && !this.markdownEnabled && typeof window !== 'undefined') {
      console.warn('Jedison: parseMarkdown is enabled but window.marked was not found. Markdown will not be parsed.')
    }
    this.purifyEnabled = getSchemaXOption(this.instance.schema, 'purifyHtml') ?? this.instance.jedison.getOption('purifyHtml')

    // remembers markdown/HTML already computed for this editor, so an
    // unrelated value change elsewhere doesn't force a re-parse here
    this.markdownCache = new Map()
    this.purifyCache = new Map()
  }

  /**
   * Gets the JSON Pointer level by counting how many "/" it has
   */
  getLevel () {
    return (this.instance.path.match(/\//g) || []).length
  }

  setVisibility () {
    const schemaOptionHidden = getSchemaXOption(this.instance.schema, 'hidden')

    if (isSet(schemaOptionHidden) && schemaOptionHidden === true) {
      this.control.container.style.display = 'none'
      this.control.container.setAttribute('aria-hidden', 'true')
    }
  }

  /**
   * Sets container attributes like data-path and data-type
   */
  setContainerAttributes () {
    this.control.container.setAttribute('data-level', this.getLevel())
    this.control.container.setAttribute('data-path', this.instance.path)
    this.control.container.setAttribute('data-type', getSchemaType(this.instance.schema))

    const schemaContainerAttributes = getSchemaXOption(this.instance.schema, 'containerAttributes')

    if (isSet(schemaContainerAttributes) && isObject(schemaContainerAttributes)) {
      for (const [key, value] of Object.entries(schemaContainerAttributes)) {
        if (key === 'class') {
          const classes = value.split(' ')
          classes.forEach((cls) => {
            this.control.container.classList.add(cls)
          })
        } else {
          this.control.container.setAttribute(key, value)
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
  appendSchemaButtons () {
    const buttons = getSchemaXOption(this.instance.schema, 'buttons')

    if (!isArray(buttons)) {
      return
    }

    const domPurifyOptions = this.instance.jedison.getOption('domPurifyOptions')

    buttons.forEach((config) => {
      if (!isObject(config)) {
        return
      }

      const rawLabel = isString(config.label) ? config.label : ''
      const label = this.purifyEnabled ? this.purifyContent(rawLabel, domPurifyOptions) : rawLabel

      const attributes = filterAttributes(config.attributes)

      const button = this.theme.getXButton({ label, attributes })

      this.control.container.appendChild(button)

      const eventName = (isObject(config.event) && isString(config.event.name)) ? config.event.name : null

      if (!eventName) {
        return
      }

      const handler = () => {
        const jedison = this.instance.jedison

        jedison.emit('jedison:' + eventName, {
          jedison,
          editor: this,
          path: this.instance.path
        })
      }

      button.addEventListener('click', handler)

      this.schemaButtonListeners.push({
        element: button,
        eventType: 'click',
        handler
      })
    })
  }

  /**
   * Builds the editor control and appends it to the editor container
   */
  build () {
  }

  adaptForTable () {}

  // eslint-disable-next-line no-unused-vars
  adaptForHorizontal (labelCol, inputCol) {}

  /**
   * Adds attributes to generated html elements if specified in schema x-options
   */
  setAttributes () {
    const input = this.control.input

    if (isSet(input)) {
      const inputAttributes = getSchemaXOption(this.instance.schema, 'inputAttributes')

      if (isObject(inputAttributes)) {
        for (const [key, value] of Object.entries(inputAttributes)) {
          input.setAttribute(key, value)
        }
      }
    }
  }

  /**
   * Text-like fields honour the native `readonly` attribute (focusable and
   * copyable); selects, checkboxes, radios and the like do not.
   */
  isTextLike (element) {
    if (element.tagName === 'TEXTAREA') {
      return true
    }

    return element.tagName === 'INPUT' && !['checkbox', 'radio', 'range', 'color', 'file', 'button', 'submit', 'reset', 'image', 'hidden'].includes(element.type)
  }

  setReadOnlyAttribute () {
    if (this.readOnly) {
      const inputElements = this.control.container.querySelectorAll('input, textarea, select')
      inputElements.forEach((element) => {
        if (this.isTextLike(element)) {
          element.setAttribute('readonly', '')
        } else {
          element.setAttribute('always-disabled', '')
        }
      })
    }
  }

  /**
   * Marks the control container so integrators can target deprecated fields
   * via CSS/JS and decide what to do with them (badge, hide, warn, etc.).
   * Theme-agnostic: operates on the built DOM rather than the theme's
   * control-building methods, so it applies uniformly across all themes.
   */
  setDeprecatedAttribute () {
    if (this.deprecated) {
      this.control.container.classList.add('jedi-deprecated')
    }
  }

  getIdFromPath (path) {
    const optionId = this.instance.jedison.getOption('id')
    return optionId ? optionId + '-' + pathToAttribute(path) : pathToAttribute(path)
  }

  /**
   * Determines the event type to use for validation trigger based on showErrors option
   * @returns {string} - 'input' or 'change'
   */
  getValidationEventType () {
    const showErrors = getSchemaXOption(this.instance.schema, 'showErrors') ?? this.instance.jedison.getOption('showErrors')
    return showErrors === 'input' ? 'input' : 'change'
  }

  /**
   * Add event listeners to ui elements
   */
  addEventListeners () {
  }

  /**
   * Clears any stored event listeners that might persist
   * This method can be overridden by subclasses to provide custom cleanup logic
   */
  clearStoredEventListeners () {
    if (this.storedEventListeners) {
      this.storedEventListeners.forEach(listener => {
        if (listener.element && listener.handler) {
          listener.element.removeEventListener(listener.eventType || 'click', listener.handler)
        }
      })
    }
    this.storedEventListeners = []
  }

  /**
   * Clears the click listeners registered by appendSchemaButtons(). Separate
   * from clearStoredEventListeners() so editors that clear the latter on
   * every refreshUI() (e.g. EditorArrayNav) don't also detach the schema
   * buttons, which are only ever appended once and never rebuilt (issue #79).
   */
  clearSchemaButtonListeners () {
    if (this.schemaButtonListeners) {
      this.schemaButtonListeners.forEach(listener => {
        if (listener.element && listener.handler) {
          listener.element.removeEventListener(listener.eventType || 'click', listener.handler)
        }
      })
    }
    this.schemaButtonListeners = []
  }

  /**
   * Shows validation error messages in the editor container.
   */
  showValidationErrors (errors, force = false) {
    errors = errors.filter((error) => {
      return error.path === this.instance.path
    })

    this.control.messages.innerHTML = ''
    this.showingValidationErrors = false
    this.setAriaInvalid(false)

    const neverShowErrors = this.instance.jedison.getOption('showErrors') === 'never' || getSchemaXOption(this.instance.schema, 'showErrors') === 'never'

    if ((neverShowErrors && !force) || errors.length === 0) {
      return
    }

    const muteValidationMessages = getSchemaXOption(this.instance.schema, 'muteValidationMessages') ?? this.instance.jedison.getOption('muteValidationMessages') ?? []

    let hasErrors = false

    errors.forEach((error) => {
      if (muteValidationMessages.includes(error.constraint)) {
        return
      }

      error.messages.forEach((message) => {
        let invalidFeedback

        if (error.type === 'error') {
          hasErrors = true
          invalidFeedback = this.getErrorFeedback({
            message: this.purifyMessage(message)
          })
        } else {
          invalidFeedback = this.getWarningFeedback({
            message: this.purifyMessage(message)
          })
        }

        this.control.messages.appendChild(invalidFeedback)
      })
    })

    if (hasErrors) {
      this.setAriaInvalid(true)
    }

    this.showingValidationErrors = true
  }

  setAriaInvalid (invalid) {
    if (this.control.input) {
      if (invalid) {
        this.control.input.setAttribute('aria-invalid', 'true')
      } else {
        this.control.input.removeAttribute('aria-invalid')
      }
    }
  }

  /**
   * Get an error message container
   */
  getErrorFeedback (config) {
    return this.theme.getErrorFeedback(config)
  }

  /**
   * Get an error message container
   */
  getWarningFeedback (config) {
    return this.theme.getWarningFeedback(config)
  }

  /**
   * Disables the editor
   */
  disable () {
    this.disabled = true
    this.refreshUI()
  }

  /**
   * Enables the editor
   */
  enable () {
    this.disabled = false
    this.refreshUI()
  }

  /**
   * Messages can contain data, like property names, so they are purified like titles are
   */
  purifyMessage (message) {
    return this.purifyEnabled ? this.purifyContent(message, this.instance.jedison.getOption('domPurifyOptions')) : message
  }

  /**
   * Clean out HTML tags from txt
   */
  purifyContent (content, domPurifyOptions) {
    if (this.instance.jedison.getOption('purifyHtml') && typeof window !== 'undefined' && window.DOMPurify) {
      const cacheKey = JSON.stringify([content, domPurifyOptions])

      if (this.purifyCache.has(cacheKey)) {
        return this.purifyCache.get(cacheKey)
      }

      const clean = window.DOMPurify.sanitize(content, domPurifyOptions)
      this.purifyCache.set(cacheKey, clean)
      return clean
    } else {
      // an inert document, an element that is not attached still loads images and runs their handlers
      return new window.DOMParser().parseFromString(content, 'text/html').body.textContent
    }
  }

  getHtmlFromMarkdown (content) {
    if (this.markdownCache.has(content)) {
      return this.markdownCache.get(content)
    }

    const html = window.marked.parse(content)
    this.markdownCache.set(content, html)
    return html
  }

  getTitle () {
    let titleFromSchema = false
    // the key can come from the data, and it is plain text, not html
    const key = this.instance.getKey()
    this.title = isSet(key) ? escapeHtml(key) : key

    const schemaTitle = getSchemaTitle(this.instance.schema)

    if (isSet(schemaTitle)) {
      this.title = schemaTitle
      titleFromSchema = true
    }

    if (titleFromSchema) {
      this.title = compileTemplate(this.title, this.instance.getTemplateData(this.title))
      this.title = this.markdownEnabled ? this.getHtmlFromMarkdown(this.title) : this.title

      const domPurifyOptions = combineDeep({}, this.instance.jedison.getOption('domPurifyOptions'), {
        FORBID_TAGS: ['p']
      })

      this.title = this.purifyEnabled ? this.purifyContent(this.title, domPurifyOptions) : this.title
    }

    return this.title
  }

  getDescription () {
    const summary = getSchemaSummary(this.instance.schema)
    const fullDescription = this.instance.schema.description

    // x-summary is shown instead of the description; the full description stays
    // reachable behind a native <details> toggle (collapsed by default)
    if (isSet(summary) && isString(fullDescription) && fullDescription !== summary) {
      const domPurifyOptions = this.instance.jedison.getOption('domPurifyOptions')
      const summaryPurifyOptions = combineDeep({}, domPurifyOptions, { FORBID_TAGS: ['p'] })

      this.description = '<details class="jedi-summary"><summary>' + this.renderAnnotation(summary, summaryPurifyOptions) + '</summary>' + this.renderAnnotation(fullDescription, domPurifyOptions) + '</details>'

      return this.description
    }

    const schemaDescription = getSchemaDescription(this.instance.schema)

    if (isSet(schemaDescription)) {
      this.description = this.renderAnnotation(schemaDescription, this.instance.jedison.getOption('domPurifyOptions'))
    }

    return this.description
  }

  renderAnnotation (text, domPurifyOptions) {
    let html = compileTemplate(text, this.instance.getTemplateData(this.description))
    html = this.markdownEnabled ? this.getHtmlFromMarkdown(html) : html

    return this.purifyEnabled ? this.purifyContent(html, domPurifyOptions) : html
  }

  getInfo (schema = null) {
    const _schema = schema ?? this.instance.schema
    const schemaInfo = getSchemaXOption(_schema, 'info')

    if (!isSet(schemaInfo)) {
      return schemaInfo
    }

    const domPurifyOptions = this.instance.jedison.getOption('domPurifyOptions')

    if (isSet(schemaInfo.title)) {
      schemaInfo.title = this.markdownEnabled ? this.getHtmlFromMarkdown(schemaInfo.title) : schemaInfo.title
      schemaInfo.title = this.purifyEnabled ? this.purifyContent(schemaInfo.title, domPurifyOptions) : schemaInfo.title
    }

    if (isSet(schemaInfo.content)) {
      schemaInfo.content = this.markdownEnabled ? this.getHtmlFromMarkdown(schemaInfo.content) : schemaInfo.content
      schemaInfo.content = this.purifyEnabled ? this.purifyContent(schemaInfo.content, domPurifyOptions) : schemaInfo.content
    }

    return schemaInfo
  }

  // Per-path view state on the shared root, so it survives an editor being
  // rebuilt or replaced (e.g. an if/then/else branch swap).
  getPersistentState (key, fallback) {
    const pathState = this.instance.jedison.persistentState[this.instance.path]
    const value = isSet(pathState) ? pathState[key] : undefined
    return isSet(value) ? value : fallback
  }

  setPersistentState (key, value) {
    const store = this.instance.jedison.persistentState

    if (!isSet(store[this.instance.path])) {
      store[this.instance.path] = {}
    }

    store[this.instance.path][key] = value
  }

  refreshLegendWarning () {}

  /**
   * Updates control UI when its state changes
   */
  refreshUI () {
    this.refreshDisabledState()
    this.refreshTemplates()
  }

  refreshDisabledState () {
    const interactiveElements = this.control.container.querySelectorAll('button, input, select, textarea')

    interactiveElements.forEach((element) => {
      if (this.disabled || (this.readOnly && !this.isTextLike(element)) || element.hasAttribute('always-disabled')) {
        element.setAttribute('disabled', '')
      } else {
        element.removeAttribute('disabled', '')
      }

      if (element.hasAttribute('always-enabled')) {
        element.removeAttribute('disabled', '')
      }
    })

    if (this.control.jsonData && this.control.jsonData.input) {
      this.control.jsonData.input.readOnly = this.disabled || this.readOnly
    }
  }

  refreshTemplates () {
    if (this.control.legendText && this.getTitle()) {
      this.control.legendText.innerHTML = this.getTitle()
    }

    if (this.control.labelText && this.getTitle()) {
      this.control.labelText.innerHTML = this.getTitle()
    }

    if (this.control.description && this.getDescription()) {
      this.control.description.innerHTML = this.getDescription()
    }
  }

  /**
   * Transforms the input value if necessary before value set
   */
  sanitize (value) {
    return value
  }

  /**
   * Refreshes the JSON data input size to match content
   */
  refreshJsonDataInputSize () {
    if (this.control && this.control.jsonData && this.control.jsonData.input) {
      const input = this.control.jsonData.input
      input.style.height = 'auto'
      input.style.height = input.scrollHeight + 'px'

      setTimeout(() => {
        if (input) {
          input.scrollTop = 0
        }
      })
    }
  }

  /**
   * Refreshes the JSON data input with current instance value
   */
  refreshJsonData () {
    if (this.control && this.control.jsonData && this.control.jsonData.input) {
      this.control.jsonData.input.value = JSON.stringify(this.instance.getValue(), null, 2)
    }
  }

  getNextChildPath (path) {
    const currentDepth = this.instance.path.split(this.instance.jedison.pathSeparator).length
    const targetSegments = path.split(this.instance.jedison.pathSeparator)
    if (targetSegments.length <= currentDepth) return null
    return targetSegments.slice(0, currentDepth + 1).join(this.instance.jedison.pathSeparator)
  }

  navigateTo (path) {
    if (path === this.instance.path) {
      this.control.container.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      return
    }
    const nextChildPath = this.getNextChildPath(path)
    if (!nextChildPath) return
    const child = this.instance.children.find(c => c.path === nextChildPath)
    if (child?.ui) {
      child.ui.navigateTo(path)
    }
  }

  /**
   * Destroys the editor
   */
  destroy () {
    this.clearStoredEventListeners()
    this.clearSchemaButtonListeners()

    if (this.control.container && this.control.container.parentNode) {
      this.control.container.parentNode.removeChild(this.control.container)
    }

    Object.keys(this).forEach((key) => {
      delete this[key]
    })
  }
}

export default Editor
