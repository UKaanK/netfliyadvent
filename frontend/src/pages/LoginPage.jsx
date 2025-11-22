import { useState } from 'react';
import { db } from '../firebase';
import { collection, query, where, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import '../styles/LoginPage.css';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignUp) {
        // Kayıt: Yeni kullanıcı oluştur
        if (!username || !password || !name) {
          setError('Tüm alanları doldurunuz');
          setLoading(false);
          return;
        }

        // Username'in benzersiz olduğunu kontrol et
        const q = query(collection(db, 'users'), where('username', '==', username));
        const querySnapshot = await getDocs(q);

        if (!querySnapshot.empty) {
          setError('Bu kullanıcı adı zaten kullanılıyor');
          setLoading(false);
          return;
        }

        // Yeni kullanıcı ekle
        await addDoc(collection(db, 'users'), {
          username: username,
          pwd: password, // ⚠️ Üretim ortamında hash'lenmelidir
          name: name,
          createdAt: serverTimestamp(),
        });

        // Başarılı kayıt
        setError('');
        setUsername('');
        setPassword('');
        setName('');
        setIsSignUp(false);
        alert('Kayıt başarılı! Giriş yapabilirsiniz.');
      } else {
        // Giriş: Kullanıcı doğrula
        if (!username || !password) {
          setError('Kullanıcı adı ve şifre gerekli');
          setLoading(false);
          return;
        }

        let querySnapshot;

        try {
          console.log('Giriş denemesi:', { username, password });

          // Tüm users'ı listele (debug)
          console.log('Tüm kullanıcılar sorgulanıyor...');
          const allUsersQ = query(collection(db, 'users'));
          const allUsersSnapshot = await getDocs(allUsersQ);
          console.log('Firestore\'da toplam kullanıcı:', allUsersSnapshot.size);
          allUsersSnapshot.forEach((doc) => {
            console.log('Kullanıcı:', doc.id, doc.data());
          });

          // Giriş sorgusunu yap
          console.log('Giriş sorgusu yapılıyor:', { username, pwd: password });
          const q = query(
            collection(db, 'users'),
            where('username', '==', username),
            where('pwd', '==', password)
          );
          querySnapshot = await getDocs(q);
          console.log('Query sonucu:', querySnapshot.size, 'belge bulundu');

          if (querySnapshot.empty) {
            console.warn('Eşleşen kullanıcı bulunamadı');
            setError('Kullanıcı adı veya şifre yanlış');
            setLoading(false);
            return;
          }

          console.log('✅ Giriş başarılı!');

          // Başarılı giriş
          const user = querySnapshot.docs[0];
          localStorage.setItem('vlc_user', JSON.stringify({
            uid: user.id,
            username: user.data().username,
            name: user.data().name,
          }));

          // DashboardPage'e yönlendir
          window.location.reload();
        } catch (debugErr) {
          console.error('Debug hatası:', debugErr);
          setError('Giriş sırasında hata oluştu: ' + debugErr.message);
          setLoading(false);
          return;
        }
      }
    } catch (err) {
      setError(err.message || 'Bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h1 className="logo">VLC</h1>
        <p className="tagline">Vibe Learning Cards</p>

        <form onSubmit={handleAuth}>
          {isSignUp && (
            <input
              type="text"
              placeholder="Adınız"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-field"
            />
          )}

          <input
            type="text"
            placeholder="Kullanıcı Adı"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input-field"
          />

          <input
            type="password"
            placeholder="Şifre"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input-field"
          />

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading} className="auth-button">
            {loading ? 'Yükleniyor...' : isSignUp ? 'Kayıt Ol' : 'Giriş Yap'}
          </button>
        </form>

        <p className="toggle-auth">
          {isSignUp ? 'Zaten hesabınız var mı?' : 'Hesabınız yok mu?'}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="toggle-button"
          >
            {isSignUp ? 'Giriş Yap' : 'Kayıt Ol'}
          </button>
        </p>
      </div>
    </div>
  );
}
