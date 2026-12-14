/* global Feature Scenario BeforeSuite */

const theme = process.env.THEME || 'barebones'

Feature('issue-95 no type switcher on read-only instances')

BeforeSuite(({ I }) => {
  I.amOnPage(`playground.html?theme=${theme}`)
  I._selectExample('issue/issue-95')
})

Scenario('@issue @issue-95 the switcher shows only on the editable field', ({ I }) => {
  I._waitForElement('[data-path="#/editable"]')
  I.seeElement('[data-path="#/editable"] .jedi-switcher')
  I.dontSeeElement('[data-path="#/locked/nummer"] .jedi-switcher')
  I.dontSeeElement('[data-path="#/locked/bemerkung"] .jedi-switcher')
})
