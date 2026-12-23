export default function SweetyLogo({size=44,className=''}){
  return <img className={`sweety-logo ${className}`} width={Math.round(size*.89)} height={size} src="/sweety-mark.svg" alt="Sweety logo"/>;
}
