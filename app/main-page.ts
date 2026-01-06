import { Dialogs, EventData, Page, isAndroid, isIOS } from '@nativescript/core'
import { NStudioAudioRecorder } from './nstudio-view-model'
import {check as checkPermission, isPermResultAuthorized, openSettings, request as requestPermission} from "@nativescript-community/perms"
import { NativescriptAudioRecorder } from './nativescript-audio-view-model'
import Theme from "@nativescript/theme";
Theme.setMode(Theme.Light);

export async function navigatingTo(args: EventData) {
  const page = <Page>args.object
  // await checkAndRequestPermissions()
  // page.bindingContext = new NStudioAudioRecorder()
  page.bindingContext = new NativescriptAudioRecorder()
}

export async function checkAndRequestPermissions() {
  try {
    console.log('storage', checkPermission('storage'))
    const recordResult = await requestPermission('android.permission.RECORD_AUDIO')
    console.log('record permission', recordResult)
    const storageResult = await requestPermission('storage', {read:true, write:true})
    console.log('storage permission', storageResult)
  } catch (error) {
    console.log(error);
  }

}
