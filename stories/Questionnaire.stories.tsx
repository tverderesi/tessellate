import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { QuestionnaireSurvey, type QuestionnaireQuestion } from '../src/shadcn/questionnaire.js';
import { Button } from '../src/shadcn/button.js';
import { ShadcnPreview } from './ShadcnPreview';
import '../styles/questionnaire.css';

const meta={
  title: 'Components/Questionnaire', id: 'components-questionnaire',
  decorators:[(Story,{globals})=><ShadcnPreview recipe={globals.recipe}><Story/></ShadcnPreview>],tags:['autodocs'],
  args:{shortcuts:'none',controlled:false,empty:false,maxWidth:480,onItemChange:fn().mockName('onItemChange'),onSubmit:fn().mockName('onSubmit')},
  argTypes:{shortcuts:{control:'select',options:['none','letters','numbers']},controlled:{control:'boolean'},
    empty:{control:'boolean'},maxWidth:{control:{type:'number',min:280,max:760}},onItemChange:{control:false},onSubmit:{control:false}},
  render:args=><Example {...args}/>,
} satisfies Meta<Args>;

const questions:readonly QuestionnaireQuestion[]=[
  {name:'direction',title:'What should we prototype next?',description:'Choose a direction for the next step.',required:true,
    choices:[{value:'delegation',label:'Delegation',description:'Show work moving to a specialist.'},
      {value:'prompts',label:'Question prompts',description:'Show choices during a wait.'},{value:'both',label:'Both together'}]},
  {name:'signals',title:'Which signals should it show?',description:'Select more than one, or skip this question.',multiple:true,
    choices:[{value:'progress',label:'Progress'},{value:'decisions',label:'Decisions'},{value:'risks',label:'Risks',disabled:true}]},
  {name:'notes',title:'What should we call it?',description:'Give the prototype a name.',required:true,
    input:{label:'Prototype name',placeholder:'Enter a name'}},
];
type Args={shortcuts:'none'|'letters'|'numbers';controlled:boolean;empty:boolean;maxWidth:number;
  onItemChange:(name:string)=>void;onSubmit:(answers: [string,string][])=>void};
function Example({shortcuts,controlled,empty,maxWidth,onItemChange,onSubmit}:Args){
  const [revision,setRevision]=useState(0);
  const [item,setItem]=useState(questions[0].name);
  const [result,setResult]=useState<[string,string][]|null>(null);
  function reset(){setRevision(x=>x+1);setItem(questions[0].name);setResult(null);}
  return <div style={{maxWidth}}>
    <div className="rounded-xl border bg-background p-4">
      <QuestionnaireSurvey key={revision} questions={empty?[]:questions} item={controlled?item:undefined}
        shortcuts={shortcuts==='none'?undefined:shortcuts} onItemChange={name=>{setItem(name);onItemChange(name);}}
        labels={{empty:'No questions to answer.'}} onSubmit={event=>{
          event.preventDefault();
          const answers=[...new FormData(event.currentTarget).entries()].map(([k,v]):[string,string]=>[k,String(v)]);
          setResult(answers);onSubmit(answers);
        }} />
    </div>
    {result&&<p role="status" className="mt-3 text-sm">Submitted: {JSON.stringify(result)}</p>}
    {!empty&&<Button type="button" intent="outline" size="sm" style={{marginTop:12}} onClick={reset}>Start over</Button>}
  </div>;
}
export default meta;
type Story=StoryObj<typeof meta>;
const play:Story['play']=async({canvasElement,args})=>{
  const canvas=within(canvasElement);
  if(args.empty){await expect(canvas.getByRole('status')).toHaveTextContent('No questions to answer.');return;}
  const first=canvas.getByRole('radio',{name:/Delegation/});
  await expect(first).toBeInTheDocument();
  await userEvent.click(canvas.getByRole('button',{name:'Next',exact:true}));
  await expect(canvas.getByRole('alert')).toHaveTextContent('Choose an answer to continue.');
  await userEvent.click(first);
  await expect(first).toBeChecked();
  await userEvent.click(canvas.getByRole('button',{name:'Next',exact:true}));
  await waitFor(()=>expect(canvas.getByRole('checkbox',{name:'Progress'})).toBeInTheDocument());
  await expect(args.onItemChange).toHaveBeenCalledWith('signals');
  await expect(canvas.getByRole('checkbox',{name:'Risks'})).toBeDisabled();
  await userEvent.click(canvas.getByRole('button',{name:'Skip',exact:true}));
  await waitFor(()=>expect(canvas.getByRole('textbox',{name:'Prototype name'})).toBeInTheDocument());
  await userEvent.type(canvas.getByRole('textbox',{name:'Prototype name'}),'Demo');
  await userEvent.click(canvas.getByRole('button',{name:'Submit',exact:true}));
  await expect(args.onSubmit).toHaveBeenCalledWith([['direction','delegation'],['notes','Demo']]);
  await userEvent.click(canvas.getByRole('button',{name:'Start over'}));
  await waitFor(()=>expect(canvas.getByRole('radio',{name:/Delegation/})).not.toBeChecked());
};
export const Default:Story={play};
export const Shortcuts:Story={args:{shortcuts:'numbers'},play};
export const Controlled:Story={args:{controlled:true},play};
export const Empty:Story={args:{empty:true},play};
export const Responsive:Story={args:{maxWidth:360},play:async({canvasElement})=>{
  const canvas=within(canvasElement);
  await expect(canvas.getByRole('radio',{name:/Delegation/})).toBeInTheDocument();
  await expect(canvas.getByRole('button',{name:'Next',exact:true})).toBeEnabled();
}};
