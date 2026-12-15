
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Send, MessageCircle } from '../assets/icons';

import { api } from '../api';
import { useApp } from '../AppContext';
import { useToast } from '../ToastContext';
import { acceptedPartners } from '../data/logic';
import useAsync from '../hooks/useAsync';
import { Avatar } from '../components/ui';
import Reveal from '../components/Reveal';
import { ChatMessagesSkeleton } from '../components/PageSkeleton';

function formatMessageTime(date) {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '';

  return parsedDate.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function Chat() {
  const { partnerId } = useParams();
  const navigate = useNavigate();

  const { db, currentUserId } = useApp();
  const toast = useToast();

  const partners = useMemo(
    () => acceptedPartners(db, currentUserId),
    [db, currentUserId]
  );

  const activePartner = partners.find(
    (item) => String(item.partner.id) === String(partnerId)
  )?.partner;

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const listRef = useRef(null);

  const {
    data,
    loading,
    error,
    reload,
  } = useAsync(
    () => (
      partnerId
        ? api.getMessages(partnerId)
        : Promise.resolve([])
    ),
    [partnerId],
    4000
  );

  const messages = data || [];

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop =
        listRef.current.scrollHeight;
    }
  }, [messages.length]);

  const send = async (event) => {
    event.preventDefault();

    const message = text.trim();

    if (!message || !partnerId || sending) return;

    setSending(true);

    try {
      await api.sendMessage(partnerId, message);

      setText('');
      await reload();
    } catch (err) {
      toast.error(err.message || 'Unable to send message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="page section chat-page">

      <Reveal delay={0}>
        <div className="chat-page__heading">
          <div>
            <span className="chat-page__eyebrow">
              STAY CONNECTED
            </span>

            <h1 className="page-heading">
              Messages
            </h1>

            <p className="page-sub">
              Chat with people whose connection request is accepted.
            </p>
          </div>

          <div className="chat-page__heading-icon">
            <MessageCircle size={24} />
          </div>
        </div>
      </Reveal>

      <Reveal delay={80}>
        <div className="chat">

        {/* Connection list */}

        <aside
          className="chat__list card"
          aria-label="Your connections"
        >
          <div className="chat__list-heading">
            <h2>Your connections</h2>

            <span className="chat__count">
              {partners.length}
            </span>
          </div>

          {partners.length === 0 ? (
            <div className="chat__empty-list">
              <MessageCircle size={26} />

              <p>No connections yet.</p>

              <Link to="/explore">
                Find a learning partner
              </Link>
            </div>
          ) : (
            <div className="chat__partners">
              {partners.map(({ partner }) => {
                const isActive =
                  String(partner.id) === String(partnerId);

                return (
                  <button
                    key={partner.id}
                    type="button"
                    className={`chat__partner ${
                      isActive ? 'chat__partner--active' : ''
                    }`}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => navigate(`/chat/${partner.id}`)}
                  >
                    <Avatar
                      name={partner.name}
                      size={42}
                    />

                    <span className="chat__partner-info">
                      <strong>{partner.name}</strong>
                      <small>{partner.college || 'SkillSync member'}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Conversation panel */}

        <section
          className="chat__main card"
          aria-label="Conversation"
        >
          {!activePartner ? (
            <div className="chat__placeholder">
              <div className="chat__placeholder-icon">
                <MessageCircle size={30} />
              </div>

              <h2>Select a conversation</h2>

              <p>
                Choose one of your connections to start chatting.
              </p>
            </div>
          ) : (
            <>
              <header className="chat__header">
                <div className="chat__header-person">
                  <Avatar
                    name={activePartner.name}
                    size={42}
                  />

                  <div>
                    <Link to={`/profile/${activePartner.id}`}>
                      {activePartner.name}
                    </Link>

                    <span>Connected on SkillSync</span>
                  </div>
                </div>

                <Link
                  to={`/profile/${activePartner.id}`}
                  className="chat__profile-link"
                >
                  View profile
                </Link>
              </header>

              <div
                className="chat__messages"
                ref={listRef}
                aria-live="polite"
                aria-label="Messages"
              >
                {loading && messages.length === 0 && <ChatMessagesSkeleton />}

                {error && (
                  <p className="chat__error" role="alert">
                    {error}
                  </p>
                )}

                {!loading && !error && messages.length === 0 && (
                  <div className="chat__empty">
                    <MessageCircle size={28} />

                    <strong>No messages yet</strong>

                    <span>
                      Say hello and start your learning conversation!
                    </span>
                  </div>
                )}

                {messages.map((message) => {
                  const isMine =
                    String(message.sender_id) === String(currentUserId);

                  return (
                    <div
                      key={message.message_id}
                      className={`chat__message ${
                        isMine ? 'chat__message--mine' : ''
                      }`}
                    >
                      <div className="chat__bubble">
                        <p>{message.body}</p>

                        <small>
                          {formatMessageTime(message.created_at)}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                className="chat__form"
                onSubmit={send}
              >
                <input
                  className="input chat__input"
                  type="text"
                  placeholder="Write your message..."
                  aria-label="Write your message"
                  value={text}
                  maxLength={500}
                  onChange={(event) => setText(event.target.value)}
                />

                <button
                  type="submit"
                  className="btn btn--primary chat__send"
                  disabled={sending || !text.trim()}
                >
                  <Send size={16} />

                  <span>
                    {sending ? 'Sending...' : 'Send'}
                  </span>
                </button>
              </form>
            </>
          )}
        </section>

        </div>
      </Reveal>
    </main>
  );
}
