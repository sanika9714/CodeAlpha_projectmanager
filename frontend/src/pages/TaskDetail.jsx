import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import socket from '../socket';

const TaskDetail = () => {
  const { id } = useParams();
  const [task, setTask] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');

  const fetchData = async () => {
    const taskRes = await api.get(`/tasks/${id}`);
    setTask(taskRes.data);

    const commentsRes = await api.get(`/comments/task/${id}`);
    setComments(commentsRes.data);

    socket.emit('join-project', taskRes.data.project);
  };

  useEffect(() => {
    fetchData();

    socket.on('comment-added', (newComment) => {
      if (newComment.task === id) {
        setComments((prev) => [...prev, newComment]);
      }
    });

    return () => {
      socket.off('comment-added');
    };
  }, [id]);

  const handleAddComment = async (e) => {
    e.preventDefault();
    await api.post('/comments', { text, taskId: id });
    setText('');
  };

  if (!task) return <p>Loading...</p>;

  return (
    <div className="task-detail-page">
      <Link to={`/project/${task.project}`} className="back-link">← Back to Board</Link>

      <h2>{task.title}</h2>
      <p className="task-detail-desc">{task.description}</p>
      <span className="status-badge">{task.status}</span>

      <h3>Comments</h3>
      <div className="comments-list">
        {comments.map((c) => (
          <div className="comment" key={c._id}>
            <strong>{c.author.name}</strong>
            <p>{c.text}</p>
          </div>
        ))}
      </div>

      <form onSubmit={handleAddComment} className="comment-form">
        <input
          type="text"
          placeholder="Write a comment..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <button type="submit">Post</button>
      </form>
    </div>
  );
};

export default TaskDetail;