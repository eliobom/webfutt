import { useState, useEffect } from 'react';
import { supabaseAdmin } from '../lib/supabase';
import { Building2, Plus, Search, Edit, Trash2, X, Loader2 } from 'lucide-react';
import './Academies.css';

export default function Academies() {
  const [academies, setAcademies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingAcademy, setEditingAcademy] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    description: '',
    // User data
    userEmail: '',
    userPassword: '',
    firstName: '',
    lastName: ''
  });

  useEffect(() => {
    fetchAcademies();
  }, []);

  const fetchAcademies = async () => {
    try {
      const { data, error } = await supabaseAdmin
        .from('academies')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAcademies(data || []);
    } catch (error) {
      console.error('Error fetching academies:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      if (editingAcademy) {
        // Update academy
        const { error: academyError } = await supabaseAdmin
          .from('academies')
          .update({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            description: formData.description,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingAcademy.id);

        if (academyError) throw academyError;
      } else {
        // Create user first with auth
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
            role: 'academy',
            phone: formData.phone
          });

        if (userError) throw userError;

        // Create academy
        const { error: academyError } = await supabaseAdmin
          .from('academies')
          .insert({
            name: formData.name,
            email: formData.email,
            phone: formData.phone,
            address: formData.address,
            description: formData.description
          });

        if (academyError) throw academyError;

        // Update user with academy_id
        const { data: newAcademy } = await supabaseAdmin
          .from('academies')
          .select('id')
          .eq('name', formData.name)
          .single();

        if (newAcademy) {
          await supabaseAdmin
            .from('users')
            .update({ academy_id: newAcademy.id })
            .eq('id', authData.user.id);
        }
      }

      await fetchAcademies();
      closeModal();
    } catch (error) {
      console.error('Error saving academy:', error);
      alert('Error al guardar: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (academy) => {
    setEditingAcademy(academy);
    setFormData({
      name: academy.name || '',
      email: academy.email || '',
      phone: academy.phone || '',
      address: academy.address || '',
      description: academy.description || '',
      userEmail: '',
      userPassword: '',
      firstName: '',
      lastName: ''
    });
    setShowModal(true);
  };

  const handleDelete = async (academy) => {
    if (!confirm(`¿Estás seguro de eliminar "${academy.name}"?`)) return;

    try {
      // Delete related records first
      await supabaseAdmin.from('academies').delete().eq('id', academy.id);
      await fetchAcademies();
    } catch (error) {
      console.error('Error deleting academy:', error);
      alert('Error al eliminar: ' + error.message);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingAcademy(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      description: '',
      userEmail: '',
      userPassword: '',
      firstName: '',
      lastName: ''
    });
  };

  const filteredAcademies = academies.filter(academy =>
    academy.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    academy.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="academies-page">
      <div className="page-header">
        <div>
          <h1>Academias</h1>
          <p>Gestiona las academias y clubes de fútbol</p>
        </div>
        <button className="btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          Nueva Academia
        </button>
      </div>

      <div className="search-bar">
        <Search size={20} />
        <input
          type="text"
          placeholder="Buscar academias..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="loading">Cargando...</div>
      ) : (
        <div className="academies-grid">
          {filteredAcademies.map((academy) => (
            <div key={academy.id} className="academy-card">
              <div className="academy-icon">
                <Building2 size={32} />
              </div>
              <div className="academy-info">
                <h3>{academy.name}</h3>
                <p>{academy.email || 'Sin email'}</p>
                <span className="academy-phone">{academy.phone || 'Sin teléfono'}</span>
              </div>
              <div className="academy-actions">
                <button className="btn-icon" onClick={() => handleEdit(academy)}>
                  <Edit size={18} />
                </button>
                <button className="btn-icon btn-danger" onClick={() => handleDelete(academy)}>
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingAcademy ? 'Editar Academia' : 'Nueva Academia'}</h2>
              <button className="btn-close" onClick={closeModal}>
                <X size={24} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-section">
                <h3>Datos de la Academia</h3>
                <div className="form-grid">
                  <div className="form-group">
                    <label>Nombre de la Academia</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Teléfono</label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Dirección</label>
                    <input
                      type="text"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    />
                  </div>
                  <div className="form-group full-width">
                    <label>Descripción</label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {!editingAcademy && (
                <div className="form-section">
                  <h3>Credenciales del Usuario</h3>
                  <div className="form-grid">
                    <div className="form-group">
                      <label>Nombre</label>
                      <input
                        type="text"
                        value={formData.firstName}
                        onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Apellido</label>
                      <input
                        type="text"
                        value={formData.lastName}
                        onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Email de Acceso</label>
                      <input
                        type="email"
                        value={formData.userEmail}
                        onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
                        required
                      />
                    </div>
                    <div className="form-group">
                      <label>Contraseña</label>
                      <input
                        type="password"
                        value={formData.userPassword}
                        onChange={(e) => setFormData({ ...formData, userPassword: e.target.value })}
                        required
                        minLength={6}
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={closeModal}>
                  Cancelar
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? (
                    <>
                      <Loader2 size={20} className="animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    'Guardar'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
