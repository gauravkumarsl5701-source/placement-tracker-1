import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';
import { MessageCircle, X, Send, RotateCcw, Bot } from 'lucide-react';

const FLOWS = {
  application: [
    {
      key: 'company_name',
      question: 'Which company did you apply to?',
      placeholder: 'e.g. Microsoft, Atlassian, TCS...'
    },
    {
      key: 'role',
      question: 'What role is this application for?',
      options: ['Software Development Engineer', 'SDE Intern', 'Full Stack Developer', 'Backend Engineer', 'Data Analyst'],
      placeholder: 'Or type a custom role...'
    },
    {
      key: 'application_type',
      question: 'How did you apply (application type)?',
      options: ['On-Campus', 'Off-Campus', 'Referral'],
      fixedOnly: true
    },
    {
      key: 'tier',
      question: 'Which company tier is it?',
      options: ['Tier 1 - Dream', 'Super Dream', 'Core', 'Mass'],
      fixedOnly: true
    },
    {
      key: 'status',
      question: 'What is the current stage / scenario?',
      options: ['Applied', 'OA Scheduled', 'Technical Round', 'HR Round', 'Offered', 'Rejected'],
      fixedOnly: true
    },
    {
      key: 'stipend_ctc',
      question: 'What is the expected CTC or stipend?',
      options: ['Skip', '10 - 15 LPA', '15 - 25 LPA', '25 - 40 LPA', '40+ LPA'],
      placeholder: 'Or type CTC / stipend...'
    },
    {
      key: 'notes',
      question: 'Any scenario details or notes? (e.g. OA date, referral name, topics)',
      options: ['Skip'],
      placeholder: 'Type notes or click Skip...'
    }
  ],
  mock: [
    {
      key: 'interview_type',
      question: 'What type of mock interview was it?',
      options: ['Technical DSA', 'System Design', 'Core CS', 'HR / Behavioral'],
      fixedOnly: true
    },
    {
      key: 'interviewer_name',
      question: 'Who took the mock interview?',
      options: ['Peer / Friend', 'Senior Alumni', 'Mentor', 'Self Practice'],
      placeholder: 'Or type interviewer name...'
    },
    {
      key: 'duration_minutes',
      question: 'How long was the session?',
      options: ['30 mins', '45 mins', '60 mins', '90 mins'],
      fixedOnly: true
    },
    {
      key: 'rating_out_of_10',
      question: 'How would you rate the performance (out of 10)?',
      options: ['6', '7', '7.5', '8', '8.5', '9'],
      fixedOnly: true
    },
    {
      key: 'strengths',
      question: 'What went well (strengths)?',
      options: ['Good problem solving', 'Clear communication', 'Clean code', 'Skip'],
      placeholder: 'Type strengths or click an option...'
    },
    {
      key: 'weaknesses',
      question: 'What needs improvement (weaknesses)?',
      options: ['Edge cases', 'Time management', 'DP / Graphs', 'System design depth', 'Skip'],
      placeholder: 'Type weaknesses or click an option...'
    }
  ],
  feedback: [
    {
      key: 'company_name',
      question: 'Which company was this interview round with?',
      placeholder: 'e.g. Amazon, Oracle, Flipkart...'
    },
    {
      key: 'round_name',
      question: 'Which round was it?',
      options: ['Round 1 - Coding & DSA', 'Round 2 - Technical / System Design', 'Round 3 - Hiring Manager', 'HR Round'],
      placeholder: 'Or type round name...'
    },
    {
      key: 'verdict',
      question: 'What was the verdict / scenario?',
      options: ['Passed', 'Pending', 'Waitlisted', 'Rejected'],
      fixedOnly: true
    },
    {
      key: 'technical_score',
      question: 'Rate your technical performance (out of 10):',
      options: ['6', '7', '8', '8.5', '9', '10'],
      fixedOnly: true
    },
    {
      key: 'communication_score',
      question: 'Rate your communication clarity (out of 10):',
      options: ['7', '8', '8.5', '9', '10'],
      fixedOnly: true
    },
    {
      key: 'questions_faced',
      question: 'What questions were asked or key takeaways?',
      options: ['Skip'],
      placeholder: 'Type questions faced or click Skip...'
    }
  ]
};

export default function PrepChatbot({ mode = 'application', isOpen: controlledOpen, onToggle, onSuccess }) {
  const { showToast } = useToast();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = (val) => {
    if (onToggle) onToggle(val);
    else setInternalOpen(val);
  };

  const [flowType, setFlowType] = useState(mode === 'application' ? 'application' : null);
  const [stepIdx, setStepIdx] = useState(0);
  const [formData, setFormData] = useState({});
  const [messages, setMessages] = useState([]);
  const [inputVal, setInputVal] = useState('');
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const bottomRef = useRef(null);

  const initChat = () => {
    setDone(false);
    setSaving(false);
    setFormData({});
    setStepIdx(0);
    setInputVal('');

    if (mode === 'application') {
      setFlowType('application');
      setMessages([
        { sender: 'bot', text: 'Hi! I can help you log a placement application step by step.' },
        { sender: 'bot', text: FLOWS.application[0].question }
      ]);
    } else {
      setFlowType(null);
      setMessages([
        { sender: 'bot', text: 'Hi! What would you like to log today?' }
      ]);
    }
  };

  useEffect(() => {
    initChat();
  }, [mode]);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const currentFlow = flowType ? FLOWS[flowType] : null;
  const currentStep = !done && currentFlow ? currentFlow[stepIdx] : null;

  const saveEntry = async (finalFlow, data) => {
    setSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      if (finalFlow === 'application') {
        await api.addApplication({
          company_name: data.company_name,
          role: data.role,
          application_type: data.application_type,
          tier: data.tier,
          status: data.status,
          stipend_ctc: data.stipend_ctc === 'Skip' ? 'TBD' : data.stipend_ctc,
          notes: data.notes === 'Skip' ? '' : data.notes,
          applied_date: today,
          location: 'Bangalore / Hyderabad',
          eligibility_criteria: 'Min 7.5 CGPA, 0 backlogs'
        });
        showToast(`Saved application for ${data.company_name}!`, 'success');
        setMessages((prev) => [
          ...prev,
          { sender: 'bot', text: `Saved! ${data.company_name} (${data.role}) — ${data.status} has been added to your Applications.` }
        ]);
      } else if (finalFlow === 'mock') {
        const mins = parseInt(data.duration_minutes, 10) || 45;
        await api.addMock({
          interview_type: data.interview_type,
          interviewer_name: data.interviewer_name,
          duration_minutes: mins,
          rating_out_of_10: parseFloat(data.rating_out_of_10) || 7.5,
          strengths: data.strengths === 'Skip' ? '' : data.strengths,
          weaknesses: data.weaknesses === 'Skip' ? '' : data.weaknesses,
          date: today
        });
        showToast('Mock interview logged!', 'success');
        setMessages((prev) => [
          ...prev,
          { sender: 'bot', text: `Saved! Your ${data.interview_type} mock (${data.rating_out_of_10}/10) is logged.` }
        ]);
      } else if (finalFlow === 'feedback') {
        await api.addInterviewFeedback({
          company_name: data.company_name,
          round_name: data.round_name,
          verdict: data.verdict,
          technical_score: parseFloat(data.technical_score) || 8,
          communication_score: parseFloat(data.communication_score) || 8,
          questions_faced: data.questions_faced === 'Skip' ? '' : data.questions_faced,
          interview_date: today
        });
        showToast(`Saved feedback for ${data.company_name}!`, 'success');
        setMessages((prev) => [
          ...prev,
          { sender: 'bot', text: `Saved! ${data.company_name} (${data.round_name}) — ${data.verdict} is logged.` }
        ]);
      }
      setDone(true);
      onSuccess?.();
    } catch (err) {
      showToast(err.message || 'Failed to save', 'error');
      setMessages((prev) => [...prev, { sender: 'bot', text: `Error saving: ${err.message}` }]);
    } finally {
      setSaving(false);
    }
  };

  const handleAnswer = (answer) => {
    const trimmed = answer.trim();
    if (!trimmed || saving) return;

    // Initial branch selection for Interview mode
    if (!flowType) {
      const chosen = trimmed.toLowerCase().includes('mock') ? 'mock' : 'feedback';
      setFlowType(chosen);
      setStepIdx(0);
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: trimmed },
        { sender: 'bot', text: FLOWS[chosen][0].question }
      ]);
      setInputVal('');
      return;
    }

    if (!currentStep) return;

    const updatedData = { ...formData, [currentStep.key]: trimmed };
    setFormData(updatedData);
    setInputVal('');

    const nextIdx = stepIdx + 1;
    if (nextIdx < currentFlow.length) {
      setStepIdx(nextIdx);
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: trimmed },
        { sender: 'bot', text: currentFlow[nextIdx].question }
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        { sender: 'user', text: trimmed },
        { sender: 'bot', text: 'Saving your entry...' }
      ]);
      saveEntry(flowType, updatedData);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (currentStep?.fixedOnly) return;
    handleAnswer(inputVal);
  };

  // Determine quick-reply options to display
  const activeOptions = !flowType
    ? ['Mock Interview', 'Company Drive Feedback']
    : currentStep?.options || [];

  return createPortal(
    <>
      {/* Floating Chat Button when closed */}
      {!isOpen && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-lg hover:bg-blue-700 transition-all"
        >
          <MessageCircle className="w-4 h-4" />
          <span>Quick Add Chat</span>
        </button>
      )}

      {/* Chat Drawer */}
      {isOpen && (
        <div className="fixed bottom-5 right-5 z-50 w-[360px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-2.5rem)] bg-white border border-slate-200 rounded-2xl shadow-xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {mode === 'application' ? 'Application Assistant' : 'Interview Assistant'}
                </div>
                <div className="text-[10px] text-slate-500">Tap an option or type your answer</div>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={initChat}
                title="Restart"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                title="Close"
                className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-200/70"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="p-3.5 space-y-2.5 h-80 overflow-y-auto bg-white">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-xs leading-relaxed ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-100 text-slate-800 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
              </div>
            ))}

            {/* Quick Reply Pills */}
            {!done && !saving && activeOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {activeOptions.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleAnswer(opt)}
                    className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors"
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {/* Done Actions */}
            {done && (
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={initChat}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 text-white hover:bg-blue-700"
                >
                  Log Another
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200"
                >
                  Close
                </button>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Input Bar */}
          <form onSubmit={handleSubmit} className="p-2.5 border-t border-slate-200 bg-slate-50 flex gap-2">
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={done || saving || !flowType || currentStep?.fixedOnly}
              placeholder={
                done
                  ? 'Session complete'
                  : !flowType || currentStep?.fixedOnly
                  ? 'Select an option above...'
                  : currentStep?.placeholder || 'Type your answer...'
              }
              className="form-input text-xs py-1.5"
            />
            <button
              type="submit"
              disabled={done || saving || !flowType || currentStep?.fixedOnly || !inputVal.trim()}
              className="btn btn-primary px-3 py-1.5 text-xs disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>,
    document.body
  );
}
