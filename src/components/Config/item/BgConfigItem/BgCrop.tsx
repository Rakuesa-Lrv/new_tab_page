import classes from './BgCrop.module.css';
import Backdrop from '@/components/Backdrop';

import CloseX from '@/components/common/CloseX';
import { useState } from 'react';

import Cropper, { type Area } from 'react-easy-crop';
import { createBg, putBg } from '@/utils/db';
import useStoreField from '@/hooks/useStoreField';
import useDisplayStore from '@/hooks/useDisplayStore';
import getCropped from '@/utils/getCropped';
import useConfigStore from '@/hooks/useConfigStore';

import type { Bg } from '@/utils/db';

interface Props {
  switchBg: (record: Bg, idx: number) => Promise<void>,
}

const BgCrop = ({
  switchBg
}: Props)=> {

  const { cropImg, dispatch } = useStoreField(useDisplayStore, [
    'cropImg',
    'dispatch'
  ])

  const { setBackground } = useStoreField(useConfigStore, [
    'setBackground',
  ])

  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area|null>(null);
  const [isDisable, setIsDisable] = useState(false);

  const handleCrop = async ()=> {
    if(!croppedAreaPixels) return;
    setIsDisable(true);
    try {
      const blob = await getCropped(cropImg.url, croppedAreaPixels);
      const file = new File([blob], cropImg.name)
      const bg = createBg(file);
      const key = await putBg(bg);
      dispatch({ act: 'crop', display: 'close' });
      setIsDisable(false);
      setBackground(key);
      switchBg(bg, Number.MAX_SAFE_INTEGER);
    }catch {
      console.error('crop error');
    }
  }

  return (
    <Backdrop>

      <div
        className={classes.cropContainer}
        style={{
          pointerEvents: isDisable? 'none': 'auto',
          cursor: isDisable? 'not-allowed': 'auto',
        }}
      >
        
        <Cropper
          image={cropImg.url}
          crop={crop}
          zoom={zoom}
          aspect={16/9}
          onCropChange={setCrop}
          onZoomChange={setZoom}
          onCropComplete={(croppedArea: Area, croppedAreaPixels: Area) => {
            setCroppedAreaPixels(croppedAreaPixels);
          }}
        />
        <button
          className={classes.cropBtn}
          onClick={handleCrop}
        >
          裁剪
        </button>

        <CloseX 
          className={classes.cropClose}
          onClick={()=> {
            dispatch({ act: 'crop', display: 'close' })
            URL.revokeObjectURL(cropImg.url);
          }}
        />
        { isDisable && 
          <div className={classes.tips}>
            <p>
              图像上传中...
            </p>
          </div> 
        }
      </div>
    </Backdrop>

  )
}

export default BgCrop;