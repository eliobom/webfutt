import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { ClipboardList, Search, Plus, X, Loader2 } from 'lucide-react';
import './Posts.css';

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ academy_id: '', coach_id: '', team_id: '', type: 'post', title: '', body: '', scheduled_at: '', due_at: '' });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [pRes, aRes, cRes, tRes] = await Promise.all([
        supabaseAdmin.from('posts').select('*').order('created_at', { ascending: false }),
        supabaseAdmin.from('academies').select('id, name'),
        supabaseAdmin.from('coaches').select('*'),
        supabaseAdmin.from('teams').select('id, name')
      ]);
      const coachUsers = await supabaseAdmin.from('users').select('id, first_name, last_name');
      const coachesWithNames = cRes.data?.map(c => ({ ...c, name: coachUsers.data?.find(u => u.id === c.user_id)?.first_name + ' ' + coachUsers.data?.find(u => u.id === c.user_id)?.last_name })) || [];
      
      setPosts(pRes.data || []);
      setAcademies(aRes.data || []);
      setCoaches(coachesWithNames);
      setTeams(tRes.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await supabaseAdmin.from('posts').insert({
        academy_id: formData.academy_id,
        coach_id: formData.coach_id,
        team_id: formData.team_id,
        type: formData.type,
        title: formData.title,
        body: formData.body,
        scheduled_at: formData.scheduled_at || null,
        due_at: formData.due_at || null
      });
      await fetchData();
      closeModal();
    } catch (error) { alert('Error: ' + error.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (post) => {
    if (!confirm('¿Eliminar Publicación?')) return;
    try { await supabaseAdmin.from('posts').delete().eq('id', post.id); await fetchData(); }
    catch (e) { console.error(e); }
  };

  const closeModal = () => { setShowModal(false); setFormData({ academy_id: '', coach_id: '', team_id: '', type: 'post', title: '', body: '', scheduled_at: '', due_at: '' }); };
  const filtered = posts.filter(p => p.title?.toLowerCase().includes(searchTerm.toLowerCase()));
  const typeColors = { post: '#3b82f6', event: '#f59e0b', task: '#22c55e' };

  return (
    <div className="posts-page">
      <div className="page-header">
        <div><h1>Publicaciones</h1><p>Gestiona publicaciones, eventos y tareas</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={20} /> Nueva Publicación</button>
      </div>
      <div className="search-bar"><Search size={20} /><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((post) => {
            const academy = academies.find(a => a.id === post.academy_id);
            const team = teams.find(t => t.id === post.team_id);
            return (
              <div key={post.id} className="item-card">
                <div className="item-icon" style={{ background: `${typeColors[post.type]}20`, color: typeColors[post.type] }}><ClipboardList size={24} /></div>
                <div className="item-info">
                  <h3>{post.title}</h3>
                  <p>{academy?.name || 'Sin academia'}</p>
                  <span className="item-meta">
                    {team?.name || 'Sin equipo'} | <span style={{ color: typeColors[post.type] }}>{post.type}</span>
                  </span>
                </div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(post)}><X size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2>Nueva Publicación</h2><button className="btn-close" onClick={closeModal}><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group"><label>Tipo</label><select value={formData.type} onChange={(e) => setFormData({...formData, type: e.target.value})}><option value="post">Publicación</option><option value="event">Evento</option><option value="task">Tarea</option></select></div>
                <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})} required><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                <div className="form-group"><label>Entrenador</label><select value={formData.coach_id} onChange={(e) => setFormData({...formData, coach_id: e.target.value})} required><option value="">Seleccionar</option>{coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label>Equipo</label><select value={formData.team_id} onChange={(e) => setFormData({...formData, team_id: e.target.value})} required><option value="">Seleccionar</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
                <div className="form-group full-width"><label>Título</label><input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} required /></div>
                <div className="form-group full-width"><label>Contenido</label><textarea value={formData.body} onChange={(e) => setFormData({...formData, body: e.target.value})} rows={4} /></div>
                <div className="form-group"><label>Fecha Programada</label><input type="datetime-local" value={formData.scheduled_at} onChange={(e) => setFormData({...formData, scheduled_at: e.target.value})} /></div>
                <div className="form-group"><label>Fecha Límite</label><input type="datetime-local" value={formData.due_at} onChange={(e) => setFormData({...formData, due_at: e.target.value})} /></div>
              </div>
              <div className="modal-actions"><button type="button" className="btn-secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="btn-primary" disabled={saving}>{saving ? <><Loader2 size={20} className="animate-spin" />Guardando...</> : 'Guardar'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
