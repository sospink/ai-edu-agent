import { useTranslation } from 'react-i18next';
import i18n from '@/i18n';
import * as hub from './agentHubSkills';
import * as ecosystem from './aiSquareEcosystem';
import english from './squareCatalog.en-US.json';

const chinese = {
  AGENT_HUB_CATEGORIES: hub.AGENT_HUB_CATEGORIES,
  AGENT_HUB_SKILLS: hub.AGENT_HUB_SKILLS,
  ANATOMY_SECTION_META: hub.ANATOMY_SECTION_META,
  MODEL_META: hub.MODEL_META,
  KIND_META: hub.KIND_META,
  DIFFICULTY_META: hub.DIFFICULTY_META,
  CAPABILITY_LAYERS: ecosystem.CAPABILITY_LAYERS,
  CAPABILITY_TRACKS: ecosystem.CAPABILITY_TRACKS,
  ECOSYSTEM_TOOLS: ecosystem.ECOSYSTEM_TOOLS,
  FOUNDATION_MODEL_GUIDES: ecosystem.FOUNDATION_MODEL_GUIDES,
  TOOL_CATEGORIES: ecosystem.TOOL_CATEGORIES,
};

// 静态双语目录保持实体 ID 不变，不翻译用户输入或运行时 DOM。
const catalogs = { 'zh-CN': chinese, 'en-US': english as typeof chinese };
const searchText = new Map(chinese.AGENT_HUB_SKILLS.map((skill, index) => [
  skill.slug,
  [skill, catalogs['en-US'].AGENT_HUB_SKILLS[index]].map(item =>
    [item.name, item.tagline, item.description, item.relatedCourseTitle, ...item.tags].join(' '),
  ).join(' ').toLowerCase(),
]));

export function useSquareCatalog() {
  const { i18n: instance } = useTranslation('square');
  const squareLocale = instance.resolvedLanguage === 'zh-CN' ? 'zh-CN' : 'en-US';
  const catalog = catalogs[squareLocale];
  return {
    ...catalog,
    squareLocale,
    skillSearchText: (slug: string) => searchText.get(slug) || '',
    getAgentHubSkillBySlug: (slug: string) => catalog.AGENT_HUB_SKILLS.find(item => item.slug === slug),
    getFeaturedAgentHubSkills: () => catalog.AGENT_HUB_SKILLS.filter(item => item.isFeaturedOnSquare).slice(0, 6),
    getEcosystemToolById: (id: string) => catalog.ECOSYSTEM_TOOLS.find(item => item.id === id),
    getFoundationModelById: (id: string) => catalog.FOUNDATION_MODEL_GUIDES.find(item => item.id === id),
  };
}

export function squareText(key: string, params: Record<string, unknown> = {}): string {
  return String(i18n.t(key, { ns: 'square', ...params }));
}
