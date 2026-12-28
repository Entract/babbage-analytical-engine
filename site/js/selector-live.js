// Load on request. Only the contact table is retained between submissions.
// Each run sets up its own input, carriage and logical count.
import {setupTrial} from '../machine/selector-trial.js';
import {dividend,verify} from './selector-check.js';

const MARK=new URL(import.meta.url).search;
let ready;
async function load(path){
  const response=await fetch(new URL(path+MARK,import.meta.url));
  if(!response.ok)throw Error('A set of wheel measurements did not load. Try again.');
  return response.json();
}
async function prepare(){
  postMessage({stage:'Loading the measurements…'});
  const [m,w,cage]=await Promise.all([
    load('../data/model.json'),load('../data/wheels-model.json'),load('../data/wheels-cage.json')
  ]);
  postMessage({stage:'Building the nine multiples by addition…'});
  return setupTrial(m,{...w,cage},129);
}

let busy=false;
self.onmessage=async({data})=>{
  if(busy)return;
  busy=true;
  try{
    const a=dividend(data);
    const trial=await (ready??=prepare());
    postMessage({stage:'Turning the wheels and checking the last wire…'});
    const result=trial(a);
    postMessage({run:verify(result,a)});
  }catch(error){
    ready=null;
    postMessage({error:error.message||'The trial could not finish. Try again.'});
  }finally{busy=false;}
};
