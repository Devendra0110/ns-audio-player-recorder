import { Dialogs, File, knownFolders, Observable, isAndroid, isIOS, Utils } from '@nativescript/core'
// import { AudioRecorder, AudioRecorderOptions } from '@angelengineering/audio-recorder';
import { AudioPlayerOptions, AudioRecorderOptions, TNSPlayer, TNSRecorder } from 'nativescript-audio';


export class NativescriptAudioRecorder extends Observable {
 private _recorder: TNSRecorder;
 private _player: TNSPlayer;
  private recordedAudioFile
  public isRecording:boolean;
  constructor() {
    super()
    this._recorder = new TNSRecorder()
    this._player = new TNSPlayer()
    this._recorder.debug = true;
  }


  public async startRecordingAudio() {
    const audioFolder = knownFolders.externalDocuments()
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

  public playAudio() {
    try {
      const audioFolder = knownFolders.externalDocuments()
      const recordedFile = audioFolder.getFile(
        `recording.${isAndroid ? 'm4a' : 'caf'}`
      );
      Utils.openFile(recordedFile.path)
    } catch (ex) {
      console.log(ex);
    }
  }

    public inAppPlay(){
        try {
            const audioFolder = knownFolders.externalDocuments()
            const recordedFile = audioFolder.getFile(
                `recording.${isAndroid ? 'm4a' : 'caf'}`
            );
            const playerOptions: AudioPlayerOptions = {
                audioFile:recordedFile.path,
                loop:false,
                completeCallback:this._trackComplete.bind(this),
                errorCallback: this._trackError.bind(this)
            }
            const response = this._player.playFromFile(playerOptions)
            this.set('playInProgress',true)
            console.log('play response', response)
        } catch (error) {
            console.log(error)
        }
    }

    public stopAudio(){
        try {
            this.set('playInProgress',false)
            this._player.pause()
        } catch (error) {
            console.log('error while stopping audio', error)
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
    this._recorder = new TNSRecorder();
  }

    private _trackComplete(args: any) {
    console.log('reference back to player:', args.player);
    // iOS only: flag indicating if completed succesfully
    console.log('whether song play completed successfully:', args.flag);
    this.set('playInProgress',false)
  }

  private _trackError(args: any) {
    console.log('reference back to player:', args.player);
    console.log('the error:', args.error);
    // Android only: extra detail on error
    console.log('extra info on the error:', args.extra);
            this.set('playInProgress',false)

  }
}
