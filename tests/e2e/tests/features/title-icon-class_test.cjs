/* global Feature Scenario BeforeSuite */
const theme = process.env.THEME || 'barebones'
const pathToSchema = 'features/title-icon-class'

Feature('title-icon-class')

BeforeSuite(({ I }) => {
  I.amOnPage(`playground.html?theme=${theme}&iconLib=fontawesome5`)
  I._selectExample(pathToSchema)
})

Scenario('@feature @title-icon-class string input should show icon in label', ({ I }) => {
  I._waitForElement('[data-path="#/name"] label.jedi-label > i.fas.fa-user')
})

Scenario('@feature @title-icon-class textarea should show icon in label', ({ I }) => {
  I._waitForElement('[data-path="#/comments"] label.jedi-label > i.fas.fa-comment')
})

Scenario('@feature @title-icon-class string radios should show icon in legend', ({ I }) => {
  I._waitForElement('[data-path="#/size"] legend i.fas.fa-ruler')
})

Scenario('@feature @title-icon-class number radios should show icon in legend', ({ I }) => {
  I._waitForElement('[data-path="#/rating"] legend i.fas.fa-star')
})

Scenario('@feature @title-icon-class checkboxes should show icon in legend', ({ I }) => {
  I._waitForElement('[data-path="#/tags"] legend i.fas.fa-tags')
})
