import { Dialogs, File, knownFolders, Observable, isAndroid, isIOS, Utils, path } from '@nativescript/core'
// import { AudioRecorder, AudioRecorderOptions } from '@angelengineering/audio-recorder';
import {
  AudioRecorder,
  AudioRecorderOptions
} from '@nstudio/nativescript-audio-recorder';

export class NStudioAudioRecorder extends Observable {
 private _recorder: AudioRecorder;
  private recordedAudioFile
  public isRecording:boolean;
  constructor() {
    super()
    this._recorder = new AudioRecorder();
  }
  public async startRecordingAudio() {
    if (!AudioRecorder.DEVICE_CAN_RECORD()) {
      console.log('crud, this device cannot record audio');
      return;
    }

    const audioFolder = knownFolders.externalDocuments()
      // const filePath = path.join(audioFolder.path, `recording.pdf`);
      // knownFolders.currentApp().getFolder('audio');
      console.log(audioFolder)

    let androidFormat;
    let androidEncoder;
    console.log('is',isAndroid)
    if (isAndroid) {
      androidFormat = android.media.MediaRecorder.OutputFormat.MPEG_4;
      androidEncoder = android.media.MediaRecorder.AudioEncoder.AAC;
    }

    const recorderOptions: AudioRecorderOptions = {
      filename: `${audioFolder.path}/recording.${isAndroid ? 'm4a' : 'caf'}`,

      format: androidFormat,

      encoder: androidEncoder,

      metering: true,

      infoCallback: infoObject => {
        console.log(JSON.stringify(infoObject));
      },

      errorCallback: errorObject => {
        console.log(JSON.stringify(errorObject));
      }
    };

    try {
      const result = await this._recorder.start(recorderOptions);
      this.set('isRecording', true)
        this.set('canPlay',false)

      console.log('recording has started', result);
    } catch (err) {
      this.set('isRecording', false)
      console.log(err);
      console.log('oh no, something is wrong and recording did not start');
    }
  }

  public async pauseRecording() {
    try {
      const result = await this._recorder.pause();
      console.log('recording has been paused', result);
    } catch (err) {
      console.log('recording could not be paused', err);
    }
  }

  public async stopRecording() {
    try {
      const stopResult = await this._recorder.stop().catch(err => {
      console.log('oh no recording did not stop correctly');
      });
      if (stopResult) {
        console.log('recording stopped successfully.', stopResult);
      }
        if(this.isFileSaved){
          this.set('canPlay',true)
        }
        this.set('isRecording', false)
    } catch (error) {
        this.set('isRecording', false)

    }

  }

  public isFileSaved() {
    try {
      const audioFolder = knownFolders.currentApp().getFolder('audio');
      const recordedFile = audioFolder.getFile(
        `recording.${isAndroid ? 'm4a' : 'caf'}`
      );
      console.log(JSON.stringify(recordedFile));
      return File.exists(recordedFile.path)
    } catch (ex) {
      console.log(ex);
    }
  }

  public inAppPlay() {
    try {
      const audioFolder = knownFolders.currentApp().getFolder('audio');
      const recordedFile = audioFolder.getFile(
        `recording.${isAndroid ? 'm4a' : 'caf'}`
      );
      Utils.openFile(recordedFile.path)
    } catch (ex) {
      console.log(ex);
    }
  }

  public async disposeRecorder() {
    const disposeResult = await this._recorder.dispose().catch(err => {
      Dialogs.alert({
        message: `Dispose Error: ${err}`,
        okButtonText: 'Okay'
      });
    });
    console.log('disposeResult', disposeResult);
    this._recorder = new AudioRecorder();
  }
}
