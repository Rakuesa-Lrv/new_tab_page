import classes from './Modal.module.css';

import Backdrop from '../Backdrop';
import CloseX from './CloseX';

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  onClose: ()=>void,
}

const Modal = ({
  children,
  onClose,
  className
}: Props)=> {
  return (
    <Backdrop>
      <div
        className={`${classes.modal} ${className}`}
      >
        <CloseX
          onClick={()=> onClose()}
        />
        {children}
      </div>
    </Backdrop>
  )
}

export default Modal;