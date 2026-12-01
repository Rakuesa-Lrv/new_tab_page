import { useState } from 'react';
import classes from './Radio.module.css';
import useStoreField from '@/hooks/useStoreField';
import useConfigStore from '@/hooks/useConfigStore';

type value = string | number | `${number}`;

interface OptionRec<T extends value> {
  value: T, 
  label?: string,
  key?: string
}

export type Option<T extends value> = 
| OptionRec<T>
| OptionRec<T>['value']
;

const isOptionRec = <T extends value>(item: Option<T>): item is OptionRec<T> => (typeof item === 'object');
// const isClosure = <T extends value>(checked: Props<T>['checked']): checked is ((option: OptionRec<T>)=>boolean) => (typeof checked === 'function');

interface Props<T extends value> extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  options: Option<T>[],
  onChange: (value: T)=> void,
}

const Radio = <T extends value>({
  name,
  options,
  style,
  className,
  onChange,
}: Props<T>)=> {
  const { background } = useStoreField(useConfigStore, [
    'background',
  ]);

  const [val, setVal] = useState(`${parseInt(background.blur)}`);

  return (
    <div
      className={`${classes.radio} ${className}`}
      style={style}
    >
      {options.map(item=> {
        let value: T;
        let label: string;
        let key: string;

        isOptionRec(item)
        ? (()=> {
          item.label = item.label || item.value.toString();
          item.key = item.key || item.value.toString();
          ({ value, label, key } = item);
        })()
        : (()=> {
          value = item;
          label = item.toString();
          key = item.toString();
        })();
        return (
          <label
            className={classes.label}
            key={key}
          >
            <input 
              type='radio' 
              name={name} 
              value={value} 
              checked={val === value.toString()}
              className={classes.radioItem} 
              onChange={(e)=> {
                setVal(e.currentTarget.value);
                onChange(value);
              }}
            />
            <span> {label} </span>
          </label>
        )
      })}
    </div>
  )
}

export default Radio;