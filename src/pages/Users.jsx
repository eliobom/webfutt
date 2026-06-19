import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Users as UsersIcon, Search, Plus, Edit, Trash2, X, Loader2 } from 'lucide-react';
import './Users.css';

export default function UserList() {
  const [users, setUsers] = useState([]);
  const [academies, setAcademies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    first_name: '',
    last_name: '',
    role: 'player',
    phone: '',
    academy_id: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, academiesRes] = await Promise.all([
        supabaseAdmin.from('users').select('*').order('created_at', { ascending: false }),
        supabaseAdmin.from('academies').select('id, name')
      ]);
      setUsers(usersRes.data || []);
      setAcademies(academiesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email: formData.email,
        password: formData.password,
        email_confirm: true
      });

      if (authError) throw authError;

      const { error: userError } = await supabaseAdmin.from('users').insert({
        id: authData.user.id,
        email: formData.email,
        password_hash: 'managed_by_supabase',
        first_name: formData.first_name,
        last_name: formData.last_name,
        role: formData.role,
        phone: formData.phone,
        academy_id: formData.academy_id || null
      });

      if (userError) throw userError;

      await fetchData();
      closeModal();
    } catch (error) {
      console.error('Error creating user:', error);
      alert('Error al crear usuario: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (user) => {
    if (!confirm(`¿Eliminar a ${user.first_name} ${user.last_name}?`)) return;
    try {
      await supabaseAdmin.from('users').delete().eq('id', user.id);
      await fetchData();
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setFormData({
      email: '',
      password: '',
      first_name: '',
      last_name: '',
      role: 'player',
      phone: '',
      academy_id: ''
    });
  };

  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = !roleFilter || user.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const getRoleBadge = (role) => {
    const roles = {
      academy: { label: 'Academia', color: '#22c55e' },
      coach: { label: 'Entrenador', color: '#3b82f6' },
      player: { label: 'Jugador', color: '#f59e0b' }
    };
    return roles[role] || { label: role, color: '#6b7280' };
  };

  return (
    <div className="users-page">
      <div className="page-header">
        <div>
          <h1>Usuarios</h1>
          <p>Gestiona todos los usuarios del sistema</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          Nuevo Usuario
        </button>
      </div>

      <div className="filters">
        <div className="search-bar">
          <Search size={20} />
          <input
            type="text"
            placeholder="Buscar usuarios..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="role-select"
        >
          <option value="">Todos los roles</option>
          <option value="academy">Academia</option>
          <option value="coach">Entrenador</option>
          <option value="player">Jugador</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="users-table">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Email</th>
                <th>Rol</th>
                <th>Teléfono</th>
                <th>Academia</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => {
                const role = getRoleBadge(user.role);
                const academy = academies.find(a => a.id === user.academy_id);
                return (
                  <tr key={user.id}>
                    <td className="user-name">
                      {user.first_name} {user.last_name}
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className="role-badge" style={{ backgroundColor: `${role.color}20`, color: role.color }}>
                        {role.label}
                      </span>
                    </td>
                    <td>{user.phone || '-'}</td>
                    <td>{academy?.name || '-'}</td>
                    <td>
                      <button className="btn-icon btn-danger" onClick={() => handleDelete(user)}>
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Nuevo Usuario</h2>
              <button className="btn-close" onClick={closeModal}>
                <X size={24} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-grid">
                <div className="form-group">
                  <label>Nombre</label>
                  <input
                    type="text"
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Apellido</label>
                  <input
                    type="text"
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Contraseña</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    required
                    minLength={6}
                  />
                </div>
                <div className="form-group">
                  <label>Rol</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="player">Jugador</option>
                    <option value="coach">Entrenador</option>
                    <option value="academy">Academia</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Teléfono</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div className="form-group full-width">
                  <label>Academia</label>
                  <select
                    value={formData.academy_id}
                    onChange={(e) => setFormData({ ...formData, academy_id: e.target.value })}
                  >
                    <option value="">Seleccionar academia</option>
                    {academies.map(a => (
                      <option key={a.id} value={a.id}>{a.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <><Loader2 size={20} className="animate-spin" />Guardando...</> : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
