import { create } from "zustand";
import { combine, persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { engine } from "@/utils/searchEngine";
import { wxtLocalStorage } from "@/utils/storage";

export interface Shortcut {
  id: string,
  url: string,
  iconUrl: string,
  name: string,
}

interface Background {
  key: string,
  blur: `${number}px`,
}

const isBlurPx = (blur: string):  blur is Background['blur'] => (blur.includes('px'));

interface StateV1 {
  defaultEngine: engine,
  shortCutList: Shortcut[],
  background: string,
}
interface State {
  defaultEngine: engine,
  shortCutList: Shortcut[],
  background: Background,
}
type PersistState = StateV1 | State;

const isStateV1 = (state: PersistState): state is StateV1 => ( typeof state.background === 'string' );

type changeShortcutAction = 
| { type: 'PUSH', shortcut: Omit<Shortcut, 'id'> }
| { type: 'UPDATE', shortcut: Shortcut }
| { type: 'DELETE', id: Shortcut['id'] }
;

const useConfigStore = create(persist(immer(combine(
  {
    defaultEngine: 'Google',
    shortCutList: [],
    background: {
      key: '',
      blur: '0px',
    },
  } as State,
  (set)=> ({
    setEngine: (engine: engine)=> {
      set(draft=> {
        draft.defaultEngine = engine;
      })
    },
    changeShortcut: (action: changeShortcutAction)=> {
      set(draft=> {
        switch(action.type) {
          case "PUSH": {
            draft.shortCutList.push({
              ...action.shortcut, 
              id: crypto.randomUUID(),
            })
            break;
          }
          case "UPDATE": {
            const sc = draft.shortCutList;
            const idx = sc.findIndex(item=> item.id===action.shortcut.id);
            draft.shortCutList[idx] = {...action.shortcut};
            break;
          }
          case "DELETE": {
            const sc = draft.shortCutList;
            const idx = sc.findIndex(item=> item.id===action.id);
            draft.shortCutList.splice(idx, 1);
            break;
          }
        }
      })
    },
    setBackground: (key: string)=> {
      set(draft=> {
        draft.background.key = key;
      })
    },
    setBlur: (blur: Background['blur'] | `${number}`)=> {
      set(draft=> {
        draft.background.blur = isBlurPx(blur)? blur: `${blur}px`;
      })
    }
  })
)), { 
  name: '_ZN_config_storge',
  version: 2,
  storage: wxtLocalStorage<State>(),
  skipHydration: true,
  migrate: (persisted: any, version)=> {
    // console.log(persisted, version);
    
    const state = persisted as PersistState;
    if(version===1 && isStateV1(state)) {
      return {
        ...state,
        background: { key: state.background, blur: '0px' }
      } as State
    }
    return persisted;
  }
}));

export default useConfigStore;