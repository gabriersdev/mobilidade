import React, {forwardRef, useState} from 'react';
import {Button} from "react-bootstrap";

import Clock from "@/components/clock/clock";
import FullscreenControl from "@/components/fullscreen-control/fullscreen-control";

interface IframeContentProps extends React.IframeHTMLAttributes<HTMLIFrameElement> {
  isFullscreen: boolean;
  containerRef: React.RefObject<HTMLDivElement | null>;
  loading: "eager" | "lazy";
  onReload?: () => void;
  showClock?: boolean;
}

export const IframeContent = forwardRef<HTMLDivElement, IframeContentProps>(
  function IframeContent(
    {
      isFullscreen,
      containerRef,
      loading,
      onReload,
      showClock = true,
      className = "",
      style,
      height,
      ...props
    },
    ref
  ) {
    const [refreshKey, setRefreshKey] = useState(0);
    const resolvedHeight = isFullscreen
      ? '100vh'
      : (typeof height === 'number' ? `${height}px` : (height || '500px'));
    
    return (
      <div ref={ref} style={{position: 'relative'}}>
        {showClock && (
          <div
            className="position-absolute w-100 d-flex justify-content-center"
            style={{
              bottom: '1rem',
              left: 0,
              zIndex: 15,
              pointerEvents: 'none',
            }}
          >
            <Clock/>
          </div>
        )}
        
        <div
          className="d-flex align-items-center gap-2"
          style={{position: 'absolute', top: '0.5rem', right: '0.5rem', zIndex: 10}}
        >
          <Button
            variant={"primary"}
            size={"sm"}
            aria-label="Recarregar mapa"
            className={"d-flex align-items-center gap-2 flex-wrap"}
            onClick={() => {
              if (onReload) onReload();
              setRefreshKey((prev) => prev + 1);
            }}
          >
            <i className="bi bi-arrow-clockwise" aria-hidden="true"></i>
            <span className={"d-none d-md-inline-block text-small"}>
              Recarregar mapa
            </span>
          </Button>
          
          <FullscreenControl elementRef={containerRef} style={{}}/>
        </div>
        
        <iframe
          key={refreshKey}
          className={`rounded ${className}`.trim()}
          style={{
            width: '100%',
            height: resolvedHeight,
            border: 'none',
            display: 'block',
            visibility: loading === "lazy" ? 'hidden' : 'visible',
            ...style,
          }}
          {...props}
        />
      </div>
    );
  }
);

IframeContent.displayName = 'IframeContent';
