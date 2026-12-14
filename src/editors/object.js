import Editor from './editor.js'
import {
  compileTemplate,
  equal,
  hasOwn,
  isObject,
  isSet, isString,
  pathToAttribute,
  compilePattern,
  escapeHtml
} from '../helpers/utils.js'
import {
  getSchemaAdditionalProperties,
  getSchemaPatternProperties,
  getSchemaProperties,
  getSchemaTitle, getSchemaType,
  getSchemaXOption
} from '../helpers/schema.js'

/**
 * Represents an EditorObject instance.
 * @extends Editor
 */
class EditorObject extends Editor {
  static resolves (schema) {
    return getSchemaType(schema) === 'object'
  }

  getObjectControlConfig () {
    let addProperty = true
    const additionalProperties = getSchemaAdditionalProperties(this.instance.schema)
    const patternProperties = getSchemaPatternProperties(this.instance.schema)

    // `additionalProperties: false` only blocks names that match neither `properties`
    // nor `patternProperties` (issue #82) - keep the control when patternProperties
    // still allows adding a matching name; addProperty() enforces the pattern itself.
    if (isSet(additionalProperties) && additionalProperties === false && !isSet(patternProperties)) {
      addProperty = false
    }

    const objectAdd = getSchemaXOption(this.instance.schema, 'objectAdd') ?? this.instance.jedison.getOption('objectAdd')
    if (isSet(objectAdd) && objectAdd === false) {
      addProperty = false
    }

    let enablePropertiesToggle = false

    if (isSet(this.instance.jedison.getOption('enablePropertiesToggle'))) {
      enablePropertiesToggle = this.instance.jedison.getOption('enablePropertiesToggle')
    }

    const schemaEnablePropertiesToggle = getSchemaXOption(this.instance.schema, 'enablePropertiesToggle')

    if (isSet(schemaEnablePropertiesToggle)) {
      enablePropertiesToggle = schemaEnablePropertiesToggle
    }

    return {
      title: this.getTitle(),
      description: this.getDescription(),
      titleHidden: getSchemaXOption(this.instance.schema, 'titleHidden') ?? this.isEmbeddedInParentChrome(),
      id: this.getIdFromPath(this.instance.path),
      enablePropertiesToggle: enablePropertiesToggle,
      addProperty: addProperty,
      enableCollapseToggle: getSchemaXOption(this.instance.schema, 'enableCollapseToggle') ?? this.instance.jedison.getOption('enableCollapseToggle'),
      startCollapsed: getSchemaXOption(this.instance.schema, 'startCollapsed') ?? this.instance.jedison.getOption('startCollapsed'),
      readOnly: this.instance.isReadOnly(),
      info: this.getInfo(),
      editJsonData: getSchemaXOption(this.instance.schema, 'editJsonData') ?? this.instance.jedison.getOption('editJsonData'),
      jsonDataContent: this.instance.jedison.translator.translate(this.instance.isReadOnly() ? 'viewJson' : 'editJson'),
      propertiesToggleContent: getSchemaXOption(this.instance.schema, 'propertiesToggleContent') ?? this.instance.jedison.translator.translate('propertiesToggle'),
      collapseToggleContent: getSchemaXOption(this.instance.schema, 'collapseToggleContent') ?? this.instance.jedison.translator.translate('collapseToggle'),
      addPropertyContent: getSchemaXOption(this.instance.schema, 'addPropertyContent') ?? this.instance.jedison.translator.translate('objectAddProperty'),
      isAccordion: false,
      titleIconClass: getSchemaXOption(this.instance.schema, 'titleIconClass')
    }
  }

  isEmbeddedInParentChrome () {
    const autoFlat = getSchemaXOption(this.instance.schema, 'autoFlat') ?? this.instance.jedison.getOption('autoFlat')
    if (!autoFlat) return false
    const parentInstance = this.instance.parent
    if (!parentInstance) return false
    const ParentEditorClass = this.instance.jedison.uiResolver.getClass(parentInstance.schema)
    return !!ParentEditorClass?.providesChildHeading?.()
  }

  build () {
    this.propertyActivators = {}
    const explicitCard = getSchemaXOption(this.instance.schema, 'card')
    const globalCard = this.instance.jedison.getOption('card')
    const card = explicitCard ?? (this.isEmbeddedInParentChrome() ? false : globalCard)
    const config = this.getObjectControlConfig()
    this.control = card === false
      ? this.theme.getObjectControlFlat(config)
      : this.theme.getObjectControl(config)
    this.control.jsonData.input.value = JSON.stringify(this.instance.getValue(), null, 2)
  }

  announcePropertyAdded (propertyName, child) {
    const schemaTitle = getSchemaTitle(child.schema)
    const label = isSet(schemaTitle) ? schemaTitle : propertyName
    const ariaLiveMessage = this.theme.getAriaLiveMessage()
    ariaLiveMessage.textContent = label + ' ' + this.instance.jedison.translator.translate('objectPropertyAdded')
    this.control.ariaLive.appendChild(ariaLiveMessage)
  }

  /**
   * A name is only rejected when `additionalProperties: false` is enforced and the
   * name matches neither `properties` nor `patternProperties` (issue #82) - mirrors
   * the check InstanceObject.removeNotListedPropertiesFromValue() applies on setValue.
   */
  isAddPropertyNameAllowed (propertyName) {
    const additionalProperties = getSchemaAdditionalProperties(this.instance.schema)

    if (!isSet(additionalProperties) || additionalProperties !== false) {
      return true
    }

    const schemaEnforceAdditionalProperties = getSchemaXOption(this.instance.schema, 'enforceAdditionalProperties')
    const enforceAdditionalProperties = isSet(schemaEnforceAdditionalProperties) ? schemaEnforceAdditionalProperties : this.instance.jedison.getOption('enforceAdditionalProperties')

    if (!enforceAdditionalProperties) {
      return true
    }

    const declaredProperties = getSchemaProperties(this.instance.schema) || {}

    if (hasOwn(declaredProperties, propertyName)) {
      return true
    }

    const patternProperties = getSchemaPatternProperties(this.instance.schema) || {}

    return Object.keys(patternProperties).some((pattern) => compilePattern(pattern).test(propertyName))
  }

  addProperty (input, postAction) {
    const propertyName = input.value.split(' ').join('')
    if (propertyName.length === 0) return
    if (isSet(this.instance.value[propertyName])) return

    this.control.quickAddPropertyControl.messages.replaceChildren()

    if (!this.isAddPropertyNameAllowed(propertyName)) {
      const message = compileTemplate(this.instance.jedison.translator.translate('errorAddPropertyPatternMismatch'), { property: propertyName })
      this.control.quickAddPropertyControl.messages.appendChild(this.getErrorFeedback({ message: this.purifyMessage(message) }))
      return
    }

    const schema = this.instance.getPropertySchema(propertyName)
    const child = this.instance.createChild(schema, propertyName)
    child.activate()
    this.instance.setValue(this.instance.value, true, 'user')
    input.value = ''
    this.announcePropertyAdded(propertyName, child)
    postAction()
  }

  adaptForHorizontal (labelCol, inputCol) {
    this.theme.adaptForHorizontalObjectControl(this.control, labelCol, inputCol, this.getTitle())
  }

  addEventListeners () {
    this.control.quickAddPropertyBtn.addEventListener('click', () => {
      this.addProperty(this.control.quickAddPropertyControl.input, () => {
        this.control.quickAddPropertyContainer.close()
      })
    })

    this.control.jsonData.saveBtn.addEventListener('click', () => {
      try {
        const inputValue = JSON.parse(this.control.jsonData.input.value)
        this.instance.setValue(inputValue, true, 'user')
        this.control.jsonData.dialog.close()
      } catch (error) {
        // eslint-disable-next-line no-undef
        alert('Invalid JSON')
      }
    })

    this.control.jsonData.copyBtn.addEventListener('click', () => {
      navigator.clipboard.writeText(this.control.jsonData.input.value)
    })

    this.control.jsonData.toggle.addEventListener('click', () => {
      this.refreshJsonDataInputSize()
    })
  }

  sanitize (value) {
    if (isObject(value)) {
      return value
    }

    return {}
  }

  getErrorFeedback (config) {
    return this.theme.getAlert(config)
  }

  refreshPropertiesSlot () {
    const schemaOptionEnablePropertiesToggle = getSchemaXOption(this.instance.schema, 'enablePropertiesToggle') ?? this.instance.jedison.getOption('enablePropertiesToggle')

    if (equal(schemaOptionEnablePropertiesToggle, true)) {
      const declaredProperties = Object.keys(this.instance.properties)
      const instanceProperties = this.instance.children.map((child) => child.getKey())
      const properties = [...new Set([...declaredProperties, ...instanceProperties])]

      this.control.propertiesActivators.replaceChildren()

      const {
        container: defaultGroupContainer,
        group: defaultGroup
      } = this.theme.getPropertiesGroup()

      this.control.propertiesActivators.appendChild(defaultGroupContainer)

      const propertiesGroups = {}
      const currentValue = this.instance.getValue()

      properties.forEach((property) => {
        const isRequired = this.instance.isRequired(property)
        const ariaLive = this.control.ariaLive
        const schema = this.instance.getPropertySchema(property)
        const schemaTitle = getSchemaTitle(schema)
        const path = this.instance.path + this.instance.jedison.pathSeparator + property
        const id = pathToAttribute(path) + '-activator'
        const domPurifyOptions = this.instance.jedison.getOption('domPurifyOptions')
        // a property name is plain text, a title is html
        const title = isSet(schemaTitle)
          ? (this.purifyEnabled ? this.purifyContent(schemaTitle, domPurifyOptions) : schemaTitle)
          : escapeHtml(property)
        const plainTitle = isSet(schemaTitle) ? schemaTitle : property

        const checkboxControl = this.theme.getCheckboxControl({
          id: id,
          title: title,
          titleHidden: false
        })

        const checkbox = checkboxControl.input
        this.propertyActivators[property] = checkbox

        checkbox.addEventListener('change', () => {
          ariaLive.innerHTML = ''
          const ariaLiveMessage = this.theme.getAriaLiveMessage()

          if (checkbox.checked) {
            const child = this.instance.getChild(property)

            if (!child) {
              this.instance.createChild(schema, property)
            }

            this.instance.getChild(property).activate()
            ariaLiveMessage.textContent = plainTitle + ' ' + this.instance.jedison.translator.translate('objectPropertyAdded')
            ariaLive.appendChild(ariaLiveMessage)
          } else {
            this.instance.getChild(property).deactivate()
            ariaLiveMessage.textContent = plainTitle + ' ' + this.instance.jedison.translator.translate('objectPropertyRemoved')
            ariaLive.appendChild(ariaLiveMessage)
          }

          // keeps dialog open
          this.control.propertiesContainer.close()
          this.control.propertiesContainer.showModal()
        })

        const propGroup = getSchemaXOption(schema, 'propGroup')

        if (isSet(propGroup) && isString(propGroup)) {
          let propertiesGroup = propertiesGroups[propGroup]

          if (!isSet(propertiesGroup)) {
            propertiesGroup = this.theme.getPropertiesGroup({ name: propGroup })
            propertiesGroups[propGroup] = propertiesGroup
          }

          propertiesGroup.group.appendChild(checkboxControl.container)
          this.control.propertiesActivators.appendChild(propertiesGroup.container)
        } else {
          defaultGroup.appendChild(checkboxControl.container)
        }

        checkbox.disabled = this.disabled || isRequired
        checkbox.checked = hasOwn(currentValue, property)

        // refreshDisabledState() (editor.js) sweeps every interactive element under
        // this container on each refresh and clears `disabled` unless the element
        // is marked `always-disabled` - without this, a later unrelated refresh
        // (e.g. typing in a sibling field) re-enables a required property's
        // activator, letting it be deactivated despite isRequired above.
        if (isRequired) {
          checkbox.setAttribute('always-disabled', '')
        } else {
          checkbox.removeAttribute('always-disabled')
        }
      })

      const propGroupOrder = getSchemaXOption(this.instance.schema, 'propGroupOrder')

      if (isSet(propGroupOrder) && Array.isArray(propGroupOrder)) {
        const orderedContainers = [defaultGroupContainer]

        propGroupOrder.forEach((groupName) => {
          if (isSet(propertiesGroups[groupName])) {
            orderedContainers.push(propertiesGroups[groupName].container)
          }
        })

        Object.keys(propertiesGroups).forEach((groupName) => {
          if (!propGroupOrder.includes(groupName)) {
            orderedContainers.push(propertiesGroups[groupName].container)
          }
        })

        this.control.propertiesActivators.replaceChildren()

        orderedContainers.forEach((container) => {
          this.control.propertiesActivators.appendChild(container)
        })
      }
    }
  }

  refreshEditors () {
    // Detach the fields only when the active ones changed. A field's change event
    // fires on the mousedown of the next click; re-attaching every field then
    // makes the mouseup land on a detached node and the click is lost.
    const slot = this.control.childrenSlot
    const active = this.instance.children.filter((child) => child.isActive).map((child) => child.ui.control.container)
    const inPlace = slot.children.length === active.length && active.every((container, index) => slot.children[index] === container)

    if (!inPlace) {
      slot.replaceChildren()
    }

    this.instance.children.forEach((child) => {
      const showOptIn = true

      const optIn = this.theme.getCheckboxControl({
        id: child.path + '-opt-in',
        title: escapeHtml(child.path + '-opt-in'),
        titleHidden: true
      })

      optIn.input.checked = child.isActive

      optIn.input.addEventListener('change', () => {
        if (child.isActive) {
          child.deactivate()
        } else {
          child.activate()
        }
      })

      if (child.isActive) {
        if (child.ui.control.container.parentNode === null) {
          this.control.childrenSlot.appendChild(child.ui.control.container)

          // append optIn toggle
          if (showOptIn && child.ui.control.optInContainer) {
            child.ui.control.optInContainer.appendChild(optIn.container)
          }
        }

        if (this.disabled || this.instance.isReadOnly()) {
          child.ui.disable()
        } else {
          child.ui.enable()
        }
      } else {
        if (child.ui.control.container.parentNode) {
          child.ui.control.container.parentNode.removeChild(child.ui.control.container)
        }
      }
    })
  }

  refreshLegendWarning () {
    if (!this.control.legendText) return
    const navWarning = getSchemaXOption(this.instance.schema, 'navWarning') ?? true
    const hasErrors = navWarning && this.instance.hasNestedValidationErrors()

    const existing = this.control.legendText.querySelector('.jedi-legend-warning')
    if (existing) existing.parentNode.removeChild(existing)

    if (hasErrors) {
      const warning = document.createElement('span')
      warning.classList.add('jedi-legend-warning')
      warning.textContent = '⚠'
      const navWarningMessage = getSchemaXOption(this.instance.schema, 'navWarningMessage')
      if (navWarningMessage) warning.setAttribute('title', navWarningMessage)
      this.theme.styleLegendWarning(warning)
      this.control.legendText.appendChild(warning)
    }
  }

  showValidationErrors (errors, force = false) {
    super.showValidationErrors(errors, force)
    this.refreshLegendWarning()
  }

  refreshUI () {
    super.refreshUI()
    this.refreshPropertiesSlot()
    this.refreshEditors()
    this.refreshJsonData()
    this.refreshLegendWarning()
  }
}

export default EditorObject
