import Backdrop from '@/components/Backdrop';

import SimpleForm from './SimpleForm';
import useStoreField from '@/hooks/useStoreField';
import useDisplayStore from '@/hooks/useDisplayStore';
import useConfigStore from '@/hooks/useConfigStore';

import Btn from '@/components/common/Btn';

const UpdateForm = ()=> {

  const { tar } = useStoreField(useDisplayStore, [
    'tar'
  ])

  const { shortCutList } = useStoreField(useConfigStore, [
    'shortCutList',
  ])

  const initial = shortCutList.find(item=> item.id===tar);

  return (
    <Backdrop>
      <SimpleForm act='update' initial={initial} title='编辑快捷方式'>
        <Btn
          type='submit'
        >
          修改
        </Btn>
      </SimpleForm>
    </Backdrop>
  )
}

export default UpdateForm;