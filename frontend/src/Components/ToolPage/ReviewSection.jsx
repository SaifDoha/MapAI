import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API_BASE from '../../config';

const Stars = ({ rating, size = 'sm' }) => {
  const cls = size === 'lg' ? 'tp-big-star' : 'tp-rc-star';
  return (
    <span className={size === 'lg' ? 'tp-big-stars' : 'tp-rc-stars'}>
      {[...Array(5)].map((_, i) => (
        <span key={i} className={`${cls} ${i < Math.round(rating) ? 'filled' : 'empty'}`}>★</span>
      ))}
    </span>
  );
};

const ReviewSection = ({ tool, onReviewAdded }) => {
  const { user } = useAuth();
  const [showForm, setShowForm]       = useState(false);
  const [newRating, setNewRating]     = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [newContent, setNewContent]   = useState('');
  const [submitting, setSubmitting]   = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const totalReviews = Object.values(tool.ratingBreakdown || {}).reduce((a, b) => a + b, 0);

  const handleSubmit = async () => {
    if (!user) {
      setSubmitError('Vous devez être connecté pour laisser un avis.');
      return;
    }
    if (!newRating) {
      setSubmitError('Veuillez choisir une note.');
      return;
    }
    if (!newContent.trim()) {
      setSubmitError('Veuillez écrire un commentaire.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch(`${API_BASE}/add_review.php`, {
        method:      'POST',
        headers:     { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          tool_id: tool.id,
          author:  user.username,
          rating:  newRating,
          content: newContent.trim(),
          user_id: user.id,
        }),
      });

      const data = await res.json();
      if (data.error) throw new Error(data.error);

      onReviewAdded(data.review, newRating);
      setShowForm(false);
      setNewRating(0);
      setNewContent('');
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 4000);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="tool-reviews" className="tp-reviews">
      <h2 className="tp-section-title">Avis des utilisateurs sur {tool.name}</h2>

      {/* Résumé des notes utilisateurs */}
      <div className="tp-review-summary">
        <div className="tp-review-left">
          <div className="tp-review-left-label">Note moyenne</div>
          <div className="tp-big-rating">
            {(tool.average_rating || 0).toFixed(1).replace('.', ',')}
          </div>
          <Stars rating={tool.average_rating || 0} size="lg" />
          <div className="tp-from-count">sur {totalReviews} avis utilisateurs</div>
        </div>
        <div className="tp-bars">
          {[5, 4, 3, 2, 1].map(n => (
            <div key={n} className="tp-bar-row">
              <span className="tp-bar-star-label">{n}★</span>
              <div className="tp-bar-track">
                <div
                  className="tp-bar-fill"
                  style={{
                    width: totalReviews
                      ? `${((tool.ratingBreakdown?.[n] || 0) / totalReviews) * 100}%`
                      : '0%'
                  }}
                />
              </div>
              <span className="tp-bar-num">{tool.ratingBreakdown?.[n] || 0}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Succès */}
      {submitSuccess && (
        <div className="tp-alert tp-alert--success">
          ✅ Votre avis a été publié avec succès !
        </div>
      )}

      {/* Bouton ou message si non connecté */}
      {user ? (
        <button className="tp-write-btn" onClick={() => { setShowForm(s => !s); setSubmitError(null); }}>
          ✏️ {showForm ? 'Annuler' : 'Rédiger un avis'}
        </button>
      ) : (
        <p className="tp-login-hint">
          <a href={`${import.meta.env.BASE_URL}login`}>Connectez-vous</a> pour laisser un avis.
        </p>
      )}

      {/* Formulaire */}
      {showForm && user && (
        <div className="tp-review-form">
          <div className="tp-form-user-row">
            <span className="tp-form-avatar">👤</span>
            <span className="tp-form-username">{user.username}</span>
          </div>

          <div className="tp-star-picker">
            {[1, 2, 3, 4, 5].map(n => (
              <span
                key={n}
                className={`tp-pick-star ${n <= (hoverRating || newRating) ? 'filled' : ''}`}
                onClick={() => setNewRating(n)}
                onMouseEnter={() => setHoverRating(n)}
                onMouseLeave={() => setHoverRating(0)}
              >★</span>
            ))}
            <span className="tp-star-label">
              {newRating ? `${newRating}/5` : 'Choisir une note'}
            </span>
          </div>

          <textarea
            placeholder="Partagez votre expérience avec cet outil..."
            value={newContent}
            onChange={e => setNewContent(e.target.value)}
            className="tp-form-textarea"
            rows={4}
          />

          {submitError && (
            <div className="tp-alert tp-alert--error">{submitError}</div>
          )}

          <button
            className="tp-btn-visit"
            onClick={handleSubmit}
            disabled={submitting}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {submitting ? 'Publication...' : "Publier l'avis"}
          </button>
        </div>
      )}

      {/* Liste des avis */}
      <div className="tp-review-list">
        {(tool.reviews?.length ?? 0) > 0 ? (
          tool.reviews.map((r, i) => (
            <div key={i} className="tp-review-card">
              <div className="tp-rc-top">
                <div>
                  <div className="tp-rc-author">{r.author}</div>
                  <Stars rating={r.rating} size="sm" />
                </div>
                <span className="tp-rc-date">{r.date}</span>
              </div>
              <p className="tp-rc-text">{r.text}</p>
            </div>
          ))
        ) : (
          <div className="tp-no-reviews">
            <span style={{ fontSize: '2rem' }}>💬</span>
            <p>Aucun avis pour le moment. Soyez le premier !</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ReviewSection;