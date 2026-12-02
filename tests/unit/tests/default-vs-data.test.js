/* global describe it expect */
const Jedison = require('../../../dist/cjs/jedison.cjs')
const { Create } = Jedison

describe('schema default must not overwrite data (issue #91)', () => {
  const schema = {
    type: 'object',
    properties: {
      n: { type: 'integer', default: 6 },
      m: { type: 'integer' },
      b: { type: 'boolean', default: false }
    }
  }

  it('keeps the data value of a non-required property with deactivateNonRequired', () => {
    const jedison = new Create({ schema, data: { n: 9, m: 1, b: true }, deactivateNonRequired: true })

    expect(jedison.getInstance('#/n').getValue()).toBe(9)
    expect(jedison.getInstance('#/b').getValue()).toBe(true)

    jedison.getInstance('#/m').setValue(2)
    expect(jedison.getValue()).toEqual({ n: 9, m: 2, b: true })
  })

  it('still applies the default when the property has no value', () => {
    const jedison = new Create({ schema, data: {} })

    expect(jedison.getInstance('#/n').getValue()).toBe(6)
  })
})
