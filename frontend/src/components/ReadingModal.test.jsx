import {describe,it,expect,vi} from 'vitest';
import {fireEvent,render,screen,waitFor} from '@testing-library/react';
import ReadingModal from './ReadingModal.jsx';
const date='2026-12-23';
const mount=(props={})=>render(<ReadingModal open reading={null} initialSlot="Morning (fasting)" date={date} readings={[]} onClose={vi.fn()} onSave={vi.fn()} {...props}/>);
const submit=()=>fireEvent.click(screen.getByRole('button',{name:'Save reading'}));
describe('ReadingModal validation',()=>{
  it('requires a value',()=>{mount();submit();expect(screen.getByRole('alert')).toHaveTextContent('Please enter a glucose value.');});
  it('requires an integer from 40 through 600',()=>{mount();fireEvent.change(screen.getByRole('textbox',{name:'Glucose value'}),{target:{value:'601'}});submit();expect(screen.getByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');});
  it('blocks a future date',async()=>{mount();const future=new Date();future.setDate(future.getDate()+1);const futureDate=`${future.getFullYear()}-${String(future.getMonth()+1).padStart(2,'0')}-${String(future.getDate()).padStart(2,'0')}`;fireEvent.change(screen.getByLabelText('Reading date'),{target:{value:futureDate}});fireEvent.change(screen.getByRole('textbox',{name:'Glucose value'}),{target:{value:'100'}});await waitFor(()=>expect(screen.getByLabelText('Reading date')).toHaveValue(futureDate));fireEvent.submit(screen.getByRole('dialog').querySelector('form'));await waitFor(()=>expect(screen.getByRole('alert')).toHaveTextContent('Date cannot be in the future.'));});
  it('blocks a duplicate slot with the exact message',()=>{mount({initialSlot:'After lunch',readings:[{id:2,date,slot:'After lunch',value:120}]});fireEvent.change(screen.getByRole('textbox',{name:'Glucose value'}),{target:{value:'100'}});submit();expect(screen.getByRole('alert')).toHaveTextContent('You already have an After lunch reading for this date.');});
  it('blocks a fifth daily reading',()=>{mount({readings:['Morning (fasting)','After breakfast','After lunch','After dinner'].map((slot,id)=>({id,date,slot,value:110}))});fireEvent.change(screen.getByRole('textbox',{name:'Glucose value'}),{target:{value:'100'}});submit();expect(screen.getByRole('alert')).toHaveTextContent('You can add only 4 readings per day.');});
});
