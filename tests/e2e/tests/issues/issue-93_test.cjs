/* global Feature Scenario BeforeSuite */

const theme = process.env.THEME || 'barebones'

Feature('issue-93 nav arrays refresh their title template')

BeforeSuite(({ I }) => {
  I.amOnPage(`playground.html?theme=${theme}`)
  I._selectExample('issue/issue-93')
})

Scenario('@issue @issue-93 the title follows the number of items', ({ I }) => {
  I._waitForText('Items (2)', '[data-path="#/items"] .jedi-title')
  I._click('[data-path="#/items"] .jedi-array-add')
  I._waitForText('Items (3)', '[data-path="#/items"] .jedi-title')
})
