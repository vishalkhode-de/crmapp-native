import './global.css';
import { useState } from 'react';
import { StoreProvider } from '@/data/store';
import { AppShell, type Route } from '@/components/AppShell';

import { DashboardScreen } from '@/screens/DashboardScreen';
import { BatchesScreen, AttendanceRoster } from '@/screens/batchesScreen';

import { StudentsLedger } from '@/screens/StudentsLedger';
import { NewStudent } from '@/screens/NewStudent';
import { StudentProfile } from '@/screens/Studentprofile';

import { FinanceScreen } from '@/screens/FinanceScreen';
import { EventsScreen } from '@/screens/EventsScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';

import type { Batch, Student } from '@/data/mockDB';

function App() {
  const [route, setRoute] = useState<Route>('dashboard');
  const [activeBatch, setActiveBatch] = useState<Batch | null>(null);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [studentPage, setStudentPage] = useState<'ledger' | 'new' | 'profile'>('ledger');

  const openStudent = (student: Student) => {
    setActiveStudent(student);
    setStudentPage('profile');
  };

  return (
    <StoreProvider>
      <AppShell
        route={route}
        onRouteChange={setRoute}
        onOpenSettings={() => setSettingsOpen(true)}
        detailOpen={!!activeBatch || !!activeStudent || studentPage !== 'ledger'}
      >
        {route === 'dashboard' && (
          <DashboardScreen onOpenOverdue={() => setRoute('finance')} />
        )}

        {route === 'batches' && (
          <BatchesScreen onOpenRoster={(batch: Batch) => setActiveBatch(batch)} />
        )}

        {route === 'students' && (
          <>
            {studentPage === 'ledger' && (
              <StudentsLedger onOpenStudent={openStudent} onAddStudent={() => setStudentPage('new')} />
            )}
            {studentPage === 'new' && (
              <NewStudent onClose={() => setStudentPage('ledger')} onCreated={() => setStudentPage('ledger')} />
            )}
            {studentPage === 'profile' && activeStudent && (
              <StudentProfile
                student={activeStudent}
                onClose={() => {
                  setActiveStudent(null);
                  setStudentPage('ledger');
                }}
              />
            )}
          </>
        )}

        {route === 'events' && <EventsScreen />}

        {route === 'finance' && <FinanceScreen />}

        {activeBatch && (
          <AttendanceRoster key="roster" batch={activeBatch} onClose={() => setActiveBatch(null)} />
        )}

        {settingsOpen && (
          <SettingsScreen key="settings" onClose={() => setSettingsOpen(false)} />
        )}
      </AppShell>
    </StoreProvider>
  );
}

export default App;
