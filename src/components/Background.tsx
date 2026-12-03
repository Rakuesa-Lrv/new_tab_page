import classes from './Background.module.css';

import useStoreField from '@/hooks/useStoreField';

import defbg from '@/assets/EV_A07.png'
import useDisplayStore from '@/hooks/useDisplayStore';
import useConfigStore from '@/hooks/useConfigStore';
import { getAllBg, getBg } from '@/utils/db';
import { useEffect, useState, type CSSProperties } from 'react';

interface Props extends React.HTMLAttributes<HTMLDivElement> {}

const Background = ({
  children,
}: Props)=> {

  const { dispatch } = useStoreField(useDisplayStore, ['dispatch']);

  const { background } = useStoreField(useConfigStore, [
    'background'
  ])

  const [bg, setBg] = useState('');

  const fetchBg = async (key: string)=> {
    const newBg = await getBg(key);
    URL.revokeObjectURL(bg);
    newBg && setBg(URL.createObjectURL(newBg?.blob));
  }

  useEffect(()=> {
    fetchBg(background.key);
  }, [background.key]);

  return (
    <div
      key={background.key}
      className={classes.bg}
      style={{
        '--bgi': `url(${bg? bg: defbg})`,
        '--blur': background.blur,
        '--inset': '-20px'
      }as CSSProperties}
      onClick={(e)=> {
        e.stopPropagation();
        e.currentTarget===e.target && (dispatch({ display: 'close', act: 'reverse' }));
      }}
    >
      {children}
    </div>
  )
}

export default Background;