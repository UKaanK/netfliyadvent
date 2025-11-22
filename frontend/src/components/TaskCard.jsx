import '../styles/TaskCard.css';

export default function TaskCard({ task, onClick, isLocked, userProgress }) {
  const getCategoryColor = (category) => {
    const colors = {
      'Marketing': 'var(--accent-orange)',
      'Design': 'var(--accent-purple)',
      'Algoritma': 'var(--accent-cyan)',
      'Genel': 'var(--text-secondary)',
    };
    return colors[category] || 'var(--text-secondary)';
  };

  const getStatus = () => {
    if (!userProgress) return null;
    return userProgress.status;
  };

  const status = getStatus();

  return (
    <div 
      className={`task-card ${isLocked ? 'locked' : ''} ${status ? 'opened' : ''}`}
      onClick={!isLocked ? onClick : undefined}
      style={{ cursor: isLocked ? 'not-allowed' : 'pointer', opacity: isLocked ? 0.5 : 1 }}
    >
      <div className="card-content">
        <div className="card-day">{task.day}</div>
        <div className="card-lock">
          {isLocked ? '🔒' : status === 'Tamamlandı' ? '✅' : status === 'Açıldı' ? '📖' : '🔓'}
        </div>
      </div>
      <div className="card-footer">
        <span
          className="card-category"
          style={{ color: getCategoryColor(task.category) }}
        >
          [{task.category}]
        </span>
        {status && (
          <span className={`card-status ${status.toLowerCase()}`}>
            {status}
          </span>
        )}
      </div>
    </div>
  );
}
