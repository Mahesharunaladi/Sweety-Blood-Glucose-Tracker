import {motion} from 'framer-motion';
export const tabs=[['daily','Daily'],['monthToDate','Month-to-Date'],['monthly','Monthly']];
export default function ReportTabs({active,onChange}){return <nav className="report-tabs" aria-label="Report period">{tabs.map(([id,label])=><button key={id} className={active===id?'active':''} onClick={()=>onChange(id)}>{active===id&&<motion.span layoutId="reportTab" className="tab-highlight" transition={{type:'spring',stiffness:420,damping:32}}/>}<span>{label}</span></button>)}</nav>;}
