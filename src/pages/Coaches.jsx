import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Users, Search, Plus, X, Loader2 } from 'lucide-react';
import './Coaches.css';

export default function Coaches() {
  const [coaches, setCoaches] = useState([]);
  const [users, setUsers] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [createNewUser, setCreateNewUser] = useState(false);
  const [formData, setFormData] = useState({ 
    // For existing user selection
    user_id: '', 
    // For new user creation
    userEmail: '',
    userPassword: '',
    firstName: '',
    lastName: '',
    // Coach data
    academy_id: '', 
    category_id: '', 
    license_number: '', 
    specialization: '', 
    experience_years: '' 
  });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [cRes, uRes, aRes, catRes] = await Promise.all([
        supabaseAdmin.from('coaches').select('*'),
        supabaseAdmin.from('users').select('id, first_name, last_name, email').eq('role', 'coach'),
        supabaseAdmin.from('academies').select('id, name'),
        supabaseAdmin.from('categories').select('id, name')
      ]);
      setCoaches(cRes.data || []);
      setUsers(uRes.data || []);
      setAcademies(aRes.data || []);
      setCategories(catRes.data || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let userId = formData.user_id;

      // If creating new user, create in Supabase Auth first
      if (createNewUser) {
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
          email: formData.userEmail,
          password: formData.userPassword,
          email_confirm: true
        });

        if (authError) throw authError;

        // Create user record
        const { error: userError } = await supabaseAdmin
          .from('users')
          .insert({
            id: authData.user.id,
            email: formData.userEmail,
            password_hash: 'managed_by_supabase',
            first_name: formData.firstName,
            last_name: formData.lastName,
            role: 'coach'
          });

        if (userError) throw userError;
        userId = authData.user.id;
      }

      // Create coach record
      await supabaseAdmin.from('coaches').insert({
        user_id: userId,
        academy_id: formData.academy_id || null,
        category_id: formData.category_id || null,
        license_number: formData.license_number,
        specialization: formData.specialization,
        experience_years: formData.experience_years ? parseInt(formData.experience_years) : 0
      });
      
      await fetchData();
      closeModal();
    } catch (error) { 
      console.error('Error:', error); 
      alert('Error al crear entrenador: ' + error.message); 
    }
    finally { setSaving(false); }
  };

  const handleDelete = async (coach) => {
    if (!confirm('¿Eliminar Entrenador?')) return;
    try { await supabaseAdmin.from('coaches').delete().eq('id', coach.id); await fetchData(); }
    catch (e) { console.error(e); }
  };

  const closeModal = () => { 
    setShowModal(false); 
    setCreateNewUser(false);
    setFormData({ 
      user_id: '', 
      userEmail: '',
      userPassword: '',
      firstName: '',
      lastName: '',
      academy_id: '', 
      category_id: '', 
      license_number: '', 
      specialization: '', 
      experience_years: '' 
    }); 
  };

  const filtered = coaches.filter(c => c.license_number?.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="coaches-page">
      <div className="page-header">
        <div><h1>Entrenadores</h1><p>Gestiona los entrenadores</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={20} /> Nuevo Entrenador</button>
      </div>
      <div className="search-bar"><Search size={20} /><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((coach) => {
            const user = users.find(u => u.id === coach.user_id);
            const academy = academies.find(a => a.id === coach.academy_id);
            return (
              <div key={coach.id} className="item-card">
                <div className="item-icon" style={{ background: '#8b5cf620', color: '#8b5cf6' }}><Users size={24} /></div>
                <div className="item-info">
                  <h3>{user?.first_name} {user?.last_name}</h3>
                  <p>{user?.email}</p>
                  <span className="item-meta">{academy?.name || 'Sin academia'} | Licencia: {coach.license_number || '-'}</span>
                </div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(coach)}><X size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2>Nuevo Entrenador</h2><button className="btn-close" onClick={closeModal}><X size={24} /></button></div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-section">
                <label className="checkbox-label">
                  <input 
                    type="checkbox" 
                    checked={createNewUser} 
                    onChange={(e) => setCreateNewUser(e.target.checked)} 
                  />
                  Crear nuevo usuario con acceso
                </label>
              </div>

              {createNewUser ? (
                <div className="form-grid">
                  <div className="form-group"><label>Nombre</label><input type="text" value={formData.firstName} onChange={(e) => setFormData({...formData, firstName: e.target.value})} required /></div>
                  <div className="form-group"><label>Apellido</label><input type="text" value={formData.lastName} onChange={(e) => setFormData({...formData, lastName: e.target.value})} required /></div>
                  <div className="form-group"><label>Email</label><input type="email" value={formData.userEmail} onChange={(e) => setFormData({...formData, userEmail: e.target.value})} required /></div>
                  <div className="form-group"><label>Contraseña</label><input type="password" value={formData.userPassword} onChange={(e) => setFormData({...formData, userPassword: e.target.value})} required minLength={6} /></div>
                  <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})}><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                  <div className="form-group"><label>Categoría</label><select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}><option value="">Seleccionar</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                  <div className="form-group"><label>Licencia</label><input type="text" value={formData.license_number} onChange={(e) => setFormData({...formData, license_number: e.target.value})} /></div>
                  <div className="form-group"><label>Años de Experiencia</label><input type="number" value={formData.experience_years} onChange={(e) => setFormData({...formData, experience_years: e.target.value})} /></div>
                  <div className="form-group full-width"><label>Especialización</label><input type="text" value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} /></div>
                </div>
              ) : (
                <div className="form-grid">
                  <div className="form-group full-width"><label>Usuario Existente</label><select value={formData.user_id} onChange={(e) => setFormData({...formData, user_id: e.target.value})} required><option value="">Seleccionar usuario</option>{users.map(u => <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.email})</option>)}</select></div>
                  <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})}><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                  <div className="form-group"><label>Categoría</label><select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}><option value="">Seleccionar</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                  <div className="form-group"><label>Licencia</label><input type="text" value={formData.license_number} onChange={(e) => setFormData({...formData, license_number: e.target.value})} /></div>
                  <div className="form-group"><label>Años de Experiencia</label><input type="number" value={formData.experience_years} onChange={(e) => setFormData({...formData, experience_years: e.target.value})} /></div>
                  <div className="form-group full-width"><label>Especialización</label><input type="text" value={formData.specialization} onChange={(e) => setFormData({...formData, specialization: e.target.value})} /></div>
                </div>
              )}
              <div className="modal-actions"><button type="button" className="btn-secondary" onClick={closeModal}>Cancelar</button><button type="submit" className="btn-primary" disabled={saving}>{saving ? <><Loader2 size={20} className="animate-spin" />Guardando...</> : 'Guardar'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
