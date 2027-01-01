export type ChannelAccent = 'amber' | 'cobalt' | 'sky' | 'rose' | 'emerald' | 'coral';

export interface GongsharePost {
  Post_ID: string;
  Title_TH: string;
  Slug: string;
  Category: string;
  Published_Date: string;
  Author: string;
  Excerpt: string;
  Cover_Image_Url: string;
  Tags: string[];
  Doc_URL: string;
  Doc_ID: string;
  Read_Time: string;
  Read_Time_Minutes: number;
  Featured: boolean;
  Status: string;
  YouTube_Source_URL: string;
  YouTube_Video_ID: string;
  Character_Cast: string[];
  Source_ID: string;
  Source_Name: string;
  Source_Label_TH: string;
  Source_Short: string;
  Source_Accent: ChannelAccent;
  Source_Badge: string;
}

export interface GongshareSource {
  id: string;
  name: string;
  labelTh: string;
  shortLabel: string;
  description: string;
  accent: ChannelAccent;
  badge: string;
  leadCharacter: 'ahgong' | 'pheem' | 'munich';
  sheetId: string;
  sheetName: string;
  sheetUrl: string;
  enabled: boolean;
  status: 'ok' | 'error';
  syncMode?: string;
  postCount: number;
  latestDate: string;
  categories: string[];
  error: string | null;
}

export interface GongshareCharacter {
  id: 'ahgong' | 'pheem' | 'munich';
  characterId: string;
  nameTh: string;
  shortName: string;
  nameEn: string;
  age: string;
  role: string;
  tagline: string;
  personality: string;
  catchphrase: string;
  avatar: string;
  accent: string;
  pillars: string[];
}

export interface BlogsDataset {
  success: boolean;
  service: string;
  syncMode?: string;
  syncedAt: string;
  count: number;
  total: number;
  totalPublished: number;
  sources: GongshareSource[];
  characters: GongshareCharacter[];
  data: GongsharePost[];
}

export type DialogueMood = 'warm' | 'shout' | 'question' | 'dreamy';

export interface ArticleBlock {
  type: 'heading' | 'paragraph' | 'dialogue' | 'list' | 'note' | 'references';
  level?: 2 | 3;
  id?: string;
  text?: string;
  speaker?: 'ahgong' | 'pheem' | 'munich';
  mood?: DialogueMood;
  ordered?: boolean;
  items?: string[];
}

export interface ParsedArticle {
  headings: Array<{ id: string; text: string; level: 2 | 3 }>;
  blocks: ArticleBlock[];
  references: Array<{ label: string; url: string }>;
}
