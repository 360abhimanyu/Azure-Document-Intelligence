# 📄 Azure Document Intelligence Dashboard

🚀 A **modern, responsive web dashboard** built with **pure HTML, CSS, and JavaScript** that connects to **Azure Document Intelligence (formerly Form Recognizer)**.  
Users can bring their own **Azure credentials**, upload documents or paste a URL, and instantly see **key–value pairs, tables, and page text** extracted – all without any backend code.

> 📌 Uses the **Azure Document Intelligence REST API v4.0** with the `prebuilt-layout` model (or your custom model).

---

## 🎯 Features

✨ **Frontend‑only, no backend** – runs in the browser.  
🔐 **User‑provided credentials** – enter your own `endpoint` and `API key`.  
📁 **Multiple input options**:
- Upload local documents (PDF, JPG, PNG, etc.).
- Or analyze a document from a **public URL**.  
📊 **Structured output**:
- Key–value pairs (name–value fields).
- HTML‑rendered tables.
- Extracted text per page (no raw JSON visible).

---

## 🖼 Demo Screenshot (Concept)

You can later replace this with a real screenshot.

```txt
┌─────────────────────────────────────────────────────────────┐
│ 📄 Azure Document Intelligence Dashboard                    │
│                                                             │
│ 🔑 Authentication                                           │
│   [Endpoint] https://your-resource.cognitiveservices...    │
│   [API Key ] - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -    │
│                                                             │
│ 📥 Input Document                                           │
│   [Upload File]  ▶   [URL]                                 │
│   [ CHOOSE FILE ]   [ https://example.com/invoice.pdf ]     │
│   [ Analyze Document ]                                      │
│                                                             │
│ 📊 Extracted Content                                        │
│   🔑 Key–Value Pairs:                                       │
│     -  Invoice No: INV‑12345                                 │
│     -  Total: 1200.00 USD                                    │
│                                                             │
│   📋 Tables:                                                │
│     (rendered as clean HTML table)                          │
│                                                             │
│   📄 Text (Page 1, Page 2, ...):                            │
│     "This is the extracted text from the document..."       │
└─────────────────────────────────────────────────────────────┘
```

---

## 📦 Project Structure
