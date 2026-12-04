import classes from './Btn.module.css';

interface Props extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onClick?: ()=>void,
  warn?: boolean,
}
const Btn = ({
  children,
  type = 'button',
  className,
  warn,
  onClick,
}: Props)=> {
  return (
    <button
      className={`${classes.btn} ${className}`}
      data-warn={warn}
      type={type}
      onClick={(e)=> {
        type!=='submit' && e.preventDefault();
        onClick && onClick();
      }}
    >
      {children}
    </button>
  )
}

export default Btn;