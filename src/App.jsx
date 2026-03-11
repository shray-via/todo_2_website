import { useState, useEffect } from 'react';
import { Container, Card, Form, Button, ListGroup } from 'react-bootstrap';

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
      setError(err.message);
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
    }
  };

  return (
    <Container className="py-4" style={{ maxWidth: '600px' }}>
      <Card>
        <Card.Header as="h1" className="text-center py-3">
          Todo List
        </Card.Header>
        <Card.Body>
          {/* Add Todo Form */}
          <Form onSubmit={handleAddTodo} className="mb-4">
            <Form.Group className="mb-3">
              <Form.Label srOnly>New Todo</Form.Label>
              <div className="d-flex gap-2">
                <Form.Control
                  type="text"
                  placeholder="Add a new todo..."
                  value={newTodo}
                  onChange={(e) => setNewTodo(e.target.value)}
                  style={{ minHeight: '48px' }}
                />
                <Button 
                  type="submit" 
                  variant="primary"
                  style={{ minHeight: '48px', minWidth: '80px' }}
                >
                  Add
                </Button>
              </div>
            </Form.Group>
          </Form>

          {/* Error Message */}
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          {/* Loading State */}
          {loading && <p className="text-center text-muted">Loading todos...</p>}

          {/* Todo List */}
          {!loading && (
            <>
              {todos.length === 0 ? (
                <p className="text-center text-muted">No todos yet. Add one above!</p>
              ) : (
                <ListGroup variant="flush">
                  {todos.map((todo) => (
                    <ListGroup.Item 
                      key={todo.id} 
                      className="d-flex justify-content-between align-items-center py-3"
                    >
                      <span className="me-3">{todo.text}</span>
                      <Button
                        variant="orange"
                        size="sm"
                        className="btn-pill"
                        onClick={() => handleDeleteTodo(todo.id)}
                        style={{ minWidth: '80px', minHeight: '38px' }}
                      >
                        Delete
                      </Button>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              )}
            </>
          )}
        </Card.Body>
      </Card>
    </Container>
  );
}

export default App;