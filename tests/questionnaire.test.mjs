import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {QuestionnaireSurvey,Questionnaire,QuestionnaireItem,QuestionnaireChoices,QuestionnaireChoice} from '@tverderesi/tessellate/questionnaire';
import {componentDocumentation} from '../docs/component-documentation.mjs';

test('questionnaire renders a native form and labelled radio/checkbox controls from the declared items',()=>{
  const questions=[
    {name:'direction',title:'Direction',required:true,choices:[{value:'first',label:'First'},{value:'second',label:'Second',disabled:true}]},
    {name:'signals',title:'Signals',multiple:true,choices:[{value:'progress',label:'Progress'}]},
  ];
  const html=renderToStaticMarkup(h(QuestionnaireSurvey,{questions,shortcuts:'numbers'}));
  assert.match(html,/<form[^>]*data-slot="questionnaire"/);
  assert.match(html,/<legend[^>]*>Direction<\/legend>/);
  assert.match(html,/type="radio"/);
  assert.match(html,/name="direction"/);
  assert.match(html,/type="checkbox"/);
  assert.match(html,/value="second"/);
  assert.match(html,/disabled=""/);
  assert.match(html,/data-shortcuts="numbers"/);
  assert.equal(componentDocumentation['shadcn/questionnaire'].importPath,'@tverderesi/tessellate/questionnaire');
});
test('compound questionnaire renders native controls and the empty survey is an explicit status',()=>{
  const html=renderToStaticMarkup(h(Questionnaire,{items:[{name:'one',choices:[{value:'a'}]}]},h(QuestionnaireItem,{name:'one'},h(QuestionnaireChoices,null,h(QuestionnaireChoice,{value:'a'},'A')))));
  assert.match(html,/<input[^>]*type="radio"/);
  const empty=renderToStaticMarkup(h(QuestionnaireSurvey,{questions:[],labels:{empty:'Nobody to ask'}}));
  assert.match(empty,/role="status">Nobody to ask/);
  assert.doesNotMatch(empty,/<form/);
});
