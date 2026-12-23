export default function SweetyLogo({size=44,className=''}){
  return <svg className={`sweety-logo ${className}`} width={size} height={size} viewBox="0 0 100 100" role="img" aria-label="Sweety logo" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="sweety-warm" x1="14" y1="14" x2="83" y2="62" gradientUnits="userSpaceOnUse"><stop stopColor="#F43F68"/><stop offset=".55" stopColor="#FF7657"/><stop offset="1" stopColor="#FFB72E"/></linearGradient>
      <linearGradient id="sweety-cool" x1="22" y1="52" x2="82" y2="90" gradientUnits="userSpaceOnUse"><stop stopColor="#16C79A"/><stop offset="1" stopColor="#20B8D2"/></linearGradient>
      <linearGradient id="sweety-fold" x1="42" y1="39" x2="67" y2="68" gradientUnits="userSpaceOnUse"><stop stopColor="#E94B63"/><stop offset="1" stopColor="#D99E28"/></linearGradient>
    </defs>
    <path d="M68 16 52 32C43 41 31 47 25 55c-6 8-4 17 3 22 8 6 18 4 26-4 8-8 8-19 1-26l-7-7 12-12 8 8c14 14 14 34-1 49-17 17-42 18-58 3-16-15-15-37 2-54L57 7l11 9Z" fill="url(#sweety-warm)"/>
    <path d="m17 67 17-17c9-9 20-16 27-22 7-6 17-5 23 1 7 7 6 17-1 24L66 70c-9 9-20 14-27 8-6-5-6-12-1-18l8-9 12 12-7 7c-2 2-1 4 1 5 3 1 8-3 12-7l17-17c2-2 2-5 0-7-2-2-5-2-7 0L57 60c-9 9-21 14-29 14-6 0-10-3-11-7Z" fill="url(#sweety-cool)"/>
    <path d="M51 33c-8 8-17 13-24 19-5 5-7 10-5 15 0-5 3-10 8-14 7-6 17-12 26-21l13-13-12-12-6 6 12 12-12 8Z" fill="url(#sweety-fold)" opacity=".88"/>
    <path d="m51 11 3.3 8.3 8.3 3.3-8.3 3.3-3.3 8.3-3.3-8.3-8.3-3.3 8.3-3.3L51 11Z" fill="#17141A"/>
  </svg>;
}
