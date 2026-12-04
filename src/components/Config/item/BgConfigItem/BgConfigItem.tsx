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
import HoverBtn from '@/components/common/HoverBtn';
import { TrashIcon } from '@radix-ui/react-icons';
import Modal from '@/components/common/Modal';
import Btn from '@/components/common/Btn';
import { current } from 'immer';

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
  arr: Bg[],
  switchBg: (record: Bg, idx: number) => Promise<void>,
  delBg:  (key: string, idx: number) => Promise<void>
}

const BgDisplay = ({
  item,
  idx,
  arr,
  switchBg,
  delBg,
}: BDProps)=> {

  const [url, setUrl] = useState<string|null>(null);

  useEffect(()=> {
    if(!item.blob) return;
    const objeceUrl = URL.createObjectURL(item.blob);
    setUrl(objeceUrl);
    return ()=> {
      url && URL.revokeObjectURL(url);
      setUrl(null);
    }
  }, [item.id]);

  const { background, setBackground } = useStoreField(useConfigStore, [
    'background',
    'setBackground',
  ]);
  const { showDeleteBg, tar, dispatch } = useStoreField(useDisplayStore, [
    'showDeleteBg',
    'tar',
    'dispatch',
  ]);

  const selected = item.id===background.key;
  const isOnly = arr.length===1;

  return (
    <>
      {showDeleteBg && tar===item.id &&
        <Modal
          className={classes.confirm}
          onClose={()=> dispatch({ act: 'deleteBg', display: 'close' })}
        >
          <p>你确定要删除这张背景图片吗?</p>
          <img 
            className={`${classes.bgImg} ${classes.confirmImg}`}
            src={url ?? undefined}
            alt={item.name}
          />
          <p>'{item.name}'将会永久失去!(真的很久!)</p>
          {selected && !isOnly && <p>(当前正在使用中 删除后会替换成历史背景中最后使用过的那一张)</p>}
          {isOnly && <p>(当前历史背景中无可替换的图片 删除后将切换到默认背景)</p>}
          <div
            className={classes.btnList}
          >
            <Btn
              warn
              onClick={async ()=> {
                delBg(item.id, idx);
                console.log(idx);
                let curr: Bg | undefined;
                selected
                ? ( curr = arr.at(-2) )
                : ( curr = arr.at(-1) );
                curr && setBackground(curr.id);
              }}
            >
              删除
            </Btn>

            <Btn
              onClick={()=> dispatch({ act: 'deleteBg', display: 'close' })}
            >
              取消
            </Btn>
          </div>
        </Modal>
      }
      <div
        className={classes.bgDisplay}
        data-selected={selected}
        onClick={async ()=> {
          await switchBg(item, idx)
        }}
      >
        <div
          className={classes.bgContain}
        >
          <img 
            className={classes.bgImg}
            src={url ?? undefined}
            alt={item.name}
          />
        </div>
        <p className={classes.bgName}>{selected && `(使用中) `}{item.name}</p>
        <HoverBtn
          warn
          onClick={()=> dispatch({ act: 'deleteBg', display: 'open', tar: item.id })}
        >
          <TrashIcon />
        </HoverBtn>
      </div>
    </>

  )
}

const BgConfigItem = ({
  className
}:Props)=> {

  const [err, setErr] = useState('');

  const { showCrop, dispatch } = useStoreField(useDisplayStore, [
    'showCrop',
    'showDeleteBg',
    'dispatch',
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
    });
  }, [setBgList]);

  return (
    <>
      { showCrop && <BgCrop  switchBg={switchBg} /> }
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
            {bgList.toReversed().map((item, idx, arr)=> ( // idx逆序 arr也是逆序
              <BgDisplay 
                key={item.id} 
                item={item}
                idx={arr.length-1 - idx} // idx正序
                arr={arr.toReversed()} // arr正序
                switchBg={switchBg}
                delBg={delBg}
              />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default BgConfigItem;