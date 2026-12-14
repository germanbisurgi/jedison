/* global Feature Scenario BeforeSuite */

const theme = process.env.THEME || 'barebones'

Feature('edit then click')

BeforeSuite(({ I }) => {
  I.amOnPage(`playground.html?theme=${theme}`)
  I._selectExample('issue/edit-then-click')
})

// The field's change event fires on the click's mousedown. If the object editor
// re-attaches its fields then, the mouseup lands on a detached node and the click is lost.
Scenario('@edit-then-click radio click right after typing selects the radio', ({ I }) => {
  I.fillField('[data-path="#/name"] input', 'hello')
  I.click('[data-path="#/size"] input[value="medium"]')
  I._waitForValue('[id="jedi-hidden-input"]', JSON.stringify({ name: 'hello', size: 'medium' }))
})
