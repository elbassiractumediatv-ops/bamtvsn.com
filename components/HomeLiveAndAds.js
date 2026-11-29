'use client';

import { useEffect, useRef, useState } from 'react';
import AdvertisementPlaylist from '@/components/AdvertisementPlaylist';

// YouTube's channel live_stream endpoint resolves to the current broadcast,
// rather than replaying a previously hard-coded video after the stream ends.
const CHANNEL_ID = 'UC7VnuAmqfg2ZFXcP4VozLyw';
const CHANNEL_URL = 'https://www.youtube.com/channel/' + CHANNEL_ID;
const LIVE_EMBED_URL = `https://www.youtube.com/embed/live_stream?channel=${CHANNEL_ID}&autoplay=1&mute=1&playsinline=1&enablejsapi=1&rel=0`;

export default function HomeLiveAndAds({ ads = [], showAds = true, showChannelLink = true }) {
  const frameRef = useRef(null);
  const playerRef = useRef(null);
  const retryRef = useRef(null);
  const [isLive, setIsLive] = useState(false);
  const [liveReady, setLiveReady] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let apiWait = null;
    let statePoll = null;

    const clearPlayer = () => {
      if (statePoll) window.clearInterval(statePoll);
      statePoll = null;
      try { playerRef.current?.destroy(); } catch {}
      playerRef.current = null;
      if (frameRef.current) frameRef.current.innerHTML = '';
    };

    const scheduleRetry = () => {
      if (cancelled || retryRef.current) return;
      retryRef.current = window.setTimeout(() => {
        retryRef.current = null;
        setIsLive(false);
        setLiveReady(false);
        setSoundEnabled(false);
        clearPlayer();
        boot();
      }, 30000);
    };

    const boot = () => {
      if (cancelled || !window.YT?.Player || !frameRef.current || playerRef.current) return;
      const iframe = document.createElement('iframe');
      iframe.src = LIVE_EMBED_URL;
      iframe.title = 'Direct BAM TV SN';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.className = 'bam-home-live-embed';
      iframe.id = 'bam-home-live-youtube';
      frameRef.current.replaceChildren(iframe);

      playerRef.current = new window.YT.Player(iframe, {
        events: {
          onReady: (event) => {
            if (cancelled) return;
            setLiveReady(true);
            try { event.target.mute(); event.target.playVideo(); } catch {}
          },
          onStateChange: (event) => {
            if (cancelled || !window.YT) return;
            if (event.data === window.YT.PlayerState.PLAYING) {
              setIsLive(true);
              setLiveReady(true);
            } else if (event.data === window.YT.PlayerState.ENDED) {
              setIsLive(false);
              setSoundEnabled(false);
              scheduleRetry();
            }
          },
          onError: () => {
            if (cancelled) return;
            setIsLive(false);
            setLiveReady(true);
            setSoundEnabled(false);
            scheduleRetry();
          }
        }
      });

      statePoll = window.setInterval(() => {
        const player = playerRef.current;
        if (!player?.getPlayerState || !window.YT) return;
        const state = player.getPlayerState();
        if (state === window.YT.PlayerState.PLAYING) {
          setIsLive(true);
          setLiveReady(true);
        } else if (state === window.YT.PlayerState.ENDED) {
          setIsLive(false);
          setSoundEnabled(false);
          scheduleRetry();
        }
      }, 2000);
    };

    const loadApi = () => {
      if (window.YT?.Player) { boot(); return; }
      let existing = document.querySelector('script[data-bam-youtube-api]');
      if (!existing) {
        existing = document.createElement('script');
        existing.src = 'https://www.youtube.com/iframe_api';
        existing.async = true;
        existing.dataset.bamYoutubeApi = 'true';
        document.head.appendChild(existing);
      }
      apiWait = window.setInterval(() => {
        if (window.YT?.Player) {
          window.clearInterval(apiWait);
          apiWait = null;
          boot();
        }
      }, 250);
    };

    loadApi();
    return () => {
      cancelled = true;
      if (apiWait) window.clearInterval(apiWait);
      if (statePoll) window.clearInterval(statePoll);
      if (retryRef.current) window.clearTimeout(retryRef.current);
      clearPlayer();
    };
  }, []);

  const enableLiveSound = () => {
    const player = playerRef.current;
    if (!player) return;
    try {
      player.unMute();
      player.setVolume(100);
      player.playVideo();
      setSoundEnabled(true);
    } catch {
      setSoundEnabled(false);
    }
  };

  return (
    <div className={'bam-live-ads-layout' + (showAds ? '' : ' bam-live-player-only')}>
      <section className="bam-home-live" aria-label="Direct YouTube BAM TV SN">
        <div className="bam-home-live-heading">
          <span className={isLive ? 'bam-live-dot is-live' : 'bam-live-dot'} />
          {isLive ? 'BAM TV SN · EN DIRECT' : 'BAM TV SN · PROCHAIN DIRECT'}
        </div>
        <div className="bam-home-live-frame">
          <div ref={frameRef} className={'bam-home-live-player' + (isLive ? ' is-live' : ' is-offline')} />
          {!isLive && (
            <div className="bam-home-live-offline">
              <strong>BAM TV SN</strong>
              <span>{liveReady ? 'Aucun direct actuellement' : 'Vérification du direct…'}</span>
              <small>Prochain direct bientôt</small>
            </div>
          )}
          {isLive && !soundEnabled && <button type="button" className="bam-live-sound-button" onClick={enableLiveSound}>Activer le son du direct</button>}
        </div>
        {showChannelLink && <a className="bam-home-live-channel" href={CHANNEL_URL} target="_blank" rel="noopener noreferrer">Voir la chaîne BAM TV SN sur YouTube ↗</a>}
      </section>
      {showAds && <section className="bam-home-ad-column" aria-label="Playlist publicitaire">
        <div className="bam-home-ad-heading">ESPACE PUBLICITAIRE</div>
        <AdvertisementPlaylist ads={ads} variant="hero" paused={isLive} />
        {isLive && <p className="bam-ad-paused-note">Publicités en pause pendant le direct</p>}
      </section>}
    </div>
  );
}
