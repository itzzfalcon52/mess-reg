import React from 'react'
import {Route, Routes} from "react-router-dom"
import Login from './pages/login'
import Signup from './pages/SignUp'
import "./App.css"
import Dashboard from './pages/dashboard'

const App = () => {
  return (
    <div className='min-h-screen w-full p-0 m-0 '>
      <Routes>
        <Route path='/' element={<Dashboard/>} />
        <Route path='/login' element={<Login/>} />
        <Route path='/signup' element={<Signup/>} />
      </Routes>
      
    </div>
  )
}

export default App
