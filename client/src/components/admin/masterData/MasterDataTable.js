'use client';

import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'react-toastify';
import DataTable from '@/components/ui/DataTable';
import SearchInput from '@/components/ui/SearchInput';
import Modal from '@/components/ui/Modal';
import useDebouncedValue from '@/hooks/useDebouncedValue';
import * as masterDataApi from '@/services/masterDataService';
import styles from '../AdminTable.module.scss';

const emptyForm = { name: '', stateId: '' };

export default function MasterDataTable({ entity, label, hasState = false }) {
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(10);
  const [offset, setOffset] = useState(0);
  const [search, setSearch] = useState('');
  const [states, setStates] = useState([]);
  const debouncedSearch = useDebouncedValue(search, 400);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await masterDataApi.listMasterData(entity, { q: debouncedSearch, limit, offset });
      setItems(data.data.items);
      setTotalCount(data.data.totalCount);
    } catch (error) {
      toast.error(error.response?.data?.message || `Failed to load ${label.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity, debouncedSearch, limit, offset]);

  useEffect(() => {
    setOffset(0);
    setSearch('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entity]);

  useEffect(() => {
    if (!hasState) return;
    masterDataApi
      .searchMasterData('states', { limit: 100 })
      .then(({ data }) => setStates(data.data || []))
      .catch(() => setStates([]));
  }, [hasState]);

  const openAddModal = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setEditing(record);
    setForm({ name: record.name, stateId: record.stateId || record.state?.id || '' });
    setModalOpen(true);
  };

  const onSave = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Name is required');
      return;
    }
    if (hasState && !form.stateId) {
      toast.error('State is required');
      return;
    }
    setSaving(true);
    try {
      const payload = hasState ? { name: form.name.trim(), stateId: form.stateId } : { name: form.name.trim() };
      if (editing) {
        await masterDataApi.updateMasterData(entity, editing.id, payload);
        toast.success(`${label.slice(0, -1)} updated`);
      } else {
        await masterDataApi.createMasterData(entity, payload);
        toast.success(`${label.slice(0, -1)} added`);
      }
      setModalOpen(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async (record) => {
    if (!window.confirm(`Delete "${record.name}"?`)) return;
    try {
      await masterDataApi.deleteMasterData(entity, record.id);
      toast.success('Deleted');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Delete failed');
    }
  };

  const columns = [
    {
      Header: 'Name',
      accessor: 'name',
      width: hasState ? '40%' : '60%',
      disableSortBy: true,
    },
    ...(hasState
      ? [
          {
            Header: 'State',
            accessor: 'state',
            width: '30%',
            disableSortBy: true,
            Cell: ({ row }) => row.original.state?.name || '—',
          },
        ]
      : []),
    {
      Header: 'Actions',
      accessor: 'actions',
      width: '20%',
      disableSortBy: true,
      Cell: ({ row }) => (
        <div className={styles.actions}>
          <button type="button" className={styles.iconBtn} onClick={() => openEditModal(row.original)}>
            <Pencil size={13} /> Edit
          </button>
          <button type="button" className={styles.dangerBtn} onClick={() => onDelete(row.original)}>
            <Trash2 size={13} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className={styles.toolbar}>
        <div className={styles.toolbarLeft}>
          <SearchInput value={search} onChange={setSearch} placeholder={`Search ${label.toLowerCase()}…`} />
        </div>
        <button type="button" className="nn-btn nn-btn-primary" onClick={openAddModal}>
          <Plus size={16} style={{ marginRight: 6, verticalAlign: -3 }} />
          Add {label.slice(0, -1)}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={items}
        limit={limit}
        setLimit={setLimit}
        offset={offset}
        setOffset={setOffset}
        totalCount={totalCount}
        loading={loading}
        emptyMessage={`No ${label.toLowerCase()} added yet.`}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${label.slice(0, -1)}` : `Add ${label.slice(0, -1)}`}
      >
        <form onSubmit={onSave} className="nn-form" style={{ display: 'grid', gap: '1rem' }}>
          <div className="nn-field">
            <label>Name</label>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder={`e.g. ${label === 'Cities' ? 'Noida' : label === 'Skills' ? 'React.js' : 'Enter a name'}`}
              autoFocus
            />
          </div>
          {hasState && (
            <div className="nn-field">
              <label>State</label>
              <select value={form.stateId} onChange={(e) => setForm((f) => ({ ...f, stateId: e.target.value }))}>
                <option value="">Select a state</option>
                {states.map((state) => (
                  <option key={state.id} value={state.id}>
                    {state.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="nn-btn nn-btn-outline" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="nn-btn nn-btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
