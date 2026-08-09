import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, ScrollView, TextInput } from 'react-native';
import {
  ArrowLeft,
  ArrowRightLeft,
  Calendar,
  Check,
  ChevronDown,
  FileText,
  IndianRupee,
  Mail,
  Phone,
  Plus,
  StickyNote,
  UserX,
  UserCheck,
  X,
} from 'lucide-react-native';
import { useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useStore } from '@/data/store';
import {
  getTutorBatches,
  type Student,
  type StudentLog,
} from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Sheet } from '@/components/ui/Sheet';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { generateReceiptPDF } from '@/utils/reciept';
import { CommButtons } from '@/components/ui/CommButtons';
import { getReminderBadge } from '@/utils/paymentReminders';

interface StudentProfileProps {
  student: Student;
  onClose: () => void;
}

export function StudentProfile({
  student,
  onClose,
}: StudentProfileProps) {
  const {
    db,
    addLog,
    transferStudent,
    setStudentStatus,
    currentTutorId,
  } = useStore();
  const insets = useSafeAreaInsets();

  const tutor = db.tutors.find(
    (item) => item.id === currentTutorId
  )!;

  const batches = getTutorBatches(
    db,
    currentTutorId
  );

  const liveStudent =
    db.students.find((item) => item.id === student.id) ??
    student;

  const batch = batches.find(
    (item) => item.id === liveStudent.batch_id
  );

  const [logOpen, setLogOpen] = useState(false);
  const [addLogOpen, setAddLogOpen] = useState(false);

  const [newLog, setNewLog] = useState('');
  const [newTag, setNewTag] =
    useState<StudentLog['tag']>('general');

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferConfirmOpen, setTransferConfirmOpen] =
    useState(false);

  const [transferBatchId, setTransferBatchId] =
    useState('');

  const [deactivateConfirmOpen, setDeactivateConfirmOpen] = useState(false);

  const logs = db.student_logs
    .filter(
      (log) => log.student_id === liveStudent.id
    )
    .sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );

  const attendance = db.attendance
    .filter(
      (record) =>
        record.student_id === liveStudent.id
    )
    .sort((a, b) =>
      b.date.localeCompare(a.date)
    );

  const payments = db.payments
    .filter(
      (payment) =>
        payment.student_id === liveStudent.id
    )
    .sort((a, b) =>
      b.due_date.localeCompare(a.due_date)
    );

  const presentCount = attendance.filter(
    (record) => record.status === 'present'
  ).length;

  const attendancePct =
    attendance.length > 0
      ? Math.round(
        (presentCount / attendance.length) * 100
      )
      : 0;

  const tagColors: Record<
    StudentLog['tag'],
    string
  > = {
    progress: '#ccff00',
    behavior: '#00e5ff',
    injury: '#ff4d4d',
    general: '#6a6a6a',
  };

  const handleAddLog = () => {
    if (!newLog.trim()) return;

    addLog(
      liveStudent.id,
      newLog.trim(),
      newTag
    );

    setNewLog('');
    setAddLogOpen(false);
  };

  const handleTransferRequest = () => {
    if (!transferBatchId) return;

    if (transferBatchId === liveStudent.batch_id) {
      setTransferOpen(false);
      return;
    }

    setTransferConfirmOpen(true);
  };

  const handleConfirmTransfer = () => {
    if (!transferBatchId) return;

    transferStudent(
      liveStudent.id,
      transferBatchId
    );

    setTransferConfirmOpen(false);
    setTransferOpen(false);
    setTransferBatchId('');
  };

  const handleToggleStatus = () => {
    if (liveStudent.status === 'active') {
      setDeactivateConfirmOpen(true);
    } else {
      setStudentStatus(liveStudent.id, 'active');
    }
  };

  const handleConfirmDeactivate = () => {
    setStudentStatus(liveStudent.id, 'inactive');
    setDeactivateConfirmOpen(false);
  };

  const handleGenerateReceipt = (
    paymentId: string
  ) => {
    const payment = db.payments.find(
      (item) => item.id === paymentId
    );

    if (
      !payment ||
      payment.status !== 'paid'
    ) {
      return;
    }

    const paymentBatch = db.batches.find(
      (item) => item.id === payment.batch_id
    );

    if (!paymentBatch) return;

    generateReceiptPDF({
      payment,
      student: liveStudent,
      batch: paymentBatch,
      tutor,
    });
  };

  return (
    <Animated.View
      exiting={FadeOut}
      className="absolute inset-0 z-50 bg-onyx flex flex-col"
    >
      {/* Header */}
      <View className="px-5 pb-5 bg-onyx border-b border-white/10" style={{ paddingTop: insets.top + 12 }}>
        <View className="flex flex-row items-center gap-3">
          <Pressable
            onPress={onClose}
            className="h-10 w-10 rounded-full bg-onyx-2 border border-white/10 flex flex-row items-center justify-center"
          >
            <ArrowLeft
              size={18}
              color="white"
            />
          </Pressable>

          <View>
            <Text className="font-display text-lg font-bold text-white">
              Student Profile
            </Text>

            <Text className="text-white/40 text-xs">
              Student details & history
            </Text>
          </View>
        </View>

        <View className="flex flex-row items-center gap-4 mt-6">
          <Avatar
            name={liveStudent.name}
            color={liveStudent.avatar_color}
            size={64}
          />

          <View className="flex-1 min-w-0">
            <Text className="text-white text-xl font-bold" numberOfLines={1}>
              {liveStudent.name}
            </Text>

            <Text className="text-white/40 text-xs mt-1">
              {batch?.title ?? 'No batch'}
            </Text>

            {batch && (
              <View className="flex flex-row mt-2">
                <Text
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${batch.color}1a`,
                    color: batch.color,
                  }}
                >
                  {batch.sport_type}
                </Text>
              </View>
            )}
          </View>

          {/* WhatsApp + Call */}
          <CommButtons
            student={liveStudent}
            tutor={tutor}
            size={32}
          />
        </View>
      </View>

      <ScrollView className="flex-1 px-5 pt-4 pb-10" showsVerticalScrollIndicator={false}>
        <View className="flex flex-col gap-4 pb-12">
          {/* Metadata */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 flex flex-col gap-3">
            <InfoRow
              icon={<Phone size={14} color="rgba(255,255,255,0.4)" />}
              label="Phone"
              value={liveStudent.phone}
            />

            <InfoRow
              icon={<Mail size={14} color="rgba(255,255,255,0.4)" />}
              label="Email"
              value={liveStudent.email || 'Not provided'}
            />

            <InfoRow
              icon={<Calendar size={14} color="rgba(255,255,255,0.4)" />}
              label="Joined"
              value={new Date(
                liveStudent.joined_date
              ).toLocaleDateString('en-US', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })}
            />

            <InfoRow
              icon={<Phone size={14} color="rgba(255,255,255,0.4)" />}
              label="Guardian"
              value={liveStudent.guardian}
            />

            <InfoRow
              icon={<Phone size={14} color="rgba(255,255,255,0.4)" />}
              label="Guardian Phone"
              value={liveStudent.guardian_phone || 'Not provided'}
            />
          </View>

          {/* Status */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 flex flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-white/80 text-sm font-semibold">
                {liveStudent.status === 'active' ? 'Active Student' : 'Inactive'}
              </Text>
              <Text className="text-white/30 text-[11px] mt-0.5">
                {liveStudent.status === 'active'
                  ? 'Counted in enrollment and active-student totals.'
                  : 'Hidden from the default roster. History is preserved.'}
              </Text>
            </View>
            <Pressable
              onPress={handleToggleStatus}
              className="flex flex-row items-center gap-1.5 px-3 py-2 rounded-xl"
              style={{
                backgroundColor: liveStudent.status === 'active' ? '#ff4d4d1a' : '#ccff001a',
                borderWidth: 1,
                borderColor: liveStudent.status === 'active' ? '#ff4d4d33' : '#ccff0033',
              }}
            >
              {liveStudent.status === 'active' ? (
                <UserX size={14} color="#ff4d4d" />
              ) : (
                <UserCheck size={14} color="#ccff00" />
              )}
              <Text
                className="text-xs font-semibold"
                style={{ color: liveStudent.status === 'active' ? '#ff4d4d' : '#ccff00' }}
              >
                {liveStudent.status === 'active' ? 'Deactivate' : 'Reactivate'}
              </Text>
            </Pressable>
          </View>

          {/* Batch assignment */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <View className="flex flex-row items-center gap-2">
                <ArrowRightLeft
                  size={16}
                  color="#00e5ff"
                />

                <Text className="text-white/80 text-sm font-semibold">
                  Batch Assignment
                </Text>
              </View>

              {batch && (
                <Text
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${batch.color}1a`,
                    color: batch.color,
                  }}
                >
                  {batch.sport_type}
                </Text>
              )}
            </View>

            <Pressable
              onPress={() => setTransferOpen(true)}
              className="w-full flex flex-row items-center justify-between rounded-xl bg-onyx-3 border border-white/10 p-3"
            >
              <View>
                <Text className="text-white text-sm font-medium">
                  {batch?.title ?? 'No batch'}
                </Text>

                {batch && (
                  <Text className="text-white/40 text-[11px] mt-0.5">
                    {batch.schedule_time} · {batch.schedule_days}
                  </Text>
                )}
              </View>

              <ChevronDown
                size={16}
                color="rgba(255,255,255,0.4)"
              />
            </Pressable>
          </View>

          {/* Attendance summary */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-2">
              <Text className="text-white/80 text-sm font-semibold">
                Attendance Rate
              </Text>

              <Text className="font-display text-lg font-bold text-lime">
                {attendancePct}%
              </Text>
            </View>

            <View className="h-2 w-full rounded-full bg-onyx-3 overflow-hidden">
              <Animated.View
                className="h-full rounded-full bg-lime"
                style={{
                  width: `${attendancePct}%`,
                }}
              />
            </View>

            <Text className="text-white/30 text-[11px] mt-2">
              {presentCount} present out of {attendance.length} sessions
            </Text>
          </View>

          {/* Student logs */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 overflow-hidden">
            <Pressable
              onPress={() => setLogOpen(!logOpen)}
              className="w-full flex flex-row items-center justify-between p-4"
            >
              <View className="flex flex-row items-center gap-2">
                <StickyNote
                  size={16}
                  color="#00e5ff"
                />

                <Text className="text-white text-sm font-semibold">
                  Student Logs
                </Text>

                <Text className="text-white/30 text-xs">
                  ({logs.length})
                </Text>
              </View>

              <ChevronDown
                size={18}
                color="rgba(255,255,255,0.4)"
              />
            </Pressable>

            {logOpen && (
              <View className="px-4 pb-4 flex flex-col gap-3">
                <Pressable
                  onPress={() => setAddLogOpen(true)}
                  className="flex flex-row items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 py-2.5"
                >
                  <Plus size={14} color="rgba(255,255,255,0.5)" />
                  <Text className="text-white/50 text-xs">Add new log entry</Text>
                </Pressable>

                {logs.map((log) => (
                  <View
                    key={log.id}
                    className="flex flex-row gap-3"
                  >
                    <View className="flex flex-col items-center pt-1">
                      <View
                        className="h-2.5 w-2.5 rounded-full"
                        style={{
                          backgroundColor: tagColors[log.tag],
                        }}
                      />

                      <View className="w-0.5 flex-1 bg-white/10" />
                    </View>

                    <View className="flex-1 pb-3">
                      <View className="flex flex-row items-center gap-2 mb-1">
                        <Text
                          className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                          style={{
                            backgroundColor: `${tagColors[log.tag]}1a`,
                            color: tagColors[log.tag],
                          }}
                        >
                          {log.tag}
                        </Text>

                        <Text className="text-white/30 text-[10px]">
                          {new Date(
                            log.created_at
                          ).toLocaleDateString(
                            'en-US',
                            {
                              day: 'numeric',
                              month: 'short',
                            }
                          )}
                        </Text>
                      </View>

                      <Text className="text-white/70 text-xs leading-relaxed">
                        {log.note}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </View>

          {/* Attendance history */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <View className="flex flex-row items-center justify-between mb-3">
              <Text className="text-white/80 text-sm font-semibold">
                Attendance History
              </Text>

              <View className="flex flex-row items-center gap-3">
                <AttendanceLegend
                  color="#ccff00"
                  label="Present"
                />

                <AttendanceLegend
                  color="#ff4d4d"
                  label="Absent"
                />
              </View>
            </View>

            <View className="flex flex-col gap-2">
              {attendance.slice(0, 12).map((record) => {
                const isPresent =
                  record.status === 'present';

                const statusColor = isPresent
                  ? '#ccff00'
                  : '#ff4d4d';

                return (
                  <View
                    key={record.id}
                    className="flex flex-row items-center justify-between"
                  >
                    <Text
                      className="text-xs font-medium px-2 py-1 rounded-lg"
                      style={{
                        color: statusColor,
                        backgroundColor: `${statusColor}12`,
                      }}
                    >
                      {new Date(
                        record.date
                      ).toLocaleDateString(
                        'en-US',
                        {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        }
                      )}
                    </Text>

                    <View className="flex flex-row items-center gap-1.5">
                      <Text
                        className="text-xs font-medium"
                        style={{
                          color: statusColor,
                        }}
                      >
                        {isPresent ? 'Present' : 'Absent'}
                      </Text>

                      {isPresent ? (
                        <Check
                          size={12}
                          color="#ccff00"
                        />
                      ) : (
                        <X
                          size={12}
                          color="#ff4d4d"
                        />
                      )}
                    </View>
                  </View>
                );
              })}
            </View>
          </View>

          {/* Billing */}
          <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4">
            <Text className="text-white/80 text-sm font-semibold mb-3">
              Billing Statement
            </Text>

            <View className="flex flex-col gap-3">
              {payments.map((payment) => {
                const paymentBatch = batches.find((b) => b.id === payment.batch_id);
                const badge = paymentBatch ? getReminderBadge(payment, paymentBatch) : null;

                return (
                <View
                  key={payment.id}
                  className="flex flex-row gap-3"
                >
                  <View className="flex flex-col items-center pt-1">
                    <View
                      className="h-2.5 w-2.5 rounded-full"
                      style={{
                        backgroundColor:
                          payment.status === 'paid'
                            ? '#ccff00'
                            : payment.status === 'overdue'
                              ? '#ff4d4d'
                              : '#ffb020',
                      }}
                    />

                    <View className="w-0.5 flex-1 bg-white/10" />
                  </View>

                  <View className="flex-1 pb-3">
                    <View className="flex flex-row items-center justify-between mb-0.5">
                      <Text className="text-white/70 text-xs font-medium">
                        {payment.invoice_no}
                      </Text>

                      <View className="flex flex-row items-center">
                        <IndianRupee size={10} color="white" />
                        <Text className="text-white text-xs font-bold ml-0.5">
                          {payment.amount.toLocaleString('en-IN')}
                        </Text>
                      </View>
                    </View>

                    <View className="flex flex-row items-center gap-2 flex-wrap">
                      <Text
                        className="text-[9px] font-semibold uppercase px-1.5 py-0.5 rounded"
                        style={{
                          backgroundColor:
                            payment.status === 'paid'
                              ? '#ccff001a'
                              : payment.status === 'overdue'
                                ? '#ff4d4d1a'
                                : '#ffb0201a',
                          color:
                            payment.status === 'paid'
                              ? '#ccff00'
                              : payment.status === 'overdue'
                                ? '#ff4d4d'
                                : '#ffb020',
                        }}
                      >
                        {payment.status}
                      </Text>

                      <Text className="text-white/30 text-[10px]">
                        Due {new Date(payment.due_date).toLocaleDateString('en-US', {
                          day: 'numeric',
                          month: 'short',
                        })}

                        {payment.paid_date &&
                          ` · Paid ${new Date(
                            payment.paid_date
                          ).toLocaleDateString('en-US', {
                            day: 'numeric',
                            month: 'short',
                          })}`}
                      </Text>

                      {payment.status === 'paid' && (
                        <Pressable
                          onPress={() => handleGenerateReceipt(payment.id)}
                          className="ml-auto flex flex-row items-center gap-1 px-2 py-0.5 rounded-full bg-lime/10 border border-lime/30"
                        >
                          <FileText
                            size={10}
                            color="#ccff00"
                          />

                          <Text className="text-lime text-[9px] font-semibold">
                            Receipt
                          </Text>
                        </Pressable>
                      )}
                    </View>

                    {badge && payment.status !== 'paid' && (
                      <View className="mt-2">
                        <View className="flex flex-row items-center justify-between mb-1">
                          <Text className="text-[10px] font-medium" style={{ color: badge.color }}>
                            {badge.label}
                          </Text>
                        </View>
                        <ProgressBar value={badge.progress} color={badge.color} height={4} />
                      </View>
                    )}
                  </View>
                </View>
                );
              })}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add log */}
      <Sheet
        open={addLogOpen}
        onClose={() => setAddLogOpen(false)}
        title="New Student Log"
      >
        <View className="flex flex-col gap-4">
          <View className="flex flex-row gap-2 flex-wrap">
            {(
              [
                'progress',
                'behavior',
                'injury',
                'general',
              ] as const
            ).map((tag) => (
              <Pressable
                key={tag}
                onPress={() => setNewTag(tag)}
                className="px-3 py-1.5 rounded-full border"
                style={{
                  backgroundColor: newTag === tag ? `${tagColors[tag]}22` : '#222',
                  borderColor: newTag === tag ? `${tagColors[tag]}44` : '#2a2a2a',
                }}
              >
                <Text style={{ color: newTag === tag ? tagColors[tag] : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
                  {tag}
                </Text>
              </Pressable>
            ))}
          </View>

          <TextInput
            multiline={true}
            numberOfLines={4}
            value={newLog}
            onChangeText={setNewLog}
            placeholder="Write your tutoring note..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            style={{ minHeight: 100, textAlignVertical: 'top' }}
          />

          <Pressable
            onPress={handleAddLog}
            className="w-full bg-lime py-3 rounded-xl"
          >
            <Text className="text-onyx font-semibold text-center text-sm">Save Log Entry</Text>
          </Pressable>
        </View>
      </Sheet>

      {/* Transfer */}
      <Sheet
        open={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfer to Batch"
      >
        <View className="flex flex-col gap-4">
          <Text className="text-white/40 text-xs">
            Move {liveStudent.name} to a different batch. This updates their schedule and fee structure.
          </Text>

          <View className="flex flex-col gap-2">
            {batches.map((candidateBatch) => {
              const selected =
                transferBatchId === candidateBatch.id;

              const isCurrent =
                candidateBatch.id === liveStudent.batch_id;

              return (
                <Pressable
                  key={candidateBatch.id}
                  onPress={() => setTransferBatchId(candidateBatch.id)}
                  className="flex flex-row items-center gap-3 rounded-xl p-3"
                  style={{
                    backgroundColor: selected
                      ? `${candidateBatch.color}15`
                      : '#1a1a1a',
                    borderWidth: 1,
                    borderColor: selected ? `${candidateBatch.color}44` : '#2a2a2a',
                  }}
                >
                  <View
                    className="h-9 w-9 rounded-xl flex flex-row items-center justify-center"
                    style={{
                      backgroundColor: `${candidateBatch.color}1a`,
                      borderWidth: 1,
                      borderColor: `${candidateBatch.color}33`,
                    }}
                  >
                    <Text style={{ color: candidateBatch.color, fontSize: 14, fontWeight: '600' }}>
                      {candidateBatch.sport_type.slice(0, 2)}
                    </Text>
                  </View>

                  <View className="flex-1">
                    <Text className="text-white text-sm font-semibold">
                      {candidateBatch.title}
                    </Text>

                    <Text className="text-white/40 text-[11px] mt-0.5">
                      {candidateBatch.schedule_time} · {candidateBatch.schedule_days}
                    </Text>
                  </View>

                  {isCurrent && (
                    <Text className="text-white/30 text-[10px] font-medium">
                      Current
                    </Text>
                  )}

                  {selected && (
                    <Check
                      size={16}
                      color="#ccff00"
                    />
                  )}
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={handleTransferRequest}
            className="w-full bg-lime py-3 rounded-xl"
          >
            <Text className="text-onyx font-semibold text-center text-sm">Continue</Text>
          </Pressable>
        </View>
      </Sheet>

      {/* Transfer confirmation */}
      <Sheet
        open={transferConfirmOpen}
        onClose={() => setTransferConfirmOpen(false)}
        title="Confirm Batch Change"
      >
        <View className="flex flex-col gap-4">
          <View className="rounded-xl bg-onyx-3 border border-white/10 p-4">
            <Text className="text-white text-sm font-semibold">
              Change batch for {liveStudent.name}?
            </Text>

            <View className="mt-3 flex flex-col gap-2">
              <Text className="text-white/40 text-xs">
                Current batch
              </Text>

              <Text className="text-white text-sm">
                {batch?.title ?? 'No batch'}
              </Text>

              <Text className="text-white/40 text-xs mt-2">
                New batch
              </Text>

              <Text className="text-lime text-sm font-semibold">
                {
                  batches.find(
                    (item) => item.id === transferBatchId
                  )?.title
                }
              </Text>
            </View>
          </View>

          <Text className="text-white/40 text-xs">
            This will immediately update the student's batch assignment.
          </Text>

          <Pressable
            onPress={handleConfirmTransfer}
            className="w-full bg-lime py-3 rounded-xl"
          >
            <Text className="text-onyx font-semibold text-center text-sm">Confirm Batch Change</Text>
          </Pressable>

          <Pressable
            onPress={() => setTransferConfirmOpen(false)}
            className="w-full bg-onyx-3 border border-white/10 py-3 rounded-xl"
          >
            <Text className="text-white/70 font-medium text-center text-sm">Cancel</Text>
          </Pressable>
        </View>
      </Sheet>

      {/* Deactivate confirmation */}
      <Sheet
        open={deactivateConfirmOpen}
        onClose={() => setDeactivateConfirmOpen(false)}
        title="Deactivate Student"
      >
        <View className="flex flex-col gap-4">
          <Text className="text-white/60 text-sm leading-relaxed">
            {liveStudent.name} will be hidden from the default student list and excluded from active-enrollment
            counts and batch capacity. Attendance, payment, and log history are kept and can be restored anytime by
            reactivating.
          </Text>
          <Pressable
            onPress={handleConfirmDeactivate}
            className="w-full bg-crimson py-3 rounded-xl"
          >
            <Text className="text-white font-semibold text-center text-sm">Deactivate Student</Text>
          </Pressable>
          <Pressable
            onPress={() => setDeactivateConfirmOpen(false)}
            className="w-full bg-onyx-3 border border-white/10 py-3 rounded-xl"
          >
            <Text className="text-white/70 font-medium text-center text-sm">Cancel</Text>
          </Pressable>
        </View>
      </Sheet>
    </Animated.View>
  );
}

function AttendanceLegend({
  color,
  label,
}: {
  color: string;
  label: string;
}) {
  return (
    <View className="flex flex-row items-center gap-1">
      <View
        className="h-2 w-2 rounded-full"
        style={{ backgroundColor: color }}
      />

      <Text className="text-white/30 text-[9px]">
        {label}
      </Text>
    </View>
  );
}

function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <View className="flex flex-row items-center gap-3">
      <View className="h-8 w-8 rounded-lg bg-onyx-3 flex flex-row items-center justify-center text-white/40">
        {icon}
      </View>

      <View className="flex-1 min-w-0">
        <Text className="text-white/30 text-[10px]">
          {label}
        </Text>

        <Text className="text-white/70 text-xs" numberOfLines={1}>
          {value}
        </Text>
      </View>
    </View>
  );
}
