import { useState, useEffect } from "react";
import type { Todo } from "./types";
import MainContent from "./components/MainContent";
import TodoForm from "./components/TodoForm";
import Navbar from "./components/Navbar";
import "./App.css";
import Modal from "./components/Model";

function App() {
  const [todos, setTodos] = useState<Todo[]>(() =>
    JSON.parse(localStorage.getItem("todos") ?? "[]")
  );
  const [editing, setEditing] = useState<Todo | null>(null);

  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  const addTodo = (data: { title: string; description: string }) => {
    setTodos([...todos, { id: Date.now(), done: false, ...data }]);
  };

  const updateTodo = (data: { title: string; description: string }) => {
    setTodos(todos.map((t) => (t.id === editing!.id ? { ...t, ...data } : t)));
    setEditing(null);
  };

  const toggleTodo = (id: number) =>
    setTodos(todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));

  const deleteTodo = (id: number) => setTodos(todos.filter((t) => t.id !== id));

  return (
    <div className="app">
      <Navbar />

      <div className="layout">
        <aside className="sidebar">
          <h2 className="section-title">Add Todo</h2>
          <TodoForm onSubmit={addTodo} />
        </aside>

        <MainContent todos={todos} onToggle={toggleTodo} onEdit={setEditing} onDelete={deleteTodo} />
      </div>

      {editing && (
        <Modal title="Edit Kegiatan" onClose={() => setEditing(null)}>
          <TodoForm
            initial={editing}
            onSubmit={updateTodo}
            onCancel={() => setEditing(null)}
          />
        </Modal>
      )}
    </div>
  );
}

export default App;