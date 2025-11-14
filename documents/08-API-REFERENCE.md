# API Reference & Supabase Integration

## 🔗 Supabase Client

### Configuration

**Location:** `src/config/supabase.js`

```javascript
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
```

### Environment Variables

```env
VITE_SUPABASE_URL=https://supabase-barcode.ozkanerozcan.com
VITE_SUPABASE_ANON_KEY=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...
VITE_SUPABASE_EMAIL_DOMAIN=barcodetracking.com
```

## 🔐 Authentication API

### Sign In

```javascript
const { data, error } = await supabase.auth.signInWithPassword({
  email: 'user@domain.com',
  password: 'password123'
})

// Response
{
  data: {
    user: { id, email, ... },
    session: { access_token, refresh_token, ... }
  },
  error: null
}
```

### Sign Out

```javascript
const { error } = await supabase.auth.signOut()
```

### Get Current Session

```javascript
const { data: { session }, error } = await supabase.auth.getSession()

// Response
{
  session: {
    user: { id, email, ... },
    access_token: '...',
    refresh_token: '...',
    expires_at: 1699999999
  }
}
```

### Auth State Listener

```javascript
const { data: { subscription } } = supabase.auth.onAuthStateChange(
  (event, session) => {
    console.log('Event:', event)  // SIGNED_IN, SIGNED_OUT, TOKEN_REFRESHED, etc.
    console.log('Session:', session)
  }
)

// Cleanup
subscription.unsubscribe()
```

### Create User (Admin)

```javascript
const { data, error } = await supabase.auth.admin.createUser({
  email: 'new@user.com',
  password: 'password123',
  email_confirm: true,
  user_metadata: {
    username: 'newuser',
    full_name: 'New User'
  }
})
```

## 📊 Database API

### Select (Read)

**Basic Select:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*')
```

**Select Specific Columns:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('id, username, full_name')
```

**Select with Join:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*, stations(name, description)')
```

**Select Single Record:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*')
  .eq('id', userId)
  .single()
```

### Insert (Create)

**Single Insert:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .insert({
    id: userId,
    username: 'john',
    full_name: 'John Doe',
    is_admin: false
  })
```

**Multiple Insert:**
```javascript
const { data, error } = await supabase
  .from('stations')
  .insert([
    { name: 'Station A', description: 'Main station' },
    { name: 'Station B', description: 'Secondary station' }
  ])
```

**Insert and Return:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .insert({ ... })
  .select()  // Return inserted data
```

### Update (Modify)

**Update Single Record:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .update({
    full_name: 'John Smith',
    station: stationId
  })
  .eq('id', userId)
```

**Update Multiple Records:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .update({ station: newStationId })
  .eq('station', oldStationId)
```

**Update and Return:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .update({ ... })
  .eq('id', userId)
  .select()  // Return updated data
```

### Delete (Remove)

**Delete Single Record:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .delete()
  .eq('id', userId)
```

**Delete Multiple Records:**
```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .delete()
  .in('id', [userId1, userId2, userId3])
```

## 🔍 Query Filters

### Equals

```javascript
.eq('column', 'value')
```

### Not Equals

```javascript
.neq('column', 'value')
```

### Greater Than

```javascript
.gt('column', value)
.gte('column', value)  // Greater than or equal
```

### Less Than

```javascript
.lt('column', value)
.lte('column', value)  // Less than or equal
```

### In Array

```javascript
.in('column', ['value1', 'value2', 'value3'])
```

### Like (Pattern Match)

```javascript
.like('column', '%pattern%')
.ilike('column', '%pattern%')  // Case insensitive
```

### Is Null

```javascript
.is('column', null)
```

### Not Null

```javascript
.not('column', 'is', null)
```

### Range

```javascript
.range(0, 9)  // First 10 records
```

## 📑 Query Modifiers

### Order By

```javascript
.order('created_at', { ascending: false })
```

### Limit

```javascript
.limit(10)
```

### Offset

```javascript
.offset(20)
```

### Single

```javascript
.single()  // Expect exactly one result
```

### Maybe Single

```javascript
.maybeSingle()  // 0 or 1 result (no error if 0)
```

## 🔗 Joins & Relationships

### Inner Join

```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*, stations!inner(name)')
  .eq('stations.name', 'Station A')
```

### Left Join (Default)

```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*, stations(name)')
```

### Count

```javascript
const { data, count, error } = await supabase
  .from('user_profiles')
  .select('*', { count: 'exact' })
```

## ⚡ Real-Time Subscriptions (Future)

### Subscribe to Changes

```javascript
const subscription = supabase
  .channel('user_changes')
  .on(
    'postgres_changes',
    {
      event: '*',  // INSERT, UPDATE, DELETE
      schema: 'public',
      table: 'user_profiles'
    },
    (payload) => {
      console.log('Change:', payload)
    }
  )
  .subscribe()

// Cleanup
subscription.unsubscribe()
```

## 🗃️ Storage API (Future)

### Upload File

```javascript
const { data, error } = await supabase.storage
  .from('avatars')
  .upload('user-id/avatar.png', file)
```

### Download File

```javascript
const { data, error } = await supabase.storage
  .from('avatars')
  .download('user-id/avatar.png')
```

### Get Public URL

```javascript
const { data } = supabase.storage
  .from('avatars')
  .getPublicUrl('user-id/avatar.png')
```

### Delete File

```javascript
const { data, error } = await supabase.storage
  .from('avatars')
  .remove(['user-id/avatar.png'])
```

## 🔒 Row Level Security (RLS)

### Current Policies

**user_profiles:**
- SELECT: Own profile or admin
- INSERT: Admin only
- UPDATE: Own profile or admin
- DELETE: Admin only

**stations:**
- SELECT: All authenticated users
- INSERT/UPDATE/DELETE: Admin only

### Bypass RLS (Service Role)

```javascript
// Use service role key (server-side only!)
const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

// RLS is bypassed
const { data } = await supabaseAdmin
  .from('user_profiles')
  .select('*')
```

## 📊 Error Handling

### Error Types

```javascript
const { data, error } = await supabase
  .from('user_profiles')
  .select('*')

if (error) {
  console.error('Error code:', error.code)
  console.error('Error message:', error.message)
  console.error('Error details:', error.details)
  console.error('Error hint:', error.hint)
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| 23505 | Unique violation (duplicate) |
| 23503 | Foreign key violation |
| 42501 | Insufficient privilege |
| 42P17 | Infinite recursion in RLS |
| PGRST116 | No rows returned (single) |

### Error Handling Pattern

```javascript
try {
  const { data, error } = await supabase
    .from('user_profiles')
    .insert({ ... })

  if (error) throw error

  // Success
  return data
} catch (error) {
  if (error.code === '23505') {
    alert('Username already exists')
  } else if (error.code === '42501') {
    alert('Permission denied')
  } else {
    alert('An error occurred')
  }
  console.error(error)
}
```

## 🎯 Best Practices

### 1. Always Check Errors

```javascript
// ✅ Good
const { data, error } = await supabase.from('table').select('*')
if (error) throw error

// ❌ Bad
const { data } = await supabase.from('table').select('*')
```

### 2. Use Transactions (Experimental)

```javascript
// Not yet stable in Supabase JS client
// Use database triggers or functions instead
```

### 3. Batch Operations

```javascript
// ✅ Good: Single query
const { data } = await supabase
  .from('user_profiles')
  .insert([user1, user2, user3])

// ❌ Bad: Multiple queries
await supabase.from('user_profiles').insert(user1)
await supabase.from('user_profiles').insert(user2)
await supabase.from('user_profiles').insert(user3)
```

### 4. Select Only Needed Columns

```javascript
// ✅ Good
.select('id, username, full_name')

// ❌ Bad (if you don't need all columns)
.select('*')
```

### 5. Use RLS for Security

```javascript
// ✅ Good: RLS enforces security
const { data } = await supabase
  .from('user_profiles')
  .select('*')
// Only sees allowed data

// ❌ Bad: Manual filtering (can be bypassed)
const { data } = await supabase
  .from('user_profiles')
  .select('*')
  .eq('id', currentUserId)
```

## 📈 Performance Tips

### 1. Use Indexes

```sql
CREATE INDEX idx_user_profiles_username ON user_profiles(username);
CREATE INDEX idx_user_profiles_station ON user_profiles(station);
```

### 2. Limit Results

```javascript
.select('*')
.limit(100)
```

### 3. Use Pagination

```javascript
const pageSize = 20
const page = 1
const from = (page - 1) * pageSize
const to = from + pageSize - 1

.select('*')
.range(from, to)
```

### 4. Optimize Joins

```javascript
// ✅ Good: Select only needed columns from join
.select('id, username, stations(name)')

// ❌ Bad: Select all columns from join
.select('*, stations(*)')
```

---

**Last Updated:** 2025-11-05
