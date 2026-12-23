import {motion} from 'framer-motion';
export default function ValidationBanner({message}){return message?<motion.div key={message} initial={{x:0}} animate={{x:[0,-7,7,-4,4,0]}} role="alert" className="alert">{message}</motion.div>:null;}
