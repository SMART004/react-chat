import {BrowserRouter, Routes, Route} from 'react-router-dom'
import Login from './pages/LoginRegister';
import Chat from './pages/Chat';
import { Provider } from 'react-redux';
import { store } from './store/store';

function App() {
  return (
    <Provider store={store}>
      <BrowserRouter>
        <Routes>
          <Route index element={<Login/>}/>
          <Route path='chat' element={<Chat/>}/>
        </Routes>
      </BrowserRouter>
    </Provider>
  );
}

export default App;
