import React from 'react'
import './config/api'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import WebDossier from './WebDossier'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap-icons/font/bootstrap-icons.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <WebDossier/>
    </BrowserRouter>
  </React.StrictMode>,
)
