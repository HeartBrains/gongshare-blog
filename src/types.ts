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

export interface PodcastEpisode {
  Episode_ID: string;
  Channel: string;
  Hosts: string;
  Title_TH: string;
  Slug: string;
  Category: string;
  Period_Start: string;
  Period_End: string;
  Published_Date: string;
  Source_Post_IDs: string[];
  Source_Post_IDs_Raw: string;
  Key_Themes: string;
  Key_Themes_List: string[];
  Excerpt: string;
  Audio_URL: string;
  Audio_Embed_URL: string;
  Audio_Direct_URL: string;
  Audio_File_ID: string;
  Cover_Image_Url: string;
  OG_Image_Url: string;
  Script_Doc_URL: string;
  SEO_Title: string;
  Meta_Description: string;
  Tags: string[];
  Duration_Est: string;
  Web_Ready: string;
  Blog_Published_URL: string;
  Status: string;
  Source_ID: string;
  Source_Name: string;
  Source_Label_TH: string;
  Source_Short: string;
  Source_Accent: ChannelAccent;
  Source_Badge: string;
}

export interface PodcastCategorySummary {
  category: string;
  id: string;
  shortLabel: string;
  accent: ChannelAccent;
  badge: string;
  episodeCount: number;
  sourcePostCount: number;
}

export interface PodcastsDataset {
  success: boolean;
  service: string;
  sheetId: string;
  sheetName: string;
  sheetUrl: string;
  syncMode?: string;
  syncedAt: string;
  count: number;
  total: number;
  totalSourcePosts: number;
  categories: PodcastCategorySummary[];
  data: PodcastEpisode[];
}

export interface GalleryImage {
  id: string;
  name: string;
  caption: string;
  summary?: string;
  dateFolder: string;
  eventDate?: string;
  monthKey?: string;
  orientation?: 'landscape' | 'portrait';
  url: string;
  driveUrl: string;
}

export interface GalleryMonthSummary {
  monthKey: string;
  count: number;
  latestDate: string;
  dates: string[];
}

export interface GalleryDataset {
  success: boolean;
  service: string;
  folderId: string;
  folderUrl: string;
  dateFolder: string;
  dateFolderId?: string;
  syncMode?: string;
  syncedAt: string;
  count: number;
  total?: number;
  months?: GalleryMonthSummary[];
  data: GalleryImage[];
}

export interface SocialFeedPost {
  id: string;
  page_no: string;
  date: string;
  category: string;
  scene_label: string;
  starburst_text: string;
  speech_bubble: string;
  panel2_caption: string;
  cta_label: string;
  cta_url: string;
  news_title: string;
  news_summary: string;
  footer_right: string;
  images: [string, string, string] | string[];
  sourceId?: string;
  sourceShort?: string;
  sourceAccent?: ChannelAccent;
  sourceBadge?: string;
}

export interface SocialFeedCategorySummary {
  category: string;
  id: string;
  shortLabel: string;
  accent: ChannelAccent;
  badge: string;
  postCount: number;
}

export interface SocialFeedDataset {
  success: boolean;
  service: string;
  folderId: string;
  folderUrl: string;
  syncMode?: string;
  syncedAt: string;
  count: number;
  total: number;
  categories?: SocialFeedCategorySummary[];
  data: SocialFeedPost[];
}
