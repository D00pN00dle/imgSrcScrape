//IIFE run in brower console - outputs url in CSV file
//adjust filename param to name CSV file
(async function downloadImageUrlsCSV(filename = 'images.csv') {
    const container = document.querySelector('div.wsite-section-content');
    if (!container) {
      alert('Container .wsite-section-content not found.');
      return;
    }
  
    const urls = new Set();
  
    function addSrcValue(val) {
      if (!val) return;
      val.split(',').forEach(part => {
        const url = part.trim().split(/\s+/)[0];
        if (url) {
          try { urls.add(new URL(url, location.href).href); } catch(e) {}
        }
      });
    }
  
    // <img> and <source> inside container
    container.querySelectorAll('img').forEach(img => {
      addSrcValue(img.getAttribute('src'));
      addSrcValue(img.getAttribute('srcset'));
      ['data-src','data-srcset','data-lazy','data-lazy-src','data-original'].forEach(a => addSrcValue(img.getAttribute(a)));
    });
    container.querySelectorAll('source').forEach(s => {
      addSrcValue(s.getAttribute('src'));
      addSrcValue(s.getAttribute('srcset'));
    });
  
    // CSS background-images only for elements inside container
    function extractUrlsFromCssValue(value) {
      if (!value) return [];
      const out = [];
      const re = /url\(\s*(['"]?)(.*?)\1\s*\)/g;
      let m;
      while ((m = re.exec(value)) !== null) out.push(m[2]);
      return out;
    }
    container.querySelectorAll('*').forEach(el => {
      const styleAttr = el.getAttribute('style');
      extractUrlsFromCssValue(styleAttr).forEach(u => {
        try { urls.add(new URL(u, location.href).href); } catch(e){}
      });
      try {
        const cs = getComputedStyle(el);
        extractUrlsFromCssValue(cs.getPropertyValue('background-image')).forEach(u => {
          try { urls.add(new URL(u, location.href).href); } catch(e){}
        });
        extractUrlsFromCssValue(cs.getPropertyValue('list-style-image')).forEach(u => {
          try { urls.add(new URL(u, location.href).href); } catch(e){}
        });
      } catch (e) {}
    });
  
    // meta/link tags globally (still useful for page images)
    const metaSelectors = [
      'meta[property="og:image"]', 'meta[name="twitter:image"]',
      'link[rel~="icon"]', 'link[rel="apple-touch-icon"]', 'link[rel="apple-touch-icon-precomposed"]'
    ];
    document.querySelectorAll(metaSelectors.join(',')).forEach(el => {
      const v = el.getAttribute('content') || el.getAttribute('href');
      addSrcValue(v);
    });
  
    // inline scripts inside container (simple heuristic)
    container.querySelectorAll('script').forEach(s => {
      const txt = s.textContent || '';
      const re = /(['"])(https?:\/\/[^'"]+\.(?:png|jpe?g|gif|webp|svg|avif|bmp))\1/ig;
      let m;
      while ((m = re.exec(txt)) !== null) urls.add(m[2]);
    });
  
    const final = Array.from(urls).filter(u => u && !u.startsWith('data:') && !u.startsWith('javascript:')).sort();
  
    if (final.length === 0) {
      alert('No image URLs found in .wsite-section-content.');
      return;
    }
  
    const csvRows = ['url'];
    final.forEach(u => csvRows.push(`"${u.replace(/"/g,'""')}"`));
    const csvContent = csvRows.join('\r\n');
  
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  
    return final;
  })();
  
