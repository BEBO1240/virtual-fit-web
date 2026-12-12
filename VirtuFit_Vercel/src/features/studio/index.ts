import {setupCompareSlider} from './compareSlider';
import {setupLayerPanel} from './layerPanel';
import {initQrSession, setupPhoneTransfer} from './phoneTransfer';
import {setupPhotoSources} from './photoSources';
import {removePortrait, renderStudioStage, updateComparePosition} from './stage';
import {appState} from '../../state/appState';
import {byId} from '../../lib/dom';
import {onViewChange} from '../navigation';

/** Connects everything on the Studio page. */
export function setupStudio(): void {
  setupPhotoSources();
  setupPhoneTransfer();
  setupCompareSlider();
  setupLayerPanel();

  byId('btn-remove-photo').addEventListener('click', removePortrait);

  onViewChange((view) => {
    if (view !== 'studio') return;
    renderStudioStage();
    if (!appState.qrSessionId) initQrSession();
  });

  updateComparePosition(50);
}
