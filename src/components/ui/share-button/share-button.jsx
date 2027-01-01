import {useEffect, useRef, useState} from "react";
import PropTypes from "prop-types";
import {Button} from "react-bootstrap";
import {Tooltip} from "bootstrap";

import {TIMING} from "@/resources/constants.js";

const DEFAULT_TOOLTIP_TITLE = "Clique para copiar";

function ShareButton({fallbackTitle, shareText}) {
  const btnShareRef = useRef(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const [messageTooltip, setMessageTooltip] = useState("");

  useEffect(() => {
    const buttonElement = btnShareRef.current;
    if (!buttonElement || !showTooltip) return;

    buttonElement.title = messageTooltip;
    const tooltip = new Tooltip(buttonElement);
    tooltip.show();

    const timer = setTimeout(() => {
      tooltip.hide();
      tooltip.dispose();
      if (btnShareRef.current) {
        btnShareRef.current.title = DEFAULT_TOOLTIP_TITLE;
      }
      setShowTooltip(false);
    }, TIMING.SHARE_TOOLTIP_MS);

    return () => {
      clearTimeout(timer);
      tooltip.dispose();
    };
  }, [showTooltip, messageTooltip]);

  async function handleShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: document.title || fallbackTitle,
          text: shareText,
          url: window.location.href,
        });
      } catch (error) {
        if (error?.name !== "AbortError") {
          console.error(error);
        }
      }
      return;
    }

    const instanceURL = new URL(window.location);
    await navigator.clipboard.writeText(`${instanceURL.origin}${instanceURL.pathname}`);

    if (Notification.permission === "granted") {
      setMessageTooltip("Link copiado!");
      setShowTooltip(true);
      return;
    }

    if (Notification.permission !== "denied") {
      const permission = await Notification.requestPermission();
      if (permission === "granted") {
        new Notification("Link copiado!");
      }
    }
  }

  return (
    <Button
      variant="info"
      size="sm"
      className="d-inline-flex gap-1 align-items-center"
      ref={btnShareRef}
      onClick={handleShare}
    >
      <span>Compartilhar</span>
      <i className="bi bi-share text-small" aria-hidden="true"></i>
    </Button>
  );
}

ShareButton.propTypes = {
  fallbackTitle: PropTypes.string.isRequired,
  shareText: PropTypes.string.isRequired,
};

export default ShareButton;
