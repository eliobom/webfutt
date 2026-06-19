import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Users, Search, Plus, X, Loader2 } from 'lucide-react';
import './Players.css';

export default function Players() {
  const [players, setPlayers] = useState([]);
  const [users, setUsers] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [categories, setCategories] = useState([]);
  const [teams, setTeams] = useState([]);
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
    // Player data
    academy_id: '', 
    category_id: '', 
    team_id: '',
    jersey_number: '', 
    position: '', 
    height: '', 
    weight: '', 
    dominant_foot: '', 
    birth_date: ''
  });

  useEffect(() => { fetchData(); }, []);
  const fetchData = async () => {
    try {
      const [pRes, uRes, aRes, catRes, tRes] = await Promise.all([
        supabaseAdmin.from('players').select('*'),
        supabaseAdmin.from('users').select('id, first_name, last_name, email').eq('role', 'player'),
        supabaseAdmin.from('academies').select('id, name'),
        supabaseAdmin.from('categories').select('id, name'),
        supabaseAdmin.from('teams').select('id, name')
      ]);
      setPlayers(pRes.data || []);
      setUsers(uRes.data || []);
      setAcademies(aRes.data || []);
      setCategories(catRes.data || []);
      setTeams(tRes.data || []);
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
            role: 'player'
          });

        if (userError) throw userError;
        userId = authData.user.id;
      }

      // Create player record
      await supabaseAdmin.from('players').insert({
        user_id: userId,
        academy_id: formData.academy_id || null,
        category_id: formData.category_id || null,
        team_id: formData.team_id || null,
        jersey_number: formData.jersey_number ? parseInt(formData.jersey_number) : null,
        position: formData.position,
        height: formData.height ? parseFloat(formData.height) : null,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        dominant_foot: formData.dominant_foot,
        birth_date: formData.birth_date || null
      });
      
      await fetchData();
      closeModal();
    } catch (error) { 
      console.error('Error:', error); 
      alert('Error al crear jugador: ' + error.message); 
    }
    finally { setSaving(false); }
  };

  const handleDelete = async (player) => {
    if (!confirm('¿Eliminar Jugador?')) return;
    try { await supabaseAdmin.from('players').delete().eq('id', player.id); await fetchData(); }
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
      team_id: '',
      jersey_number: '', 
      position: '', 
      height: '', 
      weight: '', 
      dominant_foot: '', 
      birth_date: ''
    });
  };

  const filtered = players.filter(p => {
    const user = users.find(u => u.id === p.user_id);
    return (user?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  return (
    <div className="players-page">
      <div className="page-header">
        <div><h1>Jugadores</h1><p>Gestiona los jugadores</p></div>
        <button className="btn-primary" onClick={() => setShowModal(true)}><Plus size={20} /> Nuevo Jugador</button>
      </div>
      <div className="search-bar"><Search size={20} /><input type="text" placeholder="Buscar..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div>
      {loading ? <div className="loading">Cargando...</div> : (
        <div className="items-grid">
          {filtered.map((player) => {
            const user = users.find(u => u.id === player.user_id);
            const academy = academies.find(a => a.id === player.academy_id);
            const team = teams.find(t => t.id === player.team_id);
            return (
              <div key={player.id} className="item-card">
                <div className="item-icon" style={{ background: '#06b6d420', color: '#06b6d4' }}><Users size={24} /></div>
                <div className="item-info">
                  <h3>{user?.first_name} {user?.last_name}</h3>
                  <p>{user?.email}</p>
                  <span className="item-meta">
                    {academy?.name || 'Sin academia'} | #{player.jersey_number || '-'} | {player.position || 'Sin posición'}
                    {team && ` | Equipo: ${team.name}`}
                  </span>
                </div>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(player)}><X size={18} /></button>
              </div>
            );
          })}
        </div>
      )}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><h2>Nuevo Jugador</h2><button className="btn-close" onClick={closeModal}><X size={24} /></button></div>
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
                  <div className="form-group"><label>Equipo</label><select value={formData.team_id} onChange={(e) => setFormData({...formData, team_id: e.target.value})}><option value="">Seleccionar</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
                  <div className="form-group"><label>Número</label><input type="number" value={formData.jersey_number} onChange={(e) => setFormData({...formData, jersey_number: e.target.value})} /></div>
                  <div className="form-group"><label>Posición</label><input type="text" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} placeholder="Portero, Defensa, etc." /></div>
                  <div className="form-group"><label>Altura (cm)</label><input type="number" value={formData.height} onChange={(e) => setFormData({...formData, height: e.target.value})} /></div>
                  <div className="form-group"><label>Peso (kg)</label><input type="number" value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} /></div>
                  <div className="form-group"><label>Pie Dominante</label><select value={formData.dominant_foot} onChange={(e) => setFormData({...formData, dominant_foot: e.target.value})}><option value="">Seleccionar</option><option value="left">Izquierdo</option><option value="right">Derecho</option><option value="both">Ambos</option></select></div>
                  <div className="form-group"><label>Fecha de Nacimiento</label><input type="date" value={formData.birth_date} onChange={(e) => setFormData({...formData, birth_date: e.target.value})} /></div>
                </div>
              ) : (
                <div className="form-grid">
                  <div className="form-group full-width"><label>Usuario Existente</label><select value={formData.user_id} onChange={(e) => setFormData({...formData, user_id: e.target.value})} required><option value="">Seleccionar usuario</option>{users.map(u => <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.email})</option>)}</select></div>
                  <div className="form-group"><label>Academia</label><select value={formData.academy_id} onChange={(e) => setFormData({...formData, academy_id: e.target.value})}><option value="">Seleccionar</option>{academies.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select></div>
                  <div className="form-group"><label>Categoría</label><select value={formData.category_id} onChange={(e) => setFormData({...formData, category_id: e.target.value})}><option value="">Seleccionar</option>{categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
                  <div className="form-group"><label>Equipo</label><select value={formData.team_id} onChange={(e) => setFormData({...formData, team_id: e.target.value})}><option value="">Seleccionar</option>{teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}</select></div>
                  <div className="form-group"><label>Número</label><input type="number" value={formData.jersey_number} onChange={(e) => setFormData({...formData, jersey_number: e.target.value})} /></div>
                  <div className="form-group"><label>Posición</label><input type="text" value={formData.position} onChange={(e) => setFormData({...formData, position: e.target.value})} placeholder="Portero, Defensa, etc." /></div>
                  <div className="form-group"><label>Altura (cm)</label><input type="number" value={formData.height} onChange={(e) => setFormData({...formData, height: e.target.value})} /></div>
                  <div className="form-group"><label>Peso (kg)</label><input type="number" value={formData.weight} onChange={(e) => setFormData({...formData, weight: e.target.value})} /></div>
                  <div className="form-group"><label>Pie Dominante</label><select value={formData.dominant_foot} onChange={(e) => setFormData({...formData, dominant_foot: e.target.value})}><option value="">Seleccionar</option><option value="left">Izquierdo</option><option value="right">Derecho</option><option value="both">Ambos</option></select></div>
                  <div className="form-group"><label>Fecha de Nacimiento</label><input type="date" value={formData.birth_date} onChange={(e) => setFormData({...formData, birth_date: e.target.value})} /></div>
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
