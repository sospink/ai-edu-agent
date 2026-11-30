import { useSquareCatalog, squareText } from '@/data/squareLocale';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Brain,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Play,
  Sparkles,
  Square,
  Terminal,
} from 'lucide-react';
import { assembleUserPrompt } from '@/data/agentHubSkills';
import type { AgentHubSkill, SkillDemoPreset } from '@/types/agentHub';
import { copyText } from '@/utils/clipboard';
import { ToolbarSelect } from '@/components/common/ToolbarControls';

interface SkillPlaygroundPanelProps {
  skill: AgentHubSkill;
  inputValues: Record<string, string>;
  onInputChange: (key: string, value: string) => void;
  onApplyPreset: (preset: SkillDemoPreset) => void;
  onJumpToTab: (tab: 'anatomy' | 'reproduce') => void;
}

const markdownComponents: React.ComponentProps<typeof ReactMarkdown>['components'] = {
  table: ({ children, ...props }) => (
    <div className="my-3 overflow-x-auto rounded-xl border border-slate-200">
      <table className="min-w-full text-sm" {...props}>{children}</table>
    </div>
  ),
  thead: ({ children, ...props }) => (
    <thead className="border-b border-slate-200 bg-slate-50" {...props}>{children}</thead>
  ),
  tbody: ({ children, ...props }) => (
    <tbody className="divide-y divide-slate-100" {...props}>{children}</tbody>
  ),
  th: ({ children, ...props }) => (
    <th className="px-3 py-2 text-left text-xs font-bold text-slate-600" {...props}>{children}</th>
  ),
  td: ({ children, ...props }) => (
    <td className="px-3 py-2 text-sm text-slate-700" {...props}>{children}</td>
  ),
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-xl bg-[#0d1117] p-4 font-mono text-xs leading-relaxed text-slate-100">
      {children}
    </pre>
  ),
  code: ({ className, children, ...props }) => {
    const isInline = !className;
    if (isInline) {
      return (
        <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-800" {...props}>
          {children}
        </code>
      );
    }
    return (
      <code className={className} {...props}>
        {children}
      </code>
    );
  },
  h3: ({ children }) => <h3 className="mt-4 mb-2 text-base font-bold text-slate-900">{children}</h3>,
  h4: ({ children }) => <h4 className="mt-3 mb-1.5 text-sm font-bold text-slate-800">{children}</h4>,
  p: ({ children }) => <p className="my-2 text-sm leading-relaxed text-slate-700">{children}</p>,
  ul: ({ children }) => <ul className="my-2 ml-5 list-disc space-y-1 text-sm text-slate-700">{children}</ul>,
  ol: ({ children }) => <ol className="my-2 ml-5 list-decimal space-y-1 text-sm text-slate-700">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 rounded-xl bg-primary-50/60 px-4 py-3 text-sm text-slate-700">
      {children}
    </blockquote>
  ),
};

export const SkillPlaygroundPanel: React.FC<SkillPlaygroundPanelProps> = ({
  skill,
  inputValues,
  onInputChange,
  onApplyPreset,
  onJumpToTab,
}) => {
  const { squareLocale, MODEL_META } = useSquareCatalog();

  const modelMeta = MODEL_META[skill.recommendedModel];
  const [showAssembled, setShowAssembled] = useState(false);
  const [reasoningExpanded, setReasoningExpanded] = useState(true);
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedReasoning, setStreamedReasoning] = useState('');
  const [streamedOutput, setStreamedOutput] = useState('');
  const [runModeLabel, setRunModeLabel] = useState<'idle' | 'preset-demo' | 'custom-assembly'>('idle');
  const [copiedOutput, setCopiedOutput] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const timerRef = useRef<number | null>(null);

  const assembledUserPrompt = useMemo(
    () => assembleUserPrompt(skill, inputValues),
    [skill, inputValues]
  );

  /** 判断当前输入是否精准匹配某条预置演示案例 */
  const matchedPreset = useMemo(() => {
    return skill.demoPresets.find((preset) =>
      skill.inputs.every((field) => {
        const current = (inputValues[field.key] || '').trim();
        const presetVal = (preset.inputs[field.key] || field.defaultValue || '').trim();
        return current === presetVal;
      })
    );
  }, [skill, inputValues]);

  const stopStreaming = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsStreaming(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearInterval(timerRef.current);
      }
    };
  }, []);

  /** 切换 Skill 时清空上次输出 */
  useEffect(() => {
    stopStreaming();
    setStreamedReasoning('');
    setStreamedOutput('');
    setRunModeLabel('idle');
  }, [skill.slug, squareLocale]);

  const startSimulatedStream = (reasoning: string, output: string, mode: 'preset-demo' | 'custom-assembly') => {
    stopStreaming();
    setRunModeLabel(mode);
    setStreamedReasoning('');
    setStreamedOutput('');
    setReasoningExpanded(true);
    setIsStreaming(true);

    let rIdx = 0;
    let oIdx = 0;
    const rStep = Math.max(4, Math.ceil(reasoning.length / 45));
    const oStep = Math.max(10, Math.ceil(output.length / 70));

    timerRef.current = window.setInterval(() => {
      if (rIdx < reasoning.length) {
        rIdx = Math.min(reasoning.length, rIdx + rStep);
        setStreamedReasoning(reasoning.slice(0, rIdx));
        return;
      }
      if (oIdx < output.length) {
        oIdx = Math.min(output.length, oIdx + oStep);
        setStreamedOutput(output.slice(0, oIdx));
        return;
      }
      stopStreaming();
    }, 22);
  };

  const handleRun = () => {
    if (matchedPreset) {
      startSimulatedStream(
        matchedPreset.sampleReasoning || '',
        matchedPreset.sampleOutput,
        'preset-demo'
      );
      return;
    }

    // 自定义输入：前端尚未绑定在线 DeepSeek API 代理时，透明输出“已拼装的可直接运行提示词包”并指引去复现/演示
    const customOutput = squareText('ui_cac66078b71b', { v0: modelMeta.label, v1: assembledUserPrompt, v2: modelMeta.label });

    startSimulatedStream('', customOutput, 'custom-assembly');
  };

  const handleCopyFullPrompt = async () => {
    const combined = `# System Prompt\n\n${skill.systemPrompt}\n\n---\n\n# User Input\n\n${assembledUserPrompt}`;
    const ok = await copyText(combined);
    if (ok) {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    }
  };

  const handleCopyOutput = async () => {
    if (!streamedOutput) return;
    const ok = await copyText(streamedOutput);
    if (ok) {
      setCopiedOutput(true);
      setTimeout(() => setCopiedOutput(false), 2000);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* 左侧 5 列：参数输入表单 */}
      <div className="lg:col-span-5">
        <div className="rounded-3xl border border-white/70 bg-white/85 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.05)] backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900">{squareText('ui_7832aa4b7cba')}</h3>
            <span className="text-xs font-medium text-slate-400">{squareText('ui_ca82d2a52170')}</span>
          </div>

          {/* 预设示例快捷胶囊 */}
          <div className="mt-3 flex flex-wrap gap-2">
            {skill.demoPresets.map((preset) => {
              const isSelected = matchedPreset?.id === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    isSelected
                      ? 'border-primary-300 bg-primary-50 text-primary-700'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <Sparkles className="h-3 w-3" />
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* 动态表单字段 */}
          <div className="mt-5 space-y-4">
            {skill.inputs.map((field) => (
              <div key={field.key}>
                <label className="mb-1.5 block text-xs font-bold text-slate-700">
                  {field.label}
                  {field.required && <span className="ml-1 text-rose-500">*</span>}
                </label>

                {field.type === 'select' && field.options ? (
                  <ToolbarSelect
                    className="[&_[data-slot=trigger]]:px-4"
                    ariaLabel={field.label}
                    value={inputValues[field.key] ?? field.defaultValue ?? ''}
                    onChange={(value) => onInputChange(field.key, value)}
                    options={field.options.map((opt) => ({ key: opt.value, label: opt.label }))}
                  />
                ) : field.type === 'textarea' ? (
                  <textarea
                    rows={5}
                    value={inputValues[field.key] ?? ''}
                    onChange={(e) => onInputChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-800 placeholder-slate-400 transition focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                  />
                ) : (
                  <input
                    type="text"
                    value={inputValues[field.key] ?? ''}
                    onChange={(e) => onInputChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition focus:border-primary-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-primary-500/10"
                  />
                )}
              </div>
            ))}
          </div>

          {/* 拼装后 User Prompt 折叠预览 */}
          <div className="mt-5 rounded-2xl border border-slate-200/80 bg-slate-50/70">
            <button
              type="button"
              onClick={() => setShowAssembled((v) => !v)}
              className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
            >
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="h-3.5 w-3.5 text-slate-400" />{squareText('ui_68d6edd6f82b')}</span>
              {showAssembled ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
            </button>
            {showAssembled && (
              <div className="border-t border-slate-200/80 p-3">
                <pre className="max-h-44 overflow-auto whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-slate-700">
                  {assembledUserPrompt}
                </pre>
              </div>
            )}
          </div>

          {/* 运行操作行 */}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {isStreaming ? (
              <button
                type="button"
                onClick={stopStreaming}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700"
              >
                <Square className="h-4 w-4 fill-current" />{squareText('ui_4603355a7206')}</button>
            ) : (
              <button
                type="button"
                onClick={handleRun}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-primary-600/20 transition hover:bg-primary-700"
              >
                <Play className="h-4 w-4 fill-current" />
                {matchedPreset ? squareText('ui_b4a907cac98a') : squareText('ui_08515d79eb2e')}
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyFullPrompt}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
            >
              {copiedPrompt ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
              {copiedPrompt ? squareText('ui_8f6f8d979c98') : squareText('ui_2e827746db9f')}
            </button>
          </div>
        </div>
      </div>

      {/* 右侧 7 列：思考链 + Markdown 结果展示 */}
      <div className="lg:col-span-7">
        <div className="flex min-h-[540px] flex-col rounded-3xl border border-white/70 bg-white/85 p-6 shadow-[0_8px_28px_rgba(15,23,42,0.05)] backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${modelMeta.badgeClass}`}>
                {modelMeta.label}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {runModeLabel === 'preset-demo'
                  ? squareText('ui_a0250df8304d')
                  : runModeLabel === 'custom-assembly'
                  ? squareText('ui_00c15c64199d')
                  : modelMeta.hint}
              </span>
            </div>

            {streamedOutput && (
              <button
                type="button"
                onClick={handleCopyOutput}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                {copiedOutput ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedOutput ? squareText('ui_c4019b3affd1') : squareText('ui_b93a1c638ab1')}
              </button>
            )}
          </div>

          {/* 主输出区 */}
          {runModeLabel === 'idle' ? (
            <div className="flex flex-1 flex-col items-center justify-center py-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">
                <Sparkles className="h-7 w-7" />
              </div>
              <h4 className="mt-4 text-base font-bold text-slate-800">{squareText('ui_47f9a58012f2')}</h4>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-500">{squareText('ui_fc2f88504848')}{' '}
                <strong className="text-slate-700">{modelMeta.label}</strong>{squareText('ui_6e3395d440ea')}{skill.recommendedModel === 'deepseek-r1' ? squareText('ui_074d80c2aa8d') : ''}{squareText('ui_0bcd7b4bbfae')}</p>
              <button
                type="button"
                onClick={handleRun}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-600"
              >
                <Play className="h-4 w-4 fill-current" />{squareText('ui_3e04e9238344')}</button>
            </div>
          ) : (
            <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
              {/* DeepSeek-R1 深度思考过程折叠面板 */}
              {streamedReasoning && (
                <div className="rounded-2xl border border-violet-200/80 bg-violet-50/50">
                  <button
                    type="button"
                    onClick={() => setReasoningExpanded((v) => !v)}
                    className="flex w-full items-center justify-between px-4 py-2.5 text-xs font-bold text-violet-800"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Brain className="h-4 w-4 text-violet-600" />{squareText('ui_3722f057b072')}</span>
                    {reasoningExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </button>
                  {reasoningExpanded && (
                    <div className="border-t border-violet-200/60 px-4 py-3 text-xs leading-relaxed whitespace-pre-wrap text-violet-950/80">
                      {streamedReasoning}
                    </div>
                  )}
                </div>
              )}

              {/* 正式 Markdown 结果 */}
              <div className="max-w-none">
                <ReactMarkdown remarkPlugins={[remarkGfm]} components={markdownComponents}>
                  {streamedOutput}
                </ReactMarkdown>
                {isStreaming && (
                  <span className="ml-1 inline-block h-4 w-2 animate-pulse rounded-sm bg-primary-500 align-middle" />
                )}
              </div>
            </div>
          )}

          {/* 底部教学引导栏 */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs">
            <span className="text-slate-500">{squareText('ui_84c9faf2d0f0')}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onJumpToTab('anatomy')}
                className="rounded-full bg-primary-50 px-3.5 py-1.5 font-semibold text-primary-700 transition hover:bg-primary-100"
              >{squareText('ui_90cc42d62959')}</button>
              <button
                type="button"
                onClick={() => onJumpToTab('reproduce')}
                className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 font-semibold text-slate-700 transition hover:border-slate-300"
              >{squareText('ui_72aca7ffa76a')}</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
