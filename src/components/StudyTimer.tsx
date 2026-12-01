import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Topic, StudySession } from '../lib/supabase';
import {
  Play,
  Pause,
  RotateCcw,
  Timer,
  Clock,
  History,
  Save,
  BookOpen,
} from 'lucide-react';

export default function StudyTimer() {
  const { user } = useAuth();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>('');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const intervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (user) {
      loadTopics();
      loadSessions();
    }
  }, [user]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = window.setInterval(() => {
        setElapsedSeconds(prev => prev + 1);
      }, 1000);
    } else if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    return () => {
      if (intervalRef.current !== null) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isRunning]);

  const loadTopics = async () => {
    const { data } = await supabase
      .from('topics')
      .select('*')
      .eq('user_id', user?.id)
      .order('name', { ascending: true });
    if (data) setTopics(data);
  };

  const loadSessions = async () => {
    const { data } = await supabase
      .from('study_sessions')
      .select('*')
      .eq('user_id', user?.id)
      .order('session_date', { ascending: false })
      .limit(10);
    if (data) setSessions(data);
  };

  const formatTime = (totalSeconds: number) => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds]
      .map(part => String(part).padStart(2, '0'))
      .join(':');
  };

  const handleReset = () => {
    setIsRunning(false);
    setElapsedSeconds(0);
    setSavedMessage('');
  };

  const handleSave = async () => {
    const minutes = Math.floor(elapsedSeconds / 60);
    if (minutes < 1) {
      setSavedMessage('Study for at least a minute before saving a session.');
      return;
    }

    setSaving(true);
    const selectedTopic = topics.find(t => t.id === selectedTopicId);

    const { error } = await supabase.from('study_sessions').insert({
      user_id: user?.id,
      topic_id: selectedTopicId || null,
      duration_minutes: minutes,
      session_date: new Date().toISOString().split('T')[0],
      notes: selectedTopic ? `Studied ${selectedTopic.name}` : '',
    });

    if (!error && selectedTopic) {
      const newCompleted = Math.min(
        selectedTopic.total_hours,
        selectedTopic.completed_hours + minutes / 60
      );
      await supabase
        .from('topics')
        .update({
          completed_hours: Math.round(newCompleted * 100) / 100,
          status:
            newCompleted >= selectedTopic.total_hours && selectedTopic.total_hours > 0
              ? 'Completed'
              : selectedTopic.status === 'Not Started'
                ? 'In Progress'
                : selectedTopic.status,
          updated_at: new Date().toISOString(),
        })
        .eq('id', selectedTopic.id);
    }

    setSaving(false);
    if (!error) {
      setSavedMessage(`Saved ${minutes} minute${minutes === 1 ? '' : 's'} of study time!`);
      setIsRunning(false);
      setElapsedSeconds(0);
      loadSessions();
      loadTopics();
    } else {
      setSavedMessage('Something went wrong while saving. Please try again.');
    }
  };

  const totalProgress = elapsedSeconds % 60 / 60;
  const circumference = 2 * Math.PI * 88;
  const strokeDashoffset = circumference * (1 - totalProgress);

  const weekMinutes = sessions
    .filter(s => new Date(s.session_date) >= new Date(Date.now() - 7 * 24 * 60 * 60 * 1000))
    .reduce((sum, s) => sum + s.duration_minutes, 0);

  const getTopicName = (topicId: string | null) => {
    if (!topicId) return 'General study';
    const topic = topics.find(t => t.id === topicId);
    return topic ? topic.name : 'General study';
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Study Timer</h2>
        <p className="text-gray-600 mt-1">
          Time your study sessions and save them to track your progress
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 flex flex-col items-center">
          <div className="relative w-56 h-56 mb-6">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="#e5e7eb"
                strokeWidth="10"
              />
              <circle
                cx="100"
                cy="100"
                r="88"
                fill="none"
                stroke="url(#timer-gradient)"
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-all duration-300"
              />
              <defs>
                <linearGradient id="timer-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#06b6d4" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                className={`text-4xl font-bold text-gray-900 tabular-nums transition-colors ${
                  isRunning ? 'text-blue-600' : ''
                }`}
              >
                {formatTime(elapsedSeconds)}
              </span>
              <span className="text-xs text-gray-500 mt-1 uppercase tracking-wider">
                {isRunning ? 'Studying...' : elapsedSeconds > 0 ? 'Paused' : 'Ready'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium text-white transition-all transform hover:scale-105 active:scale-95 ${
                isRunning
                  ? 'bg-orange-500 hover:bg-orange-600'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-5 h-5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-5 h-5" />
                  {elapsedSeconds > 0 ? 'Resume' : 'Start'}
                </>
              )}
            </button>

            <button
              onClick={handleReset}
              disabled={elapsedSeconds === 0}
              className="flex items-center gap-2 px-4 py-3 rounded-lg font-medium text-gray-700 border border-gray-300 hover:bg-gray-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
          </div>

          <div className="w-full mt-6 pt-6 border-t border-gray-200">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Which topic are you studying?
            </label>
            <select
              value={selectedTopicId}
              onChange={(e) => setSelectedTopicId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">General study</option>
              {topics.map(topic => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleSave}
              disabled={saving || elapsedSeconds < 60}
              className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Session'}
            </button>

            {savedMessage && (
              <p className={`mt-3 text-sm text-center ${
                savedMessage.startsWith('Saved')
                  ? 'text-green-600'
                  : 'text-orange-600'
              }`}>
                {savedMessage}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl p-6 text-white">
            <div className="flex items-center gap-3 mb-3">
              <Clock className="w-6 h-6" />
              <h3 className="text-lg font-semibold">This Week's Focus</h3>
            </div>
            <p className="text-4xl font-bold">{Math.floor(weekMinutes / 60)}h {weekMinutes % 60}m</p>
            <p className="text-blue-100 text-sm mt-1">
              Logged across your last {sessions.length} sessions
            </p>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-4">
              <History className="w-5 h-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Recent Sessions</h3>
            </div>

            {sessions.length === 0 ? (
              <div className="text-center py-8">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-50 rounded-full mb-3">
                  <Timer className="w-6 h-6 text-blue-400" />
                </div>
                <p className="text-sm text-gray-500">No sessions yet</p>
                <p className="text-xs text-gray-400 mt-1">
                  Start the timer and save your first study session
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {sessions.map(session => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                        <BookOpen className="w-4 h-4 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {getTopicName(session.topic_id)}
                        </p>
                        <p className="text-xs text-gray-500">
                          {new Date(session.session_date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-gray-900 shrink-0 ml-3">
                      {session.duration_minutes}m
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
