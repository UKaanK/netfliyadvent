import { useState, useEffect } from 'react';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import '../styles/TaskModal.css';

export default function TaskModal({ task, user, onClose, onProgressUpdate }) {
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState('Açıldı');

  useEffect(() => {
    const fetchUserProgress = async () => {
      try {
        const progressRef = doc(db, 'users', user.uid, 'progress', task.id);
        const progressSnap = await getDoc(progressRef);

        if (progressSnap.exists()) {
          const data = progressSnap.data();
          setNote(data.notes || '');
          setStatus(data.status || 'Açıldı');
        } else {
          // Kart açılınca progress oluştur (status: "Açıldı")
          await setDoc(progressRef, {
            taskId: task.id,
            taskTitle: task.title,
            taskCategory: task.category,
            notes: '',
            status: 'Açıldı',
            openedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setStatus('Açıldı');
          console.log('✅ Progress oluşturuldu:', task.id);
        }
      } catch (error) {
        console.error('Progress yüklenirken hata:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProgress();
  }, [task.id, user.uid]);

  const handleSave = async () => {
    if (!note.trim()) {
      alert('Lütfen bir not yazınız');
      return;
    }

    setSaving(true);
    try {
      const progressRef = doc(db, 'users', user.uid, 'progress', task.id);

      const data = {
        taskId: task.id,
        taskTitle: task.title,
        taskCategory: task.category,
        notes: note,
        status: 'Tamamlandı',
        completedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await updateDoc(progressRef, data);
      setStatus('Tamamlandı');
      console.log('✅ Not kaydedildi:', task.id);

      // Parent component'e bildir
      if (onProgressUpdate) {
        onProgressUpdate(task.id, data);
      }
    } catch (error) {
      console.error('Not kaydedilirken hata:', error);
      alert('Not kaydedilirken hata oluştu: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>✕</button>

        <div className="modal-header">
          <div className="modal-day">Gün {task.day}</div>
          <h2 className="modal-title">{task.title}</h2>
          <span className="modal-category">[{task.category}]</span>
        </div>

        <div className="modal-body">
          <div className="task-section">
            <h3 className="section-title">Görev</h3>
            <p className="task-prompt">{task.prompt}</p>
          </div>

          <div className="task-section">
            <h3 className="section-title">Ne Öğrendin? (Maksimum 500 Kelime)</h3>
            <textarea
              className="note-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 2500))}
              placeholder="Araştırmanızı yapın ve öğrendiklerinizi buraya yazın..."
              maxLength={2500}
            />
            <div className="char-count">
              {note.length} / 2500 karakter
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            className="save-button"
            onClick={handleSave}
            disabled={saving || status === 'Tamamlandı'}
          >
            {saving ? 'Kaydediliyor...' : status === 'Tamamlandı' ? '✓ Tamamlandı' : 'NOTU KAYDET ve TAMAMLA'}
          </button>
          <span className={`status-badge ${status.toLowerCase()}`}>
            {status}
          </span>
        </div>
      </div>
    </div>
  );
}
