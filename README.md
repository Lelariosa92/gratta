# 🎯 GrattaVinci Pro - Sistema Completo di Gestione Campagne

Sistema completo per la gestione di campagne promozionali con gratta e vinci digitali, generazione QR code, raccolta dati utenti e download voucher.

## 🚀 Caratteristiche Principali

### ✨ **Gestione Campagne**
- **Creazione dinamica**: Crea nuove campagne con configurazione personalizzata
- **Campi dati configurabili**: Scegli quali dati raccogliere (nome, email, telefono, età)
- **QR Code automatici**: Generazione automatica di QR code reali per ogni campagna
- **Statistiche real-time**: Monitoraggio partecipazioni e vincite in tempo reale

### 🎮 **Gioco Gratta e Vinci**
- **Canvas HTML5**: Esperienza di gioco realistica con HTML5 Canvas
- **Raccolta dati dinamica**: Form che si adatta alla configurazione della campagna
- **Sistema premi**: 4 tipi di premi con probabilità configurabili
- **Voucher unici**: Generazione automatica di codici voucher univoci

### 📱 **Funzionalità Avanzate**
- **QR Code reali**: SVG e PNG scaricabili per stampa e condivisione
- **PDF Voucher**: Download automatico di voucher professionali in formato PDF
- **GDPR Compliant**: Gestione consensi privacy obbligatori
- **Responsive Design**: Interfaccia ottimizzata per desktop e mobile

## 🛠️ Stack Tecnologico

- **Backend**: Hono Framework (Cloudflare Workers)
- **Frontend**: HTML5 + Tailwind CSS + Vanilla JavaScript  
- **QR Code**: Libreria qrcode per generazione dinamica
- **Deploy**: Cloudflare Pages
- **Storage**: In-memory (espandibile a Cloudflare D1)

## 📁 Struttura Progetto

```
webapp/
├── src/
│   └── index.tsx              # Main Hono application
├── public/
│   └── static/                # Static assets (opzionale)
├── package.json               # Dependencies e scripts
├── wrangler.jsonc            # Configurazione Cloudflare
├── vite.config.ts            # Configurazione Vite
└── README.md                 # Documentazione
```

## 🚦 URLs Disponibili

### **Pagine Principali**
- `/` - **Login**: Accesso sistema con ruoli admin/user
- `/dashboard` - **Dashboard**: Panoramica generale del sistema
- `/campaigns` - **Gestione Campagne**: Creazione e gestione campagne

### **Gioco**
- `/play/{slug}` - **Gratta e Vinci**: Gioco per la campagna specifica
  - Esempio: `/play/mario-pizza-promo`
  - Esempio: `/play/weekend-special`

### **API Endpoints**
- `POST /api/campaigns` - Creazione nuove campagne
- `GET /api/campaigns` - Lista tutte le campagne
- `GET /api/campaigns/stats` - Statistiche aggregate
- `GET /api/campaigns/config/{slug}` - Configurazione campagna specifica
- `GET /api/campaigns/{id}/qr` - QR Code SVG
- `GET /api/campaigns/{id}/qr.png` - QR Code PNG
- `POST /api/game/session` - Avvio sessione di gioco
- `GET /api/voucher/pdf/{code}` - Download voucher PDF

## 🎯 Campagne di Esempio

Il sistema include 3 campagne preconfigurate:

### **1. Promo Pizza Settembre** (`mario-pizza-promo`)
- **Campi richiesti**: Nome, Email, Telefono
- **Premi**: Pizza gratis, sconto 20%, bibita omaggio, dessert
- **Stato**: Attiva

### **2. Offerta Weekend** (`weekend-special`)  
- **Campi richiesti**: Nome, Email, Età
- **Focus**: Promozioni weekend
- **Stato**: Attiva

### **3. Promo Studenti** (`student-discount`)
- **Campi richiesti**: Solo Email
- **Focus**: Sconti studenti
- **Stato**: Inattiva

## 🎲 Sistema Premi

| Premio | Icona | Probabilità | Dettagli |
|--------|-------|-------------|----------|
| Pizza Margherita Gratis | 🍕 | 15% | Una pizza Margherita gratuita |
| 20% Sconto Totale | 💰 | 25% | 20% di sconto su tutto l'ordine |
| Bibita Omaggio | 🥤 | 30% | Una bibita gratuita a scelta |
| Dessert Gratis | 🍰 | 20% | Un dessert della casa |

## ⚙️ Configurazione Campi Dati

Ogni campagna può richiedere diversi tipi di dati:

- ✅ **Email**: Sempre obbligatoria
- ☑️ **Nome/Cognome**: Configurabile
- ☑️ **Telefono**: Configurabile  
- ☑️ **Età**: Configurabile
- ✅ **Consenso Privacy**: Sempre obbligatorio (GDPR)

## 🚀 Deploy & Sviluppo

### **Sviluppo Locale**
```bash
npm install
npm run dev
```

### **Build & Deploy**
```bash
npm run build
npm run deploy
```

### **Preview Locale**
```bash
npm run preview
```

## 📊 Funzionalità Business

- **ROI Tracking**: Statistiche dettagliate su conversioni e engagement
- **Lead Generation**: Raccolta automatica dati qualificati
- **Brand Engagement**: Esperienza gamificata per aumentare il coinvolgimento
- **Marketing Automation**: QR code per integrazione campagne offline/online

## 🔒 Sicurezza & Privacy

- **Validazione Input**: Validazione lato client e server
- **Consenso GDPR**: Gestione obbligatoria consenso privacy
- **Codici Univoci**: Voucher con timestamp e numeri casuali
- **Rate Limiting**: Protezione contro abusi (implementabile)

## 📱 Compatibilità

- **Desktop**: Chrome, Firefox, Safari, Edge
- **Mobile**: iOS Safari, Android Chrome
- **Touch Support**: Eventi touch per dispositivi mobili
- **Canvas Support**: HTML5 Canvas per tutti i browser moderni

## 🎨 Design & UX

- **Tailwind CSS**: Design system moderno e responsive
- **Gradient Backgrounds**: Interfaccia visivamente accattivante
- **FontAwesome Icons**: Iconografia professionale
- **Backdrop Blur**: Effetti glassmorphism moderni
- **Smooth Animations**: Transizioni fluide e feedback visivo

## 🔄 Estensioni Future

- **Database Persistente**: Migrazione a Cloudflare D1
- **Analytics Avanzate**: Dashboard con metriche dettagliate
- **Multi-tenant**: Supporto per più aziende
- **Push Notifications**: Notifiche per vincite e scadenze
- **A/B Testing**: Test di diverse configurazioni premi

---

## 📞 Supporto

Per domande o supporto, consulta la documentazione API o contatta il team di sviluppo.

**Powered by Hono + Cloudflare Workers** 🚀