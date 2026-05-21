import React from 'react';
import PanelHeader from '../common/PanelHeader';
import HomeHero from './HomeHero';
import HomePrompt from './HomePrompt';

export default function HomePanel({
  ui,
  chatbot,
  handleClose,
  onStartConversation,
  showExpand = false,
  isExpanded = false,
  onToggleExpand,
}) {
  return (
    <>
      <PanelHeader
        ui={ui}
        chatbot={chatbot}
        showLogo
        showExpand={showExpand}
        isExpanded={isExpanded}
        onToggleExpand={onToggleExpand}
        onClose={handleClose}
      />
      <div className="aisw-home">
        <HomeHero
          title={ui?.brand_welcome_message}
          subtitle={ui?.agent_default_message}
        />
        <HomePrompt placeholder={ui?.input_placeholder} onClick={onStartConversation} />
      </div>
    </>
  );
}
