/* global Feature Scenario BeforeSuite */

const theme = process.env.THEME || 'barebones'

Feature('issue-92 a toggled-on property takes its x-propertyOrder place')

BeforeSuite(({ I }) => {
  I.amOnPage(`playground.html?theme=${theme}`)
  I._selectExample('issue/issue-92')
})

Scenario('@issue @issue-92 activating y puts it between z and x', async ({ I }) => {
  I._waitForElement('[data-path="#/x"]')
  I._click('.jedi-properties-toggle')
  I._click('[id="root-y-activator"]')
  I._waitForValue('[id="jedi-hidden-input"]', JSON.stringify({ z: 1, y: 0, x: 3 }))

  const paths = await I.executeScript(() => {
    const slot = document.querySelector('[data-path="#"] .jedi-children-slot')
    return Array.from(slot.querySelectorAll(':scope > [data-path]')).map((el) => el.getAttribute('data-path'))
  })

  I.assertDeepEqual(paths, ['#/z', '#/y', '#/x'])
})
