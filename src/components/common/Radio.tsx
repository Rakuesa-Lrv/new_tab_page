import classes from './Radio.module.css';

type value = string | number | `${number}`;

interface OptionRec<T extends value> {
  value: T, 
  label?: string,
}

export type Option<T extends value> = 
| OptionRec<T>
| OptionRec<T>['value']
;

const isOptionRec = <T extends value>(item: Option<T>): item is OptionRec<T> => (typeof item === 'object');
const isClosure = <T extends value>(checked: Props<T>['checked']): checked is ((option: OptionRec<T>)=>boolean) => (typeof checked === 'function');

interface Props<T extends value> extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onClick'| 'checked'> {
  options: Option<T>[],
  checked: boolean | ((option: OptionRec<T>)=>boolean) | undefined
  onClick: (value: T)=> void,
}

const Radio = <T extends value>({
  name,
  options,
  checked,
  style,
  className,
  onClick,
}: Props<T>)=> (
  <div
    className={`${classes.radio} ${className}`}
    style={style}
  >
    {options.map(item=> {
      let value: T;
      let label: string;

      isOptionRec(item)
      ? (()=> {
        item.label = item.label || item.value.toString();
        ({ value, label } = item);
      })()
      : (()=> {
        value = item;
        label = item.toString();
      })();
      return (
        <label
          className={classes.label}
        >
          <input 
            type='radio' 
            name={name} 
            value={value} 
            checked={isClosure(checked)? (()=>checked( {value: value, label: label} ))(): checked}
            className={classes.radioItem} 
            onClick={()=> {
              onClick(value);
            }}
          />
          <span> {label} </span>
        </label>
      )
    })}
  </div>
)

export default Radio;