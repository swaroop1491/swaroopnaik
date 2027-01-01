(function () {
  const preview = document.getElementById("blogPreview");
  const listView = document.getElementById("blogListView");
  const articleView = document.getElementById("articleView");
  const cardsContainer = document.getElementById("blogCards");
  const categoryContainer = document.getElementById("blogCategories");
  const searchInput = document.getElementById("blogSearch");
  let allPosts = [];
  let activeCategory = "All";

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function formatDate(value) {
    const date = new Date(value + "T00:00:00");
    if (Number.isNaN(date.getTime())) return value || "";
    return new Intl.DateTimeFormat("en-IN", {day:"numeric",month:"short",year:"numeric"}).format(date);
  }
  function postUrl(post) { return "blog.html?post=" + encodeURIComponent(post.slug); }
  function createPostCard(post) {
    const card = make("article","blog-card");
    const top = make("div","blog-card-top");
    top.append(make("span","blog-card-category",post.category || "Article"));
    top.append(make("span","blog-card-date",formatDate(post.date)));
    card.append(top);
    card.append(make("h3","blog-card-title",post.title));
    card.append(make("p","blog-card-excerpt",post.excerpt || ""));
    const bottom = make("div","blog-card-bottom");
    bottom.append(make("span","blog-card-readtime",post.readTime || ""));
    const link = make("a","blog-card-link","Read article →");
    link.href = postUrl(post);
    bottom.append(link);
    card.append(bottom);
    return card;
  }
  function renderPreview(posts) {
    if (!preview) return;
    preview.replaceChildren();
    const latest = posts.slice(0,3);
    if (!latest.length) { preview.append(make("p","blog-loading","New articles will appear here soon.")); return; }
    latest.forEach(post => preview.append(createPostCard(post)));
  }
  function renderCategories(posts) {
    if (!categoryContainer) return;
    categoryContainer.replaceChildren();
    const categories = ["All", ...new Set(posts.map(post => post.category).filter(Boolean))];
    categories.forEach(category => {
      const button = make("button","blog-category-button" + (activeCategory === category ? " active" : ""),category);
      button.type = "button";
      button.addEventListener("click",() => { activeCategory = category; renderCategories(allPosts); renderList(); });
      categoryContainer.append(button);
    });
  }
  function renderList() {
    if (!cardsContainer) return;
    const term = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const visible = allPosts.filter(post => {
      const matchesCategory = activeCategory === "All" || post.category === activeCategory;
      const text = [post.title,post.excerpt,post.category].join(" ").toLowerCase();
      return matchesCategory && (!term || text.includes(term));
    });
    cardsContainer.replaceChildren();
    if (!visible.length) { cardsContainer.append(make("p","blog-empty","No articles match your search. Try another keyword or category.")); return; }
    visible.forEach(post => cardsContainer.append(createPostCard(post)));
  }
  function renderBlock(block) {
    if (block.type === "heading") return make("h2","article-subheading",block.text || "");
    if (block.type === "quote") return make("blockquote","article-quote",block.text || "");
    if (block.type === "list") {
      const list = make("ul","article-list");
      (block.items || []).forEach(item => list.append(make("li","",item)));
      return list;
    }
    return make("p","article-paragraph",block.text || "");
  }
  function renderArticle(post) {
    if (!articleView || !listView) return;
    listView.hidden = true;
    articleView.hidden = false;
    document.title = post.title + " | Swaroop Naik";
    const description = document.querySelector('meta[name="description"]');
    if (description) description.setAttribute("content",post.excerpt || post.title);
    const canonical = document.getElementById("canonicalUrl");
    const articleUrl = window.location.origin + window.location.pathname + "?post=" + encodeURIComponent(post.slug);
    if (canonical) canonical.setAttribute("href", articleUrl);
    const setMeta = (selector, attribute, value) => {
      const element = document.querySelector(selector);
      if (element) element.setAttribute(attribute, value);
    };
    setMeta('meta[property="og:type"]',"content","article");
    setMeta('meta[property="og:title"]',"content",post.title);
    setMeta('meta[property="og:description"]',"content",post.excerpt || post.title);
    setMeta('meta[property="og:url"]',"content",articleUrl);
    setMeta('meta[name="twitter:title"]',"content",post.title);
    setMeta('meta[name="twitter:description"]',"content",post.excerpt || post.title);
    const structured = document.getElementById("blogStructuredData");
    if (structured) {
      structured.textContent = JSON.stringify({
        "@context":"https://schema.org",
        "@type":"BlogPosting",
        "headline":post.title,
        "description":post.excerpt || post.title,
        "datePublished":post.date,
        "author":{"@type":"Person","name":"Swaroop Naik","url":"https://swaroop1491.github.io/swaroopnaik/"},
        "mainEntityOfPage":articleUrl,
        "publisher":{"@type":"Person","name":"Swaroop Naik"}
      });
    }
    document.getElementById("articleMeta").textContent = [post.category,formatDate(post.date),post.readTime].filter(Boolean).join("  ·  ");
    document.getElementById("articleTitle").textContent = post.title;
    document.getElementById("articleExcerpt").textContent = post.excerpt || "";
    const body = document.getElementById("articleBody");
    body.replaceChildren();
    (post.content || []).forEach(block => body.append(renderBlock(block)));
  }
  fetch("blogs.json?v=20270101-bom", { cache: "no-store" })
    .then(response => { if (!response.ok) throw new Error("Unable to load blog content."); return response.json(); })
    .then(data => {
      allPosts = (data.posts || []).filter(post => post.published === true).sort((a,b) => new Date(b.date) - new Date(a.date));
      renderPreview(allPosts);
      renderCategories(allPosts);
      renderList();
      if (searchInput) searchInput.addEventListener("input",renderList);
      const slug = new URLSearchParams(window.location.search).get("post");
      if (slug && articleView) {
        const post = allPosts.find(item => item.slug === slug);
        if (post) renderArticle(post);
        else {
          listView.hidden = false; articleView.hidden = true;
          const heading = document.querySelector(".blog-library-heading h2");
          if (heading) heading.textContent = "Article not found";
        }
      }
    })
    .catch(error => {
      console.error(error);
      if (preview) preview.textContent = "Articles are temporarily unavailable.";
      if (cardsContainer) cardsContainer.textContent = "Articles are temporarily unavailable. Please try again later.";
    });
})();