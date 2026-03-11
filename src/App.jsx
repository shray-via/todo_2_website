import { useState, useEffect } from 'react';
import { FiCheckSquare, FiPlus, FiTrash2, FiClock, FiInbox } from 'react-icons/fi';

function App() {
  const [todos, setTodos] = useState([]);
  const [newTodo, setNewTodo] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch todos on mount
  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      const response = await fetch('/api/todos');
      if (!response.ok) throw new Error('Failed to fetch todos');
      const data = await response.json();
      setTodos(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = async (e) => {
    e.preventDefault();
    const trimmedTodo = newTodo.trim();
    if (!trimmedTodo) return;

    try {
      const response = await fetch('/api/todos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: trimmedTodo }),
      });
      if (!response.ok) throw new Error('Failed to add todo');

      const addedTodo = await response.json();
      setTodos([...todos, addedTodo]);
      setNewTodo('');
    } catch (err) {
      // Clear error after 3 seconds
      setError(err.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleDeleteTodo = async (id) => {
    try {
      const response = await fetch(`/api/todos/${id}`, {
        method: 'DELETE',
      });
      if (!response.ok) throw new Error('Failed to delete todo');

      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      setError(err.message);
      setTimeout(() => setError(null), 3000);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="todo-container">
      {/* Header */}
      <header className="page-header">
        <h1 className="page-title">
          <FiCheckSquare className="icon-xl" />
          Todo List
        </h1>
        <p className="page-subtitle">Stay organized, get things done</p>
      </header>

      {/* Main Card */}
      <div className="modern-card">
        <div className="card-body-inner">
          {/* Stats Badge */}
          {!loading && todos.length > 0 && (
            <div className="stats-badge mb-4">
              <FiClock className="icon-sm" />
              {todos.length} {todos.length === 1 ? 'task' : 'tasks'}
            </div>
          )}

          {/* Add Todo Form */}
          <form onSubmit={handleAddTodo} className="todo-form">
            <label htmlFor="newTodo" className="form-label-modern">Add New Task</label>
            <div className="input-group-modern">
              <input
                id="newTodo"
                type="text"
                className="input-modern"
                placeholder="What do you need to do?"
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
              />
              <button type="submit" className="btn-modern btn-primary-modern">
                <FiPlus className="icon-md" />
                Add
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="error-alert">
              <FiTrash2 className="icon-md" />
              <span>{error}</span>
            </div>
          )}

          {/* Empty State */}
          {!loading && todos.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">
                <FiInbox />
              </div>
              <h2 className="empty-title">No tasks yet</h2>
              <p className="empty-text">Add your first task above to get started!</p>
            </div>
          )}

          {/* Loading State */}
          {loading && (
            <div className="loading-state">
              <div className="loading-spinner">
                <FiClock className="icon-lg" />
              </div>
              <p className="loading-text">Loading your tasks...</p>
            </div>
          )}

          {/* Todo List */}
          {!loading && todos.length > 0 && (
            <ul className="todo-list">
              {todos.map((todo, index) => (
                <li 
                  key={todo.id} 
                  className="todo-item"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <div className="todo-content">
                    <p className="todo-text">{todo.text}</p>
                    {todo.createdAt && (
                      <div className="todo-timestamp">
                        <FiClock className="icon-sm" style={{ marginRight: '4px', verticalAlign: 'text-bottom' }} />
                        {formatDate(todo.createdAt)}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDeleteTodo(todo.id)}
                    className="btn-modern btn-delete-modern"
                    aria-label={`Delete task: ${todo.text}`}
                  >
                    <FiTrash2 className="icon-sm" />
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;