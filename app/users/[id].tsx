import React, { useEffect, useState } from 'react';
import { useLocalSearchParams, Link, useRouter } from 'expo-router';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { Card, Text, Button, Dialog, Portal, TextInput, Appbar, Divider } from 'react-native-paper';
import { useAppDispatch } from '../../src/users/hooks';
import { updateUser, deleteUser } from '../../src/users/usersSlice';
import { useAppSelector } from '../../src/users/hooks';

type Address = {
  street: string;
  suite: string;
  city: string;
  zipcode: string;
};

type User = {
  id: number;
  name: string;
  email: string;
  phone: string;
  website: string;
  address: Address;
};

export default function UserDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const listUser = useAppSelector(s => s.users.items.find(u => String(u.id) === String(id)));
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [errs, setErrs] = useState<{ name?: string; email?: string }>({});

  useEffect(() => {
    if (listUser) {
      setUser(listUser as unknown as User);
      setLoading(false);
      return;
    }
    (async () => {
      try {
        const res = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
        const data = (await res.json()) as User;
        setUser(data);
      } catch (e) {
        // no-op
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  if (loading) {
    return (
      <View style={styles.center}> 
        <ActivityIndicator />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={styles.center}>
        <Text>Not found</Text>
        <Link href="/">
          <Text style={styles.link}>Back</Text>
        </Link>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Appbar.Header mode="center-aligned">
        <Appbar.BackAction onPress={() => router.back()} />
        <Appbar.Content title="User Details" />
      </Appbar.Header>
      <Card mode="elevated" style={{ borderRadius: 12 }}>
        <Card.Title title={user.name} subtitle={user.email} />
        <Card.Content>
          <Text style={styles.item}>Phone: {user.phone}</Text>
          <Text style={styles.item}>Website: {user.website}</Text>
          <Divider style={{ marginVertical: 8 }} />
          <Text style={styles.section}>Address</Text>
          <Text style={styles.item}>{user.address.street}, {user.address.suite}</Text>
          <Text style={styles.item}>{user.address.city}, {user.address.zipcode}</Text>
        </Card.Content>
        <Card.Actions>
          <Button onPress={() => { setOpen(true); setEditName(user.name); setEditEmail(user.email); }}>Edit</Button>
          <Button textColor="#ef4444" onPress={() => { dispatch(deleteUser(user.id)); router.back(); }}>Delete</Button>
        </Card.Actions>
      </Card>

      <Portal>
        <Dialog visible={open} onDismiss={() => setOpen(false)} style={{ width: '100%', maxWidth: 420, alignSelf: 'center' }}>
          <Dialog.Title>Edit User</Dialog.Title>
          <Dialog.Content>
            <TextInput
              mode="outlined"
              label="Name"
              value={editName}
              onChangeText={(t) => { setEditName(t); if (errs.name) setErrs(e => ({ ...e, name: undefined })); }}
              error={!!errs.name}
              style={{ marginBottom: 8 }}
            />
            {errs.name ? <Text style={{ color: '#ef4444' }}>{errs.name}</Text> : null}
            <TextInput
              mode="outlined"
              label="Email"
              value={editEmail}
              onChangeText={(t) => { setEditEmail(t); if (errs.email) setErrs(e => ({ ...e, email: undefined })); }}
              error={!!errs.email}
            />
            {errs.email ? <Text style={{ color: '#ef4444' }}>{errs.email}</Text> : null}
          </Dialog.Content>
          <Dialog.Actions>
            <Button onPress={() => setOpen(false)}>Cancel</Button>
            <Button mode="contained" onPress={() => {
              const e: { name?: string; email?: string } = {};
              if (!editName.trim()) e.name = 'Name is required';
              if (!editEmail.trim()) e.email = 'Email is required';
              if (Object.keys(e).length) { setErrs(e); return; }
              dispatch(updateUser({ ...user, name: editName.trim(), email: editEmail.trim() } as any));
              setOpen(false);
            }}>Save</Button>
          </Dialog.Actions>
        </Dialog>
      </Portal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  item: { fontSize: 16, marginBottom: 6 },
  section: { marginTop: 12, marginBottom: 6, fontWeight: '700' },
  link: { color: '#2563eb', marginBottom: 12 },
});


