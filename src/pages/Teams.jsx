import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Activity, Search, Plus, X, Loader2 } from 'lucide-react';
import './Teams.css';

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [coaches, setCoaches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({ name: '', academy_id: '', category_id: '', coach_id: '', description: '' });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [tRes, aRes, catRes, cRes] = await Promise.all([
        supabaseAdmin.from('teams').select('*'),
        supabaseAdmin.from('academies').select('id, name'),
        supabaseAdmin.from('categories').select('id, name'),
        supabaseAdmin.from('coaches').select('id, user_id')
      ]);
      // Get coach names
      const coachUsers = await supabaseAdmin.from('users').select('id, first_name, last_name');
      const coachesWithNames = cRes.data?.map(c => ({
        ...c,
        name: coachUsers.data?.find(u => u.id === c.user_id)?.first_name + ' ' + coachUsers.data?.find(u => u.id === c.user_id)?.last_name
      })) || [];
      
      setTeams(tRes.data || []);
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
      await supabaseAdmin.from('teams').insert({
        name: formData.name,
        academy_id: formData.academy_id,
        category_id: formData.category_id,
        coach_id: formData.coach_id,
        description: formData.description
      });
      await fetchData();
      closeModal();
    } catch (error) { alert('Error: ' + error.message); }
    finally { setSaving(false); }
  };

  const handleDelete = async (team) => {
    if (!confirm('¿Eliminar Equipo?')) return;
    try { await supabaseAdmin.from('teams').delete().eq('id', team.id); await fetchData(); }
    catch (e) { console.error(e); }
  };

  const closeModal = () => { setShowModal(false); setFormData({ name: '', academy_id: '', category_id: '', coach_id: '', description: '' }); };
  const filtered = teams.filter(t => t.name?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="teams-page">
      <div className="page-header">
        <div><h1>Equipos</h1><p>Gestiona los equipos</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={20} /> Nuevo Equipo</button>
      </div>
      <div className="search-bar"><Search size={20} /><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((team) => {
            const academy = academies.find(a => a.id === team.academy_id);
            const category = categories.find(c => c.id === team.category_id);
            const coach = coaches.find(c => c.id === team.coach_id);
            return (
              <div key={team.id} className="item-card">
                <div className="item-icon" style={{ background: '#ec489920', color: '#ec4899' }}><Activity size={24} /></div>
                <div className="item-info">
                  <h3>{team.name}</h3>
                  <p>{academy?.name || 'Sin academia'}</p>
                  <span className="item-meta">{category?.name || 'Sin categoría'} | Entrenador: {coach?.name || '-'}</span>
                </div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(team)}><X size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2>Nuevo Equipo</h2><button className="btn-close" onClick={closeModal}><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group"><label>Nombre</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required /></div>
                <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})} required><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                <div className="form-group"><label>Categoría</label><select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})} required><option value="">Seleccionar</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                <div className="form-group"><label>Entrenador</label><select value={formData.coach_id} onChange={(e) => setFormData({...formData, coach_id: e.target.value})} required><option value="">Seleccionar</option>{coaches.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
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
