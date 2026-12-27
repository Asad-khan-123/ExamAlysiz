// src/pages/AddPost.js
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AddPost() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleAddPost = async (e) => {
    e.preventDefault();
    const res = await fetch("http://localhost:8000/posts/add", {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ title, content }),
    });
    const data = await res.json();
    if (data.error) alert(data.error);
    else {
      alert("Post created!");
      navigate("/");
    }
  };

  return (
    <div className="flex justify-center items-center h-screen bg-gray-100">
      <form onSubmit={handleAddPost} className="bg-white p-8 rounded shadow-md w-96">
        <h2 className="text-2xl mb-4 font-bold text-center">Add Post</h2>
        <input type="text" placeholder="Title" className="w-full p-2 mb-2 border rounded" value={title} onChange={e => setTitle(e.target.value)} />
        <textarea placeholder="Content" className="w-full p-2 mb-4 border rounded" value={content} onChange={e => setContent(e.target.value)}></textarea>
        <button className="w-full bg-purple-500 text-white p-2 rounded hover:bg-purple-600">Add Post</button>
      </form>
    </div>
  );
}