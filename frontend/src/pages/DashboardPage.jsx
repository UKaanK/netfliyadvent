import { useState, useEffect } from 'react';
import { collection, getDocs, query, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import TaskCard from '../components/TaskCard';
import TaskModal from '../components/TaskModal';
import LoginPage from './LoginPage';
import '../styles/DashboardPage.css';

export default function DashboardPage() {
  const [tasks, setTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [userProgress, setUserProgress] = useState({});

  useEffect(() => {
    // localStorage'dan user bilgisini al
    const storedUser = localStorage.getItem('vlc_user');
    console.log('DashboardPage - localStorage user:', storedUser);
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser);
        console.log('DashboardPage - User loaded:', userData);
        setUser(userData);
      } catch (err) {
        console.error('DashboardPage - User parse error:', err);
        localStorage.removeItem('vlc_user');
      }
    } else {
      console.warn('DashboardPage - No user in localStorage');
    }
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const q = query(collection(db, 'tasks'));
        const querySnapshot = await getDocs(q);
        const tasksData = [];
        querySnapshot.forEach((doc) => {
          tasksData.push({ id: doc.id, ...doc.data() });
        });
        tasksData.sort((a, b) => a.day - b.day);
        setTasks(tasksData);
      } catch (error) {
        console.error('Görevler yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  // Kullanıcının progress'ini yükle
  useEffect(() => {
    const fetchUserProgress = async () => {
      if (!user) return;

      try {
        const progressRef = collection(db, 'users', user.uid, 'progress');
        const progressSnapshot = await getDocs(progressRef);
        const progressData = {};

        progressSnapshot.forEach((doc) => {
          progressData[doc.id] = doc.data();
        });

        setUserProgress(progressData);
      } catch (error) {
        console.error('Progress yüklenirken hata:', error);
      }
    };

    fetchUserProgress();
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('vlc_user');
    window.location.reload();
  };

  // User yoksa LoginPage'e yönlendir
  if (!user && !loading) {
    return <LoginPage />;
  }

  if (loading || !user) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-left">
          <h1 className="header-title">VLC</h1>
          <p className="header-subtitle">Vibe Learning Cards</p>
        </div>
        <div className="header-right">
          {user && <span className="user-name">{user.name}</span>}
          <button onClick={handleLogout} className="logout-button">
            Çıkış Yap
          </button>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="tasks-grid">
          {tasks.map((task) => {
            // Sıralı açılış: Sadece önceki görev "Tamamlandı" durumundaysa açılabilir
            const previousTaskProgress = userProgress[String(task.day - 1)];
            const isPreviousCompleted = previousTaskProgress?.status === 'Tamamlandı';
            const isLocked = task.day > 1 && !isPreviousCompleted;
            const taskProgress = userProgress[task.id];

            console.log(`Task ${task.day}: locked=${isLocked}, previousStatus=${previousTaskProgress?.status}`);

            return (
              <TaskCard
                key={task.id}
                task={task}
                isLocked={isLocked}
                userProgress={taskProgress}
                onClick={() => !isLocked && setSelectedTask(task)}
              />
            );
          })}
        </div>
      </main>

      {selectedTask && user && (
        <TaskModal
          task={selectedTask}
          user={user}
          onClose={() => setSelectedTask(null)}
          onProgressUpdate={(taskId, data) => {
            setUserProgress({
              ...userProgress,
              [taskId]: data,
            });
          }}
        />
      )}
    </div>
  );
}
