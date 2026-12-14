import React, { useState } from 'react';
import {
  HelpCircle,
  Copy,
  Check,
  Webhook,
  RefreshCw
} from 'lucide-react';
import { motion } from 'motion/react';
import { storage } from '../lib/storage';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'integrations' | 'support' | 'data'>('integrations');

  // Copy helpers
  const [copiedWebhook, setCopiedWebhook] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [dataResetDone, setDataResetDone] = useState(false);

  const webhookUrl = 'https://api.pagevo.ia/v1/webhook/7f3e82b1-9c4d-4e5b-a6f9-0d21a8c3';

  return (
    <div className="max-w-4xl space-y-6 pb-20">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Configurações
        </h1>
        <p className="text-sm text-zinc-400 mt-1">
          Gerencie conexões, suporte e dados salvos.
        </p>
      </div>

      {/* Apple Segmented Tabs */}
      <div className="flex sm:inline-flex p-1 bg-zinc-900 border border-white/[0.08] rounded-xl overflow-x-auto max-w-full custom-scrollbar">
        {[
          { id: 'integrations', label: 'Integrações', icon: Webhook },
          { id: 'support', label: 'Suporte', icon: HelpCircle },
          { id: 'data', label: 'Dados', icon: RefreshCw },
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-red-600 text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Icon size={14} className="shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Integrations */}
      {activeTab === 'integrations' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="bg-zinc-900 border border-white/[0.08] rounded-2xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-semibold text-white">
              Link de integração
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Use este endereço se quiser conectar seus sites com outras ferramentas externas.
            </p>
          </div>

          <div className="p-4 bg-black/40 border border-white/[0.06] rounded-xl space-y-2">
            <span className="text-xs font-medium text-zinc-400 block">
              Endereço do link
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-zinc-200 truncate flex-1">
                {webhookUrl}
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(webhookUrl);
                  setCopiedWebhook(true);
                  setTimeout(() => setCopiedWebhook(false), 2000);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  copiedWebhook ? 'bg-emerald-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                }`}
              >
                {copiedWebhook ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedWebhook ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tab 3: Support */}
      {activeTab === 'support' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="bg-zinc-900 border border-white/[0.08] rounded-2xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-semibold text-white">
              Atendimento e ajuda
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Ficou com alguma dúvida? Envie um e-mail para nossa equipe.
            </p>
          </div>

          <div className="p-4 bg-black/40 border border-white/[0.06] rounded-xl max-w-md space-y-2">
            <span className="text-xs font-medium text-zinc-400 block">
              E-mail de suporte
            </span>
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-white truncate">
                rodrigosuporteapp@gmail.com
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText('rodrigosuporteapp@gmail.com');
                  setCopiedEmail(true);
                  setTimeout(() => setCopiedEmail(false), 2000);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
                  copiedEmail ? 'bg-emerald-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                }`}
              >
                {copiedEmail ? <Check size={12} /> : <Copy size={12} />}
                <span>{copiedEmail ? 'Copiado' : 'Copiar'}</span>
              </button>
            </div>
            <p className="text-xs text-zinc-500">
              Respondemos em até 2 horas úteis.
            </p>
          </div>
        </motion.div>
      )}

      {/* Tab 4: Data */}
      {activeTab === 'data' && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.15 }}
          className="bg-zinc-900 border border-white/[0.08] rounded-2xl p-6 space-y-5"
        >
          <div>
            <h2 className="text-lg font-semibold text-white">
              Dados salvos
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Limpe os registros salvos no navegador caso queira começar do zero.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-5 bg-black/40 border border-white/[0.06] rounded-xl space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Limpar dados locais
              </h3>
              <p className="text-xs text-zinc-400 leading-relaxed">
                Apaga os sites criados e zera o painel, mantendo você conectado.
              </p>
              <button
                onClick={() => {
                  storage.clearAll();
                  setDataResetDone(true);
                  setTimeout(() => setDataResetDone(false), 2000);
                  window.dispatchEvent(new Event('dashboard-refresh'));
                }}
                className="w-full py-2.5 bg-zinc-800 hover:bg-red-600/20 text-zinc-200 hover:text-red-400 border border-white/[0.06] hover:border-red-500/30 rounded-xl text-xs font-semibold transition-colors"
              >
                {dataResetDone ? 'Dados limpos!' : 'Limpar e reiniciar'}
              </button>
            </div>

            <div className="p-5 bg-black/40 border border-white/[0.06] rounded-xl space-y-3">
              <h3 className="text-sm font-semibold text-white">
                Informações da conta
              </h3>
              <div className="space-y-2 text-xs text-zinc-400">
                <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                  <span>Versão</span>
                  <span className="text-zinc-200 font-medium">2.4</span>
                </div>
                <div className="flex justify-between">
                  <span>Senha de acesso</span>
                  <span className="text-zinc-200 font-medium tabular-nums">4080</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Settings;
