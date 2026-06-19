import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Trophy, Search, Plus, X, Loader2 } from 'lucide-react';
import './Categories.css';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    age_min: '',
    age_max: '',
    academy_id: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [catRes, acadRes] = await Promise.all([
        supabaseAdmin.from('categories').select('*').order('name'),
        supabaseAdmin.from('academies').select('id, name')
      ]);
      setCategories(catRes.data || []);
      setAcademies(acadRes.data || []);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await supabaseAdmin.from('categories').insert({
        name: formData.name,
        description: formData.description,
        age_min: formData.age_min ? parseInt(formData.age_min) : null,
        age_max: formData.age_max ? parseInt(formData.age_max) : null,
        academy_id: formData.academy_id || null
      });
      await fetchData();
      closeModal();
    } catch (error) {
      console.error('Error:', error);
      alert('Error al crear');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!confirm(`Eliminar "${cat.name}"?`)) return;
    try {
      await supabaseAdmin.from('categories').delete().eq('id', cat.id);
      await fetchData();
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({ name: '', description: '', age_min: '', age_max: '', academy_id: '' });
  };

  const filtered = categories.filter(c => c.name?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="categories-page">
      <div className="page-header">
        <div>
          <h1>Categorías</h1>
          <p>Gestiona las categorías (Sub-11, Sub-13, etc.)</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} /> Nueva Categoría
        </button>
      </div>

      <div className="search-bar">
        <Search size={20} />
        <input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
      </div>

      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((cat) => {
            const academy = academies.find(a => a.id === cat.academy_id);
            return (
              <div key={cat.id} className="item-card">
                <div className="item-icon"><Trophy size={24} /></div>
                <div className="item-info">
                  <h3>{cat.name}</h3>
                  <p>{academy?.name || 'Sin academia'}</p>
                  <span className="item-meta">
                    {cat.age_min && cat.age_max ? `Edades: ${cat.age_min} - ${cat.age_max}` : 'Sin rango de edad'}
                  </span>
                </div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(cat)}>
                  <X size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nueva Categoría</h2>
              <button className="btn-close" onClick={closeModal}><X size={24} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group"><label>Nombre</label><input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required /></div>
                <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})}><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                <div className="form-group"><label>Edad Mínima</label><input type="number" value={formData.age_min} onChange={(e) => setFormData({...formData, age_min: e.target.value})} /></div>
                <div className="form-group"><label>Edad Máxima</label><input type="number" value={formData.age_max} onChange={(e) => setFormData({...formData, age_max: e.target.value})} /></div>
                <div className="form-group full-width"><label>Descripción</label><textarea value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} rows={3} /></div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>Cancelar</button>
                <button type="submit" className="btn-primary" disabled={saving}>{saving ? <><Loader2 size={20} className="animate-spin" />Guardando...</> : 'Guardar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
