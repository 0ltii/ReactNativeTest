import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet, View, useWindowDimensions } from 'react-native';
import { TextInput, Button, Card, Text, Chip, Dialog, Portal, Appbar, Surface, Divider, Avatar } from 'react-native-paper';
import { useAppDispatch, useAppSelector } from '../src/users/hooks';
import { addUserAtTop, fetchUsers, updateUser, deleteUser } from '../src/users/usersSlice';

type User = {
  id: number;
  name: string;
  email: string;
  company?: { name: string };
};

const USERS_URL = 'https://jsonplaceholder.typicode.com/users';

export default function UsersScreen() {
  const dispatch = useAppDispatch();
  const users = useAppSelector(s => s.users.items);
  const loading = useAppSelector(s => s.users.status) === 'loading';
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<'name' | 'email' | null>('name');
  const [sortAsc, setSortAsc] = useState(true);

  const refresh = () => dispatch(fetchUsers());

  useEffect(() => {
    dispatch(fetchUsers());
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let arr = users.filter(u =>
      !q ? true : u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    );
    if (sortKey) {
      arr = [...arr].sort((a, b) => {
        const av = (a[sortKey] || '').toString().toLowerCase();
        const bv = (b[sortKey] || '').toString().toLowerCase();
        if (av < bv) return sortAsc ? -1 : 1;
        if (av > bv) return sortAsc ? 1 : -1;
        return 0;
      });
    }
    return arr;
  }, [users, search, sortKey, sortAsc]);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({});
  const [editOpen, setEditOpen] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editErrors, setEditErrors] = useState<{ name?: string; email?: string }>({});
  const [showAdd, setShowAdd] = useState(false);

  

  const onAdd = () => {
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) nextErrors.name = 'Name is required';
    if (!email.trim()) nextErrors.email = 'Email is required';
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }
    const newUser: User = {
      id: Date.now(),
      name: name.trim(),
      email: email.trim(),
      company: { name: 'Local' },
    };
    dispatch(addUserAtTop(newUser));
    setName('');
    setEmail('');
    setErrors({});
  };

  const toggleSort = (key: 'name' | 'email') => {
    if (sortKey === key) setSortAsc(a => !a);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const openEdit = (id: number, name: string, email: string) => {
    setEditId(id);
    setEditName(name);
    setEditEmail(email);
    setEditErrors({});
    setEditOpen(true);
  };

  const submitEdit = () => {
    const errs: { name?: string; email?: string } = {};
    if (!editName.trim()) errs.name = 'Name is required';
    if (!editEmail.trim()) errs.email = 'Email is required';
    if (Object.keys(errs).length) {
      setEditErrors(errs);
      return;
    }
    if (editId != null) {
      dispatch(updateUser({ id: editId, name: editName.trim(), email: editEmail.trim(), company: { name: 'Local' } } as any));
    }
    setEditOpen(false);
  };

  const { width } = useWindowDimensions();
  const numColumns = width >= 900 ? 3 : width >= 600 ? 2 : 1;

  const getInitials = (fullName: string) => {
    const parts = fullName.trim().split(/\s+/).slice(0, 2);
    return parts.map(p => p[0]).join('').toUpperCase();
  };

  return (
    <View style={styles.container}>
      <View style={styles.page}>
        <Appbar.Header mode="center-aligned" style={styles.appbar}>
          <Appbar.Content title="Users" />
        </Appbar.Header>

      <View style={[styles.searchRow, styles.narrow]}>
        <TextInput
          mode="outlined"
          placeholder="Search by name or email"
          value={search}
          onChangeText={setSearch}
          style={[styles.input, styles.searchInput]}
        />
      </View>

      <View style={[styles.narrow, { alignItems: 'center', marginBottom: 8 }]}>
        <Button
          mode="outlined"
          icon={showAdd ? 'chevron-up' : 'chevron-down'}
          onPress={() => setShowAdd(v => !v)}
        >
          {showAdd ? 'Hide add user' : 'Add user'}
        </Button>
      </View>
      {showAdd ? (
        <Surface elevation={1} style={[styles.formPanel, styles.narrow]}>
          <View style={styles.form}>
            <Text variant="titleSmall" style={styles.formTitle}>Add User (local)</Text>
            <TextInput
              mode="outlined"
              placeholder="Name"
              value={name}
              onChangeText={(t) => {
                setName(t);
                if (errors.name) setErrors(e => ({ ...e, name: undefined }));
              }}
              error={!!errors.name}
              style={styles.input}
            />
            {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}
            <TextInput
              mode="outlined"
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={email}
              onChangeText={(t) => {
                setEmail(t);
                if (errors.email) setErrors(e => ({ ...e, email: undefined }));
              }}
              error={!!errors.email}
              style={styles.input}
            />
            {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}
            <Button mode="contained" onPress={onAdd} style={styles.addButton}>Add</Button>
          </View>
        </Surface>
      ) : null}

      <View style={[styles.sortRow, styles.narrow]}>
        <Chip selected={sortKey === 'name'} onPress={() => toggleSort('name')} style={styles.chip}>Name {sortKey === 'name' ? (sortAsc ? '▲' : '▼') : ''}</Chip>
        <Chip selected={sortKey === 'email'} onPress={() => toggleSort('email')} style={styles.chip}>Email {sortKey === 'email' ? (sortAsc ? '▲' : '▼') : ''}</Chip>
      </View>
      <Divider style={[styles.narrow, { marginBottom: 8 }]} />
      </View>

      

      <FlatList
        data={filtered}
        keyExtractor={(item) => String(item.id)}
        numColumns={numColumns}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        renderItem={({ item }) => (
          <View style={{ flex: 1 / numColumns, padding: 6 }}>
            <Card mode="elevated" style={styles.card}>
              <Card.Title title={item.name} subtitle={item.email} left={() => <Avatar.Text size={36} label={getInitials(item.name)} />} />
              <Link href={{ pathname: '/users/[id]', params: { id: String(item.id) } }} asChild>
                <Card.Content>
                  <Text variant="bodySmall" style={styles.company}>{item.company?.name}</Text>
                </Card.Content>
              </Link>
              <Card.Actions>
                <Button onPress={() => openEdit(item.id, item.name, item.email)}>Edit</Button>
                <Button textColor="#ef4444" onPress={() => dispatch(deleteUser(item.id))}>Delete</Button>
              </Card.Actions>
            </Card>
          </View>
        )}
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 4 }}
      />

      <Portal>
        <Dialog visible={editOpen} onDismiss={() => setEditOpen(false)} style={styles.dialogCompact}>
          <Dialog.Title>Edit User</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="Name"
              value={editName}
              onChangeText={(t) => {
                setEditName(t);
                if (editErrors.name) setEditErrors(e => ({ ...e, name: undefined }));
              }}
              error={!!editErrors.name}
              style={{ marginBottom: 8 }}
            />
            {editErrors.name ? <Text style={styles.errorText}>{editErrors.name}</Text> : null}
            <TextInput
              mode="outlined"
              label="Email"
              value={editEmail}
              onChangeText={(t) => {
                setEditEmail(t);
                if (editErrors.email) setEditErrors(e => ({ ...e, email: undefined }));
              }}
              error={!!editErrors.email}
            />
            {editErrors.email ? <Text style={styles.errorText}>{editErrors.email}</Text> : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setEditOpen(false)}>Cancel</Button>
            <Button mode="contained" onPress={submitEdit}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  title: { marginBottom: 12 },
  searchRow: { marginTop: 16, marginBottom: 12, alignItems: 'center', justifyContent: 'center' },
  input: {
    backgroundColor: 'transparent',
  },
  searchInput: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  narrow: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  form: { gap: 6, marginBottom: 12 },
  formTitle: { fontWeight: '600' },
  addButton: { alignSelf: 'flex-start' },
  sortRow: { flexDirection: 'row', gap: 10, marginBottom: 12, flexWrap: 'wrap' },
  chip: { marginRight: 6 },
  card: {
    borderRadius: 10,
  },
  company: { color: '#64748b' },
  errorText: { color: '#ef4444', marginTop: -4, marginBottom: 4 },
  formPanel: { borderRadius: 12, padding: 12, marginBottom: 12 },
  dialogCompact: { width: '100%', maxWidth: 420, alignSelf: 'center' },
  appbar: { width: '100%', maxWidth: 900, alignSelf: 'center', borderRadius: 12, marginBottom: 8, overflow: 'hidden' },
  page: { width: '100%', maxWidth: 900, alignSelf: 'center' },
});


