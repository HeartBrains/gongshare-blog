import { loadPostsDataset, DEFAULT_SITE_URL } from './_shared.js';

function escAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export async function onRequest(context) {
  const { request, next, env } = context;
  const url = new URL(request.url);

  // Skip API & static files
  if (
    url.pathname.startsWith('/api/') ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/brand/') ||
    url.pathname.startsWith('/data/') ||
    /\.[a-zA-Z0-9]+$/.test(url.pathname)
  ) {
    return next();
  }

  const response = await next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  const blogMatch = url.pathname.match(/^\/blog\/(?:([^/]+)\/)?([^/]+)\/?$/);
  const channelMatch = url.pathname.match(/^\/(?:channel|category)\/([^/]+)\/?$/);
  if (!blogMatch && !channelMatch) {
    const out = new Response(response.body, response);
    out.headers.set('x-gongshare-seo', 'home:static');
    return out;
  }

  try {
    const siteUrl = env?.SITE_URL || DEFAULT_SITE_URL;
    const dataset = await loadPostsDataset(context);

    let seoTitle = '';
    let seoDesc = '';
    let seoImg = `${siteUrl}/brand/og-default.jpg`;
    let seoUrl = `${siteUrl}${url.pathname}`;
    let seoType = 'website';

    if (blogMatch) {
      const slug = decodeURIComponent(blogMatch[2]);
      const post = (dataset.data || []).find((p) => p.Slug === slug);
      if (post) {
        seoTitle = `${post.Title_TH} — อากงแชร์ (Gongshare)`;
        seoDesc = post.Excerpt || seoTitle;
        seoImg = post.Cover_Image_Url || seoImg;
        seoUrl = `${siteUrl}/blog/${post.Source_ID}/${post.Slug}`;
        seoType = 'article';
      }
    } else if (channelMatch) {
      const chId = decodeURIComponent(channelMatch[1]);
      const ch = (dataset.sources || []).find((s) => s.id === chId);
      if (ch) {
        seoTitle = `${ch.labelTh} — อากงแชร์ (Gongshare)`;
        seoDesc = ch.description;
      }
    }

    if (!seoTitle) return response;

    const rewritten = new HTMLRewriter()
      .on('title', {
        element(el) {
          el.setInnerContent(seoTitle);
        },
      })
      .on('meta[name="description"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoDesc));
        },
      })
      .on('link[rel="canonical"]', {
        element(el) {
          el.setAttribute('href', seoUrl);
        },
      })
      .on('meta[property="og:type"]', {
        element(el) {
          el.setAttribute('content', seoType);
        },
      })
      .on('meta[property="og:url"]', {
        element(el) {
          el.setAttribute('content', seoUrl);
        },
      })
      .on('meta[property="og:title"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoTitle));
        },
      })
      .on('meta[property="og:description"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoDesc));
        },
      })
      .on('meta[property="og:image"]', {
        element(el) {
          el.setAttribute('content', seoImg);
        },
      })
      .on('meta[name="twitter:title"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoTitle));
        },
      })
      .on('meta[name="twitter:description"]', {
        element(el) {
          el.setAttribute('content', escAttr(seoDesc));
        },
      })
      .on('meta[name="twitter:image"]', {
        element(el) {
          el.setAttribute('content', seoImg);
        },
      })
      .transform(response);

    rewritten.headers.set('x-gongshare-seo', blogMatch ? 'article:dynamic' : 'channel:dynamic');
    return rewritten;
  } catch {
    return response;
  }
}
