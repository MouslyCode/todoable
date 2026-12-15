import { useState, useEffect } from "react";
import type { Filter, Todo } from "./types";
import MainContent from "./components/MainContent";
import TodoForm from "./components/TodoForm";
import Navbar from "./components/Navbar";
import "./App.css";
import Modal from "./components/Modal";
import FilterBar from "./components/FilterBar";
import { Route, Routes } from "react-router-dom";
import Stats from "./components/Stats";
import FocusTimer from "./components/FocusTimer";
import Jokes from "./pages/Jokes";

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

  const [filter, setFilter] = useState<Filter>("all");

  const filteredTodos = todos.filter((t) => {
    if (filter === "active") return !t.done;
    if (filter === "done") return t.done;
    return true;
  });

  return (
    <div className="app">
      <Navbar />

      <div className="content">
        <Routes>
          <Route path="/" element={
            <div className="home">
              <div className="home-main">
                <section>
                  <h1 className="hero-title">What's the doable for today?</h1>
                </section>
                <section>
                  <div className="list-header">
                    <h2 className="section-title">Todo List</h2>
                    <FilterBar current={filter} onChange={setFilter} />
                  </div>
                  <MainContent
                    todos={filteredTodos}
                    onToggle={toggleTodo}
                    onEdit={setEditing}
                    onDelete={deleteTodo}
                  />
                </section>
              </div>

              <aside className="right-column">
                <div className="panel">
                  <h2 className="section-title">Add Todo</h2>
                  <TodoForm onSubmit={addTodo} />
                </div>
                <Stats todos={todos} />
                <FocusTimer />
              </aside>
            </div>
          } />
          <Route path="/api" element={<Jokes />} />
        </Routes>
      </div>


      {editing && (
        <Modal title="Edit Todo" onClose={() => setEditing(null)}>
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