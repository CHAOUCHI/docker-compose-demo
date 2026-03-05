import { useEffect, useState } from 'react'
import './App.css'
// const API_HOST = `http://localhost:3030`;
const { VITE_API_HOST } = import.meta.env;

function App() {
  const [text, setText] = useState("message par défaut");
  const [users, setUsers] = useState([]);

  useEffect(() => {
    console.log(VITE_API_HOST)
  }, []);

  async function onSubmit(event) {
    const headers = new Headers();
    headers.set("Content-type","application/json");
    event.preventDefault();
    const formData = new FormData(event.target)
    await fetch(`${VITE_API_HOST}/register`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        username : formData.get("username"),
        password : formData.get("password")
      })
    }).then((res) => res.json())
      .then(body => {
        console.log(body);
        setText(body.message);
      });

    await fetch(`${VITE_API_HOST}/users`).then(res=>res.json())
    .then(body=>{
      console.log(body);
      setUsers(body.data);
    });

  }
  return (
    <>
      <p>Front end - Massinissa</p>
      <form onSubmit={onSubmit}>
        <input type="text" name="username" />
        <input type="text" name="password" />
        <button>Créer un compte .</button>
      </form>
      <p>{text}</p>
      <ul>
        {users.map(user => <li>{user.name}</li>)}
      </ul>
    </>
  )
}

export default App
