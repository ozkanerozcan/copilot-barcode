# 🎨 Modern Notification System

## Genel Bakış

Artık projede `alert()` ve `confirm()` kullanılmıyor! Yerine modern, profesyonel notification ve confirm dialog sistemi var.

## 🎯 Özellikler

### 1. Toast Notifications (Bildirimler)
- ✅ **Success** - Yeşil, başarılı işlemler
- ✅ **Error** - Kırmızı, hata mesajları
- ✅ **Warning** - Turuncu, uyarı mesajları
- ✅ **Info** - Mavi, bilgilendirme mesajları

### 2. Confirm Dialog (Onay Penceresi)
- ✅ Modern modal tasarım
- ✅ Özelleştirilebilir başlık ve mesaj
- ✅ Tip bazlı renklendirme (danger, warning, info)
- ✅ Async/await desteği

## 📦 Dosya Yapısı

```
src/
├── contexts/
│   ├── NotificationContext.jsx  # Toast notifications
│   └── ConfirmDialogContext.jsx # Confirm dialogs
├── App.jsx                       # Providers eklendi
└── index.css                     # Notification & Dialog stilleri
```

## 🚀 Kullanım

### Toast Notifications

```javascript
import { useNotification } from '../contexts/NotificationContext'

function MyComponent() {
  const { showSuccess, showError, showWarning, showInfo } = useNotification()

  const handleAction = async () => {
    try {
      // İşlem...
      showSuccess('İşlem başarılı!')
    } catch (error) {
      showError('Bir hata oluştu: ' + error.message)
    }
  }

  return <button onClick={handleAction}>Tıkla</button>
}
```

### Confirm Dialog

```javascript
import { useConfirm } from '../contexts/ConfirmDialogContext'

function MyComponent() {
  const { confirm } = useConfirm()

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Kullanıcıyı Sil',
      message: 'Bu kullanıcıyı silmek istediğinizden emin misiniz?',
      confirmText: 'Sil',
      cancelText: 'İptal',
      type: 'danger' // 'danger', 'warning', 'info'
    })

    if (confirmed) {
      // Silme işlemi...
      showSuccess('Silindi!')
    }
  }

  return <button onClick={handleDelete}>Sil</button>
}
```

## 🎨 Notification Tipleri

### Success (Başarı)
```javascript
showSuccess('Kullanıcı başarıyla oluşturuldu')
```
- Renk: Yeşil
- Icon: CheckCircle
- Kullanım: İşlem başarılı olduğunda

### Error (Hata)
```javascript
showError('Kullanıcı oluşturulamadı')
```
- Renk: Kırmızı
- Icon: XCircle
- Kullanım: Hata oluştuğunda

### Warning (Uyarı)
```javascript
showWarning('Bu işlem geri alınamaz')
```
- Renk: Turuncu
- Icon: AlertTriangle
- Kullanım: Kullanıcıyı uyarmak için

### Info (Bilgi)
```javascript
showInfo('Yeni güncellemeler mevcut')
```
- Renk: Mavi
- Icon: Info
- Kullanım: Bilgilendirme için

## ⚙️ API Referansı

### useNotification Hook

```typescript
const {
  showSuccess,  // (message: string, duration?: number) => void
  showError,    // (message: string, duration?: number) => void
  showWarning,  // (message: string, duration?: number) => void
  showInfo      // (message: string, duration?: number) => void
} = useNotification()
```

**Parametreler:**
- `message`: Gösterilecek mesaj (string)
- `duration`: Bildirim süresi ms (default: 4000ms)

**Örnek:**
```javascript
showSuccess('Kaydedildi', 3000) // 3 saniye göster
showError('Hata oluştu', 5000)  // 5 saniye göster
```

### useConfirm Hook

```typescript
const { confirm } = useConfirm()

const result = await confirm({
  title: string,           // Modal başlığı
  message: string,         // Açıklama mesajı
  confirmText?: string,    // Onay butonu metni (default: 'Confirm')
  cancelText?: string,     // İptal butonu metni (default: 'Cancel')
  type?: 'danger' | 'warning' | 'info'  // Renk tipi (default: 'danger')
})
// result: boolean (true = confirmed, false = cancelled)
```

## 🎭 Tasarım Özellikleri

### Animasyonlar
- **Notifications:** Sağdan sola slide-in
- **Confirm Dialog:** Fade-in + scale-up
- **Hover:** Yukarı kalkma efekti

### Renkler
- **Success:** Gradient yeşil (#10b981)
- **Error:** Gradient kırmızı (#ef4444)
- **Warning:** Gradient turuncu (#f59e0b)
- **Info:** Gradient mavi/teal (#14b8a6)

### Özellikler
- ✅ Dark mode desteği
- ✅ Responsive tasarım
- ✅ Kapatma butonu
- ✅ Otomatik kaybolma
- ✅ Çoklu bildirim desteği
- ✅ Backdrop blur efekti

## 📱 Responsive

### Desktop
- Sağ üst köşede
- Max-width: 400px
- 2rem padding

### Mobile
- Tam genişlik
- 1rem padding
- Stacked buttons (confirm dialog)

## 🔄 Migration (Eski Kod Güncellemesi)

### Eski Kod (❌ Kullanma)
```javascript
alert('Kullanıcı oluşturuldu')
if (confirm('Silmek istediğinizden emin misiniz?')) {
  // delete
}
```

### Yeni Kod (✅ Kullan)
```javascript
showSuccess('Kullanıcı oluşturuldu')

const confirmed = await confirm({
  title: 'Kullanıcıyı Sil',
  message: 'Silmek istediğinizden emin misiniz?',
  confirmText: 'Sil',
  cancelText: 'İptal',
  type: 'danger'
})

if (confirmed) {
  // delete
}
```

## 🎯 Örnek Kullanım Senaryoları

### 1. Kullanıcı Oluşturma
```javascript
try {
  await createUser(data)
  showSuccess(t('users.userCreated'))
} catch (error) {
  showError(error.message)
}
```

### 2. Kullanıcı Silme
```javascript
const confirmed = await confirm({
  title: t('users.deleteUser'),
  message: t('users.deleteConfirm'),
  confirmText: t('common.delete'),
  cancelText: t('common.cancel'),
  type: 'danger'
})

if (confirmed) {
  try {
    await deleteUser(userId)
    showSuccess(t('users.userDeleted'))
  } catch (error) {
    showError(error.message)
  }
}
```

### 3. Form Validasyonu
```javascript
if (!formData.username) {
  showWarning('Kullanıcı adı gereklidir')
  return
}

if (formData.password.length < 6) {
  showError('Şifre en az 6 karakter olmalıdır')
  return
}
```

## 🔧 Özelleştirme

### Süre Değiştirme
```javascript
// 10 saniye göster
showSuccess('Mesaj', 10000)

// Sonsuz (manuel kapatma gerekir)
showSuccess('Mesaj', 0)
```

### Pozisyon (CSS ile)
```css
.notification-container {
  top: 2rem;    /* Yukarıdan uzaklık */
  right: 2rem;  /* Sağdan uzaklık */
  /* veya */
  left: 2rem;   /* Soldan uzaklık */
}
```

## 🐛 Troubleshooting

### Bildirim görünmüyor
- `NotificationProvider`'ın App.jsx'de olduğundan emin olun
- Browser console'da hata kontrol edin

### Confirm dialog çalışmıyor
- `ConfirmDialogProvider`'ın App.jsx'de olduğundan emin olun
- `async/await` kullandığınızdan emin olun

### Dark mode'da renk sorunu
- CSS değişkenlerinin tanımlı olduğundan emin olun
- `--color-success`, `--color-danger` vb.

## 📚 İlgili Dosyalar

- `src/contexts/NotificationContext.jsx` - Toast sistemi
- `src/contexts/ConfirmDialogContext.jsx` - Confirm dialog
- `src/index.css` - Notification & dialog stilleri
- `src/App.jsx` - Provider yapılandırması
- `src/pages/Users.jsx` - Kullanım örneği

---

**Oluşturulma:** 2025-11-06  
**Durum:** ✅ Production Ready  
**Alert Kullanımı:** ❌ Artık yok!
