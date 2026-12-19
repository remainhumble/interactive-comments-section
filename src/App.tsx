import { useState } from "react";
import data from "../data.json";
import amyrobsonAvatar from "../images/avatars/image-amyrobson.webp";
import juliusomoAvatar from "../images/avatars/image-juliusomo.webp";
import maxblagunAvatar from "../images/avatars/image-maxblagun.webp";
import ramsesmironAvatar from "../images/avatars/image-ramsesmiron.webp";
import deleteIcon from "../images/icon-delete.svg";
import editIcon from "../images/icon-edit.svg";
import replyIcon from "../images/icon-reply.svg";
import "./App.css";

// Types that keep comment, reply, and user data consistent across the app.
type User = {
  username: string;
  image: {
    png: string;
    webp: string;
  };
};

type Comment = {
  id: number;
  content: string;
  createdAt: string;
  score: number;
  user: User;
  replyingTo?: string;
  replies?: Comment[];
};

type CommentData = {
  currentUser: User;
  comments: Comment[];
};

const commentData: CommentData = data;

const avatarAssets: Record<string, string> = {
  amyrobson: amyrobsonAvatar,
  juliusomo: juliusomoAvatar,
  maxblagun: maxblagunAvatar,
  ramsesmiron: ramsesmironAvatar,
};

const getAvatar = (username: string) => {
  const avatar = avatarAssets[username];
  if (!avatar) {
    throw new Error(`No avatar asset configured for "${username}"`);
  }
  return avatar;
};

const capitalizeComment = (content: string) => {
  if (!content) return content;
  return content.charAt(0).toUpperCase() + content.slice(1);
};

function CommentCard({
  comment,
  onReply,
  onEdit,
  onDelete,
}: {
  comment: Comment;
  onReply: (parentId: number, replyingTo: string, content: string) => void;
  onEdit: (commentId: number, content: string) => void;
  onDelete: (commentId: number) => void;
}) {
  // Track the visible score independently of the shared comment data.
  const [counter, setCounter] = useState(comment.score);
  // The reply form is shown only while this card is in reply mode.
  const [showReply, setShowReply] = useState(false);
  // Keep the textarea value controlled while the user types.
  const [replyText, setReplyText] = useState("");
  // Edit mode is enabled only for comments owned by the current user.
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(comment.content);
  const [isDeleting, setIsDeleting] = useState(false);

  const replyToComment = () => {
    setShowReply((open) => !open);
  };

  const editComment = () => {
    setEditText(comment.content);
    setIsEditing((editing) => !editing);
  };

  const saveEdit = () => {
    const content = capitalizeComment(editText.trim());
    if (!content) return;

    onEdit(comment.id, content);
    setIsEditing(false);
  };

  const deleteComment = () => {
    onDelete(comment.id);
    setIsDeleting(false);
  };

  // Limit score changes to non-negative values.-
  const handleClick1 = () => {
    setCounter((currentScore) => currentScore + 1);
  };

  const handleClick2 = () => {
    setCounter((currentScore) => Math.max(0, currentScore - 1));
  };

  const handleReply = () => {
    // Ignore empty submissions and trailing whitespace.
    const content = capitalizeComment(replyText.trim());
    if (!content) return;

    // Pass the targeted author and card ID back to the app state.
    onReply(comment.id, comment.user.username, content);
    setReplyText("");
    setShowReply(false);
  };

  return (
    <>
      {/* Each comment or reply is rendered from the same card component. */}
      <article
        className="comment-card"
        aria-labelledby={`comment-author-${comment.id}`}
      >
        <div
          className="comment-votes-desktop"
          aria-label={`Score: ${comment.score}`}
        >
          <span
            className="vote-icon vote-icon--plus"
            aria-hidden="true"
            onClick={handleClick1}
          />
          <span className="vote-score">{counter}</span>
          <span
            className="vote-icon vote-icon--minus"
            aria-hidden="true"
            onClick={handleClick2}
          />
        </div>

        <div className="comment-main">
          <header className="comment-header">
            <img
              className="avatar"
              src={getAvatar(comment.user.username)}
              alt={`${comment.user.username}'s avatar`}
            />
            <span
              className="comment-author"
              id={`comment-author-${comment.id}`}
            >
              {comment.user.username}
            </span>
            {comment.user.username === commentData.currentUser.username && (
              <span className="you-badge">you</span>
            )}
            <time className="comment-time">{comment.createdAt}</time>
          </header>

          {isEditing ? (
            <div className="edit-comment">
              <textarea
                className="add-comment-textarea"
                aria-label="Edit comment"
                value={editText}
                onChange={(event) => setEditText(event.target.value)}
              />
              <button className="comment-button" onClick={saveEdit}>
                UPDATE
              </button>
            </div>
          ) : (
            <p className="comment-content">
              {comment.replyingTo && (
                <span className="reply-mention">@{comment.replyingTo} </span>
              )}
              {comment.content}
            </p>
          )}
        </div>

        <div className="comment-votes" aria-label={`Score: ${counter}`}>
          <span
            className="vote-icon vote-icon--plus"
            aria-hidden="true"
            onClick={handleClick1}
          />
          <span className="vote-score">{comment.score}</span>
          <span
            className="vote-icon vote-icon--minus"
            aria-hidden="true"
            onClick={handleClick2}
          />
        </div>
        {comment.user.username === commentData.currentUser.username ? (
          <div className="owned-actions">
            <button
              className="delete-action"
              onClick={() => setIsDeleting(true)}
            >
              <img src={deleteIcon} alt="" />
              <span>Delete</span>
            </button>
            <button className="reply-action" onClick={editComment}>
              <img src={editIcon} alt="" />
              <span>Edit</span>
            </button>
          </div>
        ) : (
          <button className="reply-action" onClick={replyToComment}>
            <img src={replyIcon} alt="" />
            <span>Reply</span>
          </button>
        )}
      </article>

      {/* Opening Reply renders the form immediately below this card. */}
      {showReply && (
        <div className="reply-to-comment">
          <div className="current-user">
            <img
              className="avatar"
              src={getAvatar(commentData.currentUser.username)}
              alt={`${commentData.currentUser.username}'s avatar`}
            />
            <textarea
              className="add-comment-textarea"
              aria-label="Add a comment"
              value={replyText}
              onChange={(event) => setReplyText(event.target.value)}
              placeholder="Add a comment..."
            />
            <button className="comment-button" onClick={handleReply}>
              REPLY
            </button>
          </div>
        </div>
      )}

      {isDeleting && (
        <div className="delete-modal-backdrop" role="presentation">
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
          >
            <h2 id="delete-modal-title">Delete comment</h2>
            <p>
              Are you sure you want to delete this comment? This will remove the
              comment and can't be undone.
            </p>
            <div className="delete-modal-actions">
              <button
                className="cancel-delete-button"
                onClick={() => setIsDeleting(false)}
              >
                NO, CANCEL
              </button>
              <button className="confirm-delete-button" onClick={deleteComment}>
                YES, DELETE
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function App() {
  // Keeping comments in state makes sends and replies update the UI immediately.
  const [comments, setComments] = useState(
    [...commentData.comments].sort((a, b) => b.score - a.score),
  );
  // This value controls the new top-level comment textarea.
  const [commentText, setCommentText] = useState("");

  const addReply = (parentId: number, replyingTo: string, content: string) => {
    // A reply to a top-level comment or nested reply belongs in that
    // comment's replies array, preserving the bottom-of-list behavior.
    setComments((currentComments) =>
      currentComments.map((comment) => {
        // Replies to a top-level comment are appended to its replies.
        if (comment.id === parentId) {
          return {
            ...comment,
            replies: [
              ...(comment.replies ?? []),
              {
                id: Date.now(),
                content,
                createdAt: "Just now",
                score: 0,
                replyingTo,
                user: commentData.currentUser,
              },
            ],
          };
        }

        // Replies to nested replies are also appended to the top-level thread.
        if (comment.replies?.some((reply) => reply.id === parentId)) {
          return {
            ...comment,
            replies: [
              ...(comment.replies ?? []),
              {
                id: Date.now(),
                content,
                createdAt: "Just now",
                score: 0,
                replyingTo,
                user: commentData.currentUser,
              },
            ],
          };
        }

        return comment;
      }),
    );
  };

  const addComment = () => {
    // A top-level comment requires non-empty text.
    const content = capitalizeComment(commentText.trim());
    if (!content) return;

    // Append the current user as the author of the new comment.
    setComments((currentComments) => [
      ...currentComments,
      {
        id: Date.now(),
        content,
        createdAt: "Just now",
        score: 0,
        user: commentData.currentUser,
        replies: [],
      },
    ]);
    setCommentText("");
  };

  const editComment = (commentId: number, content: string) => {
    // Update a top-level comment or any reply that has the matching ID.
    setComments((currentComments) =>
      currentComments.map((comment) => {
        if (comment.id === commentId) {
          return { ...comment, content };
        }

        if (comment.replies?.some((reply) => reply.id === commentId)) {
          return {
            ...comment,
            replies: comment.replies.map((reply) =>
              reply.id === commentId ? { ...reply, content } : reply,
            ),
          };
        }

        return comment;
      }),
    );
  };

  const deleteComment = (commentId: number) => {
    // Remove either a top-level comment or a reply nested in a comment thread.
    setComments((currentComments) =>
      currentComments
        .filter((comment) => comment.id !== commentId)
        .map((comment) => ({
          ...comment,
          replies: comment.replies?.filter((reply) => reply.id !== commentId),
        })),
    );
  };

  return (
    <main className="comments-page">
      {/* The first-level comments are sorted by score by the initial state. */}
      <section className="comments-list" aria-label="Comments">
        {comments.map((comment) => (
          <div className="comment-thread" key={comment.id}>
            <CommentCard
              comment={comment}
              onReply={addReply}
              onEdit={editComment}
              onDelete={deleteComment}
            />

            {/* Nested replies stay separate and appear in time-added order. */}
            {comment.replies && comment.replies.length > 0 && (
              <div className="comment-replies">
                {comment.replies.map((reply) => (
                  <CommentCard
                    comment={reply}
                    onReply={addReply}
                    onEdit={editComment}
                    onDelete={deleteComment}
                    key={reply.id}
                  />
                ))}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* The bottom composer creates a new first-level comment. */}
      <div id="addcomment">
        <textarea
          className="add-comment-textarea"
          aria-label="Add a comment"
          value={commentText}
          onChange={(event) => setCommentText(event.target.value)}
          placeholder="Add a comment..."
        />
        <div className="current-user">
          <img
            className="avatar"
            src={getAvatar(commentData.currentUser.username)}
            alt={`${commentData.currentUser.username}'s avatar`}
          />

          <button className="comment-button" onClick={addComment}>
            SEND
          </button>
        </div>
      </div>
    </main>
  );
}

export default App;
