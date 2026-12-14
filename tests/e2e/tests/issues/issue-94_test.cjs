/* global Feature Scenario BeforeSuite */

const theme = process.env.THEME || 'barebones'

Feature('issue-94 grid objects as table-object rows keep their inputs')

BeforeSuite(({ I }) => {
  I.amOnPage(`playground.html?theme=${theme}`)
  I._selectExample('issue/issue-94')
})

Scenario('@issue @issue-94 a row keeps its inputs in the table cells after a change', ({ I }) => {
  I._waitForElement('[data-path="#/entries/0/text"] input')
  I.fillField('[data-path="#/entries/0/text"] input', 'changed')
  I.pressKey('Tab')
  I._waitForValue('[id="jedi-hidden-input"]', JSON.stringify({ entries: [{ text: 'changed', weight: 1 }, { text: 'b', weight: 2 }] }))
  I.seeElement('[data-path="#/entries"] td [data-path="#/entries/0/text"] input')
  I.seeElement('[data-path="#/entries"] td [data-path="#/entries/0/weight"] select')
})
