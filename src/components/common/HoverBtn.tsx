import classes from './HoverBtn.module.css';

interface Props extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onClick'> {
  onClick: ()=>void,
  warn?: boolean,
}

const HoverBtn = ({
  children,
  className,
  onClick,
  warn,
}: Props)=> {
  return (
    <div
      data-warn={warn}
      className={`${classes.hoverBtn} ${className}`}
      onClick={(e)=> {
        e.stopPropagation();
        onClick();
      }}
    >
      {children}
    </div>
  )
}

export default HoverBtn;