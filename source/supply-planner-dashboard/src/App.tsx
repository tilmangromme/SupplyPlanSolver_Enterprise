import { useState } from 'react'
import { useRef } from 'react'
//import reactLogo from './assets/react.svg'
import './App.css'
import DisplayOrgHeading from './heading-navagation-bar'
import FileReception from './multi-upload-processing'

function App() {
  return (  
    <>
      <div className="heading">
        <DisplayOrgHeading orgName="Global Enterprises Inc." username="John Smith" IDNumber={72390}/>
      </div>
      <FileReception />
    </>
  )
}
 

export default App
