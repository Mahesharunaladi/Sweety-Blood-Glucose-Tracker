import {describe,it,expect,vi} from 'vitest';
import {fireEvent,render,screen,waitFor} from '@testing-library/react';
import ReadingModal from '../components/ReadingModal.jsx';
import {localDate} from '../utils/date.js';

const date=localDate();
function mount({initialSlot='Morning (fasting)',readings=[],onSave=vi.fn(),onClose=vi.fn()}={}){
  render(<ReadingModal open reading={null} initialSlot={initialSlot} date={date} readings={readings} onClose={onClose} onSave={onSave}/>);
  return {onSave,onClose};
}
const enterValue=value=>fireEvent.change(screen.getByRole('textbox',{name:'Glucose value'}),{target:{value:String(value)}});
const submit=()=>fireEvent.submit(screen.getByRole('dialog').querySelector('form'));

describe('ReadingModal validation',()=>{
  it('requires a glucose value',()=>{mount();submit();expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');});
  it.each(['39','601','120.5'])('rejects invalid value %s',value=>{mount();enterValue(value);submit();expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');});
  it('rejects a duplicate slot on the selected date',()=>{mount({initialSlot:'After lunch',readings:[{id:4,date,slot:'After lunch',value:130}]});enterValue('115');submit();expect(screen.getByRole('alert')).toHaveTextContent('You already have an After lunch reading for this date.');});
  it('blocks adding a fifth reading for the selected date',()=>{mount({readings:['Morning (fasting)','After breakfast','After lunch','After dinner'].map((slot,id)=>({id,date,slot,value:110}))});enterValue('115');submit();expect(screen.getByRole('alert')).toHaveTextContent('You can add only 4 readings per day.');});
  it('rejects a future date',async()=>{const {onSave}=mount();const next=new Date();next.setDate(next.getDate()+1);const future=`${next.getFullYear()}-${String(next.getMonth()+1).padStart(2,'0')}-${String(next.getDate()).padStart(2,'0')}`;fireEvent.change(screen.getByLabelText('Reading date'),{target:{value:future}});enterValue('115');await waitFor(()=>expect(screen.getByLabelText('Reading date')).toHaveValue(future));submit();expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.');expect(onSave).not.toHaveBeenCalled();});
  it('submits a valid reading and closes the dialog',async()=>{const {onSave,onClose}=mount();enterValue('120');submit();await waitFor(()=>expect(onSave).toHaveBeenCalledWith({date,slot:'Morning (fasting)',value:120},undefined));expect(onClose).toHaveBeenCalledTimes(1);});
});
