# Sistema de Inventarios

Proyecto de Grado – Desarrollo de Software  
Universidad UNICUCES

---

## 📌 Descripción general

El **Sistema de Inventarios** es una aplicación web desarrollada como proyecto de grado, cuyo objetivo es facilitar la gestión, control y trazabilidad de productos dentro de una organización.

El sistema permite administrar productos, categorías, usuarios, despachos y devoluciones, incorporando mecanismos modernos como autenticación por roles y el uso de códigos QR para optimizar los procesos operativos.

La solución está construida bajo una arquitectura **Frontend / Backend desacoplada**, siguiendo buenas prácticas de desarrollo de software.

---

## 🎯 Funcionalidades principales

- Autenticación de usuarios con control de roles (Administrador / Usuario)
- Gestión de productos y categorías
- Generación e impresión de códigos QR
- Escaneo de códigos QR para consulta rápida
- Registro y control de despachos
- Registro de devoluciones
- Historial de operaciones con exportación a Excel
- Interfaz con tema claro y oscuro
- Persistencia de datos en base de datos relacional

---

## 🧩 Tecnologías utilizadas

### Backend
- Python
- FastAPI
- SQLAlchemy
- JWT (JSON Web Tokens)
- Base de datos relacional (PostgreSQL)
- Uvicorn

### Frontend
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui

---

## 🗂️ Estructura del proyecto

```text
sistema-inventarios/
├── backend/
│   ├── app/
│   ├── main.py
│   ├── requirements.txt
│   └── ...
├── frontend/
│   ├── src/
│   ├── package.json
│   └── ...
└── README.md
