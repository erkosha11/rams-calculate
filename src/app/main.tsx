import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ConfigProvider } from 'antd'
import '../styles/index.scss'
import { App } from './App.tsx'
import 'antd/dist/reset.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: 'var(--primary)',
          borderRadius: 8,
        },
        components: {
          Slider: {
            handleColor: 'var(--primary)',
            trackBg: 'var(--primary)',
            railSize: 1,
          },
          Button: {
            borderRadiusLG: 8,
            controlHeight: 50,
            colorTextLightSolid: 'var(--card-bg)',
            colorPrimary: 'var(--primary)',
            colorPrimaryHover: 'var(--primary)',
          },
          Select: {
            optionActiveBg: 'var(--secondary)',
            optionSelectedBg: 'var(--primary)',
            optionSelectedColor: 'var(--card-bg)',
            multipleItemBg: 'var(--secondary)',
            fontSize: 15,
            optionFontSize: 15,
          },
          Card: {
            bodyPadding: 0,
          },
          Table: {
            headerBg: '#2E3130',
            headerColor: 'var(--card-bg)',
          },
          InputNumber: {
            activeBorderColor: 'var(--primary)',
          },
        },
      }}
    >
      <App />
    </ConfigProvider>
  </StrictMode>
)
