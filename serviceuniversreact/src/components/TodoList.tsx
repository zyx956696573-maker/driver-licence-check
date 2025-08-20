'use client';

import React from 'react';

export default function TodoList() {
    const todos = ['1', '2', '3'];
    return (
        <div>
            <h2>Todo List</h2>
            <ul>
                {todos.map((todo, idx) => (
                    <li key={idx}>{todo}</li>
                ))}
            </ul>
        </div>
    );
}