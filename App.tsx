import './global.css';
import { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/data/store';
import { AppShell, type Route } from '@/components/AppShell';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { ensureAndroidNotificationChannel } from '@/utils/notifications';

import { DashboardScreen } from '@/screens/DashboardScreen';
import { BatchesScreen, AttendanceRoster } from '@/screens/batchesScreen';

import { StudentsLedger } from '@/screens/StudentsLedger';
import { NewStudent } from '@/screens/NewStudent';
import { StudentProfile } from '@/screens/Studentprofile';
import { BulkImportStudents } from '@/screens/BulkImportStudents';

import { FinanceScreen } from '@/screens/FinanceScreen';
import { EventsScreen } from '@/screens/EventsScreen';
import { SettingsScreen } from '@/screens/SettingsScreen';
import { CommunityScreen } from '@/screens/CommunityScreen';
import { TutorRegistration } from '@/screens/TutorRegistration';
import { TutorProfile } from '@/screens/TutorProfile';
import { AdminConsole } from '@/screens/AdminConsole';
import { PendingApproval } from '@/screens/PendingApproval';

import type { Batch, Student } from '@/data/mockDB';

function AppInner() {
  const { db, hydrated, hydrationError, currentTutorId, loadDemoData } = useStore();

  const [route, setRoute] = useState<Route>('dashboard');
  const [activeBatch, setActiveBatch] = useState<Batch | null>(null);
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [tutorProfileOpen, setTutorProfileOpen] = useState(false);
  const [registerTutorOpen, setRegisterTutorOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [gateRegisterOpen, setGateRegisterOpen] = useState(false);
  const [studentPage, setStudentPage] = useState<'ledger' | 'new' | 'import' | 'profile'>('ledger');

  useEffect(() => {
    ensureAndroidNotificationChannel();
  }, []);

  const openStudent = (student: Student) => {
    setActiveStudent(student);
    setStudentPage('profile');
  };

  if (!hydrated) {
    return (
      <View className="flex-1 bg-onyx items-center justify-center">
        <Text className="text-white/40 text-sm">Loading…</Text>
      </View>
    );
  }

  if (hydrationError) {
    return (
      <View className="flex-1 bg-onyx items-center justify-center px-8">
        <Text className="text-white font-bold text-base text-center mb-2">Couldn't load your saved data</Text>
        <Text className="text-white/40 text-sm text-center">{hydrationError}</Text>
      </View>
    );
  }

  if (db.tutors.length === 0) {
    return (
      <TutorRegistration
        onRegistered={() => {}}
        onLoadDemoData={loadDemoData}
      />
    );
  }

  if (adminOpen) {
    return <AdminConsole onClose={() => setAdminOpen(false)} />;
  }

  if (gateRegisterOpen) {
    return (
      <TutorRegistration
        onCancel={() => setGateRegisterOpen(false)}
        onRegistered={() => setGateRegisterOpen(false)}
      />
    );
  }

  const currentTutor = db.tutors.find((t) => t.id === currentTutorId) ?? db.tutors[0];

  if (currentTutor.status !== 'approved') {
    return (
      <PendingApproval
        tutor={currentTutor}
        onOpenAdmin={() => setAdminOpen(true)}
        onRegisterAnother={() => setGateRegisterOpen(true)}
      />
    );
  }

  const detailOpen =
    !!activeBatch || !!activeStudent || studentPage !== 'ledger' || settingsOpen || tutorProfileOpen || registerTutorOpen;

  const overlay = (
    <>
      {activeBatch && (
        <AttendanceRoster key="roster" batch={activeBatch} onClose={() => setActiveBatch(null)} />
      )}

      {route === 'students' && studentPage === 'new' && (
        <NewStudent key="new-student" onClose={() => setStudentPage('ledger')} onCreated={() => setStudentPage('ledger')} />
      )}

      {route === 'students' && studentPage === 'import' && (
        <BulkImportStudents key="import-students" onClose={() => setStudentPage('ledger')} onImported={() => setStudentPage('ledger')} />
      )}

      {route === 'students' && studentPage === 'profile' && activeStudent && (
        <StudentProfile
          key="student-profile"
          student={activeStudent}
          onClose={() => {
            setActiveStudent(null);
            setStudentPage('ledger');
          }}
        />
      )}

      {registerTutorOpen && (
        <TutorRegistration
          key="register-tutor"
          onCancel={() => setRegisterTutorOpen(false)}
          onRegistered={() => setRegisterTutorOpen(false)}
        />
      )}

      {tutorProfileOpen && (
        <TutorProfile key="tutor-profile" onClose={() => setTutorProfileOpen(false)} />
      )}

      {settingsOpen && (
        <SettingsScreen
          key="settings"
          onClose={() => setSettingsOpen(false)}
          onOpenTutorProfile={() => setTutorProfileOpen(true)}
          onOpenRegisterTutor={() => setRegisterTutorOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
        />
      )}
    </>
  );

  return (
    <AppShell
      route={route}
      onRouteChange={setRoute}
      onOpenSettings={() => setSettingsOpen(true)}
      detailOpen={detailOpen}
      overlay={overlay}
    >
      {route === 'dashboard' && <DashboardScreen onOpenOverdue={() => setRoute('finance')} />}

      {route === 'batches' && <BatchesScreen onOpenRoster={(batch: Batch) => setActiveBatch(batch)} />}

      {route === 'students' && studentPage === 'ledger' && (
        <StudentsLedger
          onOpenStudent={openStudent}
          onAddStudent={() => setStudentPage('new')}
          onImportStudents={() => setStudentPage('import')}
        />
      )}

      {route === 'events' && <EventsScreen />}

      {route === 'finance' && <FinanceScreen />}

      {route === 'community' && <CommunityScreen />}
    </AppShell>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StoreProvider>
          <AppInner />
        </StoreProvider>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

export default App;
