import { useState, useMemo } from 'react';
import {
  MessageSquare,
  Plus,
  Search,
  ThumbsUp,
  Flag,
  CheckCircle2,
  X,
} from 'lucide-react';
import { collection, addDoc, updateDoc, doc } from 'firebase/firestore';
import { db } from '../../firebase';
import { useAuth } from '../../context/AuthContext';
import { useCodeArena } from '../../context/CodeArenaContext';

export default function CodeArenaCommunity() {
  const { user } = useAuth();
  const { communityPosts, setCommunityPosts, profile } = useCodeArena();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [postCat, setPostCat] = useState('Question');
  const [body, setBody] = useState('');
  const [replyTextByPost, setReplyTextByPost] = useState({});

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return communityPosts.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (
        q &&
        !(p.title || '').toLowerCase().includes(q) &&
        !(p.body || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [communityPosts, search, category]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    const post = {
      uid: user?.uid || 'guest',
      authorName: profile.displayName || profile.username,
      category: postCat,
      title: title.trim(),
      body: body.trim(),
      likes: 0,
      replies: [],
      reported: false,
      createdAtMs: Date.now(),
      createdAt: new Date().toISOString(),
    };
    if (user?.uid) {
      const ref = await addDoc(collection(db, 'codearena_community_posts'), post);
      setCommunityPosts((prev) => [{ id: ref.id, ...post }, ...prev]);
    } else {
      setCommunityPosts((prev) => [{ id: `post-${Date.now()}`, ...post }, ...prev]);
    }
    setShowNew(false);
    setTitle('');
    setBody('');
  };

  const handleLike = async (post) => {
    const nextLikes = (post.likes || 0) + 1;
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, likes: nextLikes } : p))
    );
    if (user?.uid && !post.id.startsWith('post-')) {
      await updateDoc(doc(db, 'codearena_community_posts', post.id), { likes: nextLikes });
    }
  };

  const handleReply = async (post) => {
    const text = (replyTextByPost[post.id] || '').trim();
    if (!text) return;
    const nextReplies = [
      ...(post.replies || []),
      {
        id: `r-${Date.now()}`,
        authorName: profile.displayName || profile.username,
        text,
        helpful: false,
        createdAt: new Date().toISOString(),
      },
    ];
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, replies: nextReplies } : p))
    );
    setReplyTextByPost((prev) => ({ ...prev, [post.id]: '' }));
    if (user?.uid && !post.id.startsWith('post-')) {
      await updateDoc(doc(db, 'codearena_community_posts', post.id), { replies: nextReplies });
    }
  };

  const handleMarkHelpful = async (post, replyId) => {
    const nextReplies = (post.replies || []).map((r) =>
      r.id === replyId ? { ...r, helpful: !r.helpful } : r
    );
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, replies: nextReplies } : p))
    );
    if (user?.uid && !post.id.startsWith('post-')) {
      await updateDoc(doc(db, 'codearena_community_posts', post.id), { replies: nextReplies });
    }
  };

  const handleReport = async (post) => {
    setCommunityPosts((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, reported: true } : p))
    );
    if (user?.uid && !post.id.startsWith('post-')) {
      await updateDoc(doc(db, 'codearena_community_posts', post.id), { reported: true });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MessageSquare className="w-5 h-5" style={{ color: 'var(--ds-primary)' }} />
            CodeArena Community
          </h1>
          <p className="text-xs mt-0.5" style={{ color: 'var(--ds-text-muted)' }}>
            Ask coding questions, discuss alternative approaches, and share solutions.
          </p>
        </div>
        <button
          onClick={() => setShowNew(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white cursor-pointer self-start"
          style={{ backgroundColor: 'var(--ds-primary)' }}
        >
          <Plus className="w-4 h-4" />
          New Discussion
        </button>
      </div>

      {/* Search & Category */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 opacity-50" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search discussions..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border text-xs"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          />
        </div>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-3 py-2 rounded-xl border text-xs"
          style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
        >
          <option value="All">All Categories</option>
          <option value="Question">Q&amp;A</option>
          <option value="Solution">Solution Discussion</option>
          <option value="Approach">Alternative Approaches</option>
        </select>
      </div>

      {/* Posts */}
      {filtered.length === 0 ? (
        <div
          className="rounded-2xl p-10 border text-center text-xs"
          style={{
            backgroundColor: 'var(--ds-surface)',
            borderColor: 'var(--ds-border)',
            color: 'var(--ds-text-muted)',
          }}
        >
          No discussions yet. Start the conversation!
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((post) => (
            <div
              key={post.id}
              className="rounded-2xl p-5 border space-y-3"
              style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400 font-semibold">
                    {post.category}
                  </span>
                  <h3 className="text-sm font-bold mt-1">{post.title}</h3>
                  <p className="text-[11px]" style={{ color: 'var(--ds-text-muted)' }}>
                    by {post.authorName} · {(post.createdAt || '').split('T')[0]}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    onClick={() => handleLike(post)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg border cursor-pointer"
                    style={{ borderColor: 'var(--ds-border)' }}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {post.likes || 0}
                  </button>
                  <button
                    onClick={() => handleReport(post)}
                    disabled={post.reported}
                    className="p-1.5 rounded-lg border cursor-pointer disabled:opacity-40"
                    style={{ borderColor: 'var(--ds-border)' }}
                    title={post.reported ? 'Reported to moderators' : 'Report post'}
                  >
                    <Flag className="w-3.5 h-3.5 text-rose-400" />
                  </button>
                </div>
              </div>

              <p className="text-xs leading-relaxed whitespace-pre-wrap">{post.body}</p>

              {/* Replies */}
              <div className="pt-3 border-t space-y-2" style={{ borderColor: 'var(--ds-border)' }}>
                {(post.replies || []).map((r) => (
                  <div
                    key={r.id}
                    className="p-2.5 rounded-xl border text-xs flex items-start justify-between gap-2"
                    style={{
                      backgroundColor: 'var(--ds-surface-alt)',
                      borderColor: r.helpful ? '#10B981' : 'var(--ds-border)',
                    }}
                  >
                    <div>
                      <span className="font-semibold">{r.authorName}: </span>
                      <span>{r.text}</span>
                    </div>
                    <button
                      onClick={() => handleMarkHelpful(post, r.id)}
                      className={`text-[11px] flex items-center gap-1 shrink-0 cursor-pointer ${
                        r.helpful ? 'text-emerald-400 font-semibold' : 'opacity-60'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {r.helpful ? 'Helpful' : 'Mark Helpful'}
                    </button>
                  </div>
                ))}

                <div className="flex gap-2">
                  <input
                    value={replyTextByPost[post.id] || ''}
                    onChange={(e) =>
                      setReplyTextByPost((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                    placeholder="Write a reply..."
                    className="flex-1 px-3 py-1.5 rounded-xl border text-xs"
                    style={{
                      backgroundColor: 'var(--ds-surface-alt)',
                      borderColor: 'var(--ds-border)',
                    }}
                  />
                  <button
                    onClick={() => handleReply(post)}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                    style={{ backgroundColor: 'var(--ds-primary)' }}
                  >
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New Post Modal */}
      {showNew && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePost}
            className="w-full max-w-md rounded-2xl p-6 border space-y-3"
            style={{ backgroundColor: 'var(--ds-surface)', borderColor: 'var(--ds-border)' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">Start a Discussion</h3>
              <button type="button" onClick={() => setShowNew(false)} className="cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <select
              value={postCat}
              onChange={(e) => setPostCat(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            >
              <option value="Question">Q&amp;A</option>
              <option value="Solution">Solution Discussion</option>
              <option value="Approach">Alternative Approach</option>
            </select>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <textarea
              required
              rows={4}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Describe your question or approach..."
              className="w-full px-3 py-2 rounded-xl border text-xs"
              style={{ backgroundColor: 'var(--ds-surface-alt)', borderColor: 'var(--ds-border)' }}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowNew(false)}
                className="px-3 py-1.5 rounded-xl border text-xs cursor-pointer"
                style={{ borderColor: 'var(--ds-border)' }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
                style={{ backgroundColor: 'var(--ds-primary)' }}
              >
                Publish
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
