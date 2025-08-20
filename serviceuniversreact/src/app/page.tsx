"use client";

import React, { useEffect, useState } from 'react';

export default function Page() {
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('http://localhost:8080/hello')
        .then(res => res.text())
        .then(data => setMessage(data))
        .catch(err => console.error(err));
  }, []);

  return (
      <main style={{ padding: '2rem', fontFamily: 'sans-serif' }}>
          <h1>Service Universe</h1>
          <p>Message from backend: {message}</p>
      </main>
  );
}