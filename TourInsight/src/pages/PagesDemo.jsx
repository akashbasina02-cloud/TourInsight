import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClientInstance } from '@/lib/query-client';
import ScrollToTop from '@/components/ScrollToTop';
import { Toaster } from '@/components/ui/toaster';
import Home from '@/pages/Home';
import TripResult from '@/pages/TripResult';
import Dashboard from '@/pages/Dashboard';

// Same visual pages as the original full-stack application, with no account
// routes, and hash routing for GitHub Pages refresh/deep links.
export default function PagesDemo(){
  return <QueryClientProvider client={queryClientInstance}><HashRouter><ScrollToTop/><Routes>
    <Route path="/" element={<Home/>}/>
    <Route path="/dashboard" element={<Dashboard/>}/>
    <Route path="/trip/:id" element={<TripResult/>}/>
    <Route path="*" element={<Navigate to="/" replace/>}/>
  </Routes></HashRouter><Toaster/></QueryClientProvider>;
}
