import React from 'react';

interface OrnatePanelProps {
    title: string;
    children: React.ReactNode;
    scrollable?: boolean;
    className?: string;
}

export const OrnatePanel: React.FC<OrnatePanelProps> = ({
    title,
    children,
    scrollable = false,
    className = ''
}) => {
    return (
        <div className={`ornate-panel ${className}`}>
            {/* Title Banner */}
            <div className="panel-title-banner">
                <div className="title-decoration left"></div>
                <h3 className="panel-title">{title}</h3>
                <div className="title-decoration right"></div>
            </div>

            {/* Content */}
            <div className={`panel-content ${scrollable ? 'panel-scrollable' : ''}`}>
                {children}
            </div>
        </div>
    );
};
