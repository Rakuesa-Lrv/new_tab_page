import classes from './BgConfigItem.module.css';

import useStoreField from '@/hooks/useStoreField';
// import { UploadIcon } from '@radix-ui/react-icons';
import uploadIcon from '@/assets/upload.svg';

import { useEffect, useState } from 'react';
import { getAllBg, addBg, type Bg } from '@/utils/db';
import useConfigStore from '@/hooks/useConfigStore';
import useDisplayStore from '@/hooks/useDisplayStore';

import BgCrop from './BgCrop';
import Radio from '@/components/common/Radio';

import type { Option } from '@/components/common/Radio';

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

const BgConfigItem = ({
  className
}:Props)=> {
  const [err, setErr] = useState('');

  const { cropImg, showCrop, dispatch } = useStoreField(useDisplayStore, [
    'cropImg',
    'showCrop',
    'dispatch'
  ])
  
  const { background, setBackground, setBlur } = useStoreField(useConfigStore, [
    'background',
    'setBackground',
    'setBlur'
  ])

  const [bgList, setBgList] = useState<Bg[]>([]);
  const fetchBgList = async ()=> {
    const list = await getAllBg();
    setBgList(list);
  }
  
  const [cropC, setCropC] = useState(false);

  useEffect(()=> {
    fetchBgList();
  },[cropC])

  return (
    <>
      {showCrop && <BgCrop setCropC={setCropC} />}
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
                checked={({value})=> (value===parseInt(background.blur))}
                onClick={(value)=> {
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
            {bgList.map(item=> (
              <div
                className={classes.bgDisplay}
                key={item.id}
                data-selected={item.id===background.key}
                onClick={()=> {
                  setBackground(item.id);
                  // URL.revokeObjectURL(background);
                }}
              >
                <div
                  className={classes.bgContain}
                >
                  <img 
                    className={classes.bgImg}
                    src={URL.createObjectURL(item.blob)} 
                    alt={item.name}
                  />
                </div>
                <p className={classes.bgName}>{item.name}</p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </>

  )
}

export default BgConfigItem;