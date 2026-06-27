import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { user, logout } = useAuth();

  const fetchProjects = async () => {
    const res = await api.get('/projects');
    setProjects(res.data);
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await api.post('/projects', { name, description });
    setName('');
    setDescription('');
    fetchProjects();
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h2>Welcome, {user?.name}</h2>
        <button onClick={logout}>Logout</button>
      </div>

      <form onSubmit={handleCreate} className="create-project-form">
        <input
          type="text"
          placeholder="Project name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <button type="submit">Create Project</button>
      </form>

      <div className="project-grid">
        {projects.map((project) => (
          <Link to={`/project/${project._id}`} key={project._id} className="project-card">
            <h3>{project.name}</h3>
            <p>{project.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Dashboard;