import { useEffect, useState } from 'react'

import './App.css'
import { psdParser } from './psdParser';

function App() {

  useEffect(() => {
    psdParser();
  }, []);

  return (
    <>
      
    </>
  )
}

export default App
