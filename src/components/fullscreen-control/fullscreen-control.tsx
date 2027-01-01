import React, {useEffect, useRef, useState} from 'react';
import {Button} from 'react-bootstrap';
import PropTypes from 'prop-types';

interface FullscreenControlProps {
  elementRef: React.RefObject<HTMLElement | HTMLDivElement | null>;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_FULLSCREEN_BUTTON_STYLE: React.CSSProperties = {
  position: 'absolute',
  top: '0.5rem',
  right: '0.5rem',
  zIndex: 10,
};

const FullscreenControl: React.FC<FullscreenControlProps> = ({
  elementRef,
  className = '',
  style,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  
  useEffect(() => {
    const handleFullscreenChange = () => {
      const isCurrentlyFullscreen = Boolean(
        document.fullscreenElement &&
        (!elementRef.current || document.fullscreenElement === elementRef.current)
      );
      setIsFullscreen(isCurrentlyFullscreen);
      
      if (isCurrentlyFullscreen) requestWakeLock().then();
      else releaseWakeLock();
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      releaseWakeLock();
    };
  }, [elementRef]);
  
  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        console.log('Wake Lock is active.');
      } catch (err) {
        console.error(`${(err as Error).name}, ${(err as Error).message}`);
      }
    }
  };
  
  const releaseWakeLock = () => {
    if (wakeLockRef.current) {
      wakeLockRef.current.release().then(() => {
        wakeLockRef.current = null;
        console.log('Wake Lock is released.');
      });
    }
  };
  
  const toggleFullscreen = () => {
    if (!elementRef.current) return;
    
    if (!isFullscreen) {
      elementRef.current.requestFullscreen().catch(err => {
        console.error("Error attempting to enable full-screen mode:", err);
        alert("Não é possível entrar no modo tela cheia neste navegador. Tente em outro.");
      });
    } else document.exitFullscreen().then();
  };
  
  const buttonLabel = !isFullscreen ? 'Abrir em tela cheia' : 'Sair da tela cheia';

  return (
    <Button
      variant={!isFullscreen ? "primary" : "info"}
      size={"sm"}
      aria-label={buttonLabel}
      className={`d-flex align-items-center gap-2 flex-wrap ${className}`.trim()}
      onClick={toggleFullscreen}
      style={style ?? DEFAULT_FULLSCREEN_BUTTON_STYLE}
    >
      <i className={`bi ${!isFullscreen ? 'bi-fullscreen' : 'bi-fullscreen-exit'}`} aria-hidden="true"></i>
      <span className={"d-none d-md-inline-block text-small"}>
        {buttonLabel}
      </span>
    </Button>
  );
};

FullscreenControl.propTypes = {
  elementRef: PropTypes.shape({
    current: PropTypes.instanceOf(Element)
  }).isRequired,
  className: PropTypes.string,
  style: PropTypes.object,
};

export default FullscreenControl;
