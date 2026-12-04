import Backdrop from '@/components/Backdrop';

import SimpleForm from './SimpleForm';
import Btn from '@/components/common/Btn';

const AddForm = ()=> {

  return (
    <Backdrop>
      <SimpleForm act='add' title='添加快捷方式'>
        <Btn
          type='submit'
        >
          添加
        </Btn>
      </SimpleForm>
    </Backdrop>
  )
}

export default AddForm;