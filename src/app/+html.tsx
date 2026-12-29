import { ScrollViewStyleReset, useServerDocumentContext } from 'expo-router/html';
import type { PropsWithChildren } from 'react';

const serviceWorker = `
if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('/sw.js');
  });
}
`;

export default function Root({ children }: PropsWithChildren) {
  const { headNodes, bodyNodes, htmlAttributes, bodyAttributes } = useServerDocumentContext();

  return <html lang="en" {...htmlAttributes}>
    <head>
      <meta charSet="utf-8" />
      <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
      <meta name="viewport" content="width=device-width, initial-scale=1, minimum-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover" />
      <meta name="theme-color" content="#000000" />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content="Fresh Spices" />
      <link rel="manifest" href="/manifest.json" />
      <link rel="apple-touch-icon" href="/icon-192.png?v=3" />
      <script dangerouslySetInnerHTML={{ __html: `
        function syncAppHeight() {
          var viewport = window.visualViewport;
          var height = Math.round((viewport && viewport.height) || window.innerHeight || document.documentElement.clientHeight);
          var width = Math.round((viewport && viewport.width) || window.innerWidth || document.documentElement.clientWidth);
          if (height > 0) document.documentElement.style.setProperty('--app-height', height + 'px');
          if (width > 0) document.documentElement.style.setProperty('--app-width', width + 'px');
        }
        function enableDevSelect() {
          var host = location.hostname;
          if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || location.port === '8081') {
            document.documentElement.classList.add('allow-select');
          }
        }
        function lockZoom(event) { event.preventDefault(); }
        function lockPinch(event) { if (event.touches && event.touches.length > 1) event.preventDefault(); }
        enableDevSelect();
        syncAppHeight();
        window.addEventListener('resize', syncAppHeight);
        window.addEventListener('pageshow', syncAppHeight);
        window.addEventListener('orientationchange', syncAppHeight);
        if (window.visualViewport) {
          window.visualViewport.addEventListener('resize', syncAppHeight);
          window.visualViewport.addEventListener('scroll', syncAppHeight);
        }
        document.addEventListener('gesturestart', lockZoom, { passive: false });
        document.addEventListener('gesturechange', lockZoom, { passive: false });
        document.addEventListener('touchmove', lockPinch, { passive: false });
      ` }} />
      <script dangerouslySetInnerHTML={{ __html: serviceWorker }} />
      <ScrollViewStyleReset />
      <style dangerouslySetInnerHTML={{ __html: `
        html {
          width: 100%;
          max-width: 100%;
          touch-action: manipulation;
          -webkit-text-size-adjust: 100%;
          text-size-adjust: 100%;
        }
        html, body, #root {
          width: 100%;
          max-width: 100%;
          height: 100%;
          height: var(--app-height, 100%);
          min-height: 100%;
          min-height: -webkit-fill-available;
          background: #000000;
          overflow: hidden;
        }
        body, body * {
          -webkit-user-select: none;
          user-select: none;
          -webkit-touch-callout: none;
        }
        input, textarea, [contenteditable="true"] {
          -webkit-user-select: text;
          user-select: text;
          -webkit-touch-callout: default;
          font-size: 16px;
        }
        input, textarea, input:focus, textarea:focus, input:focus-visible, textarea:focus-visible {
          outline: none !important;
          box-shadow: none !important;
          -webkit-tap-highlight-color: transparent;
        }
        html.allow-select body, html.allow-select body * {
          -webkit-user-select: text;
          user-select: text;
          -webkit-touch-callout: default;
        }
        :where(button, [role="button"]) {
          -webkit-appearance: none;
          appearance: none;
          border-width: 0;
          border-style: solid;
          outline: none;
          -webkit-tap-highlight-color: transparent;
        }
        :where(button, [role="button"]):focus, :where(button, [role="button"]):focus-visible {
          outline: none;
        }
      ` }} />
      {headNodes}
    </head>
    <body {...bodyAttributes} style={{ backgroundColor: '#000000' }}>
      {children}
      {bodyNodes}
    </body>
  </html>;
}
