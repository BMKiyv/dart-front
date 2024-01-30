/* eslint-disable */
(function () {
  var euSign = null;

  function getErrorMessage(e) {
    var message = '';
    if (typeof e === 'string') {
      message = e;
    }
    if (e.message != undefined) {
      message = e.message;
    } else if (e.GetMessage != undefined) {
      message = e.GetMessage();
    }
    return message;
  }

  var translates = {
    ru: {
      RecepientCerts: 'Выберите сертификаты получателей',
      MoreRecepientCerts: 'Выбрать следующий сертификат получателя?',
      NoRecepientCerts: 'Не указаны сертификаты получателей',
      PrivateKeyCerts: 'Выберите сертификаты приватного ключа',
      MorePrivateKeyCerts: 'Выбрать следующий сертификат?',
    },
    en: {
      RecepientCerts: 'Select recipients certificates',
      MoreRecepientCerts: 'Select next recipient certificate?',
      NoRecepientCerts: 'No certificate selected',
      PrivateKeyCerts: 'Select the private key certificates',
      MorePrivateKeyCerts: 'Select next certificate?',
    },
    uk: {
      RecepientCerts: 'Виберіть сертифікати одержувачів',
      MoreRecepientCerts: 'Вибрати наступний сертифікат одержувача?',
      NoRecepientCerts: 'Жодного сертифіката не вибрано',
      PrivateKeyCerts: 'Виберіть сертифікати приватного ключа',
      MorePrivateKeyCerts: 'Вибрати наступний сертифікат?',
    },
  };

  var allowedKeyMediaTypes = [
    'е.ключ BIFIT iToken',
    'криптомод. ІІТ Гряда-61',
    'криптомод. ІІТ Гряда-301',
    'е.ключ ІІТ Алмаз-1К',
    'е.ключ ІІТ Кристал-1',
    'ID-карта громадянина (БЕН)',
    'е.ключ ІІТ Алмаз-1К (PKCS#11)',
    'е.ключ ІІТ Кристал-1 (PKCS#11)',
    'е.ключ чи смарт-карта Avest (PKCS#11)',
    'е.ключ Ефіт Key (PKCS#11)',
    'е.ключ чи смарт-карта Автор (PKCS#11)',
    'е.ключ чи смарт-карта Автор 338 (PKCS#11)',
    'смарт-карта Техноконс. TEllipse3 (PKCS#11)',
    'смарт-карта Техноконс. TEllipse',
    'смарт-карта Техноконс. TEllipse2/3',
    'е.ключ SafeNet iKey (PKCS#11, RSA)',
  ];

  var EU_KEY_USAGE_UNKNOWN = 0x0000;
  var EU_KEY_USAGE_DIGITAL_SIGNATURE = 0x0001;
  var EU_KEY_USAGE_KEY_AGREEMENT = 0x0010;
  var EU_CERT_KEY_TYPE_UNKNOWN = 0x00;
  var EU_CERT_KEY_TYPE_DSTU4145 = 0x01;
  var EU_CERT_KEY_TYPE_RSA = 0x02;

  var EU_SIGN_TYPE_UNKNOWN = 0;
  var EU_SIGN_TYPE_CADES_BES = 1;
  var EU_SIGN_TYPE_CADES_T = 4;
  var EU_SIGN_TYPE_CADES_C = 8;
  var EU_SIGN_TYPE_CADES_X_LONG = 16;

  //=============================================================================

  var EU_RESOLVE_OIDS_PARAMETER = 'ResolveOIDs';
  var EU_MAKE_PKEY_PFX_CONTAINER_PARAMETER = 'MakePKeyPFXContainer';
  var EU_SIGN_INCLUDE_CONTENT_TIME_STAMP_PARAMETER =
    'SignIncludeContentTimeStamp';
  var EU_SIGN_TYPE_PARAMETER = 'SignType';

  function base64String(array) {
    var bytes;
    var i;
    var bytesLength;
    var base64Str = '';
    var m_map =
      'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

    bytes = new Uint8Array(array);
    bytesLength = bytes.length;

    for (i = 0; i < bytesLength; i += 3) {
      base64Str += m_map[bytes[i] >> 2];
      base64Str += m_map[((bytes[i] & 3) << 4) | (bytes[i + 1] >> 4)];
      base64Str += m_map[((bytes[i + 1] & 15) << 2) | (bytes[i + 2] >> 6)];
      base64Str += m_map[bytes[i + 2] & 63];
    }

    if (bytesLength % 3 === 2) {
      base64Str = base64Str.substring(0, base64Str.length - 1) + '=';
    } else if (bytesLength % 3 === 1) {
      base64Str = base64Str.substring(0, base64Str.length - 2) + '==';
    }

    return base64Str;
  }

  function isCAOfflineOnly(cas, caName) {
    var offline = false;
    for (var i = 0; i < cas.length; i++) {
      var ca = cas[i];
      if (ca.ocspAccessPointAddress === '') {
        for (var j = 0; j < ca.issuerCNs.length; j++) {
          if (caName.indexOf(ca.issuerCNs[j]) >= 0) {
            offline = true;
            break;
          }
        }
      }
    }
    return offline;
  }

  function formatDate(d) {
    return (
      ('00' + d.getDate()).slice(-2) +
      '.' +
      ('00' + (d.getMonth() + 1)).slice(-2) +
      '.' +
      d.getFullYear() +
      ' ' +
      ('00' + d.getHours()).slice(-2) +
      ':' +
      ('00' + d.getMinutes()).slice(-2) +
      ':' +
      ('00' + d.getSeconds()).slice(-2)
    );
  }

  //=============================================================================

  var eu_wait = function (first) {
    return new (function () {
      var self = this;
      var callback = function () {
        var args;
        if (self.deferred.length) {
          args = [].slice.call(arguments);
          args.unshift(callback);
          self.deferred[0].apply(self, args);
          self.deferred.shift();
        }
      };
      this.deferred = [];
      this.eu_wait = function (run) {
        this.deferred.push(run);
        return self;
      };
      first(callback);
    })();
  };

  //=============================================================================

  function EUAgentHelper() {
    this.caInitialized = false;
  }

  EUAgentHelper.prototype.initialize = function (params, success, error) {
    this.Certificates = params.certificates;
    this.CAServers = params.casServers;
    this.successCallback = function (obj) {
      params.onSuccess(obj);
    };
    this.detectCaFailed = params.onDetectCaFailed;
    this.lang = params.lang;
    this.getAutoDetect = params.getAutoDetect;
    this.errorCallback = params.onError;
    this.warningCallback = params.onWarning;
    this.setLocalStorageItem = params.setLocalStorageItem;
    this.getLocalStorageItem = params.getLocalStorageItem;
    EndUserStrings.DESCRIPTIONS[
      EndUserStrings.WEB_LIBRARY_NOT_INSTALLED_OR_RUN
    ] = [
      'Бібліотеку web-підпису не запущено або не інстальовано у системі. Для продовження необхідно запустити або інсталювати бібліотеку web-підпису.<br/>' +
        'Також необхідно, щоб було встановлене програмне забезпечення для підтримки ключа операційною системою. <br/>' +
        'Користувачі, які мають електронний ключ «Кристал-1», можуть завантажити інсталяційний пакет конфігурації електронного ключа тут: <a target="_blank" href="https://acskidd.gov.ua/kristal_1">https://acskidd.gov.ua/kristal_1</a>',
      'Библиотека web-подписи не запущена или не установлена в системе. Для продолжения необходимо запустить или установить библиотеку web-подписи.<br/>' +
        'Также необходимо установить программное обеспечение для поддержки ключа операционной системой. <br/>' +
        'Пользователи, которые имеют электронный ключ «Кристалл-1», могут скачать установочный пакет конфигурации электронного ключа здесь: <a target="_blank" href="https://acskidd.gov.ua/kristal_1">https://acskidd.gov.ua/kristal_1</a>',
      ,
      "The library for the web signature isn't started or not installed in system. To continue, it is necessary to start or install library for the web signature.<br/>" +
        'It is also necessary to install software that enable supports of the key by operation system. <br/>' +
        'Users who have the Crystal-1 electronic key can download the configuration package for the electronic key here: <a target="_blank" href="https://acskidd.gov.ua/kristal_1">https://acskidd.gov.ua/kristal_1</a>',
    ];

    this.initLibrary(success, error);
  };

  EUAgentHelper.prototype.initLibrary = function (success, error) {
    var libraryType = EndUserLibraryLoader.LIBRARY_TYPE_DEFAULT;

    var libraryLoader = new EndUserLibraryLoader(
      libraryType,
      'euSign',
      this.lang
    );
    libraryLoader.onerror = function (msg, code) {
      error(msg, code);
    };

    var that = this;
    libraryLoader.onload = function (library) {
      window.euSign = euSign = library;

      eu_wait(function (runNext) {
        that.setDefaultSettings(runNext, error);
      }) /*.eu_wait(function (runNext) {
                console.log(new Uint8Array('dshfjksdhfkjshdfjkhsdjkfhsdjkhfjksdhfjksdhfkjhsdjkfhsdjkfhs'))
                euSign.SaveCertificates(new Uint8Array(that.Certificates), runNext, error);
            })*/
        .eu_wait(function (runNext) {
          euSign.SetRuntimeParameter(
            EU_RESOLVE_OIDS_PARAMETER,
            false,
            runNext,
            error
          );
        })
        .eu_wait(function (runNext) {
          euSign.ResetPrivateKey(runNext, error);
        })
        .eu_wait(function (runNext) {
          euSign.width = '1px';
          success();
        });
    };

    libraryLoader.load();
  };

  EUAgentHelper.prototype.getKeyInfoShort = function (onSuccess, onError) {
    euSign.GetPrivateKeyOwnerInfo(function (keyInfo) {
      var ret = {};
      ret.issuerCN = keyInfo.issuerCN;
      ret.serial = keyInfo.serial;
      ret.subjCN = keyInfo.subjCN;
      ret.subjOrg = keyInfo.subjOrg;
      ret.edsKey = false;
      ret.cryptKey = false;

      var i = 0;
      var enumCert = function (runNext) {
        euSign.EnumOwnCertificates(
          i,
          function (cert) {
            i++;
            if (!cert) {
              runNext();
              return;
            }
            if (
              (cert.keyUsageType & EU_KEY_USAGE_DIGITAL_SIGNATURE) ===
              EU_KEY_USAGE_DIGITAL_SIGNATURE
            ) {
              ret.edsKey = true;
            }
            if (
              (cert.keyUsageType & EU_KEY_USAGE_KEY_AGREEMENT) ===
              EU_KEY_USAGE_KEY_AGREEMENT
            ) {
              ret.cryptKey = true;
            }
            ret.certBeginTime = formatDate(cert.certBeginTime);
            ret.certEndTime = formatDate(cert.certEndTime);
            enumCert(runNext);
          },
          onError
        );
      };

      eu_wait(enumCert).eu_wait(function (runNext) {
        onSuccess(ret);
      });
    }, onError);
  };

  EUAgentHelper.prototype.setDefaultSettings = function (onSuccess, onError) {
    var that = this;
    eu_wait(function (runNext) {
      euSign.SetRuntimeParameter(
        euSign.EU_SAVE_SETTINGS_PARAMETER,
        euSign.EU_SETTINGS_ID_NONE,
        runNext,
        onError
      );
    })
      .eu_wait(function (runNext) {
        euSign.SetUIMode(false, runNext, onError);
      })
      .eu_wait(function (runNext) {
        euSign.Initialize(runNext, onError);
      })
      .eu_wait(function (runNext) {
        euSign.SetUIMode(false, runNext, onError);
      })
      .eu_wait(function (runNext) {
        euSign.SetCharset('UTF-16LE', runNext, onError);
      })
      .eu_wait(function (runNext) {
        euSign.InitializeMandatorySettings(runNext, onError);
      })
      .eu_wait(function (runNext) {
        var t = euSign.CreateFileStoreSettings();
        t.SetPath('');
        t.SetSaveLoadedCerts(true);
        euSign.SetFileStoreSettings(t, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var settings = euSign.CreateOCSPSettings();
        settings.SetUseOCSP(true);
        settings.SetBeforeStore(true);
        settings.SetAddress('czo.gov.ua');
        settings.SetPort('80');
        euSign.SetOCSPSettings(settings, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var settings = euSign.CreateCMPSettings();
        euSign.SetCMPSettings(settings, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var settings = euSign.CreateTSPSettings();
        settings.SetGetStamps(true);
        settings.SetAddress('acskidd.gov.ua');
        settings.SetPort('80');
        euSign.SetTSPSettings(settings, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var ocspAim = euSign.CreateOCSPAccessInfoModeSettings();
        ocspAim.SetEnabled(true);
        euSign.SetOCSPAccessInfoModeSettings(ocspAim, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var coroutine;
        var CAs = that.CAServers;
        var settings = euSign.CreateOCSPAccessInfoSettings();

        var setSettings = function (next) {
          euSign.SetOCSPAccessInfoSettings(settings, next, onError);
        };

        for (var i = 0; i < CAs.length; i++) {
          settings.SetAddress(CAs[i].ocspAccessPointAddress);
          settings.SetPort(CAs[i].ocspAccessPointPort);
          for (var j = 0; j < CAs[i].issuerCNs.length; j++) {
            settings.SetIssuerCN(CAs[i].issuerCNs[j]);
            coroutine = (coroutine || window).eu_wait(setSettings);
          }
        }

        if (coroutine) {
          coroutine.eu_wait(function () {
            runNext();
          });
        } else {
          runNext();
        }
      })
      .eu_wait(function (runNext) {
        var mode = euSign.CreateModeSettings();
        mode.SetOfflineMode(false);
        euSign.SetModeSettings(mode, runNext, onError);
      })
      .eu_wait(function () {
        onSuccess();
      });
  };

  EUAgentHelper.prototype.getPhase = function (key) {
    var lang = 'ru';
    switch (this.lang) {
      case 1:
        lang = 'uk';
        break;
      case 3:
        lang = 'ru';
        break;
    }
    return translates[lang][key];
  };

  EUAgentHelper.prototype.verifyFile = function (fileData, signFileData, hash) {
    this.verifyData(base64String(signFileData), fileData, hash, false, null);
  };

  EUAgentHelper.prototype.verifyData = function (
    signedData,
    data,
    hash,
    internal,
    dateTime
  ) {
    var that = this;
    var _onError = function (e) {
      if (that.needTryReInit(e)) {
        that.initLibrary(
          function () {
            that.verifyData(signedData, data, hash, internal, dateTime);
          },
          function (ex) {
            that.errorCallback(ex);
          }
        );
      } else {
        that.errorCallback(e);
      }
    };

    euSign.GetSignerInfo(
      0,
      signedData,
      function (signerInfo) {
        var offline = isCAOfflineOnly(that.CAServers, signerInfo.GetIssuerCN());

        var processInfo = function (info) {
          var owner = info.GetOwnerInfo();
          if (owner.fields) {
            delete owner.fields;
            owner.fields = null;
          }

          var beginTime = signerInfo.GetCertBeginTime();
          var endTime = signerInfo.GetCertEndTime();
          that.successCallback({
            Success: true,
            DateTimeStr:
              info.GetTimeInfo() != undefined
                ? formatDate(info.GetTimeInfo().GetTime())
                : null,
            CertBeginTimeStr: formatDate(beginTime),
            CertEndTimeStr: formatDate(endTime),
            Signer:
              info.GetOwnerInfo() != undefined
                ? info.GetOwnerInfo().GetSubjFullName()
                : '',
            FailReason: '',
            OwnerInfo: owner,
            Result: info.GetData()
              ? euSign.BytesToString(info.GetData())
              : null,
          });
        };

        if (hash) {
          euSign.VerifyHashOnTimeEx(
            base64String(data),
            0,
            signedData,
            dateTime,
            offline,
            false,
            processInfo,
            _onError
          );
        } else {
          if (internal) {
            euSign.VerifyDataInternalOnTimeEx(
              signedData,
              0,
              dateTime,
              offline,
              false,
              processInfo,
              _onError
            );
          } else {
            euSign.VerifyDataOnTimeEx(
              data,
              0,
              signedData,
              dateTime,
              offline,
              false,
              processInfo,
              _onError
            );
          }
        }
      },
      _onError
    );
  };

  EUAgentHelper.prototype.needTryReInit = function (e) {
    if (e.errorCode === 4097) {
      var euSignObj = document.getElementById('euSign');
      if (euSignObj) {
        euSignObj.remove();
      }
      euSign.m_jsonRpcClient.m_session_id = null;
      euSign.m_jsonRpcClient.m_requests = 0;
      return true;
    }
    return false;
  };

  EUAgentHelper.prototype.setRecepientsCertificates = function (files) {
    if (files.length <= 0) {
      return;
    }
    this.recepientsCertsLoading = true;
    this.certificates = [];

    var fileReader = new FileReader();
    fileReader.onloadend = this.recepientCertLoaded(files, 0, []);
    fileReader.readAsArrayBuffer(files[0]);
  };

  EUAgentHelper.prototype.recepientCertLoaded = function (
    files,
    curIndex,
    processedFiles
  ) {
    var that = this;
    return function (evt) {
      if (evt.target.readyState != FileReader.DONE) return;

      var file = new Object();
      file.name = files[curIndex].name;
      file.data = new Uint8Array(evt.target.result);
      processedFiles.push(file);
      curIndex++;

      if (curIndex < files.length) {
        var fileReader = new FileReader();
        fileReader.onloadend = that.recepientCertLoaded(
          files,
          curIndex,
          processedFiles
        );
        fileReader.readAsArrayBuffer(files[curIndex]);
        return;
      }
      that.recepientCertsLoaded(processedFiles);
    };
  };

  EUAgentHelper.prototype.recepientCertsLoaded = function (processedFiles) {
    var certificates = [];

    for (var i = 0; i < processedFiles.length; i++) {
      var file = processedFiles[i];
      try {
        certificates.push(file.data);
      } catch (e) {
        console.error(e);
      }
    }

    this.certificates = certificates;
    this.recepientsCertsLoading = false;
  };

  EUAgentHelper.prototype.envelopFile = function (data, recipientCertificates) {
    var that = this;
    if (recipientCertificates && this.recepientsCertsLoading === true) {
      setTimeout(function () {
        that.envelopFile(data, recipientCertificates);
      }, 100);
      return;
    }

    var errorFunc = function (ex) {
      if (that.needTryReInit(ex)) {
        that.initLibrary(
          function () {
            that.envelopFile(data, recipientCertificates);
          },
          function (e) {
            that.errorCallback(e);
          }
        );
      } else {
        that.errorCallback(ex);
      }
    };

    var successFunc = function (ret) {
      euSign.SetUIMode(
        false,
        function () {
          that.successCallback({
            Success: true,
            Result: ret,
          });
        },
        errorFunc
      );
    };

    var envelopFunc = function (ex) {
      if (ex) {
        that.warningCallback(ex);
        return;
      }

      var isRsaKey = false;
      var certificates = [];

      var selectCertificate = function (runNext) {
        euSign.SelectFileEx(
          true,
          '',
          null,
          null,
          null,
          that.getPhase('RecepientCerts'),
          function (fileName) {
            if (fileName === '') {
              runNext();
            }

            euSign.ReadFile(
              fileName,
              function (file) {
                certificates.push(file);

                if (confirm(that.getPhase('MoreRecepientCerts'))) {
                  selectCertificate(runNext);
                } else {
                  runNext();
                }
              },
              errorFunc
            );
          },
          errorFunc
        );
      };

      eu_wait(function (runNext) {
        euSign.SetUIMode(true, runNext, errorFunc);
      })
        .eu_wait(function (runNext) {
          that.IsRsaKey(
            true,
            function (isRsa) {
              isRsaKey = isRsa;
              runNext();
            },
            errorFunc
          );
        })
        .eu_wait(function (runNext) {
          if (isRsaKey) {
            selectCertificate(runNext);
          } else {
            if (that.certificates && that.certificates.length > 0) {
              certificates = that.certificates;
              setTimeout(function () {
                runNext();
              }, 0);
            } else {
              euSign.GetReceiversCertificates(function (infos) {
                var coroutine;
                for (var index = 0; index < infos.length; index++) {
                  coroutine = (coroutine || window).eu_wait(function (next) {
                    euSign.GetCertificate(
                      infos[index].issuer,
                      infos[index].serial,
                      function (cert) {
                        certificates.push(cert);
                        next();
                      },
                      errorFunc
                    );
                  }, errorFunc);
                }
                if (coroutine) {
                  coroutine.eu_wait(function () {
                    runNext();
                  });
                } else {
                  runNext();
                }
              }, errorFunc);
            }
          }
        })
        .eu_wait(function () {
          if (certificates.length < 1) {
            that.warningCallback(that.getPhase('NoRecepientCerts'));
          } else if (isRsaKey) {
            var kepAlg = 7; //AES
            euSign.EnvelopToRecipientsRSA(
              kepAlg,
              certificates,
              true,
              data,
              successFunc,
              errorFunc
            );
          } else {
            euSign.EnvelopToRecipientsWithSettings(
              certificates,
              true,
              data,
              false,
              false,
              false,
              true,
              successFunc,
              errorFunc
            );
          }
        });
    };

    envelopFunc();
  };

  EUAgentHelper.prototype.developFile = function (data, asBase64) {
    var that = this;
    var successFunc = function (ret) {
      that.successCallback({
        Success: true,
        Result: asBase64 ? base64String(ret) : ret,
      });
    };
    var errorFunc = function (e) {
      if (that.needTryReInit(e)) {
        that.initLibrary(
          function () {
            that.developFile(data, asBase64);
          },
          function (ex) {
            that.errorCallback(ex);
          }
        );
      } else {
        that.errorCallback(e);
      }
    };
    var developFunc = function (ex) {
      if (ex) {
        that.warningCallback(ex);
        return;
      }
      try {
        var dataToDecrypt = data;
        if (asBase64) {
          dataToDecrypt = base64String(data);
        }
        euSign.Develop(dataToDecrypt, false, successFunc, errorFunc);
      } catch (e) {
        errorFunc(e);
      }
    };
    developFunc();
  };

  EUAgentHelper.prototype.isKeyReaded = function (onSuccess, onError) {
    return euSign.IsPrivateKeyReaded(onSuccess, onError);
  };

  EUAgentHelper.prototype.clearKey = function (onSuccess, onError) {
    if (euSign) {
      eu_wait(function (runNext) {
        euSign.ResetOperation(runNext, onError);
      }).eu_wait(function () {
        euSign.ResetPrivateKey(onSuccess, onError);
      });
    } else {
      onSuccess();
    }
  };

  EUAgentHelper.prototype.getDeviceTypes = function (
    preferedTypes,
    onSuccess,
    onError
  ) {
    if (this.currentDeviceTypes) {
      return onSuccess(this.currentDeviceTypes);
    }
    var types = [];
    var typeIndex = 0;
    if (!preferedTypes) {
      preferedTypes = [];
    }

    eu_wait(function (runNext) {
      if (preferedTypes.length) {
        this.checkCacheDeviceTypes(
          preferedTypes,
          function (cached) {
            if (cached != null && cached.length) {
              onSuccess(cached);
            } else {
              runNext();
            }
          },
          onError
        );
      } else {
        runNext();
      }
    })
      .eu_wait(function (runNext) {
        var enumKeyMediaTypes = function (runNext) {
          euSign.EnumKeyMediaTypes(
            parseInt(typeIndex, 10),
            function (keyMediaType) {
              if (keyMediaType === '') {
                runNext();
              } else {
                if (
                  !preferedTypes.length ||
                  preferedTypes.indexOf(keyMediaType) >= 0
                ) {
                  types.push({ index: typeIndex, name: keyMediaType });
                }
                typeIndex++;
                enumKeyMediaTypes(runNext);
              }
            },
            onError
          );
        };

        enumKeyMediaTypes(runNext);
      })
      .eu_wait(function () {
        if (preferedTypes.length) {
          this.setLocalStorageItem('DEVICES', JSON.stringify(types));
        }
        this.currentDeviceTypes = types;
        onSuccess(types);
      });
  };

  EUAgentHelper.prototype.getDevicesByTypes = function (
    types,
    allowCache,
    onSuccess,
    onError
  ) {
    if (allowCache && this.devicesCache) {
      onSuccess(this.devicesCache);
    }
    var that = this;
    var coroutine;
    var ret = [];
    for (var i = 0; i < types.length; i++) {
      var type = types[i];
      coroutine = (coroutine || window).eu_wait(function (runNext) {
        that.getDevices(
          type.index,
          function (devices) {
            if (devices.length) {
              for (var j = 0; j < devices.length; j++) {
                ret.push({
                  typeIndex: type.index,
                  deviceIndex: devices[j].index,
                  title: type.name + ': ' + devices[j].name,
                });
              }
            }
            runNext();
          },
          onError
        );
      });
    }
    if (coroutine) {
      coroutine.eu_wait(function () {
        that.devicesCache = ret;
        onSuccess(ret);
      });
    } else {
      that.devicesCache = ret;
      onSuccess(ret);
    }
  };

  EUAgentHelper.prototype.getAllAvailableDevices = function (
    preferedTypes,
    onSuccess,
    onError
  ) {
    var that = this;
    this.getDeviceTypes(
      preferedTypes,
      function (types) {
        that.getDevicesByTypes(
          types,
          false,
          function (devices) {
            onSuccess(devices);
          },
          onError
        );
      },
      onError
    );
  };

  EUAgentHelper.prototype.checkCacheDeviceTypes = function (
    preferedTypes,
    onSuccess,
    onError
  ) {
    if (!window.localStorage) {
      onSuccess(null);
    }
    //TODO:
    var cachedTypesStr = this.getLocalStorageItem('DEVICES');
    if (!cachedTypesStr) {
      onSuccess(null);
    }
    var cachedTypes = null;
    try {
      cachedTypes = JSON.parse(cachedTypesStr);
    } catch (e) {
      onError(e);
    }
    if (
      !cachedTypes ||
      !cachedTypes.length ||
      cachedTypes.length !== preferedTypes.length
    ) {
      onSuccess(null);
    }
    var useCached = true;

    eu_wait(function (runNext) {
      var coroutine;
      for (var i = 0; i < cachedTypes.length; i++) {
        coroutine = (coroutine || window).eu_wait(function (next) {
          euSign.EnumKeyMediaTypes(
            cachedTypes[i].index,
            function (iitName) {
              if (
                iitName === cachedTypes[i].name &&
                preferedTypes.indexOf(iitName) >= 0
              ) {
                next();
              } else {
                useCached = false;
                runNext();
              }
            },
            onError
          );
        });
      }
      if (coroutine) {
        coroutine.eu_wait(function () {
          runNext();
        });
      } else {
        runNext();
      }
    }).eu_wait(function () {
      onSuccess(useCached ? cachedTypes : null);
    });
  };

  EUAgentHelper.prototype.getDevices = function (
    typeIndex,
    onSuccess,
    onError
  ) {
    var deviceIndex = 0;
    var devices = [];

    var enumDevices = function (runNext) {
      euSign.EnumKeyMediaDevices(
        parseInt(typeIndex, 10),
        parseInt(deviceIndex, 10),
        function (deviceName) {
          if (!deviceName) {
            runNext();
          } else {
            devices.push({ index: deviceIndex, name: result });
            deviceIndex++;
            enumDevices(runNext);
          }
        },
        onError
      );
    };

    eu_wait(function (runNext) {
      enumDevices(runNext);
    }).runNext(function () {
      onSuccess(devices);
    });
  };

  EUAgentHelper.prototype.readStoredPrivateKey = function (success, error) {
    if (!window.localStorage) {
      error();
      return;
    }
    var crypted = window.localStorage['EUHardwareKeyInfo'];
    if (!crypted) {
      error();
      return;
    }
    // var that = this;
    euSign.UnprotectDataByPassword(
      crypted,
      null,
      function (data) {
        euSign.BytesToString(
          data,
          function (str) {
            var info = null;
            try {
              info = JSON.parse(str);
            } catch (e) {}
            if (!info) {
              error();
              return;
            }
            var keyInfo = euSign.CreateKeyMedia();
            keyInfo.SetDevIndex(info.devIndex);
            keyInfo.SetPassword(info.password);
            keyInfo.SetTypeIndex(info.typeIndex);
            success(keyInfo);
          },
          error
        );
      },
      error
    );
  };

  EUAgentHelper.prototype.signData = function (
    data,
    internal,
    successSignFunc,
    errorSignFunc
  ) {
    var that = this;
    var successFunc = function (sign) {
      // that.successCallback({ Success: true, Sign: sign, FailReason: "" });
      that.successCallback(sign);
      successSignFunc(sign);
    };
    var errorFunc = function (e) {
      if (that.needTryReInit(e)) {
        that.initLibrary(
          function () {
            that.signData(data, internal);
          },
          function (ex) {
            that.errorCallback(ex);
            errorSignFunc(ex);
          }
        );
      } else {
        that.errorCallback(e);
        errorSignFunc(e);
      }
    };
    var signFunc = function (ex) {
      if (ex) {
        that.warningCallback(ex);
        return;
      }
      eu_wait(function (runNext) {
        euSign.SetRuntimeParameter(
          EU_SIGN_TYPE_PARAMETER,
          EU_SIGN_TYPE_CADES_BES,
          runNext,
          errorFunc
        );
      }).eu_wait(function () {
        that.IsRsaKey(
          false,
          function (isRsaKey) {
            if (isRsaKey) {
              euSign.SignRSA(data, true, !internal, successFunc, errorFunc);
            } else if (internal) {
              euSign.SignInternal(true, data, successFunc, errorFunc);
            } else {
              euSign.Sign(data, successFunc, errorFunc);
            }
          },
          errorFunc
        );
      });
    };
    signFunc();
  };

  EUAgentHelper.prototype.getKeyInfo = function (convertFunc) {
    var that = this;
    var errorFunc = function (e) {
      if (that.needTryReInit(e)) {
        that.initLibrary(
          function () {
            that.getKeyInfo(convertFunc);
          },
          function (ex) {
            that.errorCallback('-\r\n' + getErrorMessage(ex));
          }
        );
      } else {
        that.errorCallback('-\r\n' + getErrorMessage(e));
      }
    };
    var successFunc = function (info) {
      euSign.EnumOwnCertificates(
        0,
        function (cert) {
          if (!cert) {
            that.successCallback(convertFunc(info));
            return;
          }
          info.certBeginTime = formatDate(cert.certBeginTime);
          info.certEndTime = formatDate(cert.certEndTime);
          info.publicKeyType = cert.publicKeyType;
          info.keyUsageType = cert.keyUsageType;
          that.successCallback(convertFunc(info));
        },
        errorFunc
      );
    };
    euSign.GetPrivateKeyOwnerInfo(successFunc, errorFunc);
  };

  EUAgentHelper.prototype.signDataArray = function (data, internal) {
    var that = this;
    var signFunc = function (ex) {
      if (ex) {
        that.warningCallback(ex);
        return;
      }

      eu_wait(function (runNext) {
        euSign.SetRuntimeParameter(
          EU_SIGN_TYPE_PARAMETER,
          EU_SIGN_TYPE_CADES_BES,
          runNext,
          that.errorCallback
        );
      }).eu_wait(function () {
        that.signDataArrayInternal(data, internal);
      });
    };
    signFunc();
  };

  EUAgentHelper.prototype.signDataArrayInternal = function (data, internal) {
    var results = [];
    var that = this;

    var error = function (e) {
      that.errorCallback(e);
    };

    var privateKeyOwnerInfo;
    var isRsaKey;

    eu_wait(function (runNext) {
      euSign.GetPrivateKeyOwnerInfo(function (result) {
        privateKeyOwnerInfo = result;
        runNext();
      }, error);
    })
      .eu_wait(function (runNext) {
        that.IsRsaKey(
          false,
          function (result) {
            isRsaKey = result;
            runNext();
          },
          error
        );
      })
      .eu_wait(function () {
        var success = function (data, next) {
          return function (sign) {
            results.push({
              success: true,
              sign: sign,
              failReason: '',
              id: data.id,
              signer: privateKeyOwnerInfo,
            });
            next();
          };
        };
        var signFunc;
        if (isRsaKey) {
          signFunc = function (data, next) {
            euSign.SignRSA(
              data.data,
              true,
              !internal,
              success(data, next),
              error
            );
          };
        } else if (internal) {
          signFunc = function (data, next) {
            euSign.SignInternal(true, data.data, success(data, next), error);
          };
        } else {
          signFunc = function (data, next) {
            euSign.Sign(data.data, success(data, next), error);
          };
        }

        var coroutine;
        for (var i = 0; i < data.length; i++) {
          var current = data[i];
          coroutine = (coroutine || window).eu_wait(function (runNext) {
            signFunc(current, runNext);
          });
        }
        if (coroutine) {
          coroutine.eu_wait(function () {
            that.successCallback(results);
          });
        } else {
          that.successCallback(results);
        }
      });
  };

  EUAgentHelper.prototype.signFileArray = function (data, internal) {
    var that = this;
    var results = [];

    eu_wait(function (runNext) {
      if (that.CAIndex !== undefined || !that.caInitialized) {
        that.setCA(that.CAIndex, runNext, that.errorCallback);
      } else {
        setTimeout(function () {
          runNext();
        });
      }
    })
      .eu_wait(function (runNext) {
        euSign.SetRuntimeParameter(
          EU_SIGN_TYPE_PARAMETER,
          EU_SIGN_TYPE_CADES_X_LONG,
          runNext,
          that.errorCallback
        );
      })
      .eu_wait(function () {
        that.signFileArrayInternal(data, internal, 0, results);
      });
  };

  EUAgentHelper.prototype.signFileArrayInternal = function (
    dataArray,
    internal,
    index,
    results
  ) {
    if (index === dataArray.length) {
      this.successCallback(results);
      return;
    }

    var currentData = dataArray[index];
    var that = this;

    var nextFunc = function () {
      that.signFileArrayInternal(dataArray, internal, index + 1, results);
    };

    var loadSignToServerFunc = function (sign, hashFile) {
      euSign.VerifyHash(
        hashFile,
        sign,
        function (verifyResult) {
          if (!verifyResult) {
            that.errorCallback('fail verify data');
            return;
          }

          that.makePostRequest(
            '/Signature/GetFileSignature',
            { signature: sign, fileName: currentData.document.EdsFileName },
            function (response) {
              euSign.GetPrivateKeyOwnerInfo(function (ownerInfo) {
                results.push({
                  success: true,
                  sign: response,
                  failReason: '',
                  id: currentData.id,
                  signer: ownerInfo,
                });
                nextFunc();
              }, that.errorCallback);
            },
            function (e) {
              that.errorCallback(e);
            }
          );
        },
        that.errorCallback
      );
    };

    var errorFunc = function (e) {
      that.errorCallback(e);
    };

    that.makePostRequest(
      '/Signature/GetFileHash',
      { model: currentData.document },
      function (hashFile) {
        euSign.SignHash(
          hashFile,
          function (signature) {
            loadSignToServerFunc(signature, hashFile);
          },
          errorFunc
        );
      },
      function (e) {
        that.errorCallback(e);
      }
    );
  };

  EUAgentHelper.prototype.makePostRequest = function (
    path,
    model,
    onSuccess,
    onError
  ) {
    var that = this;
    try {
      var httpRequest;
      var url;

      if (XMLHttpRequest) httpRequest = new XMLHttpRequest();
      else httpRequest = new ActiveXObject('Microsoft.XMLHTTP');

      httpRequest.onload = function () {
        if (httpRequest.readyState != 4) return;

        if (httpRequest.status == 200) {
          onSuccess(JSON.parse(httpRequest.response));
        } else {
          onError('fail make request');
        }
      };

      httpRequest.onerror = function () {
        onError('fail make request');
      };

      if (path.indexOf('http://') !== 0 && path.indexOf('https://') !== 0) {
        if (!location.origin) {
          location.origin =
            location.protocol +
            '//' +
            location.hostname +
            (location.port ? ':' + location.port : '');
        }

        url = location.origin + path;
      } else {
        url = path;
      }

      httpRequest.open('POST', url, true);
      httpRequest.setRequestHeader('Content-Type', 'application/json');
      httpRequest.send(JSON.stringify(model));
    } catch (e) {
      onError(that.onError(EU_ERROR_DOWNLOAD_FILE));
    }
  };

  EUAgentHelper.prototype.signFile = function (data, hash) {
    var that = this;

    var errorFunc = function (e) {
      if (that.needTryReInit(e)) {
        that.initLibrary(
          function () {
            that.signFile(data, hash);
          },
          function (ex) {
            that.errorCallback(ex);
          }
        );
      } else {
        that.errorCallback(e);
      }
    };

    var keyErrorFunc = function (e) {
      if (e.errorCode === 33) {
        eu_wait(function (runNext) {
          euSign.ResetPrivateKey(runNext, errorFunc);
        })
          .eu_wait(function () {
            that.tryReReadKey(function () {
              that.signFile(data, hash);
            }, runNext);
          })
          .eu_wait(function (runNext) {
            euSign.ResetPrivateKey(runNext, errorFunc);
          })
          .eu_wait(function () {
            if (that.onNeedReReadDevices) {
              that.onNeedReReadDevices();
            }
            that.warningCallback(that.getPhase('ReadNewPrivateKey'));
          });
      } else {
        errorFunc(e);
      }
    };

    var successFunc = function (signature) {
      var processInfo = function (info) {
        var owner = info.GetOwnerInfo();
        if (owner.fields) {
          delete owner.fields;
          owner.fields = null;
        }
        var signatureInfo = {
          Success: true,
          DateTimeStr: info.GetTimeInfo().GetTime(),
          Signer: info.GetOwnerInfo().GetSubjCN(),
          FailReason: '',
          OwnerInfo: owner,
        };
        that.successCallback({
          Success: true,
          Sign: signature,
          FailReason: '',
          SignatureInfo: signatureInfo,
        });
      };

      var onError = function (e) {
        var signatureInfo = {
          Success: false,
          FailReason: e,
        };
        that.successCallback({
          Success: true,
          Sign: signature,
          FailReason: '',
          SignatureInfo: signatureInfo,
        });
      };

      info = euSign.VerifyHash(data, signature, processInfo, onError);
    };

    var isRsaKey = false;
    eu_wait(function (runNext) {
      that.IsRsaKey(
        false,
        function (isRsa) {
          isRsaKey = isRsa;
          runNext();
        },
        keyErrorFunc
      );
    })
      .eu_wait(function (runNext) {
        euSign.SetRuntimeParameter(
          EU_SIGN_TYPE_PARAMETER,
          EU_SIGN_TYPE_CADES_X_LONG,
          runNext,
          keyErrorFunc
        );
      })
      .eu_wait(function (runNext) {
        if (!hash) {
          euSign.CtxCreate(function (ctx) {
            euSign.CtxHash(
              ctx,
              isRsaKey ? EU_CTX_HASH_ALGO_SHA256 : EU_CTX_HASH_ALGO_GOST34311,
              null,
              data,
              function (dataHash) {
                data = dataHash;
                euSign.CtxFree(
                  ctx,
                  function () {
                    runNext();
                  },
                  keyErrorFunc
                );
              },
              keyErrorFunc
            );
          }, keyErrorFunc);
        } else {
          data = base64String(data);
          setTimeout(function () {
            runNext();
          });
        }
      })
      .eu_wait(function () {
        if (isRsaKey) {
          euSign.SignHashRSA(
            data,
            function (signature) {
              successFunc(signature);
            },
            keyErrorFunc
          );
        } else {
          euSign.SignHash(
            data,
            function (signature) {
              successFunc(signature);
            },
            keyErrorFunc
          );
        }
      });
  };

  EUAgentHelper.prototype.tryReReadKey = function (success, error) {
    if (!this.keyMedia) {
      error();
    }
    euSign.ReadPrivateKeySilently(
      this.keyMedia.typeIndex,
      this.keyMedia.devIndex,
      this.keyMedia.password,
      function () {
        success();
      },
      function (e) {
        error(e);
      }
    );
  };

  EUAgentHelper.prototype.IsRsaKey = function (crypt, onSuccess, onError) {
    var i = 0;
    var enumCert = function (runNext) {
      euSign.EnumOwnCertificates(
        i,
        function (cert) {
          i++;
          if (!cert) {
            runNext();
            return;
          }
          if (
            !crypt &&
            (cert.keyUsageType & EU_KEY_USAGE_DIGITAL_SIGNATURE) ===
              EU_KEY_USAGE_DIGITAL_SIGNATURE &&
            cert.publicKeyType === EU_CERT_KEY_TYPE_RSA
          ) {
            onSuccess(true);
            return;
          }
          if (
            crypt &&
            (cert.keyUsageType & EU_KEY_USAGE_KEY_AGREEMENT) ===
              EU_KEY_USAGE_KEY_AGREEMENT &&
            cert.publicKeyType === EU_CERT_KEY_TYPE_RSA
          ) {
            onSuccess(true);
            return;
          }
          enumCert(runNext);
        },
        onError
      );
    };

    eu_wait(enumCert).eu_wait(function () {
      onSuccess(false);
    });
  };

  EUAgentHelper.prototype.readHardwarePrivateKey = function (
    deviceType,
    device,
    password,
    certificates,
    callback
  ) {
    var that = this;
    var loadCertificate = function (runNext, i) {
      var cert = certificates[i];
      if (!cert) {
        runNext();
        return;
      }
      var reader = new FileReader();
      reader.onloadend = function () {
        euSign.ParseCertificate(
          new Uint8Array(this.result),
          function (c) {
            console.log(c);
          },
          function (e) {
            console.error(e);
          }
        );
        euSign.SaveCertificate(
          new Uint8Array(this.result),
          function () {
            loadCertificate(runNext, ++i);
          },
          that.warningCallback
        );
      };
      reader.readAsArrayBuffer(cert);
    };

    eu_wait(function (runNext) {
      if (!certificates || certificates.length < 1) {
        setTimeout(function () {
          runNext();
        });
      } else {
        loadCertificate(runNext, 0);
      }
    }).eu_wait(function () {
      var keyMedia = euSign.CreateKeyMedia();
      keyMedia.SetTypeIndex(parseInt(deviceType, 10));
      keyMedia.SetDevIndex(parseInt(device, 10));
      keyMedia.SetPassword(password);

      that.readPrivateKeyFromMedia(keyMedia, callback, function (e) {
        that.warningCallback(e);
      });
    });
  };

  EUAgentHelper.prototype.readPrivateKey = function (callback) {
    var that = this;
    var errorFunc = function (e) {
      if (that.needTryReInit(e)) {
        that.initLibrary(
          function () {
            that.readPrivateKey(callback);
          },
          function (ex) {
            that.warningCallback(ex);
            if (callback) {
              callback(ex);
            }
          }
        );
      } else {
        that.warningCallback(e);
        if (callback) {
          callback(e);
        }
      }

      eu_wait(function (runNext) {
        euSign.SetUIMode(true, runNext, errorFunc);
      })
        .eu_wait(function (runNext) {
          euSign.ResetOperation(runNext, errorFunc);
        })
        .eu_wait(function (runNext) {
          euSign.ResetPrivateKey(runNext, errorFunc);
        })
        .eu_wait(function () {
          euSign.GetPrivateKeyMedia(
            null,
            function (keyMedia) {
              that.readPrivateKeyFromMedia(keyMedia, callback, errorFunc);
            },
            errorFunc
          );
        });
    };
  };

  EUAgentHelper.prototype.GetAllKeyAsync = function (onSuccess, onError) {
    var devices = [];
    var indexes = [];
    var ret = [];
    var that = this;
    var getTypesSuccess = function (res) {
      devices = [];
      indexes = [];
      for (var i = 0; i < res.length; i++) {
        var keyType = res[i];
        if (
          !allowedKeyMediaTypes ||
          allowedKeyMediaTypes.indexOf(keyType) >= 0
        ) {
          indexes.push(i);
          devices.push(keyType);
        }
      }
      euSign.GetKeyMediaDevices(indexes, getDevicesSuccess, error);
    };

    var getDevicesSuccess = function (res) {
      for (var i = 0; i < res.length; i++) {
        var dev = res[i];
        if (dev.length < 1) {
          continue;
        }
        for (var j = 0; j < dev.length; j++) {
          if (dev[j]) {
            ret.push({
              typeIndex: indexes[i],
              deviceIndex: j,
              title: devices[i] + ': ' + dev[j],
            });
          }
        }
      }
      if (onSuccess) {
        onSuccess(ret);
      }
    };

    var error = function (res) {
      if (onError) {
        onError(res);
      }
    };

    euSign.GetKeyMediaTypes(getTypesSuccess, error);
  };

  EUAgentHelper.prototype.getEnvelopCertFromKey = function (
    onSuccess,
    onError
  ) {
    var i = 0;
    var enumCert = function (runNext) {
      euSign.EnumOwnCertificates(
        i,
        function (cert) {
          i++;
          if (!cert) {
            runNext();
            return;
          }
          if (
            (cert.GetKeyUsageType() & EU_KEY_USAGE_KEY_AGREEMENT) ==
            EU_KEY_USAGE_KEY_AGREEMENT
          ) {
            euSign.GetCertificate(
              cert.issuer,
              cert.serial,
              function (ret) {
                onSuccess(ret);
              },
              onError
            );
          }
          enumCert(runNext);
        },
        onError
      );
    };

    eu_wait(enumCert).eu_wait(function (runNext) {
      onSuccess(null);
    });
  };

  EUAgentHelper.prototype.readPrivateKeyFromMedia = function (
    keyMedia,
    onSuccess,
    onError
  ) {
    var that = this;

    var successFunc = function () {
      that.keyMedia = keyMedia;
      onSuccess();
    };

    eu_wait(function (runNext) {
      euSign.SetUIMode(false, runNext, onError);
    })
      .eu_wait(function (runNext) {
        euSign.ReadPrivateKeySilently(
          keyMedia.typeIndex,
          keyMedia.devIndex,
          keyMedia.password,
          successFunc,
          function (e) {
            if (e.errorCode === 51) {
              runNext();
            } else {
              onError(e);
            }
          }
        );
      })
      .eu_wait(function () {
        var errorFunc = function (e) {
          if (e.errorCode === 51) {
            that.detectCaFailed();
          } else {
            onError(e);
          }
        };

        euSign.GetKeyInfo(
          keyMedia,
          function (keyInfo) {
            if (that.getAutoDetect()) {
              that.getCertificatesFromCmp(
                that.CAServers,
                keyMedia,
                keyInfo,
                0,
                function () {
                  euSign.ReadPrivateKeySilently(
                    keyMedia.typeIndex,
                    keyMedia.devIndex,
                    keyMedia.password,
                    successFunc,
                    errorFunc
                  );
                },
                errorFunc
              );
            } else {
              euSign.ReadPrivateKeySilently(
                keyMedia.typeIndex,
                keyMedia.devIndex,
                keyMedia.password,
                successFunc,
                onError
              );
            }
          },
          onError
        );
      });
  };

  EUAgentHelper.prototype.getCertificatesFromCmp = function (
    cas,
    keyMedia,
    keyInfo,
    index,
    onSuccess,
    onError
  ) {
    var that = this;
    if (index === cas.length) {
      that.setCaFromObj(null, onSuccess, onError);
      return;
    }
    var currentCa = cas[index];
    if (!currentCa.cmpAddress) {
      this.getCertificatesFromCmp(
        cas,
        keyMedia,
        keyInfo,
        index + 1,
        onSuccess,
        onError
      );
      return;
    }
    euSign.GetCertificatesByKeyInfo(
      keyInfo,
      [currentCa.cmpAddress],
      ['80'],
      function (certs) {
        euSign.SaveCertificates(certs, onSuccess, function (e) {
          console.error('save cmp certificates error');
          console.error(e);
          onError(e);
        });
      },
      function () {
        that.getCertificatesFromCmp(
          cas,
          keyMedia,
          keyInfo,
          index + 1,
          onSuccess,
          onError
        );
      }
    );
  };

  EUAgentHelper.prototype.setCAFromPrivateKey = function (success, error) {
    var that = this;
    euSign.GetPrivateKeyOwnerInfo(function (info) {
      for (var i = 0; i < euAgentHelper.CAServers.length; i++) {
        var ca = euAgentHelper.CAServers[i];
        if (ca.issuerCNs.indexOf(info.GetIssuerCN()) >= 0) {
          that.setCA(i, success, error);
          break;
        }
      }
    }, error);
  };

  EUAgentHelper.prototype.setCA = function (index, onSuccess, onError) {
    this.CAIndex = index;
    var caServer =
      index >= 0 && index < this.CAServers.length
        ? this.CAServers[index]
        : null;
    this.setCaFromObj(caServer, onSuccess, onError);
  };

  EUAgentHelper.prototype.setCaFromObj = function (
    caServer,
    onSuccess,
    onError
  ) {
    var that = this;
    var offline = caServer == null || caServer.address == '' ? true : false;
    var useCMP = !offline && caServer.cmpAddress !== '';
    var that = this;
    this.loadPKCertsFromFile =
      caServer == null || (!useCMP && !caServer.certsInKey);

    eu_wait(function (runNext) {
      var settings = euSign.CreateTSPSettings();
      if (!offline || (caServer != null && caServer.certsInKey)) {
        settings.SetGetStamps(true);
        if (caServer != null && caServer.tspAddress != '') {
          settings.SetAddress(caServer.tspAddress);
          settings.SetPort(caServer.tspAddressPort);
        } else {
          settings.SetAddress('acskidd.gov.ua');
          settings.SetPort('80');
        }
      }
      euSign.SetTSPSettings(settings, runNext, onError);
    })
      .eu_wait(function (runNext) {
        var settings = euSign.CreateOCSPSettings();
        if (!offline) {
          settings.SetUseOCSP(true);
          settings.SetBeforeStore(true);
          settings.SetAddress(caServer.ocspAccessPointAddress);
          settings.SetPort(caServer.ocspAccessPointPort);
        }
        euSign.SetOCSPSettings(settings, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var settings = euSign.CreateCMPSettings();
        settings.SetUseCMP(useCMP);
        if (useCMP) {
          settings.SetAddress(caServer.cmpAddress);
          settings.SetPort('80');
        }
        euSign.SetCMPSettings(settings, runNext, onError);
      })
      .eu_wait(function (runNext) {
        var settings = euSign.CreateLDAPSettings();
        if (caServer != null && caServer.ldapAddress) {
          settings.SetUseLDAP(true);
          settings.SetAddress(caServer.ldapAddress);
          settings.SetPort(caServer.ldapAddressPort);
        }
        euSign.SetLDAPSettings(settings, runNext, onError);
      })
      .eu_wait(function () {
        that.caInitialized = true;
        onSuccess();
      });
  };

  EUAgentHelper.prototype.setCmpSettings = function (
    useCMP,
    cmpAddress,
    onSuccess,
    onError
  ) {
    var settings = euSign.CreateCMPSettings();
    settings.SetUseCMP(useCMP);
    if (useCMP) {
      settings.SetAddress(cmpAddress);
      settings.SetPort('80');
    }
    euSign.SetCMPSettings(settings, onSuccess, onError);
  };

  EUAgentHelper.prototype.setLdapSettings = function (
    useLdap,
    ldapAddress,
    ldapPort,
    onSuccess,
    onError
  ) {
    var settings = euSign.CreateLDAPSettings();
    if (useLdap) {
      settings.SetUseLDAP(true);
      settings.SetAddress(ldapAddress);
      settings.SetPort(ldapPort);
    }
    euSign.SetLDAPSettings(
      settings,
      function () {
        if (!this.currentSettings) {
          this.currentSettings = {};
        }
        this.currentSettings.ldap = {
          useLdap: useLdap,
          ldapAddress: ldapAddress,
          ldapPort: ldapPort,
        };
        onSuccess();
      },
      onError
    );
  };

  EUAgentHelper.prototype.setTspSettings = function (
    useTsp,
    tspAddress,
    tspPort,
    onSuccess,
    onError
  ) {
    var settings = euSign.CreateTSPSettings();
    if (useTsp) {
      settings.SetGetStamps(true);
      settings.SetAddress(tspAddress);
      settings.SetPort(tspPort);
    }
    euSign.SetTSPSettings(
      settings,
      function () {
        if (!this.currentSettings) {
          this.currentSettings = {};
        }
        this.currentSettings.tsp = {
          useTsp: useTsp,
          tspAddress: tspAddress,
          tspPort: tspPort,
        };
        onSuccess();
      },
      onError
    );
  };

  EUAgentHelper.prototype.setOcspSettings = function (
    useOcsp,
    beforeStore,
    ocspAddress,
    ocspPort,
    onSuccess,
    onError
  ) {
    var settings = euSign.CreateOCSPSettings();
    if (useOcsp) {
      settings.SetUseOCSP(useOcsp);
      settings.SetBeforeStore(beforeStore);
      settings.SetAddress(ocspAddress);
      settings.SetPort(ocspPort);
    }
    euSign.SetOCSPSettings(
      settings,
      function () {
        if (!this.currentSettings) {
          this.currentSettings = {};
        }
        this.currentSettings.ocsp = {
          useOcsp: useOcsp,
          beforeStore: beforeStore,
          ocspAddress: ocspAddress,
          ocspPort: ocspPort,
        };
        onSuccess();
      },
      onError
    );
  };

  EUAgentHelper.prototype.setOfflineMode = function (mode, onSuccess, onError) {
    eu_wait(function (runNext) {
      var settings = euSign.CreateModeSettings();
      settings.SetOfflineMode(mode);
      euSign.SetModeSettings(settings, runNext, onError);
    }).eu_wait(function () {
      var useCrl = !mode;
      euSign.GetFileStoreSettings(function (fileSettings) {
        if (
          fileSettings.checkCRLs !== useCrl ||
          fileSettings.autoDownloadCRLs !== useCrl
        ) {
          fileSettings.SetCheckCRLs(useCrl);
          fileSettings.SetAutoDownloadCrls(useCrl);
          euSign.SetFileStoreSettings(fileSettings, onSuccess, onError);
        }
      }, onError);
    });
  };

  EUAgentHelper.prototype.needPrivateKeyCertificates = function () {
    return false;
  };

  window.euAgentHelper = new EUAgentHelper();
  window.euSign = euSign;
})();
