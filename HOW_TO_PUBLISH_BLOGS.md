# Publishing a blog post

This site uses GitHub Pages. Blog posts are stored in the root-level `blogs.json` file; no CMS or server is required.

## Add a post
1. Open [blogs.json](https://github.com/swaroop1491/swaroopnaik/blob/main/blogs.json).
2. Select the pencil icon to edit the file.
3. Add a new object inside the `posts` array, placing a comma after the previous post object.
4. Give it a unique lowercase `slug` with hyphens. This becomes the article URL.
5. Set `published` to `true` when ready. Set it to `false` to keep a draft out of the public blog.
6. Commit the change to `main`. GitHub Pages publishes it after its next deployment.

## Post template

```json
{
  "slug": "my-new-article",
  "title": "My new article title",
  "date": "2027-01-15",
  "category": "Communication",
  "readTime": "3 min read",
  "excerpt": "A short summary for the article card.",
  "published": false,
  "featured": false,
  "content": [
    { "type": "paragraph", "text": "Opening paragraph." },
    { "type": "heading", "text": "A section heading" },
    { "type": "paragraph", "text": "Another paragraph." },
    { "type": "quote", "text": "A memorable line." },
    { "type": "list", "items": ["First point", "Second point"] }
  ]
}
```

## Supported blocks
- `paragraph`: normal text in `text`.
- `heading`: a section heading in `text`.
- `quote`: a highlighted quote in `text`.
- `list`: bullet points in an `items` array.

Use dates in `YYYY-MM-DD` format and valid JSON syntax. Only posts with `published: true` appear on the site.

You can also send me an article draft and I can format it as a blog post for this file.
