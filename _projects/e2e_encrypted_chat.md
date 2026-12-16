---
layout: page
title: End-to-End Encrypted Chat System
description: Personal security project · 03/2024 – 04/2024
img: assets/img/projects/chat-1.svg
gallery:
  - assets/img/projects/chat-1.svg
  - assets/img/projects/chat-2.svg
tags: [Python, Flask-SocketIO, RSA-2048, AES-256, WebSocket]
importance: 4
category: personal
---

## 📌 Project Overview

A secure chat system implementing **end-to-end encryption** with **hybrid cryptography (RSA + AES)**, supporting real-time messaging over WebSocket between multiple clients. The server only routes encrypted packages and never sees plaintext.

Repository: [github.com/qthanh04/hybrid-crypto-chat](https://github.com/qthanh04/hybrid-crypto-chat)

---

## 🏗️ Architecture

- **Server** (Flask + Flask-SocketIO): user registration, public-key directory, routing of encrypted messages, active-user management
- **Clients** (sender / receiver): each client generates its own **RSA 2048-bit** key pair
- **Encryption**: RSA 2048-bit to protect the per-message key, **AES 256-bit (CBC)** with a unique IV for every message

---

## 🔐 Message Flow

1. **Registration**: each client generates an RSA key pair and registers its public key with the server
2. **Sending**: the sender generates a random AES key, encrypts the message with AES, then encrypts the AES key with the recipient's public key
3. **Routing**: the server forwards the encrypted package to the recipient without decrypting it
4. **Receiving**: the recipient decrypts the AES key with its private key, then decrypts the message

```json
{
  "encrypted_data": "<AES encrypted message>",
  "encrypted_key": "<RSA encrypted AES key>",
  "iv": "<Initialization Vector>"
}
```

---

## ⚙️ Tech Stack

- Python 3.7+, Flask, Flask-SocketIO, Flask-CORS, python-dotenv
- `cryptography` library (RSA, AES)

---

## 🔭 Future Improvements

- Replace RSA key transport with ephemeral **ECDH (X25519)** key agreement to gain forward secrecy
- Switch from AES-CBC to **AES-GCM** for authenticated encryption (integrity + confidentiality)
- Add public-key fingerprint verification to prevent man-in-the-middle attacks on key registration
