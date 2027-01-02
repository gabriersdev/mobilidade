import React, {useEffect, useRef, useState} from 'react';
import OverlayTrigger from "react-bootstrap/OverlayTrigger";
import Tooltip from "react-bootstrap/Tooltip";
import {IframeContent} from "@/components/async-iframe/iframe-content";

interface AsyncIframeProps extends React.IframeHTMLAttributes<HTMLIFrameElement> {
  placeholder?: React.ReactNode;
  showClock?: boolean;
}

const AsyncIframe: React.FC<AsyncIframeProps> = (
  {
    title,
    placeholder,
    showClock = true,
    ...props
  }
) => {
  const [loading, setLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const handleLoad = () => setLoading(false);
  const handleReload = () => setLoading(true);
  
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(
        document.fullscreenElement &&
        containerRef.current &&
        document.fullscreenElement === containerRef.current
      ));
    };
    
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);
  
  const defaultPlaceholder = (
    <div className="placeholder-glow w-100 h-100 rounded">
      <span className="placeholder w-100 h-100 rounded"/>
    </div>
  );
  
  const containerClasses = `rounded bg-body ${!loading ? 'border' : ''}`.trim();
  const iframeContent = (
    <IframeContent
      {...props}
      title={title}
      onLoad={handleLoad}
      onReload={handleReload}
      loading={loading ? "lazy" : "eager"}
      isFullscreen={isFullscreen}
      containerRef={containerRef}
      showClock={showClock}
    />
  );
  
  return (
    <div
      ref={containerRef}
      className={containerClasses}
      style={{position: 'relative', width: '100%', height: '100%'}}
    >
      {loading && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            zIndex: 20,
          }}
        >
          {placeholder || defaultPlaceholder}
        </div>
      )}
      
      {title ? (
        <OverlayTrigger
          overlay={
            <Tooltip>
              <span>{title}</span>
            </Tooltip>
          }
        >
          {iframeContent}
        </OverlayTrigger>
      ) : (
        iframeContent
      )}
    </div>
  );
};

export default AsyncIframe;
