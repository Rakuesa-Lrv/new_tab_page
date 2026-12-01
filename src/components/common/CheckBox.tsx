import classes from './CheckBox.module.css';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {}

const CheckBox = ({
  disabled,
  checked,
  name,
  onChange,
}: Props)=> {
  return (
    <input 
      className={classes.checkBox}
      disabled={disabled}
      checked={checked}
      type='checkbox' 
      name={name}
      onChange={onChange}
    />
  )
}

export default CheckBox;