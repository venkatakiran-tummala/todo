// app/page.tsx
"use client";

import React, { useState, useEffect, FormEvent } from 'react';

// Define a type for our to-do object
interface Todo {
  id: number;
  task: string;
  is_completed: boolean;
  category: string;
}

const API_URL = 'http://localhost:3001/api/todos';

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Personal');

  const categories = ['Personal', 'Professional'];

  const showFeedback = (message: string, isError: boolean = false) => {
    setFeedback(message);
    setTimeout(() => {
      setFeedback('');
    }, 2000);
  };

  const fetchTodos = async (category: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${API_URL}?category=${category}`);
      if (!response.ok) throw new Error('Failed to fetch todos.');
      const data: Todo[] = await response.json();
      setTodos(data);
    } catch (error) {
      console.error('Error fetching todos:', error);
      showFeedback('Error: Could not fetch tasks.', true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos(selectedCategory);
  }, [selectedCategory]);

  const handleAddTask = async (e: FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ task: newTask, category: selectedCategory }),
      });
      setNewTask('');
      showFeedback('Task added successfully!');
      fetchTodos(selectedCategory);
    } catch (error) {
      console.error('Error adding task:', error);
      showFeedback('Error: Failed to add task.', true);
    }
  };

  const handleToggleComplete = async (id: number, currentStatus: boolean) => {
    try {
      await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_completed: !currentStatus }),
      });
      fetchTodos(selectedCategory);
    } catch (error) {
      console.error('Error updating task:', error);
      showFeedback('Error: Failed to update task.', true);
    }
  };

  const handleDeleteTask = async (id: number) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      showFeedback('Task deleted.');
      fetchTodos(selectedCategory);
    } catch (error) {
      console.error('Error deleting task:', error);
      showFeedback('Error: Failed to delete task.', true);
    }
  };

  const handleClearCompleted = async () => {
    try {
      await fetch(`${API_URL}/completed/${selectedCategory}`, { method: 'DELETE' });
      showFeedback(`Completed tasks in ${selectedCategory} cleared!`);
      fetchTodos(selectedCategory);
    } catch (error) {
      console.error('Error clearing completed tasks:', error);
      showFeedback('Error: Failed to clear completed tasks.', true);
    }
  };

  const styles: { [key: string]: React.CSSProperties } = {
    pageBackground: {
        background: 'linear-gradient(to right, #6dd5ed, #2193b0)',
        minHeight: '100vh',
        padding: '50px 0',
    },
    container: {
        maxWidth: '600px', margin: '0 auto', fontFamily: 'Arial, sans-serif',
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '30px', borderRadius: '15px',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
        backdropFilter: 'blur(4px)',
        border: '1px solid rgba(255, 255, 255, 0.18)',
    },
    tabsContainer: {
        display: 'flex', borderBottom: '2px solid #e0e0e0', marginBottom: '25px',
    },
    tabButton: {
        padding: '12px 20px', fontSize: '18px', border: 'none', background: 'transparent',
        cursor: 'pointer', transition: 'all 0.3s ease',
        fontWeight: 'bold', color: '#555',
        flex: 1, textAlign: 'center' as 'center',
    },
    tabButtonActive: {
        color: '#d62828',
        borderBottom: '2px solid #d62828',
    },
    form: { display: 'flex', marginBottom: '20px', gap: '10px' },
    input: {
        flexGrow: 1, padding: '12px', fontSize: '16px', border: '1px solid #ddd',
        borderRadius: '8px',
        color: '#000000', // Solid black color for input text
    },
    addButton: {
        padding: '12px 25px', fontSize: '16px', border: 'none',
        background: '#003049',
        color: 'white', cursor: 'pointer', borderRadius: '8px',
        transition: 'background-color 0.2s',
    },
    addButtonDisabled: { background: '#ccc', cursor: 'not-allowed' },
    list: { listStyle: 'none', padding: 0 },
    listItem: {
        display: 'flex', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #eee',
        transition: 'background-color 0.2s', cursor: 'pointer',
    },
    checkbox: {
        marginRight: '15px', width: '20px', height: '20px',
        border: '2px solid #ccc', borderRadius: '50%',
        appearance: 'none' as 'none', cursor: 'pointer',
    },
    checkboxChecked: {
        borderColor: '#d62828',
        background: '#d62828',
    },
    taskText: { flexGrow: 1, fontSize: '17px', color: '#333' },
    deleteIcon: {
        marginLeft: '15px', color: '#e53e3e', cursor: 'pointer', fontSize: '18px',
        opacity: 0.6, transition: 'opacity 0.2s, transform 0.2s',
    },
    feedback: { textAlign: 'center', minHeight: '20px', marginBottom: '15px', color: 'green', fontWeight: 'bold' },
    loadingText: { textAlign: 'center', color: 'gray', fontSize: '18px', padding: '20px' },
    clearCompletedButton: {
        display: 'block', margin: '20px auto 0', padding: '10px 15px',
        background: 'transparent', border: '1px solid #e0e0e0', borderRadius: '8px',
        color: '#888', cursor: 'pointer', fontSize: '14px',
    },
  };

  const Checkbox = ({ checked, onClick }: { checked: boolean; onClick: () => void }) => (
    <div
      style={{
        ...styles.checkbox,
        ...(checked ? styles.checkboxChecked : {}),
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: checked ? '#d62828' : 'transparent',
      }}
      onClick={onClick}
    >
      {checked && <span style={{ color: 'white', fontSize: '14px', lineHeight: '1', transform: 'translateY(-1px)' }}>✔</span>}
    </div>
  );

  return (
    <div style={styles.pageBackground}>
      <div style={styles.container}>
        <div style={styles.tabsContainer}>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              style={{ ...styles.tabButton, ...(selectedCategory === cat ? styles.tabButtonActive : {}) }}
            >
              {cat}
            </button>
          ))}
        </div>

        <form onSubmit={handleAddTask} style={styles.form}>
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="What do you need to do?"
            style={styles.input}
          />
          <button
            type="submit"
            disabled={!newTask.trim()}
            style={{ ...styles.addButton, ...(!newTask.trim() ? styles.addButtonDisabled : {}) }}
          >
            ADD
          </button>
        </form>

        <div style={styles.feedback}>{feedback}</div>

        {loading ? (
          <p style={styles.loadingText}>Loading tasks...</p>
        ) : (
          <ul style={styles.list}>
            {todos.length > 0 ? (
              todos.map((todo) => (
                <li key={todo.id} style={styles.listItem}>
                  <Checkbox
                    checked={todo.is_completed}
                    onClick={() => handleToggleComplete(todo.id, todo.is_completed)}
                  />
                  <span
                    onClick={() => handleToggleComplete(todo.id, todo.is_completed)}
                    style={{
                      ...styles.taskText,
                      textDecoration: todo.is_completed ? 'line-through' : 'none',
                      color: todo.is_completed ? '#888' : '#333',
                    }}
                  >
                    {todo.task}
                  </span>
                  <span
                    onClick={() => handleDeleteTask(todo.id)}
                    style={styles.deleteIcon}
                  >
                    &#x1F5D1; {/* Trash can emoji */}
                  </span>
                </li>
              ))
            ) : (
              <p style={{ textAlign: 'center', color: 'gray', padding: '15px 0' }}>No tasks in "{selectedCategory}" yet! 🎉</p>
            )}
          </ul>
        )}
        
        {todos.some(todo => todo.is_completed) && (
          <button onClick={handleClearCompleted} style={styles.clearCompletedButton}>
            &#x23F8; Clear Completed
          </button>
        )}
      </div>
    </div>
  );
}