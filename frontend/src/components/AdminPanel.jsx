import { useState, useEffect } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/AdminPanel.css';

export default function AdminPanel({ user }) {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userProgress, setUserProgress] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const q = query(collection(db, 'users'));
        const querySnapshot = await getDocs(q);
        const usersData = [];
        querySnapshot.forEach((doc) => {
          usersData.push({ id: doc.id, ...doc.data() });
        });
        setUsers(usersData);
      } catch (error) {
        console.error('Kullanıcılar yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  const handleSelectUser = async (userId) => {
    setSelectedUser(userId);
    try {
      const q = query(collection(db, 'users', userId, 'progress'));
      const querySnapshot = await getDocs(q);
      const progressData = [];
      querySnapshot.forEach((doc) => {
        progressData.push({ id: doc.id, ...doc.data() });
      });
      progressData.sort((a, b) => a.taskId - b.taskId);
      setUserProgress(progressData);
    } catch (error) {
      console.error('Progress yüklenirken hata:', error);
    }
  };

  if (loading) {
    return <div className="admin-loading">Yükleniyor...</div>;
  }

  return (
    <div className="admin-panel">
      <div className="admin-sidebar">
        <h3>Kullanıcılar</h3>
        <div className="users-list">
          {users.map((u) => (
            <button
              key={u.id}
              className={`user-item ${selectedUser === u.id ? 'active' : ''}`}
              onClick={() => handleSelectUser(u.id)}
            >
              <span className="user-email">{u.username}</span>
              <span className="user-name">{u.name}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="admin-content">
        {selectedUser ? (
          <>
            <h2>Kullanıcı İlerlemesi</h2>
            <div className="progress-list">
              {userProgress.length > 0 ? (
                userProgress.map((progress) => (
                  <div key={progress.id} className="progress-item">
                    <div className="progress-header">
                      <h4>{progress.taskTitle}</h4>
                      <span className={`status ${progress.status}`}>
                        {progress.status === 'completed' ? '✓ Tamamlandı' : 'Beklemede'}
                      </span>
                    </div>
                    <p className="progress-category">[{progress.taskCategory}]</p>
                    <div className="progress-notes">
                      <p>{progress.notes}</p>
                    </div>
                    {progress.completedAt && (
                      <p className="progress-date">
                        Tamamlanma: {new Date(progress.completedAt.toDate()).toLocaleDateString('tr-TR')}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="no-progress">Bu kullanıcının henüz notu yok.</p>
              )}
            </div>
          </>
        ) : (
          <div className="no-selection">Bir kullanıcı seçin</div>
        )}
      </div>
    </div>
  );
}
