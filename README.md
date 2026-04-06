<div align="center">
<img width="1200" height="475" alt="AIBRY_ChordMaster_Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# AIBRY // CHORDMASTER
**Industrial-Grade Audio Deconstruction & Trap-Metal Transcription**
</div>

---

## 🛠 Project Architecture
This system operates as a distributed production environment:
* **Frontend/Backend:** Node.js & React running on Windows Workstation.
* **Database:** PostgreSQL 18 running via Podman on Fedora (HP 2000 Garage Server).
* **AI Engine:** Gemini 3.1 Pro via Google Generative AI.

## ⚡ Quick Start

### 1. Prerequisites
* **Node.js** (Windows Workstation).
* **Podman/Docker** (Fedora Garage Server).
* **SSH Access** to `192.168.1.187`.

### 2. Environment Configuration
Consolidate all settings into a single `.env` file on your Windows machine. **Do not use .env.local** to avoid IP mapping conflicts.

```env
# API Keys
GEMINI_API_KEY=your_key_here

# Infrastructure (Targeting Garage Server .187)
DATABASE_URL="postgresql://postgres:aibry@192.168.1.187:5432/chordmaster"
APP_URL=http://localhost:5173/
PORT=3001

    Query successful

Gemini said

This is the final, industrial-strength README.md for the AIBRY ChordMaster ecosystem. It has been updated to reflect the multi-device setup involving your Windows workstation and the HP 2000 Garage Server.
Updated README.md
Markdown

<div align="center">
<img width="1200" height="475" alt="AIBRY_ChordMaster_Banner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />

# AIBRY // CHORDMASTER
**Industrial-Grade Audio Deconstruction & Trap-Metal Transcription**
</div>

---

## 🛠 Project Architecture
This system operates as a distributed production environment:
* **Frontend/Backend:** Node.js & React running on Windows Workstation.
* **Database:** PostgreSQL 18 running via Podman on Fedora (HP 2000 Garage Server).
* **AI Engine:** Gemini 3.1 Pro via Google Generative AI.

## ⚡ Quick Start

### 1. Prerequisites
* **Node.js** (Windows Workstation).
* **Podman/Docker** (Fedora Garage Server).
* **SSH Access** to `192.168.1.187`.


### 2. Environment Configuration
Consolidate all settings into a single `.env` file on your Windows machine. **Do not use .env.local** to avoid IP mapping conflicts.

```env
# API Keys
GEMINI_API_KEY=your_key_here

# Infrastructure (Targeting Garage Server .187)
DATABASE_URL="postgresql://postgres:aibry@192.168.1.187:5432/chordmaster"
APP_URL=http://localhost:5173/
PORT=3001


### 3. Initialize the Garage Engine (Fedora)

Access the HP 2000 via SSH and run the AIBRY start alias:

ssh aibry@192.168.1.187
start-db


### 4. Launch Local Services (Windows)

# Install dependencies
npm install

# Push schema to Garage Database
npx prisma generate
npx prisma db push

# Start the Proxy & Frontend
node server.js
npm run dev


🎸 Features

    Metal-Optimized AI: Prompt-engineered to identify power chords (5 chords) and dissonant intervals.

    Industrial Library: Local reference gallery for aggressive chord shapes.

    Garage Sync: Automated persistence to high-reliability local hardware.

<div align="center">
<sub>Built for the AIBRY Collective // Rebar & 808s</sub>
</div>