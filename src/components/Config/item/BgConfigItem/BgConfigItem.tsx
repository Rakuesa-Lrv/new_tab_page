import classes from './BgConfigItem.module.css';

import useStoreField from '@/hooks/useStoreField';
import uploadIcon from '@/assets/upload.svg';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAllBg, type Bg, putBg, deleteBg } from '@/utils/db';
import useConfigStore from '@/hooks/useConfigStore';
import useDisplayStore from '@/hooks/useDisplayStore';

import BgCrop from './BgCrop';
import Radio from '@/components/common/Radio';

import type { Option } from '@/components/common/Radio';
import { useImmer } from 'use-immer';
import CloseX from '@/components/common/CloseX';

interface Props extends React.HTMLAttributes<HTMLDivElement> {}

const blurOptions = [
  {
    label: '无',
    value: 0
  }, {
    label: '轻',
    value: 4
  }, {
    label: '中',
    value: 8
  }, {
    label: '重',
    value: 16
  },
] as Option<number>[];

interface BDProps {
  item: Bg,
  idx: number,
  switchBg: (record: Bg, idx: number) => Promise<void>,
  deleteBg:  (key: string, idx: number) => Promise<void>
}

const BgDisplay = ({
  item,
  idx,
  switchBg,
  deleteBg,
}: BDProps)=> {
  const url = useMemo(()=> URL.createObjectURL(item.blob), [item.blob]);

  useEffect(()=> (()=> URL.revokeObjectURL(url)), [url]);

  const { background, setBackground } = useStoreField(useConfigStore, [
    'background',
    'setBackground',
  ])

  return (
    <div
      className={classes.bgDisplay}
      data-selected={item.id===background.key}
      onClick={async ()=> {
        await switchBg(item, idx)
      }}
    >
      <div
        className={classes.bgContain}
      >
        <img 
          className={classes.bgImg}
          src={url}
          alt={item.name}
        />
      </div>
      <p className={classes.bgName}>{item.name}</p>
      <CloseX 
        onClick={async ()=> {
          deleteBg(item.id, idx);
        }} 
      />
    </div>
  )
}

const BgConfigItem = ({
  className
}:Props)=> {

  const [err, setErr] = useState('');

  const { showCrop, dispatch } = useStoreField(useDisplayStore, [
    'showCrop',
    'dispatch'
  ])
  
  const { background, setBackground, setBlur } = useStoreField(useConfigStore, [
    'background',
    'setBackground',
    'setBlur'
  ])

  const [bgList, setBgList] = useImmer<Bg[]>([]);

  useEffect(()=> {
    ;(async ()=> {
      const list = await getAllBg();
      setBgList(list);
    })();
  }, []);

  const switchBg = useCallback(async (record: Bg, idx: number)=> {
    const newDate = Math.max(Date.now(), (bgList.at(-1)?.date ?? 0)+1);
    const newBg: Bg = { ...record, date: newDate };
    const key = await putBg(newBg);
    setBackground(key);
    setBgList(draft=> {
      draft.splice(idx, 1);
      draft.push(newBg);
    })
  }, [setBgList]);

  const delBg = useCallback(async (key: string, idx: number)=> {
    await deleteBg(key);
    setBgList(draft=> {
      draft.splice(idx, 1);
      const bg = draft.at(-1);
      bg && setBackground(bg?.id);
    });
  }, [setBgList]);

  return (
    <>
      {showCrop && <BgCrop  switchBg={switchBg} />}
      <div
        className={`${classes.bgConfig} ${className}`}
      >
        <div
          className={classes.edit}
        >
          <p>背景图像编辑</p>
          <div
            className={classes.editItem}
          >
          <div
              className={classes.blur}
            >
              背景模糊:
              <Radio
                name='blur'
                options={blurOptions}
                onChange={(value)=> {
                  setBlur(`${value}px`);
                }}
              />
            </div>
          </div>

        </div>
        <div className={classes.separator} ></div>
        <div
          className={classes.bgHistory}
        >
          <p>历史背景</p>
          <div
            className={classes.bgGrid}
          >
            <label>
              <div
                className={`${classes.bgDisplay} ${classes.uploadDisplay}`}
              >
                <div
                  className={classes.bgContain}
                >
                  <img 
                    className={classes.bgImg}
                    src={uploadIcon} 
                  />
                </div>
                <span>
                  上传自定义背景
                </span>
              </div>
              <input 
                type='file' 
                name='background' 
                className='sr-only'
                accept='image/png, image/jpeg, image/bmp' 
                onChange={(e)=> {
                  const curr = e.currentTarget;
                  const file = curr.files?.[0];
                  if(!file) {
                    setErr('获取图像失败');
                    return;
                  };
                  dispatch({ act: 'crop', display: 'open', cropImg: { url: URL.createObjectURL(file), name: file.name  }});
                }}
              />
            </label>
            {bgList.toReversed().map((item, idx, arr)=> (
              // idx 逆序
              <BgDisplay 
                key={item.id} 
                item={item}
                idx={arr.length-1 - idx} // idx正序
                switchBg={switchBg}
                deleteBg={delBg}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default BgConfigItem;