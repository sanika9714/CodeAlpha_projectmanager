import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import socket from '../socket';

const statusLabels = {
  todo: 'To Do',
  'in-progress': 'In Progress',
  done: 'Done'
};

const columns = ['todo', 'in-progress', 'done'];

const ProjectBoard = () => {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [memberError, setMemberError] = useState('');

  const fetchProject = async () => {
    const res = await api.get(`/projects/${id}`);
    setProject(res.data);
  };

  const fetchTasks = async () => {
    const res = await api.get(`/tasks/project/${id}`);
    setTasks(res.data);
  };

  useEffect(() => {
    fetchProject();
    fetchTasks();

    socket.emit('join-project', id);

    socket.on('task-created', (newTask) => {
      if (newTask.project === id) {
        setTasks((prev) => [...prev, newTask]);
      }
    });

    socket.on('task-updated', (updatedTask) => {
      setTasks((prev) => prev.map((t) => (t._id === updatedTask._id ? updatedTask : t)));
    });

    socket.on('task-deleted', (deletedId) => {
      setTasks((prev) => prev.filter((t) => t._id !== deletedId));
    });

    return () => {
      socket.off('task-created');
      socket.off('task-updated');
      socket.off('task-deleted');
    };
  }, [id]);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/tasks', { title, description, projectId: id });
    setTitle('');
    setDescription('');
  };

  const moveTask = async (taskId, newStatus) => {
    await api.put(`/tasks/${taskId}`, { status: newStatus });
  };

  const deleteTask = async (taskId) => {
    await api.delete(`/tasks/${taskId}`);
  };

  const assignTask = async (taskId, userId) => {
    await api.put(`/tasks/${taskId}`, { assignedTo: userId || null });
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setMemberError('');
    try {
      const res = await api.post('/projects/add-member', { projectId: id, email: memberEmail });
      setProject(res.data);
      setMemberEmail('');
    } catch (err) {
      setMemberError(err.response?.data?.message || 'Could not add member');
    }
  };

  return (
    <div className="board-page">
      <Link to="/dashboard" className="back-link">← Back to Dashboard</Link>

      {project && (
        <div className="members-section">
          <h3>Team</h3>
          <div className="members-list">
            {project.members.map((m) => (
              <span className="member-chip" key={m._id}>{m.name}</span>
            ))}
          </div>
          <form onSubmit={handleAddMember} className="add-member-form">
            <input
              type="email"
              placeholder="Add member by email"
              value={memberEmail}
              onChange={(e) => setMemberEmail(e.target.value)}
              required
            />
            <button type="submit">Add</button>
          </form>
          {memberError && <p className="error-text">{memberError}</p>}
        </div>
      )}

      <form onSubmit={handleCreate} className="create-task-form">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit">Add Task</button>
      </form>

      <div className="board-columns">
        {columns.map((col) => (
          <div className="board-column" key={col}>
            <h3>{statusLabels[col]}</h3>
            {tasks.filter((t) => t.status === col).map((task) => (
              <div className="task-card" key={task._id}>
                <Link to={`/task/${task._id}`}>
                  <h4>{task.title}</h4>
                </Link>
                <p>{task.description}</p>

                {project && (
                  <select
                    className="assign-select"
                    value={task.assignedTo?._id || ''}
                    onChange={(e) => assignTask(task._id, e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {project.members.map((m) => (
                      <option key={m._id} value={m._id}>{m.name}</option>
                    ))}
                  </select>
                )}

                <div className="task-actions">
                  {col !== 'todo' && (
                    <button onClick={() => moveTask(task._id, columns[columns.indexOf(col) - 1])}>←</button>
                  )}
                  {col !== 'done' && (
                    <button onClick={() => moveTask(task._id, columns[columns.indexOf(col) + 1])}>→</button>
                  )}
                  <button onClick={() => deleteTask(task._id)} className="delete-btn">Delete</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProjectBoard;