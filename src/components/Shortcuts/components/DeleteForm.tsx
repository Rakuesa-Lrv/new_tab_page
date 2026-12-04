import Backdrop from '@/components/Backdrop';

import SimpleForm from './SimpleForm';
import useStoreField from '@/hooks/useStoreField';
import useDisplayStore from '@/hooks/useDisplayStore';
import useConfigStore from '@/hooks/useConfigStore';

import Btn from '@/components/common/Btn';


const DeleteForm = ()=> {
  const { tar, dispatch } = useStoreField(useDisplayStore, [
    'tar',
    'dispatch',
  ])

  const { shortCutList, changeShortcut } = useStoreField(useConfigStore, [
    'shortCutList',
    'changeShortcut',
  ])

  const initial = shortCutList.find(item=> item.id===tar);

  return (
    <Backdrop>
      <SimpleForm act='delete' initial={initial} title='删除快捷方式'>
        <Btn
          warn
          onClick={()=> {
            initial && changeShortcut({ type: 'DELETE', id: initial?.id })
            dispatch({ display: 'close', act: 'delete' })
          }}
        >
          删除
        </Btn>
      </SimpleForm>
    </Backdrop>
  )
}

export default DeleteForm;