"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { X, Bot, Send, User } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { AiOcrService } from "@/lib/api";
import { useLanguage } from "@/lib/i18n/language-context";
import { interpolate } from "@/lib/i18n/formatters";

interface AIAssistantModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

interface ChatMessage {
  id: string;
  sender: "user" | "assistant";
  text: string;
  time: string;
}

export function AIAssistantModal({ isOpen, onClose }: AIAssistantModalProps) {
  const { isDemo, userName, userId } = useAuth();
  const { dict, language } = useLanguage();
  const messagesDictionary = dict.patient.messages;
  const initialGreeting = isDemo
    ? interpolate(
        messagesDictionary["Hello {name}! I am your PulseID AI Health Assistant. I have indexed your verified medical records, including your latest Fasting Blood Glucose (94 mg/dL), Lisinopril 10mg prescription, and allergy history (Penicillin). How can I assist your health journey today?"],
        { name: "Sara" },
      )
    : interpolate(
        messagesDictionary["Hello {name}! Live AI clinical synthesis is not connected to a backend LLM service yet, so I cannot inspect your live backend records or generate clinical advice."],
        { name: userName || messagesDictionary.there },
      );
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      sender: "assistant",
      text: initialGreeting,
      time: messagesDictionary["Just now"],
    },
  ]);

  const resetKey = `${isDemo}:${userId ?? ""}:${userName ?? ""}`;
  const [prevResetKey, setPrevResetKey] = useState(resetKey);
  if (prevResetKey !== resetKey) {
    setPrevResetKey(resetKey);
    setMessages([
      {
        id: "msg-1",
        sender: "assistant",
        text: isDemo
          ? interpolate(
              messagesDictionary["Hello {name}! I am your PulseID AI Health Assistant. I have indexed your verified medical records, including your latest Fasting Blood Glucose (94 mg/dL), Lisinopril 10mg prescription, and allergy history (Penicillin). How can I assist your health journey today?"],
              { name: "Sara" },
            )
          : interpolate(
              messagesDictionary["Hello {name}! Live AI clinical synthesis is not connected to a backend LLM service yet, so I cannot inspect your live backend records or generate clinical advice."],
              { name: userName || messagesDictionary.there },
            ),
        time: messagesDictionary["Just now"],
      },
    ]);
  }

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const counterRef = useRef(2);

  if (!isOpen) return null;

  const quickPrompts = isDemo
    ? [
        messagesDictionary["Are there any drug interactions between my medications?"],
        messagesDictionary["Explain my latest Fasting Glucose reading"],
        messagesDictionary["What precautions should I take with my Penicillin allergy?"],
      ]
    : [];

  const handleSend = (textToSend?: string) => {
    const q = textToSend || input;
    if (!q.trim()) return;

    counterRef.current += 1;
    const userMsgId = `user-${counterRef.current}`;
    const userMsg: ChatMessage = {
      id: userMsgId,
      sender: "user",
      text: q,
      time: messagesDictionary["Just now"],
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    if (!isDemo) {
      void AiOcrService.chat({
        message: q,
        patientId: userId || undefined,
      }).then((res) => {
        counterRef.current += 1;
        setMessages((prev) => [
          ...prev,
          {
            id: `ai-${counterRef.current}`,
            sender: "assistant",
            text:
              res.success && res.data?.reply
                ? res.data.reply
                : res.error ||
                  messagesDictionary["AI clinical synthesis is disabled in live backend mode until an authenticated backend AI endpoint is available."],
            time: messagesDictionary["Just now"],
          },
        ]);
        setIsTyping(false);
      });
      return;
    }

    setTimeout(() => {
      let reply = isDemo
        ? messagesDictionary["Based on your clinical records, your health telemetry is well-controlled."]
        : messagesDictionary["AI clinical synthesis is disabled in live backend mode until an authenticated backend AI endpoint is available."];
      if (isDemo) {
        if (
          q === quickPrompts[0] ||
          q.toLowerCase().includes("interaction") ||
          q.toLowerCase().includes("medication") ||
          q.includes("تفاعلات") ||
          q.includes("أدويتي")
        ) {
          reply = messagesDictionary["Zero contraindications detected! Lisinopril (ACE inhibitor) and Ventolin Inhaler (albuterol) have no significant pharmacokinetic conflict. Continue taking Lisinopril in the morning as prescribed."];
        } else if (
          q === quickPrompts[1] ||
          q.toLowerCase().includes("glucose") ||
          q.toLowerCase().includes("fasting") ||
          q.includes("سكر الدم")
        ) {
          reply = messagesDictionary["Your Fasting Blood Glucose of 94 mg/dL recorded on Aug 14 at Al Borg Diagnostics is within the optimal reference interval (70–99 mg/dL). No pre-diabetic elevation noted."];
        } else if (
          q === quickPrompts[2] ||
          q.toLowerCase().includes("allergy") ||
          q.toLowerCase().includes("penicillin") ||
          q.includes("حساسيتي") ||
          q.includes("البنسلين")
        ) {
          reply = messagesDictionary["You have a documented Moderate allergy to Penicillin. Always alert physicians prior to receiving beta-lactam antibiotics (e.g. Amoxicillin, Ampicillin). Cephalosporins should also be evaluated with caution."];
        } else {
          reply = messagesDictionary["I have cross-checked your question with your PulseID EHR passport (PID-8924-EGY). Your vitals, prescriptions, and lab panels remain safely coordinated with your primary care team."];
        }
      }

      counterRef.current += 1;
      const botMsgId = `bot-${counterRef.current}`;
      setMessages((prev) => [
        ...prev,
        {
          id: botMsgId,
          sender: "assistant",
          text: reply,
          time: messagesDictionary["Just now"],
        },
      ]);
      setIsTyping(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/75 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full sm:max-w-2xl bg-white dark:bg-[#3f4042] rounded-t-[28px] sm:rounded-[24px] h-[85vh] sm:h-[620px] max-h-[90vh] shadow-2xl border border-slate-100 dark:border-[#292b2f] flex flex-col animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 overflow-hidden">
        {/* Mobile Drag Indicator */}
        <div className="sm:hidden w-12 h-1.5 bg-slate-300 dark:bg-[#4b5563] rounded-full mx-auto mt-2 mb-1 shrink-0" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-[#292b2f] flex items-center justify-between bg-[#F8FAFC] dark:bg-[#2b2b2b]">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-sky-50 dark:bg-[#078bde]/15 border border-sky-100 dark:border-[#078bde]/30 flex items-center justify-center text-[#078BDE] dark:text-[#34d8e1] shadow-xs shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-[#01091E] dark:text-[#fbfeff] font-heading">
                  {messagesDictionary["AI Health Assistant"]}
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/60 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                  {messagesDictionary["Verified EHR Sync"]}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-[#bacfd7] font-sans">
                {messagesDictionary["Clinical guidance grounded strictly in your personal health passport."]}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/patient/ai"
              onClick={onClose}
              className="rounded-lg bg-[#0284c7] hover:bg-[#0369a1] px-2.5 py-1 text-[11px] font-bold text-white transition-colors"
            >
              Full AI &amp; OCR
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 dark:text-[#8b8b8b] hover:text-slate-600 dark:hover:text-[#fbfeff] p-1 rounded-lg transition-colors cursor-pointer"
              aria-label={messagesDictionary.Close}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Message Thread */}
        <div className="px-6 pt-3">
          <div
            role="note"
            className="rounded-lg border border-slate-200 dark:border-[#292b2f] bg-slate-50 dark:bg-[#2b2b2b] px-3 py-2 text-[11px] text-slate-600 dark:text-[#bacfd7]"
          >
            {language === "ar"
              ? "تنبيه سريري: المعلومات المعروضة مساعدة تعليمية ولا تغني عن استشارة الطبيب أو الصيدلي."
              : "Clinical Disclaimer: Informational support only — does not diagnose or replace your physician or pharmacist."}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col gap-4 text-start">
          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-3 max-w-[85%] ${
                m.sender === "user" ? "ms-auto flex-row-reverse" : "me-auto"
              }`}
            >
              <div
                className={`size-8 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                  m.sender === "user"
                    ? "bg-[#078BDE] text-white"
                    : "bg-sky-50 dark:bg-[#078bde]/15 border border-sky-200 dark:border-[#078bde]/30 text-[#00609B] dark:text-[#7cc1f3]"
                }`}
              >
                {m.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              <div
                className={`p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  m.sender === "user"
                    ? "bg-[#078BDE] text-white rounded-tr-none shadow-sm"
                    : "bg-[#F8FAFC] dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] text-slate-800 dark:text-[#eaedf6] rounded-tl-none shadow-xs"
                }`}
              >
                <p>{m.text}</p>
                <span
                  className={`block text-[10px] mt-1 ${
                    m.sender === "user" ? "text-sky-100 text-end" : "text-slate-400 dark:text-[#8b8b8b]"
                  }`}
                >
                  {m.time}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-3 mr-auto max-w-[85%] items-center">
              <div className="size-8 rounded-full bg-sky-50 dark:bg-[#078bde]/15 border border-sky-200 dark:border-[#078bde]/30 flex items-center justify-center text-[#00609B] dark:text-[#7cc1f3] text-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-3 bg-[#F8FAFC] dark:bg-[#2b2b2b] border border-slate-200 dark:border-[#292b2f] rounded-2xl rounded-tl-none flex items-center gap-1.5">
                <div className="size-2 rounded-full bg-[#078BDE] animate-bounce" />
                <div className="size-2 rounded-full bg-[#078BDE] animate-bounce delay-100" />
                <div className="size-2 rounded-full bg-[#078BDE] animate-bounce delay-200" />
              </div>
            </div>
          )}
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2 border-t border-slate-100 dark:border-[#292b2f] bg-white dark:bg-[#3f4042] flex gap-2 overflow-x-auto no-scrollbar">
          {quickPrompts.map((p, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSend(p)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-[#2b2b2b] hover:bg-sky-50 dark:hover:bg-[#078bde]/20 hover:text-[#078BDE] dark:hover:text-[#7cc1f3] text-slate-600 dark:text-[#bacfd7] text-[11px] font-medium shrink-0 transition-colors cursor-pointer text-start"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-slate-100 dark:border-[#292b2f] bg-[#F8FAFC] dark:bg-[#2b2b2b] flex gap-2">
          <input
            type="text"
            placeholder={messagesDictionary["Ask a question about your medical history, labs, or prescriptions..."]}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSend();
              }
            }}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-[#292b2f] bg-white dark:bg-[#3f4042] text-slate-800 dark:text-[#fbfeff] placeholder:text-slate-400 dark:placeholder:text-[#8b8b8b] text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#078BDE]/30 focus:border-[#078BDE]"
          />
          <button
            type="button"
            onClick={() => handleSend()}
            disabled={!input.trim()}
            className="px-4 py-2.5 rounded-xl bg-[#078BDE] hover:bg-[#0072C6] text-white disabled:opacity-50 transition-all flex items-center justify-center cursor-pointer shrink-0"
            aria-label={messagesDictionary.Send}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
