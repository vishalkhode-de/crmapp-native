import Animated, { FadeIn, FadeOut, SlideInDown, SlideOutDown } from 'react-native-reanimated';
import { View, Text, TextInput, ScrollView } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { Trophy, Plus, Calendar, Clock, Bell, Send, Trash2, Check, Users } from 'lucide-react-native';
import { useStore } from '@/data/store';
import { getCoachBatches, getCoachEvents, getCoachStudents } from '@/data/mockDB';
import { Pressable } from '@/components/ui/Pressable';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sheet } from '@/components/ui/Sheet';

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};
const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const } },
};

export function EventsScreen() {
  const { db, currentCoachId, createEvent, deleteEvent, sendEventNotifications } = useStore();
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [notifEventId, setNotifEventId] = useState<string | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(t);
  }, []);

  const events = useMemo(
    () => getCoachEvents(db, currentCoachId).sort((a, b) => a.date.localeCompare(b.date)),
    [db.events, currentCoachId]
  );

  const notifCount = (eventId: string) =>
    db.notifications.filter((n) => n.event_id === eventId).length;

  return (
    <ScrollView className="flex-1 bg-onyx px-5 pt-14 pb-32" showsVerticalScrollIndicator={false}>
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
      <Animated.View entering={SlideInDown.duration(500)} className="rounded-2xl bg-onyx-2 border border-white/10 p-4 mb-4">
        <View className="flex flex-row items-center gap-2 mb-1">
          <Bell size={14} color="#00e5ff" />
          <Text className="text-white/80 text-sm font-semibold">Notification Log</Text>
        </View>
        <Text className="text-white/40 text-xs">
          {db.notifications.filter((n) => n.coach_id === currentCoachId).length} push notifications sent
        </Text>
      </Animated.View>

      {/* Event cards */}
      <View className="flex flex-col gap-3 pb-24">
        {loading
          ? Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-32 w-full" />)
          : events.length === 0
            ? (
              <View className="flex flex-col items-center justify-center py-16">
                <Trophy size={32} color="rgba(255,255,255,0.3)" className="mb-2" />
                <Text className="text-sm text-white/30">No events scheduled yet</Text>
              </View>
            )
            : events.map((event) => {
              const batches = db.batches.filter((b) => event.target_batch_ids.includes(b.id));
              const targetStudentCount = getCoachStudents(db, currentCoachId).filter((s) =>
                event.target_batch_ids.includes(s.batch_id)
              ).length;
              const sent = notifCount(event.id);

              return (
                <Animated.View
                  key={event.id}
                  entering={SlideInDown.duration(500)}
                  className="rounded-2xl bg-onyx-2 border border-white/10 p-4"
                >
                  <View className="flex flex-row items-start justify-between mb-3">
                    <View className="flex flex-row items-center gap-2">
                      <View className="h-9 w-9 rounded-xl bg-lime/10 flex flex-row items-center justify-center">
                        <Trophy size={16} color="#ccff00" />
                      </View>
                      <View>
                        <Text className="font-display text-sm font-bold text-white">{event.title}</Text>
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
                    <View className="flex flex-row items-center gap-0.5 ml-1">
                      <Users size={9} color="rgba(255,255,255,0.3)" />
                      <Text className="text-[10px] text-white/30">{targetStudentCount} students</Text>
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
        batches={getCoachBatches(db, currentCoachId)}
        onCreate={(title, date, time, description, targetBatchIds) => {
          createEvent(title, date, time, description, targetBatchIds);
          setCreateOpen(false);
        }}
      />
    </ScrollView>
  );
}

function CreateEventSheet({
  open,
  onClose,
  batches,
  onCreate,
}: {
  open: boolean;
  onClose: () => void;
  batches: ReturnType<typeof getCoachBatches>;
  onCreate: (title: string, date: string, time: string, description: string, targetBatchIds: string[]) => void;
}) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [description, setDescription] = useState('');
  const [selectedBatches, setSelectedBatches] = useState<string[]>([]);

  const toggleBatch = (id: string) => {
    setSelectedBatches((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id]
    );
  };

  const handleSubmit = () => {
    if (title && date && time && selectedBatches.length > 0) {
      onCreate(title, date, time, description, selectedBatches);
      setTitle('');
      setDate('');
      setTime('');
      setDescription('');
      setSelectedBatches([]);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title="Create New Event">
      <View className="flex flex-col gap-4">
        <View>
          <Text className="text-white/60 text-xs font-medium mb-1.5 block">Event Title</Text>
          <TextInput
            value={title}
            onChangeText={setTitle}
            placeholder="e.g. Inter-Batch Championship"
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
          />
        </View>
        <View className="flex flex-row gap-3">
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-1.5 block">Date</Text>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
            />
          </View>
          <View className="flex-1">
            <Text className="text-white/60 text-xs font-medium mb-1.5 block">Time</Text>
            <TextInput
              value={time}
              onChangeText={setTime}
              placeholder="e.g. 18:30"
              placeholderTextColor="rgba(255,255,255,0.3)"
              className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
            />
          </View>
        </View>
        <View>
          <Text className="text-white/60 text-xs font-medium mb-1.5 block">Description</Text>
          <TextInput
            multiline={true}
            numberOfLines={3}
            value={description}
            onChangeText={setDescription}
            placeholder="Event details..."
            placeholderTextColor="rgba(255,255,255,0.3)"
            className="w-full bg-onyx-3 border border-white/10 rounded-xl p-3 text-sm text-white focus:outline-none"
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
        </View>
        <View>
          <Text className="text-white/60 text-xs font-medium mb-1.5 block">Target Batches</Text>
          <View className="flex flex-row flex-wrap gap-2">
            {batches.map((b) => {
              const selected = selectedBatches.includes(b.id);
              return (
                <Pressable
                  key={b.id}
                  onPress={() => toggleBatch(b.id)}
                  className="px-3 py-1.5 rounded-full border"
                  style={{
                    backgroundColor: selected ? `${b.color}22` : '#222',
                    borderColor: selected ? `${b.color}44` : '#2a2a2a',
                  }}
                >
                  <Text style={{ color: selected ? b.color : '#6a6a6a', fontSize: 12, fontWeight: '500' }}>
                    {b.sport_type} · {b.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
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
