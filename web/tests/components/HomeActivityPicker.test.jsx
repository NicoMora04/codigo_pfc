import { useState } from 'react'
import { it, expect } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import HomeActivityPicker from '../../src/components/home/HomeActivityPicker.jsx'

function Fixture() {
  const [value, setValue] = useState('')
  return <><label id="homeActivityLabel" htmlFor="homeActivity">Causa o actividad</label><HomeActivityPicker value={value} onChange={setValue} types={[{id_tipo_actividad:1,nombre:'Animales'}]} loading={false}/></>
}
it.each(['texto','icono','fila','radio'])('selecciona al pulsar %s y cierra el menú',async part=>{
  const user=userEvent.setup();render(<Fixture/>);await user.click(screen.getByRole('button',{name:/Causa o actividad/}));
  const radio=screen.getByRole('radio',{name:'Animales'}),row=radio.closest('label');
  await user.click(part==='texto'?within(row).getByText('Animales'):part==='icono'?row.querySelector('.gv-activity-icon svg'):part==='radio'?radio:row);
  expect(screen.getByRole('button',{name:/Causa o actividad Animales/})).toHaveAttribute('aria-expanded','false');
})
