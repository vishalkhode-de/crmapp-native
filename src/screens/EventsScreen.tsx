import Animated, { SlideInDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Trophy, Plus, Calendar, Clock, Bell, Send, Trash2, Check, Users, ChevronDown } from 'lucide-react-native';
import { useStore } from '@/data/store';
import { getEventTargetStudents, getTutorBatches, getTutorEvents, getTutorStudents } from '@/data/mockDB';
import { Avatar } from '@/components/ui/Avatar';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/ui/Sheet';
import { isNonEmpty, isValidDateString, isValidTimeString } from '@/utils/validation';
import { scheduleEventReminder } from '@/utils/notifications';

export function EventsScreen() {
  const { db, currentTutorId, createEvent, deleteEvent, sendEventNotifications } = useStore();
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [notifEventId, setNotifEventId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const events = useMemo(
    () => getTutorEvents(db, currentTutorId).sort((a, b) => a.date.localeCompare(b.date)),
    [db.events, currentTutorId]
  );

  const notifCount = (eventId: string) =>
    db.notifications.filter((n) => n.event_id === eventId).length;

  return (
    <View className="flex-1 bg-onyx px-5 pt-4 pb-32">
      <Animated.View entering={SlideInDown.duration(500)} className="flex flex-row items-center justify-between mb-5">
        <View>
          <Text className="font-display text-2xl font-bold text-white">Events & Tournaments</Text>
          <Text className="text-white/40 text-sm mt-0.5">{events.length} scheduled</Text>
        </View>
        <Pressable
          onPress={() => setCreateOpen(true)}
          className="h-10 w-10 rounded-full bg-lime flex flex-row items-center justify-center shadow-lg shadow-lime/20"
        >
          <Plus size={20} color="#121212" strokeWidth={2.5} />
        </Pressable>
      </Animated.View>

      {/* Notification log summary */}
      <View className="rounded-2xl bg-onyx-2 border border-white/10 p-4 mb-4">
        <View className="flex flex-row items-center gap-2 mb-1">
          <Bell size={14} color="#00e5ff" />
          <Text className="text-white/80 text-sm font-semibold">Notification Log</Text>
        </View>
        <Text className="text-white/40 text-xs">
          {db.notifications.filter((n) => n.tutor_id === currentTutorId).length} push notifications sent
        </Text>
      </View>

      {/* Event cards */}
      <View className="flex flex-col gap-3 pb-24">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)
          : events.length === 0
            ? (
              <View className="flex flex-col items-center justify-center py-16">
                <Trophy size={32} color="rgba(255,255,255,0.3)" style={{ marginBottom: 8 }} />
                <Text className="text-sm text-white/30">No events scheduled yet</Text>
              </View>
            )
            : events.map((event) => {
              const batches = db.batches.filter((b) => event.target_batch_ids.includes(b.id));
              const targetStudents = getEventTargetStudents(db, event);
              const extraStudents = event.target_student_ids.length;
              const sent = notifCount(event.id);

              return (
                <Animated.View
                  key={event.id}
                  entering={SlideInDown.duration(500)}
                  className="rounded-2xl bg-onyx-2 border border-white/10 p-4"
                >
                  <View className="flex flex-row items-start justify-between mb-3">
                    <View className="flex flex-row items-center gap-2 flex-1 min-w-0">
                      <View className="h-9 w-9 rounded-xl bg-lime/10 flex flex-row items-center justify-center">
                        <Trophy size={16} color="#ccff00" />
                      </View>
                      <View className="min-w-0 flex-1">
                        <Text className="font-display text-sm font-bold text-white" numberOfLines={1}>{event.title}</Text>
                        <View className="flex flex-row items-center gap-3 mt-0.5">
                          <View className="flex flex-row items-center gap-1">
                            <Calendar size={9} color="rgba(255,255,255,0.4)" />
                            <Text className="text-white/40 text-[11px]">
                              {new Date(event.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                            </Text>
                          </View>
                          <View className="flex flex-row items-center gap-1">
                            <Clock size={9} color="rgba(255,255,255,0.4)" />
                            <Text className="text-white/40 text-[11px]">
                              {event.time}
                            </Text>
                          </View>
                        </View>
                      </View>
                    </View>
                    <Pressable
                      onPress={() => deleteEvent(event.id)}
                      className="h-7 w-7 flex flex-row items-center justify-center rounded-full bg-onyx-3"
                    >
                      <Trash2 size={12} color="rgba(255,255,255,0.4)" />
                    </Pressable>
                  </View>

                  <Text className="text-white/50 text-xs leading-relaxed mb-3">{event.description}</Text>

                  {/* Target batches */}
                  <View className="flex flex-row flex-wrap items-center gap-1.5 mb-3">
                    {batches.map((b) => (
                      <Text
                        key={b.id}
                        className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                        style={{ backgroundColor: `${b.color}1a`, color: b.color }}
                      >
                        {b.sport_type}
                      </Text>
                    ))}
                    {extraStudents > 0 && (
                      <Text className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cyan/10 text-cyan">
                        +{extraStudents} individual
                      </Text>
                    )}
                    <View className="flex flex-row items-center gap-0.5 ml-1">
                      <Users size={9} color="rgba(255,255,255,0.3)" />
                      <Text className="text-[10px] text-white/30">{targetStudents.length} students</Text>
                    </View>
                  </View>

                  {/* Send notification action */}
                  <View className="flex flex-row items-center justify-between pt-3 border-t border-white/5">
                    <View className="flex flex-row items-center gap-1.5">
                      {sent > 0 ? (
                        <>
                          <Check size={12} color="#ccff00" />
                          <Text className="text-lime text-[11px] font-medium">{sent} notified</Text>
                        </>
                      ) : (
                        <Text className="text-white/30 text-[11px]">No notifications sent</Text>
                      )}
                    </View>
                    <Pressable
                      onPress={() => {
                        sendEventNotifications(event.id);
                        setNotifEventId(event.id);
                        setTimeout(() => setNotifEventId(null), 2000);
                      }}
                      className="flex flex-row items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan/10 border border-cyan/30"
                    >
                      <Send size={12} color="#00e5ff" />
                      <Text className="text-cyan text-[11px] font-semibold">
                        {notifEventId === event.id ? 'Sent!' : 'Send Push'}
                      </Text>
                    </Pressable>
                  </View>
                </Animated.View>
              );
            })}
      </View>

      <CreateEventSheet
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        batches={getTutorBatches(db, currentTutorId)}
        students={getTutorStudents(db, currentTutorId).filter((s) => s.status === 'active')}
        onCreate={async (title, date, time, description, targetBatchIds, targetStudentIds) => {
          await createEvent(title, date, time, description, targetBatchIds, targetStudentIds);
          await scheduleEventReminder({ title, date, time });
          setCreateOpen(false);
        }}
      />
    </View>
  );
}

function CreateEventSheet({
  open,
  onClose,
  batches,
  students,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  batches: ReturnType<typeof getTutorBatches>;
  students: ReturnType<typeof getTutorStudents>;
  onCreate: (
    title: string,
    date: string,
    time: string,
    description: string,
    targetBatchIds: string[],
    targetStudentIds: string[]
  ) => void;
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [studentPickerOpen, setStudentPickerOpen] = useState(false);
  const [error, setError] = useState('');

  const toggleBatch = (id: string) => {
    setSelectedBatches((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const toggleStudent = (id: string) => {
    setSelectedStudents((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (!isNonEmpty(title)) return setError('Enter an event title.');
    if (!isValidDateString(date)) return setError('Enter a valid date as YYYY-MM-DD.');
    if (!isValidTimeString(time)) return setError('Enter a valid time as HH:MM (24-hour).');
    if (selectedBatches.length === 0 && selectedStudents.length === 0) {
      return setError('Select at least one target batch or student.');
    }

    setError('');
    onCreate(title.trim(), date, time, description.trim(), selectedBatches, selectedStudents);
    setTitle('');
    setDate('');
    setTime('');
    setDescription('');
    setSelectedBatches([]);
    setSelectedStudents([]);
    setStudentPickerOpen(false);
  };

  return (
    <Sheet open={open} onClose={onClose} title="Create New Event">
      <View className="flex flex-col gap-4">
        <View>
          <Text className="text-white/60 text-xs font-medium mb-1.5">Event Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Inter-Batch Championship"
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
          />
        </View>
        <View className="flex flex-row gap-3">
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-1.5">Date</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-1.5">Time</Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="e.g. 18:30"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            />
          </View>
        </View>
        <View>
          <Text className="text-white/60 text-xs font-medium mb-1.5">Description</Text>
          <TextInput
            multiline={true}
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
            placeholder="Event details..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white"
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
        </View>
        <View>
          <Text className="text-white/60 text-xs font-medium mb-1.5">Target Batches</Text>
          <View className="flex flex-row flex-wrap gap-2">
            {batches.map((b) => {
              const selected = selectedBatches.includes(b.id);
              return (
                <Pressable
                  key={b.id}
                  onPress={() => toggleBatch(b.id)}
                  className="px-3 py-1.5 rounded-full"
                  style={{
                    backgroundColor: selected ? `${b.color}22` : '#222',
                    borderWidth: 1,
                    borderColor: selected ? `${b.color}44` : '#2a2a2a',
                  }}
                >
                  <Text style={{ color: selected ? b.color : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
                    {b.sport_type} · {b.title}
                  </Text>
                </Pressable>
              );
            })}
            {batches.length === 0 && (
              <Text className="text-white/30 text-xs">Create a batch first.</Text>
            )}
          </View>
        </View>

        <Pressable
          onPress={() => setStudentPickerOpen((v) => !v)}
          className="flex flex-row items-center justify-between rounded-xl bg-onyx-3 border border-white/10 p-3"
        >
          <Text className="text-white/70 text-xs font-medium">
            Also target specific students {selectedStudents.length > 0 ? `(${selectedStudents.length})` : ''}
          </Text>
          <ChevronDown
            size={16}
            color="rgba(255,255,255,0.4)"
            style={{ transform: [{ rotate: studentPickerOpen ? '180deg' : '0deg' }] }}
          />
        </Pressable>

        {studentPickerOpen && (
          <View className="rounded-xl bg-onyx-3 border border-white/10 p-2 max-h-56">
            <ScrollView showsVerticalScrollIndicator={false} nestedScrollEnabled>
              <View className="flex flex-col gap-1">
                {students.map((s) => {
                  const selected = selectedStudents.includes(s.id);
                  return (
                    <Pressable
                      key={s.id}
                      onPress={() => toggleStudent(s.id)}
                      className="flex flex-row items-center gap-2.5 rounded-lg p-2"
                      style={{ backgroundColor: selected ? 'rgba(204,255,0,0.08)' : 'transparent' }}
                    >
                      <Avatar name={s.name} color={s.avatar_color} size={28} />
                      <Text className="text-white text-xs flex-1" numberOfLines={1}>{s.name}</Text>
                      <View
                        className="h-5 w-5 rounded items-center justify-center"
                        style={{ backgroundColor: selected ? '#ccff00' : '#2a2a2a' }}
                      >
                        {selected && <Check size={12} color="#121212" strokeWidth={3} />}
                      </View>
                    </Pressable>
                  );
                })}
                {students.length === 0 && (
                  <Text className="text-white/30 text-xs p-2">No students yet.</Text>
                )}
              </View>
            </ScrollView>
          </View>
        )}

        {!!error && (
          <View className="rounded-xl bg-crimson/10 border border-crimson/30 px-4 py-3">
            <Text className="text-crimson text-xs font-medium">{error}</Text>
          </View>
        )}
        <Pressable
          onPress={handleSubmit}
          className="w-full bg-lime py-3 rounded-xl"
        >
          <Text className="text-onyx font-semibold text-center text-sm">Create Event</Text>
        </Pressable>
      </View>
    </Sheet>
  );
}
