export default function SweetyLogo({size=44,className=''}){
  return <svg className={`sweety-logo ${className}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Sweety logo" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sweety-warm" x1="14" y1="14" x2="83" y2="62" gradientUnits="userSpaceOnUse"><stop stopColor="#F43F68"/><stop offset=".55" stopColor="#FF7657"/><stop offset="1" stopColor="#FFB72E"/></linearGradient>
      <linearGradient id="sweety-cool" x1="22" y1="52" x2="82" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="#16C79A"/><stop offset="1" stopColor="#20B8D2"/></linearGradient>
      <linearGradient id="sweety-fold" x1="42" y1="39" x2="67" y2="68" gradientUnits="userSpaceOnUse"><stop stopColor="#E94B63"/><stop offset="1" stopColor="#D99E28"/></linearGradient>
    </defs>
    <path d="M70 12 50 32c-10 10-12 23-4 31 8 9 22 8 31-1 5-5 7-11 5-17l-8-8 12-12 9 9c12 13 10 32-4 46-16 16-41 17-57 2-16-15-15-38 1-54L58 5 70 12Z" fill="url(#sweety-warm)"/>
    <path d="m31 88-12-12 21-21c10-10 23-12 31-4 9 8 8 22-1 31-5 5-11 7-17 5l-8-8-12 12 9 9c13 12 32 10 46-4 16-16 17-41 2-57-15-16-38-15-54 1L13 63l18 25Z" fill="url(#sweety-cool)"/>
    <path d="M50 32c-10 10-12 23-4 31 4 4 9 6 14 5-10-8-7-20 1-28l13-13-12-12L50 32Z" fill="url(#sweety-fold)" opacity=".9"/>
    <path d="m51 15 3.3 8.2 8.2 3.3-8.2 3.3-3.3 8.2-3.3-8.2-8.2-3.3 8.2-3.3L51 15Z" fill="#17141A"/>
  </svg>;
}
