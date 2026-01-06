"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var permissions = require("@nativescript-community/perms");
var app = require("@nativescript/core/application");
var platform_1 = require("@nativescript/core/platform/device");
var recorder_common_1 = require("./recorder.common");

var AudioRecorder = (function () {
    function AudioRecorder() {
        this._recorder = new android.media.MediaRecorder();
        this._isRecording = false;
    }

    AudioRecorder.DEVICE_CAN_RECORD = function () {
        var pManager = app.android.context.getPackageManager();
        var canRecord = pManager.hasSystemFeature(android.content.pm.PackageManager.FEATURE_MICROPHONE);
        return !!canRecord;
    };

    Object.defineProperty(AudioRecorder.prototype, "android", {
        get: function () { return this._recorder; },
        enumerable: true,
        configurable: true
    });

    Object.defineProperty(AudioRecorder.prototype, "isRecording", {
        get: function () { return this._isRecording; },
        set: function (value) {
            if (this._recorder && value) {
                this._isRecording = value;
            }
        },
        enumerable: true,
        configurable: true
    });

    AudioRecorder.prototype.requestRecordPermission = function (explanation) {
        if (explanation === void 0) { explanation = ''; }
        return permissions.request(android.Manifest.permission.RECORD_AUDIO);
    };

    /**
     * Updated for Android 13+ (API 33)
     */
    AudioRecorder.prototype.requestStoragePermission = function (explanation) {
        if (explanation === void 0) { explanation = ''; }
        var sdkVersion = parseInt(platform_1.device.sdkVersion);

        return new Promise(function (resolve, reject) {
            // Android 13 (API 33) and above do not use WRITE_EXTERNAL_STORAGE.
            // Scoped storage allows writing to app-specific directories without permissions.
            if (sdkVersion >= 33) {
                console.log(recorder_common_1.LOG_DEBUG, 'Android 13+ detected, skipping WRITE_EXTERNAL_STORAGE permission.');
                resolve({ 'android.permission.WRITE_EXTERNAL_STORAGE': [true, true] });
                return;
            }

            // For Android 12 and below, we still request the legacy permission.
            permissions
                .request(android.Manifest.permission.WRITE_EXTERNAL_STORAGE)
                .then(function (res) { resolve(res); })
                .catch(function (err) { reject(err); });
        });
    };

    AudioRecorder.prototype.start = function (options) {
        var _this = this;
        return new Promise(function (resolve, reject) {
            _this.requestStoragePermission()
                .then(function () {
                    return _this.requestRecordPermission();
                })
                .then(function () {
                    if (_this._recorder) {
                        _this._recorder.reset();
                    } else {
                        _this._recorder = new android.media.MediaRecorder();
                    }

                    var audioSource = options.source !== undefined ? options.source : 1; // Default to MIC (1)
                    _this._recorder.setAudioSource(audioSource);

                    var outFormat = options.format !== undefined ? options.format : 2; // Default to MPEG_4 (2)
                    _this._recorder.setOutputFormat(outFormat);

                    var encoder = options.encoder !== undefined ? options.encoder : 3; // Default to AAC (3)
                    _this._recorder.setAudioEncoder(encoder);

                    if (options.channels) _this._recorder.setAudioChannels(options.channels);
                    if (options.sampleRate) _this._recorder.setAudioSamplingRate(options.sampleRate);
                    if (options.bitRate) _this._recorder.setAudioEncodingBitRate(options.bitRate);

                    _this._recorder.setOutputFile(options.filename);

                    _this._recorder.setOnErrorListener(new android.media.MediaRecorder.OnErrorListener({
                        onError: function (recorder, error, extra) {
                            if (options.errorCallback) options.errorCallback({ recorder: recorder, error: error, extra: extra });
                        }
                    }));

                    _this._recorder.setOnInfoListener(new android.media.MediaRecorder.OnInfoListener({
                        onInfo: function (recorder, info, extra) {
                            if (options.infoCallback) options.infoCallback({ recorder: recorder, info: info, extra: extra });
                        }
                    }));

                    _this._recorder.prepare();
                    _this._recorder.start();
                    _this._isRecording = true;
                    resolve(true);
                })
                .catch(function (err) {
                    _this._isRecording = false;
                    reject(err);
                });
        });
    };

    AudioRecorder.prototype.stop = function () {
        var _this = this;
        return new Promise(function (resolve) {
            if (_this._recorder && _this._isRecording) {
                _this._recorder.stop();
                _this._isRecording = false;
                resolve(true);
            } else {
                resolve(false);
            }
        });
    };

    AudioRecorder.prototype.pause = function () {
        var _this = this;
        return new Promise(function (resolve) {
            if (_this._recorder && _this._isRecording && parseInt(platform_1.device.sdkVersion) >= 24) {
                _this._recorder.pause();
                _this._isRecording = false;
                resolve(true);
            } else {
                resolve(false);
            }
        });
    };

    AudioRecorder.prototype.resume = function () {
        var _this = this;
        return new Promise(function (resolve) {
            if (_this._recorder && parseInt(platform_1.device.sdkVersion) >= 24) {
                _this._recorder.resume();
                _this._isRecording = true;
                resolve(true);
            } else {
                resolve(false);
            }
        });
    };

    AudioRecorder.prototype.dispose = function () {
        var _this = this;
        return new Promise(function (resolve) {
            if (_this._recorder) {
                _this._recorder.release();
                _this._recorder = undefined;
                resolve(true);
            } else {
                resolve(false);
            }
        });
    };

    AudioRecorder.prototype.getMeters = function () {
        return this._recorder ? this._recorder.getMaxAmplitude() : null;
    };

    return AudioRecorder;
}());
exports.AudioRecorder = AudioRecorder;
