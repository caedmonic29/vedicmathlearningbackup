"use client";

import React, { useState } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Mail, 
  Heart, 
  Copy, 
  Check, 
  MessageSquare, 
  Sparkles, 
  Send, 
  Coins 
} from "lucide-react";
import { showSuccess, showError } from "../utils/toast";
import { playSuccessSound } from "../utils/sounds";

interface FeedbackSupportProps {
  trigger?: React.ReactNode;
}

export const FeedbackSupport: React.FC<FeedbackSupportProps> = ({ trigger }) => {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  const gcashNumber = "09060061602";
  const developerEmail = "caedmonic29@gmail.com";

  const handleCopyGCash = () => {
    navigator.clipboard.writeText(gcashNumber);
    setCopied(true);
    showSuccess("GCash number copied to clipboard!");
    playSuccessSound();
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      showError("Please fill in both the subject and message.");
      return;
    }

    // Construct mailto link
    const mailtoUrl = `mailto:${developerEmail}?subject=${encodeURIComponent(
      "[Vedic Math Feedback] " + subject
    )}&body=${encodeURIComponent(message)}`;

    // Open user's email client
    window.location.href = mailtoUrl;
    
    showSuccess("Opening your email client to send feedback...");
    setSubject("");
    setMessage("");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button 
            variant="outline" 
            className="rounded-2xl border-indigo-100 hover:bg-indigo-50 text-indigo-600 font-bold gap-2 h-10"
          >
            <MessageSquare className="h-4 w-4" />
            Feedback & Support
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] rounded-3xl overflow-hidden p-0 border-none shadow-2xl">
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white relative">
          <div className="absolute right-4 top-4 text-white/10 text-7xl font-serif pointer-events-none select-none">
            ∑
          </div>
          <DialogTitle className="text-2xl font-black tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-amber-300 animate-pulse" />
            Feedback & Support
          </DialogTitle>
          <DialogDescription className="text-indigo-100 font-medium mt-1">
            Help us improve the platform or support the creator!
          </DialogDescription>
        </div>

        <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          {/* GCash Support Section */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Heart className="h-4 w-4 text-rose-500 fill-rose-500" />
              Support the Creator
            </h3>
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50/50 border border-blue-100 rounded-2xl p-5 relative overflow-hidden">
              <div className="relative z-10 space-y-3">
                <p className="text-xs text-slate-600 font-semibold leading-relaxed">
                  If you love using this app and want to support its continuous development and hosting, any amount sent via GCash is highly appreciated!
                </p>
                
                <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-blue-100 shadow-sm">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-xs tracking-tighter">
                      G)
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">GCash Number</p>
                      <p className="text-sm font-black text-slate-800">{gcashNumber}</p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    onClick={handleCopyGCash}
                    className="rounded-lg h-9 px-3 font-bold text-blue-600 hover:bg-blue-50 gap-1.5"
                  >
                    {copied ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </Button>
                </div>
                <p className="text-[10px] text-center text-slate-400 font-bold">Account Name: Caed Mark M.</p>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-slate-400 text-xs font-bold uppercase tracking-wider">or</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          {/* Email Feedback Section */}
          <form onSubmit={handleSendFeedback} className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Mail className="h-4 w-4 text-indigo-500" />
              Send Feedback
            </h3>
            
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="feedback-subject" className="text-slate-700 font-bold text-xs">Subject</Label>
                <Input 
                  id="feedback-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="e.g., Feature Suggestion, Bug Report, Question"
                  className="rounded-xl h-10 border-slate-200 focus-visible:ring-indigo-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="feedback-message" className="text-slate-700 font-bold text-xs">Your Message</Label>
                <Textarea 
                  id="feedback-message"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you think or report any issues..."
                  className="rounded-xl min-h-[100px] border-slate-200 focus-visible:ring-indigo-500 p-3"
                  required
                />
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-11 font-bold gap-2 shadow-lg shadow-indigo-100"
            >
              <Send className="h-4 w-4" />
              Send via Email Client
            </Button>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};