import React, { useState } from 'react';
import { ArrowLeft, CheckCircle2, FileSignature, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge, BottomSheet, Button, Card, Input } from '@/components/ui/primitives';
import { useApp } from '@/context/AppContext';
import type { DocumentRecord } from '@/types';

export const DocumentsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, documents, signDocument, showToast } = useApp();
  const [activeDoc, setActiveDoc] = useState<DocumentRecord | null>(null);
  const [sigName, setSigName] = useState(user.name);
  const [agreed, setAgreed] = useState(false);

  const handleSign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc) return;
    if (!sigName.trim() || !agreed) {
      showToast('Please enter your full name and check the agreement box', 'error');
      return;
    }
    signDocument(activeDoc.id, sigName.trim());
    setActiveDoc(null);
    setAgreed(false);
  };

  return (
    <div className="space-y-3.5 px-3.5 py-3 animate-fade-in">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="h-8 w-8 rounded-full bg-white border border-slate-200 flex items-center justify-center cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <div>
          <h1 className="text-base font-extrabold text-slate-900">Documents & Consent</h1>
          <p className="text-[11px] text-slate-500">Waivers, medical, media & financial forms</p>
        </div>
      </div>

      <div className="space-y-2.5">
        {documents.map((doc) => (
          <Card key={doc.id} className="p-3.5 space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <div className="h-9 w-9 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
                  <FileText className="h-4.5 w-4.5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <Badge variant="slate">{doc.category}</Badge>
                    {doc.isSampleForm && <Badge variant="blue">Sample Form</Badge>}
                  </div>
                  <p className="text-xs font-extrabold text-slate-900 mt-1">{doc.title}</p>
                  <p className="text-[11px] text-slate-500">{doc.gymnastName}</p>
                </div>
              </div>
              <Badge variant={doc.status === 'Signed' ? 'green' : 'amber'}>{doc.status}</Badge>
            </div>

            <p className="text-xs text-slate-600">{doc.summary}</p>

            {doc.status === 'Signed' ? (
              <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="h-3.5 w-3.5" /> Signed by {doc.signedBy} on {doc.signedAt}
              </p>
            ) : (
              <Button
                size="sm"
                className="w-full"
                onClick={() => {
                  setSigName(user.name);
                  setAgreed(false);
                  setActiveDoc(doc);
                }}
              >
                <FileSignature className="h-3.5 w-3.5" /> Review & E-Sign
              </Button>
            )}
          </Card>
        ))}
      </div>

      <BottomSheet
        open={!!activeDoc}
        onClose={() => setActiveDoc(null)}
        title={activeDoc?.title || ''}
        subtitle="Sample Digital Consent Form"
      >
        {activeDoc && (
          <form onSubmit={handleSign} className="space-y-3.5">
            <div className="rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-700 leading-relaxed space-y-2">
              <p className="font-bold text-slate-900">Summary ({activeDoc.gymnastName})</p>
              <p>{activeDoc.summary}</p>
              <p className="text-[11px] text-slate-500">
                By typing your full legal name below, you provide a digital demo signature for
                Infinity Gymnastics Club.
              </p>
            </div>

            <Input
              label="Parent / Guardian Digital Signature"
              value={sigName}
              onChange={(e) => setSigName(e.target.value)}
              placeholder="Type your full name"
            />

            <label className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 accent-[#059669]"
              />
              <span>I have read and agree to the terms of this sample form.</span>
            </label>

            <Button type="submit" size="lg" className="w-full">
              <CheckCircle2 className="h-4 w-4" /> Submit E-Signature
            </Button>
          </form>
        )}
      </BottomSheet>
    </div>
  );
};
