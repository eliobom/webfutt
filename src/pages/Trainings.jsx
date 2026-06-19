import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { CalendarDays, Search, Plus, X, Loader2 } from 'lucide-react';
import './Trainings.css';

export default function Trainings() {
  const [trainings, setTrainings] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ academy_id: '', category_id: '', coach_id: '', title: '', description: '', training_date: '', duration_minutes: 90, location: '', status: 'scheduled' });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [tRes, aRes, catRes, cRes] = await Promise.all([
        supabaseAdmin.from('trainings').select('*').order('training_date', { ascending: false }),
        supabaseAdmin.from('academies').select('id, name'),
        supabaseAdmin.from('categories').select('id, name'),
        supabaseAdmin.from('coaches').select('*')
      ]);
      const coachUsers = await supabaseAdmin.from('users').select('id, first_name, last_name');
      const coachesWithNames = cRes.data?.map(c => ({ ...c, name: coachUsers.data?.find(u => u.id === c.user_id)?.first_name + ' ' + coachUsers.data?.find(u => u.id === c.user_id)?.last_name })) || [];
      
      setTrainings(tRes.data || []);
      setAcademies(aRes.data || []);
      setCategories(catRes.data || []);
      setCoaches(coachesWithNames);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await supabaseAdmin.from('trainings').insert({
        academy_id: formData.academy_id,
        category_id: formData.category_id || null,
        coach_id: formData.coach_id || null,
        title: formData.title,
        description: formData.description,
        training_date: formData.training_date,
        duration_minutes: parseInt(formData.duration_minutes),
        location: formData.location,
        status: formData.status
      });
      await fetchData();
      closeModal();
    } catch (error) { alert('Error: ' + error.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (t) => {
    if (!confirm('¿Eliminar Entrenamiento?')) return;
    try { await supabaseAdmin.from('trainings').delete().eq('id', t.id); await fetchData(); }
    catch (e) { console.error(e); }
  };

  const closeModal = () => { setShowModal(false); setFormData({ academy_id: '', category_id: '', coach_id: '', title: '', description: '', training_date: '', duration_minutes: 90, location: '', status: 'scheduled' }); };
  const filtered = trainings.filter(t => t.title?.toLowerCase().includes(searchTerm.toLowerCase()));
  const statusColors = { scheduled: '#6b7280', in_progress: '#f59e0b', completed: '#22c55e', cancelled: '#ef4444' };

  return (
    <div className="trainings-page">
      <div className="page-header">
        <div><h1>Entrenamientos</h1><p>Gestiona los entrenamientos</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={20} /> Nuevo Entrenamiento</button>
      </div>
      <div className="search-bar"><Search size={20} /><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((t) => {
            const academy = academies.find(a => a.id === t.academy_id);
            const category = categories.find(c => c.id === t.category_id);
            const coach = coaches.find(c => c.id === t.coach_id);
            return (
              <div key={t.id} className="item-card">
                <div className="item-icon" style={{ background: '#14b8a620', color: '#14b8a6' }}><CalendarDays size={24} /></div>
                <div className="item-info">
                  <h3>{t.title}</h3>
                  <p>{academy?.name || 'Sin academia'}</p>
                  <span className="item-meta">
                    {category?.name || 'Sin categoría'} | {new Date(t.training_date).toLocaleDateString('es-ES')}
                    <span style={{ color: statusColors[t.status], marginLeft: 8 }}>• {t.status}</span>
                  </span>
                </div>
                <div className="duration">{t.duration_minutes} min</div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(t)}><X size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2>Nuevo Entrenamiento</h2><button className="btn-close" onClick={closeModal}><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group full-width"><label>Título</label><input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required /></div>
                <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})} required><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                <div className="form-group"><label>Categoría</label><select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}><option value="">Seleccionar</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label>Entrenador</label><select value={formData.coach_id} onChange={(e) => setFormData({...formData, coach_id: e.target.value})}><option value="">Seleccionar</option>{coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label>Fecha</label><input type="datetime-local" value={formData.training_date} onChange={(e) => setFormData({...formData, training_date: e.target.value})} required /></div>
                <div className="form-group"><label>Duración (min)</label><input type="number" value={formData.duration_minutes} onChange={(e) => setFormData({...formData, duration_minutes: e.target.value})} /></div>
                <div className="form-group"><label>Ubicación</label><input type="text" value={formData.location} onChange={(e) => setFormData({...formData, location: e.target.value})} /></div>
                <div className="form-group"><label>Estado</label><select value={formData.status} onChange={(e) => setFormData({...formData, status: e.target.value})}><option value="scheduled">Programado</option><option value="in_progress">En Progreso</option><option value="completed">Completado</option><option value="cancelled">Cancelado</option></select></div>
                <div className="form-group full-width"><label>Descripción</label><textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={3} /></div>
              </div>
              <div className="modal-actions"><button type="button" className="btn-secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="btn-primary" disabled={saving}>{saving ? <><Loader2 size={20} className="animate-spin" />Guardando...</> : 'Guardar'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
