<!-- 원문: https://pip.pypa.io/en/stable/cli/pip.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip

## 사용법

Unix/macOSWindows

```shell
python -m pip <command> [options]
```

```shell
py -m pip <command> [options]
```

## 설명

### 로깅

#### 콘솔 로깅

Pip은 콘솔 로그 수준을 제어하는 [-v, --verbose](#verbose)와 [-q, --quiet](#quiet)를 제공합니다. 기본적으로 일부 메시지(오류와 경고)는 터미널에서 색상으로 표시됩니다. 색상 출력을 끄려면 [--no-color](#no-color)를 사용하세요.

#### 파일 로깅

Pip은 가장 상세한 로그를 보관할 파일을 지정하는 [--log](#log) 옵션을 제공합니다. 이 옵션은 기본적으로 비어 있습니다. 이 로그는 이전 로그에 이어서 추가됩니다.

모든 pip 옵션과 마찬가지로 `--log`도 환경 변수로 설정하거나 pip 구성 파일에 넣을 수 있습니다. [구성](../topics/configuration.md) 섹션을 참고하세요.

### --exists-action 옵션

이 옵션은 경로가 이미 있을 때의 기본 동작을 지정합니다. 가능한 경우로는 설치를 위해 파일을 내려받거나 저장소를 체크아웃할 때, 아카이브를 만들 때가 있습니다. `--exists-action`이 정의되지 않으면 pip은 결정이 필요할 때 사용자에게 묻습니다.

***(s)witch***
  VCS 체크아웃에만 해당합니다. 체크아웃을 적절한 URL 및/또는 리비전으로 전환하려고 시도합니다.

***(i)gnore***
  현재 작업을 중단합니다(예: 파일을 복사하지 않음, 아카이브를 만들지 않음, 체크아웃을 수정하지 않음).

***(w)ipe***
  파일이나 VCS 체크아웃을 삭제한 다음 새로 만들거나, 내려받거나, 체크아웃합니다.

***(b)ackup***
  파일이나 체크아웃의 이름을 `{name}{'.bak' * n}`으로 바꿉니다. 여기서 n은 그 시점에 파일이 존재하지 않게 하는 `.bak` 확장자의 개수입니다. 따라서 가장 최근의 백업은 `.bak` 뒤의 숫자가 가장 큰 것입니다.

***(a)bort***
  pip을 중단하고 0이 아닌 종료 상태를 반환합니다.

빌드 시스템 인터페이스

이 내용은 이제 [빌드 시스템 인터페이스](../reference/build-system.md)에서 다룹니다.

## 일반 옵션

**-h, --help**
  도움말을 표시합니다.

  (환경 변수: `PIP_HELP`)

**--debug**
  처리되지 않은 예외를 stderr에 기록하는 대신 메인 서브루틴 밖으로 전파합니다.

  (환경 변수: `PIP_DEBUG`)

**--isolated**
  환경 변수와 사용자 구성을 무시하는 격리 모드로 pip을 실행합니다.

  (환경 변수: `PIP_ISOLATED`)

**--require-virtualenv**
  가상 환경에서만 pip을 실행하도록 허용합니다. 가상 환경이 아니면 오류와 함께 종료합니다.

  (환경 변수: `PIP_REQUIRE_VIRTUALENV`, `PIP_REQUIRE_VENV`)

**--python <python>**
  지정한 Python 인터프리터로 pip을 실행합니다.

  (환경 변수: `PIP_PYTHON`)

**-v, --verbose**
  더 많은 출력을 표시합니다. 이 옵션은 누적되며 최대 3번까지 사용할 수 있습니다.

  (환경 변수: `PIP_VERBOSE`)

**-q, --quiet**
  더 적은 출력을 표시합니다. 이 옵션은 누적되며 최대 3번까지 사용할 수 있습니다(각각 WARNING, ERROR, CRITICAL 로깅 수준에 해당).

  (환경 변수: `PIP_QUIET`)

**--log <path>**
  이어서 추가되는 상세 로그의 경로.

  (환경 변수: `PIP_LOG`, `PIP_LOG_FILE`, `PIP_LOCAL_LOG`)

**--no-input**
  입력 요청을 비활성화합니다.

  (환경 변수: `PIP_NO_INPUT`)

**--keyring-provider <keyring_provider>**
  사용자 입력이 허용되는 경우 keyring 라이브러리를 통한 자격 증명 조회를 활성화합니다. 사용할 메커니즘을 지정합니다 [auto, disabled, import, subprocess]. (기본값: auto)

  (환경 변수: `PIP_KEYRING_PROVIDER`)

**--proxy <proxy>**
  scheme://[user:passwd@]proxy.server:port 형식으로 프록시를 지정합니다.

  (환경 변수: `PIP_PROXY`)

**--no-proxy-env**
  환경 변수에서 프록시 구성을 읽지 않습니다.

  (환경 변수: `PIP_NO_PROXY_ENV`)

**--retries <retries>**
  새 HTTP 연결을 맺으려는 최대 시도 횟수. (기본값: 5)

  (환경 변수: `PIP_RETRIES`)

**--timeout <sec>**
  소켓 타임아웃을 설정합니다(기본값 15초).

  (환경 변수: `PIP_TIMEOUT`, `PIP_DEFAULT_TIMEOUT`)

**--exists-action <action>**
  경로가 이미 있을 때의 기본 동작: (s)witch, (i)gnore, (w)ipe, (b)ackup, (a)bort.

  (환경 변수: `PIP_EXISTS_ACTION`)

**--trusted-host <hostname>**
  유효한 HTTPS가 없거나 HTTPS가 전혀 없더라도 이 호스트 또는 호스트:포트 쌍을 신뢰할 수 있는 것으로 표시합니다.

  (환경 변수: `PIP_TRUSTED_HOST`)

**--cert <path>**
  PEM으로 인코딩된 CA 인증서 번들의 경로. 제공하면 기본값을 재정의합니다. 자세한 내용은 pip 문서의 ‘SSL 인증서 검증’을 참고하세요.

  (환경 변수: `PIP_CERT`)

**--client-cert <path>**
  SSL 클라이언트 인증서의 경로. 개인 키와 인증서를 PEM 형식으로 담은 단일 파일입니다.

  (환경 변수: `PIP_CLIENT_CERT`)

**--cache-dir <dir>**
  캐시 데이터를 <dir>에 저장합니다.

  (환경 변수: `PIP_CACHE_DIR`)

**--no-cache-dir**
  캐시를 비활성화합니다.

  (환경 변수: `PIP_NO_CACHE_DIR`)

**--disable-pip-version-check**
  새 버전의 pip을 내려받을 수 있는지 확인하기 위해 주기적으로 PyPI를 확인하지 않습니다. --no-index를 사용하면 자동으로 적용됩니다.

  (환경 변수: `PIP_DISABLE_PIP_VERSION_CHECK`)

**--no-color**
  색상 출력을 끕니다.

  (환경 변수: `PIP_NO_COLOR`)

**--use-feature <feature>**
  하위 호환되지 않을 수 있는 새 기능을 활성화합니다.

  (환경 변수: `PIP_USE_FEATURE`)

**--use-deprecated <feature>**
  향후 제거될, 사용 중단된 기능을 활성화합니다.

  (환경 변수: `PIP_USE_DEPRECATED`)

**--resume-retries <resume_retries>**
  완료되지 않은 다운로드를 재개하거나 다시 시작하는 최대 시도 횟수. (기본값: 5)

  (환경 변수: `PIP_RESUME_RETRIES`)
