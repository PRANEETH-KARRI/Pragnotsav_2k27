import { useState } from 'react';
import { useContent } from '../../content/ContentContext';

/* Opens the website for everybody. Only on the device of the Sys Admin, see useMayBegin */
export default function BeginButton() {
  const { openSite } = useContent();
  const [state, setState] = useState('ready');

  async function begin() {
    setState('opening');
    if (!(await openSite())) setState('failed'); // when it opens, this screen is gone
  }

  return (
    <div className="kill-screen__begin">
      <button type="button" className="btn btn--neon" onClick={begin} disabled={state === 'opening'}>
        {state === 'opening' ? 'Opening...' : 'Begin'}
      </button>
      {state === 'failed' && <p role="alert">It did not open. Check the internet and press Begin again.</p>}
    </div>
  );
}
