<!-- 원문: https://pip.pypa.io/en/stable/news.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 변경 이력

주의

pip의 메이저 및 마이너 릴리스에는 이전 베타 릴리스에 기재된 변경 사항도 포함됩니다.

## 26.3.1 (2026-12-10)

### 버그 수정

- Python이 `distutils` 설치 스킴을 사용할 때의 휠 설치를 수정했습니다.
- 레거시 `.egg-info` 메타데이터가 있는 상태에서 실제로 설치할 것이 없을 때 발생하던 임포트 오류를 수정했습니다. ([#14483](https://github.com/pypa/pip/issues/14483))

## 26.3 (2026-11-02)

### 문서 개선

- pip은 신뢰할 수 없는 휠의 설치를 안전하다고 간주한 적이 없음을 보안 정책에 명확히 밝혔습니다. Python의 임포트 시스템은 동적이므로, 휠을 설치할 때 서드파티 코드가 실행되지 않는다고 pip이 보장할 수 없기 때문입니다. ([#14412](https://github.com/pypa/pip/issues/14412))

### 사용 중단과 제거

- 설치 중 예기치 않은 임포트를 차단하고, 설치 후 안전하지 않은 임포트에 대해 경고하며, 중단된 설치로부터의 복구를 개선했습니다. ([#13842](https://github.com/pypa/pip/issues/13842))

### 기능

- 로컬 소스 디렉터리에 대해서는 빌드 백엔드 경고를 표시하고, 그 밖의 소스에 대해서는 디버그 수준으로 기록합니다. ([#14372](https://github.com/pypa/pip/issues/14372))
- `-r pylock.toml[extra1,extra2]`로 pylock.toml 파일의 extras를 선택하는 기능의 지원을 추가했습니다. ([#14205](https://github.com/pypa/pip/issues/14205))
- `--group`으로 로컬 pylock 파일에서 기본이 아닌 그룹을 선택할 수 있게 했습니다(예: `--group pylock.toml:docs`). ([#14390](https://github.com/pypa/pip/issues/14390))
- `-r pylock.toml`과 함께 `--no-binary`를 지원합니다. 이전에는 pip이 잠긴 URL 대신 인덱스에서 sdist를 가져오거나, 잠금 파일에 사용할 수 있는 휠이 없으면 실패했습니다. ([#14187](https://github.com/pypa/pip/issues/14187))
- 모든 `PATH` 항목을 해석하지 않도록 하여 콘솔 스크립트가 있는 휠의 설치 속도를 높였습니다. ([#14235](https://github.com/pypa/pip/issues/14235))
- `~`로 시작하는 남은 배포판 디렉터리에 대한 경고를 더 명확하게 했습니다. ([#11849](https://github.com/pypa/pip/issues/11849))

### 버그 수정

- 빌드 백엔드 임포트 실패 시 처리되지 않은 트레이스백을 표시하는 대신 pip 오류로 보고합니다. ([#12248](https://github.com/pypa/pip/issues/12248))
- pip이 해당 패키지의 버전을 두 개 이상 살펴보기 전에는 “pip is looking at multiple versions of a package” 메시지를 더 이상 기록하지 않습니다. ([#12928](https://github.com/pypa/pip/issues/12928))
- zipapp으로 실행할 때 `pip`의 자체 버전 확인이 실행 중인 pip 대신 환경에 있는 pip을 기준으로 오래된 버전이라고 보고하던 문제를 수정했습니다. ([#13084](https://github.com/pypa/pip/issues/13084))
- `pip config set`에 `PIP_CONFIG_FILE` 환경 변수를 사용할 때 발생하던 치명적 오류를 수정했습니다. ([#13279](https://github.com/pypa/pip/issues/13279))
- 패키지를 설치할 때 `; extra == "..."` 같은 extra 마커가 포함되어 오해를 일으키는 오류 메시지가 나오지 않게 했습니다. ([#13618](https://github.com/pypa/pip/issues/13618))
- 사용자 지정 `--prefix`에 설치할 때, Debian이 패치한 Python 배포판에서 실행 중이면 `posix_prefix` 스킴을 사용하여 불필요한 `/local/` 하위 디렉터리가 생기지 않게 했습니다. ([#13634](https://github.com/pypa/pip/issues/13634))
- `file:` URL로 향하는 HTTP 리디렉션을 따르지 않고 거부합니다. ([#14171](https://github.com/pypa/pip/issues/14171))
- 휠 캐시 출처 불일치 경고에 URL 자격 증명이 노출되지 않게 했습니다. ([#14232](https://github.com/pypa/pip/issues/14232))
- Windows에서 `PermissionError`가 아니라 불완전한 다운로드 오류를 보고합니다. ([#14237](https://github.com/pypa/pip/issues/14237))
- Homebrew Python으로 만든 가상 환경에서 macOS의 전역 구성 위치를 수정했습니다. ([#14303](https://github.com/pypa/pip/issues/14303))
- `pip config edit`에 전달된 추가 인수를 조용히 무시하는 대신 거부합니다. ([#14347](https://github.com/pypa/pip/issues/14347))
- `--no-require-hashes`를 사용할 때 제공된 해시를 반영합니다. ([#14355](https://github.com/pypa/pip/issues/14355))
- 설치 접두사가 파일 시스템 루트일 때 데이터 파일이 있는 휠의 설치를 수정했습니다. ([#14358](https://github.com/pypa/pip/issues/14358))
- Python의 UTF-8 모드가 활성화되어 있을 때의 UTF-8 구성 파일 지원을 복원했습니다. ([#14367](https://github.com/pypa/pip/issues/14367))
- Windows에서 PyOpenSSL을 임포트하지 않으면서, Windows가 아닌 시스템에서 내장된 Requests의 PyOpenSSL 폴백을 복원했습니다. ([#14402](https://github.com/pypa/pip/issues/14402))
- 빌드 제약 파일을 확인할 때 구성된 네트워크 설정을 따릅니다. ([#14403](https://github.com/pypa/pip/issues/14403))
- PyPI의 직접 URL 의존성 제한을 extras와 캐시된 휠에도 적용합니다. ([#14341](https://github.com/pypa/pip/issues/14341))
- 진입점이 잘못된 배포판을 설치하거나 제거할 때 발생하던 비정상 종료를 수정했습니다. ([#8573](https://github.com/pypa/pip/issues/8573))
- 구성 값이 잘못되었을 때 더 명확한 오류 메시지와 함께 실패합니다. ([#8671](https://github.com/pypa/pip/issues/8671))
- `--version`을 pip에서만 사용할 수 있게 유지하고 하위 명령에서는 사용하지 못하게 했습니다. ([#9456](https://github.com/pypa/pip/issues/9456))

### 내장 라이브러리

- certifi를 2026.10.23으로 업그레이드했습니다.
- distlib을 0.4.4로 업그레이드했습니다.
- idna를 3.20으로 업그레이드했습니다.
- msgpack을 1.2.4로 업그레이드했습니다.
- packaging을 26.3으로 업그레이드했습니다.
- platformdirs를 4.12.4로 업그레이드했습니다.
- pygments를 2.21.0으로 업그레이드했습니다.
- pyproject-hooks를 1.3.3으로 업그레이드했습니다.
- rich를 15.0.0으로 업그레이드했습니다.
- Python 3.10에서 TOML 1.0 파싱을 유지하기 위해 tomli를 2.3.2로 다운그레이드했습니다.
- truststore를 0.10.5로 업그레이드했습니다.
- urllib3을 2.8.0으로 업그레이드했습니다.

### 프로세스

- pip 자체를 flit-core 4로 빌드할 수 있게 했습니다.

## 26.2.2 (2026-10-20)

### 내장 라이브러리

- certifi를 2026.10.19로 업그레이드했습니다.

## 26.2.1 (2026-08-04)

### 버그 수정

- 빌드 의존성을 설치하는 동안 (활성화되지 않은) 가상 환경에 설치된 keyring을 `import` 제공자 방식으로 다시 사용할 수 있게 했습니다. ([#14227](https://github.com/pypa/pip/issues/14227))

## 26.2 (2026-07-29)

### 사용 중단과 제거

- 인덱스가 캐싱을 사용하는 경우, 새로 게시된 패키지가 더 이상 pip에 즉시 보이지 않습니다. 새로 게시된 패키지를 설치하려면 `--refresh-package`를 사용하세요. ([#13680](https://github.com/pypa/pip/issues/13680))
- [**PEP 405**](https://peps.python.org/pep-0405/)를 따르지 않는 레거시 `virtualenv`(< 20) 환경의 감지 지원을 중단했습니다. ([#14062](https://github.com/pypa/pip/issues/14062))
- `PIP_CONSTRAINT`를 포함한 제약 파일은 더 이상 격리된 빌드 환경에 영향을 주지 않습니다. 빌드 의존성을 제약하려면 대신 `--build-constraint` 또는 `PIP_BUILD_CONSTRAINT` 환경 변수를 사용하세요.

  `--use-feature=build-constraint` 플래그는 이제 항상 활성화되어 있으며 아무 효과가 없습니다. ([#14094](https://github.com/pypa/pip/issues/14094))

### 기능

- Python 3.15 지원을 선언했습니다. ([#14208](https://github.com/pypa/pip/issues/14208))
- 자기 참조 extras를 공식적으로 지원합니다. pip은 버전 21.2부터 우연히 이를 지원해 왔습니다. ([#11296](https://github.com/pypa/pip/issues/11296))
- 제공된 패키지의 의존성만 선택하도록 pip에 지시하는 `--only-deps` 플래그를 추가했습니다. `--no-deps`, `-r`, `--group`, `--requirements-from-script`와는 함께 사용할 수 없습니다. ([#11440](https://github.com/pypa/pip/issues/11440))
- simple 응답을 요청마다 항상 재검증하는 대신 `Cache-Control` 헤더에 따라 캐시합니다. 캐시된 패키지 인덱스 응답을 새로 고쳐 새로 게시된 패키지를 확실히 찾으려면 `--refresh-package <package>`를 사용하세요. ([#13680](https://github.com/pypa/pip/issues/13680))
- 해시가 있는 요구 사항을 만났을 때 `--require-hashes`가 자동으로 활성화되지 않게 하는 `--no-require-hashes`를 추가했습니다. ([#14169](https://github.com/pypa/pip/issues/14169))
- `-r pylock.toml`로 요구 사항을 가져올 때 `--only-final`을 반영합니다. ([#13950](https://github.com/pypa/pip/issues/13950))
- `pylock.toml`의 `upload-time` 필드 지원을 추가하여 `--uploaded-prior-to`가 `-r pylock.toml`과 함께 작동합니다. ([#14168](https://github.com/pypa/pip/issues/14168))
- `-r pylock.toml`의 요구 사항과 충돌할 때의 오류 메시지를 개선했습니다. ([#13963](https://github.com/pypa/pip/issues/13963))
- 표준 가상 환경을 만들어 빌드 하위 프로세스를 격리하는 실험적 지원을 추가했습니다. 이로써 pip에서만 빌드가 깨지게 할 수 있는 미묘한 격리 문제가 (전부는 아니더라도) 대부분 해결됩니다. 이 기능은 `--use-feature=venv-isolation`으로 활성화할 수 있으며 향후 릴리스에서 기본으로 활성화될 예정입니다.

  이 기능은 `--use-feature=inprocess-build-deps`와의 호환성이 제한적입니다. 대부분의 빌드는 두 기능을 모두 활성화해도 작동하지만, 알려진 예외 사례가 있습니다. 이 문제가 해결될 때까지 `inprocess-build-deps`는 기본으로 활성화되지 않습니다. ([#14070](https://github.com/pypa/pip/issues/14070))
- 처리되지 않은 네트워크 오류에 대해 더 유용한 진단 오류를 표시합니다. ([#14115](https://github.com/pypa/pip/issues/14115))
- `PIP_NO_PARTIAL_CLONE_FOR_BROKEN_GIT_SERVER`로 Git 부분 클론을 사용하지 않도록 선택할 수 있게 했습니다. ([#11043](https://github.com/pypa/pip/issues/11043))
- pip 이외의 환경 변수나 구성 파일로 구성된 프록시를 무시하는 `--no-proxy-env`(또는 `--proxy ""`) 옵션을 추가했습니다. `--proxy`로 설정한 프록시는 계속 사용됩니다. ([#5378](https://github.com/pypa/pip/issues/5378))
- keyring 하위 프로세스 제공자에서 사용자 이름을 가져오는 기능의 지원을 추가했습니다. ([#12543](https://github.com/pypa/pip/issues/12543))
- 특정 모듈을 지연 임포트하여 탭 자동 완성 속도를 높였습니다. ([#4768](https://github.com/pypa/pip/issues/4768))
- 캐시된 휠이 많아 호환성을 여러 번 확인해야 할 때 캐시된 휠 조회 성능을 개선했습니다. ([#14122](https://github.com/pypa/pip/issues/14122))
- 제거 시의 변경 사항을 표시할 때 경로 압축 속도를 높였습니다. ([#14107](https://github.com/pypa/pip/issues/14107))

### 버그 수정

- 잘못된 메타데이터 경고를 같은 명령 중에 반복하지 않고 실행마다 위치당 한 번만 내보냅니다. ([#11436](https://github.com/pypa/pip/issues/11436))
- pip 출력을 일찍 종료되는 명령에 파이프로 전달할 때 발생하는 `BrokenPipeError`를 처리합니다. ([#11608](https://github.com/pypa/pip/issues/11608))
- 설치된 스크립트가 PATH에 있는지 확인할 때 심볼릭 링크를 따라갑니다. ([#11953](https://github.com/pypa/pip/issues/11953))
- 메타데이터가 일치하지 않는 후보에 관한 메시지에서 extras가 누락되지 않게 했습니다. ([#12023](https://github.com/pypa/pip/issues/12023))
- `FORCE_COLOR`가 설정되어 있더라도 CI에서 실행할 때는 진행 표시줄과 상태 스피너를 애니메이션으로 표시하지 않습니다. ([#13354](https://github.com/pypa/pip/issues/13354))
- HTTPS 프록시에 처음 연결하는 동안에도 truststore 기능이 활성 상태로 유지되게 했습니다. ([#13465](https://github.com/pypa/pip/issues/13465))
- Python의 UTF-8 모드가 활성화되어 있을 때 구성된 로캘을 계속 사용하도록 하여, 이때 발생하던 인코딩 경고를 해결했습니다. ([#13922](https://github.com/pypa/pip/issues/13922))
- 의존성 해결에 사용한 [**PEP 658**](https://peps.python.org/pep-0658/) `.metadata` 파일이 내려받은 휠의 `METADATA`와 `Name`, `Version`, `Requires-Dist`, `Requires-Python`, `Provides-Extra` 중 하나라도 일치하지 않으면 오류를 발생시킵니다. ([#13983](https://github.com/pypa/pip/issues/13983))
- Python 3.15에서 시스템 패키지가 격리된 빌드 환경으로 새어 들어가지 않게 했습니다. ([#14033](https://github.com/pypa/pip/issues/14033))
- 로컬 디렉터리 요구 사항에는 일치하는 항목이 있더라도 영구 휠 캐시를 절대 사용하지 않습니다. ([#14044](https://github.com/pypa/pip/issues/14044))
- 로컬에 이미 있는 고정된 Git 커밋을 다시 가져오지 않게 했습니다. ([#14055](https://github.com/pypa/pip/issues/14055))
- `pip debug` 출력에서 `cert`의 구성 수준을 올바르게 보고합니다. ([#14056](https://github.com/pypa/pip/issues/14056))
- 배포판에 `Metadata-Version`이 없을 때 발생하던 `pip show`의 비정상 종료를 수정했습니다. ([#14057](https://github.com/pypa/pip/issues/14057))
- `pip cache purge`를 실행할 때 빈 `http-v2` 캐시 디렉터리를 제거합니다. ([#14058](https://github.com/pypa/pip/issues/14058))
- `pip wheel`에서 복사가 실패하면 오해를 일으키는 빌드 실패 대신 복사 실패를 보고합니다. ([#14059](https://github.com/pypa/pip/issues/14059))
- `pip install`의 충돌 검사가 설치된 배포판의 순회 순서에 영향을 받지 않게 했습니다. ([#14074](https://github.com/pypa/pip/issues/14074))
- 불완전한 다운로드 후 발생한 `ProtocolError` 예외가 다운로드 재개 로직을 우회하여 비정상 종료로 이어지던 문제를 수정했습니다. ([#14079](https://github.com/pypa/pip/issues/14079))
- 디렉터리 이름에 대시가 있으면 로컬 디렉터리 요구 사항이 캐시되던 캐싱 버그를 수정했습니다. ([#14080](https://github.com/pypa/pip/issues/14080))
- importlib 백엔드에서 기본 `pip list` 열 출력을 서식화할 때 배포판 메타데이터를 다시 파싱하지 않게 했습니다. ([#14089](https://github.com/pypa/pip/issues/14089))
- 링크 파일 이름을 결정할 때 URL 경로를 두 번 디코딩하던 문제를 수정했습니다(CVE-2026-13346). ([#14110](https://github.com/pypa/pip/issues/14110))
- `--files`를 사용하지 않는 한 `pip show`에서 설치된 파일 목록을 읽지 않습니다. ([#14117](https://github.com/pypa/pip/issues/14117))
- PEP 706 이전의 Python 버전에서 압축을 풀 때, 심볼릭 링크 순회를 통해 대상 디렉터리 밖에 쓰는 tar 아카이브를 추가로 거부합니다. ([#14127](https://github.com/pypa/pip/issues/14127))
- `pip list --not-required`가 `--exclude`로 제외한 패키지의 의존성을 나열하던 문제를 수정했습니다. ([#14129](https://github.com/pypa/pip/issues/14129))
- 서버가 범위 요청을 요청된 것과 다른 오프셋에서 재개할 때, 저장된 파일을 손상시키는 대신 중단된 다운로드를 실패로 처리합니다. ([#14131](https://github.com/pypa/pip/issues/14131))
- 옵션 오류가 사용법 메시지를 Rich 마크업 그대로 출력하던 문제를 수정했습니다. ([#14136](https://github.com/pypa/pip/issues/14136))
- platformdirs 4.6.0 이상은 macOS에서 `XDG_*` 환경 변수 지원을 추가하므로, 다음 중 하나라도 설정되어 있으면 일부 디렉터리 위치가 바뀔 수 있습니다.

  - `XDG_CACHE_HOME`: [pip 캐시 디렉터리](https://pip.pypa.io/en/stable/cli/pip_cache/)가 `$XDG_CACHE_HOME/pip`에 위치합니다.
  - `XDG_DATA_DIRS`: [전역 구성 파일](https://pip.pypa.io/en/stable/topics/configuration/#config-file)이 `$XDG_DATA_DIRS/pip` 안에 위치합니다.
  - `XDG_DATA_HOME`: 디렉터리가 있으면 [사용자 구성 파일](https://pip.pypa.io/en/stable/topics/configuration/#config-file)이 `$XDG_DATA_HOME/pip` 안에 위치합니다. ([#14142](https://github.com/pypa/pip/issues/14142))
- `401` 응답을 처리할 때 `--no-input`을 사용하더라도 리디렉션 `Location` URL에 포함된 자격 증명을 가져옵니다. 이전에는 keyring이 활성화되어 있어야만 이 추출이 이루어졌으므로, (기본 keyring 제공자에서) `--no-input`을 사용하면 자격 증명이 포함된 교차 출처 리디렉션에 의존하는 다운로드가 `401`로 실패했습니다. ([#14182](https://github.com/pypa/pip/issues/14182))
- URL에서 가져온 `pylock.toml`의 패키지 `path`가 잠금 파일 자체의 위치 밖으로 해석되면 거부하여, 원격 잠금 파일이 더 이상 로컬 파일 시스템이나 다른 호스트를 가리킬 수 없게 했습니다. ([#14159](https://github.com/pypa/pip/issues/14159))
- `pip list --outdated`와 `pip list --uptodate`에서 사용 가능한 최신 버전을 결정할 때 `--uploaded-prior-to`, `--no-binary`, `--only-binary`, `--prefer-binary`를 따릅니다. ([#14190](https://github.com/pypa/pip/issues/14190))
- 요구 사항 마커가 잘못되었을 때 트레이스백 대신 명확한 오류를 표시합니다. ([#6385](https://github.com/pypa/pip/issues/6385))

### 내장 라이브러리

- certifi를 2026.6.17로 업그레이드했습니다.
- distlib을 0.4.2로 업그레이드했습니다.
- idna를 3.18로 업그레이드했습니다.
- platformdirs를 4.10.0으로 업그레이드했습니다.
- pygments를 2.20.0으로 업그레이드했습니다.
- requests를 2.34.2로 업그레이드했습니다.
- tomli를 2.4.1로 업그레이드했습니다.
- urllib3을 2.7.0으로 업그레이드했습니다.

### 프로세스

- 내장 라이브러리와 함께 CycloneDX SBOM(소프트웨어 자재 명세서) 파일을 포함합니다.

## 26.1.2 (2026-05-31)

### 버그 수정

- 이름 때문에 스크립트가 스크립트 디렉터리 밖에 설치될 수 있는 `console_scripts` 및 `gui_scripts` 진입점을 거부합니다. ([#14000](https://github.com/pypa/pip/issues/14000))
- `pip install --root //...`처럼 대상 경로에 이중 슬래시가 있을 때 설치가 잘못 실패하던 문제를 수정했습니다. ([#14001](https://github.com/pypa/pip/issues/14001))
- 일관된 `Accept-Encoding` 헤더를 보내 불필요한 `Cache entry deserialization failed` 경고가 나오지 않게 했습니다. ([#14012](https://github.com/pypa/pip/issues/14012))

## 26.1.1 (2026-05-04)

### 버그 수정

- 제거 후 빈 디렉터리가 남던 문제를 수정했습니다. .py 파일을 제거할 때 인접한 `__pycache__` 디렉터리를 제거하던 변경을 되돌렸습니다. ([#13973](https://github.com/pypa/pip/issues/13973))

## 26.1 (2026-04-26)

### 사용 중단과 제거

- Python 3.9 지원을 중단했습니다. ([#13795](https://github.com/pypa/pip/issues/13795))

### 기능

- 표준화된 pylock.toml 파일에서 요구 사항을 읽는 실험적 지원(`-r pylock.toml`)을 추가했습니다. ([#13876](https://github.com/pypa/pip/issues/13876))
- `--uploaded-prior-to`에 일 단위 기간을 지정할 수 있게 했습니다(예: 3일 전은 `P3D`). ([#13674](https://github.com/pypa/pip/issues/13674))

### 개선 사항

- 복잡한 충돌이 있을 때의 의존성 해결 속도를 높였습니다. ([#13859](https://github.com/pypa/pip/issues/13859))
- 큰 의존성 트리를 해결할 때의 메모리 사용량을 줄였습니다. ([#13843](https://github.com/pypa/pip/issues/13843))
- 배포판 설치가 시작된 후 pip이 예기치 않은 모듈을 임포트하면 사용 중단 경고를 내보냅니다. ([#13912](https://github.com/pypa/pip/issues/13912))
- URL 제약을 extras가 있는 요구 사항에 적용할 수 있게 했습니다. ([#12018](https://github.com/pypa/pip/issues/12018))
- 버전이 고정되지 않은 요구 사항이 제약의 해시를 사용할 수 있게 했습니다. `{name}=={version} --hash=...` 같은 제약은 해당하는 요구 사항의 해시 검증에 반영됩니다. ([#9243](https://github.com/pypa/pip/issues/9243))
- 직접 URL이 관련된 충돌 보고를 개선했습니다. ([#13932](https://github.com/pypa/pip/issues/13932))
- `dependency_groups` 정의에 결함이 있을 때 첫 번째 오류만이 아니라 모든 오류를 표시합니다. ([#13917](https://github.com/pypa/pip/issues/13917))

### 버그 수정

- RECORD 파일이 없을 때의 복구 힌트가 `--force-reinstall` 대신 `--ignore-installed`를 사용하도록 수정했습니다. ([#12645](https://github.com/pypa/pip/issues/12645))
- 제약 파일을 열 수 없을 때 나오던 오해를 일으키는 오류 메시지를 수정했습니다. ([#13226](https://github.com/pypa/pip/issues/13226))
- 상세 모드가 아닐 때 PyPI가 아닌 인덱스에서 파일을 내려받으면 전체 URL 대신 파일 이름을 표시합니다. ([#13494](https://github.com/pypa/pip/issues/13494))
- .py 파일을 제거할 때 인접한 `__pycache__` 디렉터리를 제거합니다. ([#13725](https://github.com/pypa/pip/issues/13725))
- [**PEP 723**](https://peps.python.org/pep-0723/) 메타데이터에 UTF-8 인코딩을 강제합니다. ([#13861](https://github.com/pypa/pip/issues/13861))
- 해결 과정에서 후보를 필터링할 때의 성능을 소폭 개선했습니다. ([#13916](https://github.com/pypa/pip/issues/13916))
- Windows에서 상세 출력 중에 stdout이 닫히면 멈추던 문제를 수정했습니다. ([#13927](https://github.com/pypa/pip/issues/13927))
- 공통 경로 접두사를 문자 단위가 아니라 경로 세그먼트 단위로 결정합니다. ([#13847](https://github.com/pypa/pip/issues/13847))
- zip 파일처럼 보이는 `.tar.gz` 소스 배포판의 설치를 수정했습니다. ([#13867](https://github.com/pypa/pip/issues/13867))

### 내장 라이브러리

- certifi를 2026.2.25로 업그레이드했습니다.
- packaging을 26.2로 업그레이드했습니다.
- requests를 2.33.1로 업그레이드했습니다.
- tomli를 2.3.1로 업그레이드했습니다.
- urllib3을 2.6.3으로 업그레이드했습니다.
- `packaging` 26.1의 새로운 `dependency_groups` 모듈을 사용하고, 내장된 `dependency-groups`를 제거했습니다.
- `packaging.direct_url`을 사용하여 `direct_url.json`을 다룹니다. 검증 오류 메시지의 차이를 제외하면 사용자에게 보이는 변화는 없습니다.

### 프로세스

- 명시적인 AI 정책을 추가했습니다.

## 26.0.1 (2026-02-04)

### 버그 수정

- 요구 사항 파일에 `-extra-index-url` 같은 옵션이 포함되어 있을 때 명령줄의 `--pre`가 반영되지 않던 문제를 수정했습니다. ([#13788](https://github.com/pypa/pip/issues/13788))

## 26.0 (2026-01-30)

### 사용 중단과 제거

- egg 프래그먼트에서 순수한 프로젝트 이름이 아닌 값의 지원을 제거했습니다. 영향을 받는 사용자는 [직접 URL 요구 사항 구문](https://packaging.python.org/en/latest/specifications/version-specifiers/#direct-references)을 사용해야 합니다. ([#13157](https://github.com/pypa/pip/issues/13157))

### 기능

- 가능한 경우 pip의 명령줄 도움말을 컬러로 표시합니다. ([#12134](https://github.com/pypa/pip/issues/12134))
- `--requirements-from-script`로 인라인 스크립트 메타데이터([**PEP 723**](https://peps.python.org/pep-0723/))에 선언된 의존성을 설치할 수 있습니다. ([#12891](https://github.com/pypa/pip/issues/12891))
- 패키지 설치 시 사전 릴리스와 최종 릴리스의 선택을 제어하는 `--all-releases`와 `--only-final` 옵션을 추가했습니다. ([#13221](https://github.com/pypa/pip/issues/13221))
- 원격 인덱스에서 `upload-time` 필드를 사용할 수 있을 때, 주어진 날짜와 시각 이전에 업로드된 패키지만 고려하는 `--uploaded-prior-to` 옵션을 추가했습니다. ([#13625](https://github.com/pypa/pip/issues/13625))
- 빌드 의존성을 동일한 pip install 프로세스 안에서 설치하도록 요청하는 `--use-feature inprocess-build-deps`를 추가했습니다. 이 새로운 메커니즘은 더 빠르고, `--no-clean`과 `--no-cache-dir`를 안정적으로 지원하며, 인증 프롬프트도 지원합니다.

  이 기능을 활성화하면 `--use-feature build-constraints`도 활성화됩니다. 이 기능은 향후 pip 버전에서 기본값이 될 예정입니다. ([#9081](https://github.com/pypa/pip/issues/9081))
- 이제 `pip cache purge`와 `pip cache remove`가 빈 디렉터리와 이전 pip 버전이 남긴 레거시 파일을 정리합니다. ([#9058](https://github.com/pypa/pip/issues/9058))

### 버그 수정

- 사전 릴리스만 일치할 때의 사전 릴리스 버전 선택을 수정했습니다. 예를 들어 버전이 `1.0, 2.0rc1`일 때 `package>1.0`은 이제 실패하는 대신 `2.0rc1`을 설치합니다. ([#13746](https://github.com/pypa/pip/issues/13746))
- 이제 버전 관리 URL의 리비전은 퍼센트 인코딩해야 합니다. 예를 들어 `issue#1` 브랜치를 지정하려면 `git+https://example.com/repo.git@issue%231`을 사용하세요. 이전에 버전 관리 URL에서 `%` 문자가 포함된 브랜치 이름을 사용했다면, 이제 올바른 퍼센트 인코딩을 위해 이를 `%25`로 바꿔야 합니다. ([#13407](https://github.com/pypa/pip/issues/13407))
- 경로를 표시할 때 원래의 대소문자를 유지합니다. ([#6823](https://github.com/pypa/pip/issues/6823))
- `$IFS` 변수가 기본값에서 변경되었을 때의 bash 자동 완성을 수정했습니다. ([#13555](https://github.com/pypa/pip/issues/13555))
- 각 후보의 Python 요구 사항을 미리 계산하여 오래 걸리는 해결의 시간을 줄였습니다. ([#13656](https://github.com/pypa/pip/issues/13656))
- `importlib.metadata` 백엔드를 사용할 때 버전 객체를 문자열로 변환하는 중복 작업을 건너뜁니다. ([#13660](https://github.com/pypa/pip/issues/13660))
- `pip index versions`가 only-binary/no-binary 옵션을 반영하도록 수정했습니다. ([#13682](https://github.com/pypa/pip/issues/13682))
- 옵션의 폴스루 로직을 수정하여, 전역 옵션을 사용자 구성의 기본값으로 재정의할 수 있게 했습니다. ([#13703](https://github.com/pypa/pip/issues/13703))
- 문자 단위가 아니라 경로 세그먼트 단위로 접두사를 비교합니다. ([#13777](https://github.com/pypa/pip/issues/13777))

### 내장 라이브러리

- CacheControl을 0.14.4로 업그레이드했습니다.
- certifi를 2026.1.4로 업그레이드했습니다.
- idna를 3.11로 업그레이드했습니다.
- packaging을 26.0으로 업그레이드했습니다.
- platformdirs를 4.5.1로 업그레이드했습니다.

## 25.3 (2025-10-24)

### 사용 중단과 제거

- setuptools의 편집 가능한 설치에서 레거시 `setup.py develop` 편집 가능 방식의 지원을 제거했습니다. 이제 setuptools >= 64가 필요합니다. ([#11457](https://github.com/pypa/pip/issues/11457))
- 사용 중단된 `--global-option`과 `--build-option`을 제거했습니다. 이제 `--config-setting`이 빌드 백엔드에 옵션을 전달하는 유일한 방법입니다. ([#11859](https://github.com/pypa/pip/issues/11859))
- 빌드 제약을 지정하는 용도로 `PIP_CONSTRAINT` 환경 변수를 사용하는 것을 사용 중단 처리했습니다.

  대신 `--build-constraint` 옵션이나 `PIP_BUILD_CONSTRAINT` 환경 변수를 사용하세요. 빌드 제약을 사용하면 `PIP_CONSTRAINT`는 더 이상 격리된 빌드 환경에 영향을 주지 않습니다. 빌드 제약을 지정하지 않고 이 동작을 활성화하려면 `--use-feature=build-constraint`를 사용하세요. ([#13534](https://github.com/pypa/pip/issues/13534))
- 비표준 레거시 휠 파일 이름의 지원을 제거했습니다. ([#13581](https://github.com/pypa/pip/issues/13581))
- 사용 중단된 `setup.py bdist_wheel` 메커니즘의 지원을 제거했습니다. 이에 따라 `--use-pep517`은 이제 항상 켜져 있으며 `--no-use-pep517`은 제거되었습니다. ([#6334](https://github.com/pypa/pip/issues/6334))

### 기능

- [**PEP 658**](https://peps.python.org/pep-0658/) 메타데이터를 사용할 수 있으면 `pip lock`이나 `pip install --dry-run`을 사용할 때 더 이상 전체 배포 파일을 내려받지 않습니다. ([#12603](https://github.com/pypa/pip/issues/12603))
- 직접 URL(`PackageName @ URL`)로 작성된 편집 가능한 요구 사항의 설치 지원을 추가했습니다. ([#13495](https://github.com/pypa/pip/issues/13495))
- `--build-constraint` 옵션을 통한 빌드 제약 지원을 추가했습니다. 이를 통해 최종 설치에 영향을 주지 않고 빌드 과정에서 사용되는 패키지(예: setuptools)의 버전을 제약할 수 있습니다. ([#13534](https://github.com/pypa/pip/issues/13534))
- `ResolutionImpossible` 오류가 발생하면 후보가 없는 원인에 관한 참고 사항을 포함합니다. ([#13588](https://github.com/pypa/pip/issues/13588))
- 이제 pip 자체를 소스에서 빌드할 때 setuptools 대신 flit-core를 사용합니다. 이는 pip이 사용자의 패키지를 설치하거나 빌드하는 방식에 영향을 주지 않습니다. ([#13473](https://github.com/pypa/pip/issues/13473))

### 버그 수정

- 형식이 잘못된 `Version` 메타데이터 항목을 처리하여, 비정상 종료하는 대신 알맞은 오류 메시지를 표시합니다. ([#13443](https://github.com/pypa/pip/issues/13443))
- 설치 요구 사항에서 파일 경로와 extras 사이의 공백을 허용합니다. ([#13523](https://github.com/pypa/pip/issues/13523))
- 캐시에 있는 자체 확인 파일이 캐시의 나머지 부분과 같은 권한을 갖게 했습니다. ([#13528](https://github.com/pypa/pip/issues/13528))
- 로컬에서 빌드한 휠을 캐시할 때, 특히 임시 빌드 디렉터리가 캐시와 다른 파일 시스템에 있을 때의 동시성 문제를 방지하고 성능을 개선했습니다. 이제 빌드 백엔드에 전달되는 휠 디렉터리는 캐시 디렉터리 안의 임시 하위 디렉터리입니다. ([#13540](https://github.com/pypa/pip/issues/13540))
- 의존성 충돌을 보고할 때 사용자가 제공한 관련 제약을 로그에 포함합니다. ([#13545](https://github.com/pypa/pip/issues/13545))
- 구성 파싱에서 단일 값을 리스트로 바꾸어 검증 오류를 일으키던 회귀를 수정했습니다. ([#13548](https://github.com/pypa/pip/issues/13548))
- [**PEP 706**](https://peps.python.org/pep-0706/)을 지원하지 않는 Python 버전에서는, 소스 배포판에 해당 소스 배포판 아카이브 밖을 가리키는 심볼릭 링크가 포함되어 있으면 이제 pip이 설치 오류를 발생시킵니다. ([#13550](https://github.com/pypa/pip/issues/13550))
- `site.ENABLE_USER_SITE`가 `False`로 설정되어 있으면 `--user` 설치를 막습니다. ([#8794](https://github.com/pypa/pip/issues/8794))

### 내장 라이브러리

- certifi를 2025.10.5로 업그레이드했습니다.
- msgpack을 1.1.2로 업그레이드했습니다.
- platformdirs를 4.5.0으로 업그레이드했습니다.
- requests를 2.32.5로 업그레이드했습니다.
- resolvelib을 1.2.1로 업그레이드했습니다.
- rich를 14.2.0으로 업그레이드했습니다.
- tomli를 2.3.0으로 업그레이드했습니다.
- truststore를 0.10.4로 업그레이드했습니다.

## 25.2 (2025-07-30)

### 기능

- Python 3.14 지원을 선언했습니다. ([#13506](https://github.com/pypa/pip/issues/13506))
- 자동 다운로드 재개와 재시도가 기본으로 활성화됩니다. ([#13464](https://github.com/pypa/pip/issues/13464))
- Requires-Python 오류 메시지가 버전 절을 숫자 순서로 표시합니다. ([#13367](https://github.com/pypa/pip/issues/13367))
- 상호 의존하는 패키지가 매우 많을 때 설치 순서를 구하는 성능을 소폭 개선했습니다. ([#13424](https://github.com/pypa/pip/issues/13424))
- 다운로드가 완료되면 `eta 0:00:00` 대신 소요 시간을 표시합니다. ([#13483](https://github.com/pypa/pip/issues/13483))
- 콘솔 스크립트 실행 파일 템플릿에서 `import re`를 제거하여 작은 CLI 도구의 속도를 높였습니다. ([#13165](https://github.com/pypa/pip/issues/13165))
- 커밋 해시처럼 보이지 않는 Git 참조에서 클론할 때 나오던 경고를 제거했습니다. ([#12283](https://github.com/pypa/pip/issues/12283))

### 버그 수정

- 이제 `pip config debug`가 같은 수준의 서로 다른 파일에서 설정한 옵션을 올바르게 구분합니다. ([#12099](https://github.com/pypa/pip/issues/12099))
- 프록시를 함께 사용할 때도 truststore 기능이 활성 상태로 유지되게 했습니다. ([#13343](https://github.com/pypa/pip/issues/13343))
- 탭 자동 완성에 하위 명령을 포함합니다. ([#13140](https://github.com/pypa/pip/issues/13140))
- `json` 또는 `freeze` 형식을 활성화한 `pip list`가 버전이 잘못된 패키지를 만나도 더 이상 비정상 종료하지 않습니다. ([#13345](https://github.com/pypa/pip/issues/13345))
- Windows에서 긴 파일 이름이나 경로 세그먼트와 관련된 시스템 오류가 발생하면 힌트를 제공합니다. ([#13346](https://github.com/pypa/pip/issues/13346))
- 재개된 다운로드도 다른 일반 다운로드처럼 HTTP 캐시에 저장됩니다. ([#13441](https://github.com/pypa/pip/issues/13441))
- VCS 작업 중 Git을 호출할 때 구성된 상세 수준을 일관되게 전달합니다. ([#13329](https://github.com/pypa/pip/issues/13329))
- `--log`와 `--quiet`로 실행할 때 진행 표시줄을 표시하지 않습니다.

  이에 따라 `--progress-bar`에 새로운 `auto` 모드를 추가했습니다. `auto`는 `--quiet`로 억제하지 않는 한 진행 표시줄을 활성화하고, `on`은 항상 진행 표시줄을 활성화합니다. ([#10915](https://github.com/pypa/pip/issues/10915))
- `file`이 아닌 스킴을 사용하는 로컬 URL의 정규화를 수정했습니다. ([#13509](https://github.com/pypa/pip/issues/13509))
- 최신 Python 버전의 Windows에서 로컬 파일 URL의 정규화를 수정했습니다. ([#13510](https://github.com/pypa/pip/issues/13510))
- `path_to_url` 및 비슷한 함수를 조정하여 Python 3.14에 남아 있던 테스트 실패를 수정했습니다. ([#13423](https://github.com/pypa/pip/issues/13423))
- 누락된 `network` 테스트 표시를 수정하여 오프라인 환경에서 테스트 모음이 다시 통과하게 했습니다. ([#13378](https://github.com/pypa/pip/issues/13378))

### 내장 라이브러리

- CacheControl을 0.14.3으로 업그레이드했습니다.
- certifi를 2025.7.14로 업그레이드했습니다.
- distlib을 0.4.0으로 업그레이드했습니다.
- msgpack을 1.1.1로 업그레이드했습니다.
- platformdirs를 4.3.8로 업그레이드했습니다.
- pygments를 2.19.2로 업그레이드했습니다.
- requests를 2.32.4로 업그레이드했습니다.
- resolvelib을 1.2.0으로 업그레이드했습니다.
- rich를 14.1.0으로 업그레이드했습니다.
- 내장된 typing-extensions를 제거했습니다.

### 프로세스

- 이제 pip 자체의 라이선스 메타데이터가 [**PEP 639**](https://peps.python.org/pep-0639/)를 따릅니다. 또한 pip에 내장된 의존성의 라이선스가 이제 `License-File` 메타데이터 필드와 휠에 포함됩니다.

## 25.1.1 (2025-05-02)

### 버그 수정

- 레거시 해석기를 사용할 때 발생하던 `req.source_dir` AssertionError를 수정했습니다. ([#13353](https://github.com/pypa/pip/issues/13353))
- Python 3.9.6 이하에서 pip이 설치 중 Python 모듈을 컴파일하지 못할 때 발생하던 비정상 종료를 수정했습니다. ([#13364](https://github.com/pypa/pip/issues/13364))
- 이제 의존성 그룹 include의 이름을 조회하기 전에 정규화하여, 잘못된 `Dependency group '...' not found` 오류를 수정했습니다. ([#13372](https://github.com/pypa/pip/issues/13372))

### 내장 라이브러리

- 사용할 수 있는 경우 tomli 대신 표준 라이브러리의 tomllib을 사용할 때의 문제를 수정했습니다.
- dependency-groups를 1.3.1로 업그레이드했습니다.

## 25.1 (2025-04-26)

### 사용 중단과 제거

- Python 3.8 지원을 중단했습니다. ([#12989](https://github.com/pypa/pip/issues/12989))
- Python 3.14 이상에서는 `pkg_resources` 메타데이터 백엔드를 더 이상 사용할 수 없습니다. ([#13010](https://github.com/pypa/pip/issues/13010))
- `--no-python-version-warning`은 Python 2 지원이 제거된 이후 쓸모가 없으므로 CLI 도움말과 문서에서 숨겼습니다. 이전에 제거가 예정되어 있었지만, 문제가 생기지 않도록 이 플래그는 아무 동작도 하지 않는 상태로 남습니다. ([#13303](https://github.com/pypa/pip/issues/13303))
- 사용 중단된 `pkg_resources` 라이브러리로 설치된 패키지를 검사하고 발견할 때 경고를 내보냅니다. 이 경고는 기본 `importlib.metadata` 백엔드를 비활성화하는 문서화되지 않은 환경 변수를 설정한 사용자에게만 보입니다. ([#13318](https://github.com/pypa/pip/issues/13318))
- 레거시 `setup.py bdist_wheel` 메커니즘을 사용 중단 처리했습니다. 경고를 없애고 앞으로의 변경에 대비하려면 `--use-pep517`을 활성화하거나 직접 관리하는 프로젝트에 `pyproject.toml` 파일을 추가해야 합니다. ([#13319](https://github.com/pypa/pip/issues/13319))

### 기능

- InvalidProxyURL 오류가 발생하면 “pip config debug”를 확인하도록 제안합니다. ([#12649](https://github.com/pypa/pip/issues/12649))
- `--debug`를 사용하면 상세 로깅도 활성화됩니다. ([#12710](https://github.com/pypa/pip/issues/12710))
- 패키지를 설치하는 동안 일시적인 진행 표시줄을 표시합니다. ([#12712](https://github.com/pypa/pip/issues/12712))
- 요구 사항 문자열 캐시 크기를 늘려 의존성이 많은 패키지를 설치할 때의 성능을 소폭 개선했습니다. ([#12873](https://github.com/pypa/pip/issues/12873))
- [**PEP 735**](https://peps.python.org/pep-0735/) 의존성 그룹에서 설치할 수 있게 하는 `--group` 옵션을 추가했습니다. `--group`은 `group` 또는 `path:group` 형식의 인수를 받으며 기본 경로는 `pyproject.toml`입니다. 제공된 `pyproject.toml` 파일에서 해당 이름의 의존성 그룹을 설치합니다. ([#12963](https://github.com/pypa/pip/issues/12963))
- 불완전한 다운로드를 재개하는 기능의 지원을 추가했습니다.

  `--resume-retries` 플래그로 재시도 횟수를 제어할 수 있습니다. ([#12991](https://github.com/pypa/pip/issues/12991))
- `pip show`에서 누락된 `Home-Page` 필드를 대체할 동등한 프로젝트 URL을 식별할 때 [**PEP 753**](https://peps.python.org/pep-0753/) “Well-known Project URLs in Metadata”의 정규화 규칙을 사용합니다. ([#13135](https://github.com/pypa/pip/issues/13135))
- `pip index versions` 명령에서 `experimental` 경고를 제거했습니다. ([#13188](https://github.com/pypa/pip/issues/13188))
- `pip index versions`에 구조화된 `--json` 출력을 추가했습니다. ([#13194](https://github.com/pypa/pip/issues/13194))
- [**PEP 751**](https://peps.python.org/pep-0751/)을 구현하는 새로운 *실험적* `pip lock` 명령을 추가했습니다. ([#13213](https://github.com/pypa/pip/issues/13213))
- 해결을 완료하는 데 반드시 필요한 후보의 우선순위만 먼저 고려하여 해결 속도를 높였습니다. ([#13253](https://github.com/pypa/pip/issues/13253))
- 의존성 해결 순서를 결정하는 휴리스틱을 개선했습니다. ([#13273](https://github.com/pypa/pip/issues/13273))
- 해결이 너무 깊다는 오류가 발생하면 힌트, 문서, 문서 링크를 제공합니다. ([#13282](https://github.com/pypa/pip/issues/13282))
- `setup.py`를 직접 호출하는 중 `setuptools` 임포트에 실패하면 트레이스백을 포함합니다. ([#13290](https://github.com/pypa/pip/issues/13290))
- [**PEP 738**](https://peps.python.org/pep-0738/) Android 휠을 지원합니다. ([#13299](https://github.com/pypa/pip/issues/13299))
- 휠 빌드 태그가 설정되어 있으면 `pip list` 열 출력에 표시합니다. ([#5210](https://github.com/pypa/pip/issues/5210))
- 성능을 소폭 개선하기 위해 빌드 환경 의존성을 설치 중에 더 이상 바이트코드로 컴파일하지 않습니다. ([#7294](https://github.com/pypa/pip/issues/7294))

### 버그 수정

- `importlib.metadata` 백엔드(Python 3.11 이상의 기본값)를 사용할 때 `pip list`가 설치된 egg 배포판을 더 이상 두 번 이상 표시하지 않습니다. 또한 상위 디렉터리는 `sys.path`에 있지만 egg 자체는 `sys.path`에 없는 egg 배포판은 더 이상 감지되지 않습니다. ([#12308](https://github.com/pypa/pip/issues/12308))
- `--no-input`을 전달하면 Git과 SSH 프롬프트를 비활성화합니다. ([#12718](https://github.com/pypa/pip/issues/12718))
- 파일의 MIME 유형을 추측하는 동안 발생하는 Windows 레지스트리 접근 오류를 적절히 처리합니다. ([#12769](https://github.com/pypa/pip/issues/12769))
- MacOS에서 `platformdirs`가 반환하는 여러 전역 구성 경로를 지원합니다. ([#12903](https://github.com/pypa/pip/issues/12903))
- Resolvelib 1.1.0은 유효한 해가 있는데도 pip이 ResolutionImpossible 오류를 보고하던 알려진 문제를 수정합니다. 하지만 이전에 해결되던 매우 복잡한 의존성 해결 중 일부는 더 느려지거나 ResolutionTooDeep 오류로 실패할 수 있습니다. ([#13001](https://github.com/pypa/pip/issues/13001))
- venv의 인터프리터가 심볼릭 링크일 때도 pip 업그레이드 안내에 인터프리터의 올바른 경로를 표시합니다. ([#13156](https://github.com/pypa/pip/issues/13156))
- [바이너리 배포 형식 명세](https://packaging.python.org/en/latest/specifications/binary-distribution-format/#file-format)에 따라 휠 파일 이름을 파싱합니다. 파일 이름이 명세와 일치하지 않으면 사용 중단 경고를 내보내고 이전 방식으로 파일 이름을 파싱합니다. ([#13229](https://github.com/pypa/pip/issues/13229))
- 의존성을 해결할 때, 알려진 요구 사항 중 명시적 URL을 가리키는 것처럼 “직접적인” 것이 있으면 이를 우선합니다. ([#13244](https://github.com/pypa/pip/issues/13244))
- 의존성 해결에서 우선할 요구 사항을 선택할 때 “==1.*”처럼 * 문자가 포함된 지정자를 고정된 지정자로 간주하지 않습니다. ([#13252](https://github.com/pypa/pip/issues/13252))
- `Requires-Python` 프로젝트 메타데이터를 확인하기 *전에* 의존성을 확인하여, Python 버전이 지원되지 않을 때 불필요한 작업을 하게 만들던 회귀를 수정했습니다. ([#13270](https://github.com/pypa/pip/issues/13270))
- `--no-use-pep517`을 사용하기 위해 `wheel` 라이브러리를 더 이상 설치하지 않아도 됩니다. ([#13330](https://github.com/pypa/pip/issues/13330))
- 호환되지 않는 `requires-python` 메타데이터 때문에 어떤 패키지가 무시되었는지 알려 주는 오류가 표시되지 않던 회귀를 수정했습니다. ([#13333](https://github.com/pypa/pip/issues/13333))
- 명령줄에 여러 명령이 있을 때의 fish 셸 자동 완성을 수정했습니다. ([#9727](https://github.com/pypa/pip/issues/9727))

### 내장 라이브러리

- CacheControl을 0.14.2로 업그레이드했습니다.
- certifi를 2025.1.31로 업그레이드했습니다.
- packaging을 25.0으로 업그레이드했습니다.
- platformdirs를 4.3.7로 업그레이드했습니다.
- pygments를 2.19.1로 업그레이드했습니다.
- resolvelib을 1.1.0으로 업그레이드했습니다.
- rich를 14.0.0으로 업그레이드했습니다.
- tomli-w 1.2.0을 내장했습니다.
- truststore를 0.10.1로 업그레이드했습니다.
- typing_extensions를 4.13.2로 업그레이드했습니다.

### 문서 개선

- sphinx-build의 `--tag man` 옵션을 사용하여 최소한의 의존성으로 man 페이지만 빌드하는 기능의 지원을 추가했습니다. 이를 통해 배포자는 HTML 문서 의존성 없이 man 페이지를 생성할 수 있습니다. ([#13168](https://github.com/pypa/pip/issues/13168))

## 25.0.1 (2025-02-09)

### 버그 수정

- Python 3.10 이하에서 지원되지 않는 타입 어노테이션을 수정했습니다. ([#13181](https://github.com/pypa/pip/issues/13181))
- 빌드 의존성을 설치하는 동안 truststore가 전혀 사용되지 않던 회귀를 수정했습니다. ([#13186](https://github.com/pypa/pip/issues/13186))

## 25.0 (2025-01-26)

### 사용 중단과 제거

- pip 21.0에서 Python 2 지원이 제거된 이후 오랫동안 아무 동작도 하지 않은 `no-python-version-warning` 플래그를 사용 중단 처리했습니다. ([#13154](https://github.com/pypa/pip/issues/13154))

### 기능

- 메타데이터 버전이 2.4 이상이면 `pip show`에서 [**PEP 639**](https://peps.python.org/pep-0639/) `License-Expression`을 우선하여 표시합니다. ([#13112](https://github.com/pypa/pip/issues/13112))
- JSON 출력에서 [**PEP 639**](https://peps.python.org/pep-0639/) `License-Expression`과 `License-File` 메타데이터 필드를 지원합니다. 설치된 `METADATA` 파일에 해당 필드가 있으면 이제 `pip inspect`와 `pip install --report`가 `metadata` 객체에 `license_expression`과 `license_file` 필드를 내보냅니다. ([#13134](https://github.com/pypa/pip/issues/13134))
- 네트워크 캐시의 파일이 (현재 사용자가 읽기/쓰기 권한을 유지하는 것에 더해) pip 캐시 디렉터리의 읽기/쓰기 권한을 상속합니다. 이를 통해 하나의 캐시를 여러 사용자가 공유할 수 있습니다. ([#11012](https://github.com/pypa/pip/issues/11012))
- `pip cache purge`와 `pip cache remove`에서 지운 파일의 개수와 함께 크기도 반환합니다. ([#12176](https://github.com/pypa/pip/issues/12176))
- 설치 가능한 후보를 필터링하는 동안 `python-requires` 확인 결과를 캐시합니다. ([#13128](https://github.com/pypa/pip/issues/13128))
- 불필요한 URL 파싱과 기타 처리를 피하여 패키지 수집을 최적화했습니다. ([#13132](https://github.com/pypa/pip/issues/13132))

### 버그 수정

- 요구 사항 파일을 디코딩할 때의 인코딩 감지 순서를 변경하여, 문서화된 동작과 일치하도록 기본적으로 로캘 인코딩보다 UTF-8을 우선합니다. ([#12771](https://github.com/pypa/pip/issues/12771))
- `EXTERNALLY-MANAGED` 환경에서는 pip 버전 자체 확인이 비활성화됩니다. ([#11820](https://github.com/pypa/pip/issues/11820))
- 특수하게 조작된 휠이 설치 중에 코드를 실행할 수 있던 보안 버그를 수정했습니다. ([#13079](https://github.com/pypa/pip/issues/13079))
- `packaging` 24.2가 포함되면서 `<`와 `>`를 사용하는 사전 릴리스 지정자의 동작이 바뀝니다. 이제 이러한 지정자에 사전 릴리스 버전을 포함하면 사전 릴리스를 허용한다는 의미가 됩니다(예: `<2.0dev`에는 `1.0rc1`이 포함될 수 있습니다). 사전 릴리스가 암묵적으로 허용되지 않게 하려면 사전 릴리스를 지정하지 마세요(예: `<2.0` 사용). 예외는 `!=`로, 사전 릴리스를 암묵적으로 허용하는 일이 없습니다. ([#13163](https://github.com/pypa/pip/issues/13163))
- 이제 빌드 의존성을 설치하는 동안 `--cert`와 `--client-cert` 명령줄 옵션을 따릅니다. 이에 따라 비공개 `_PIP_STANDALONE_CERT` 환경 변수는 더 이상 사용되지 않습니다. ([#5502](https://github.com/pypa/pip/issues/5502))
- 이제 빌드 의존성을 설치하는 동안 `--proxy` 명령줄 옵션을 따릅니다. ([#6018](https://github.com/pypa/pip/issues/6018))

### 내장 라이브러리

- CacheControl을 0.14.1로 업그레이드했습니다.
- idna를 3.10으로 업그레이드했습니다.
- msgpack을 1.1.0으로 업그레이드했습니다.
- packaging을 24.2로 업그레이드했습니다.
- platformdirs를 4.3.6으로 업그레이드했습니다.
- pyproject-hooks를 1.2.0으로 업그레이드했습니다.
- rich를 13.9.4로 업그레이드했습니다.
- tomli를 2.2.1로 업그레이드했습니다.

### 문서 개선

- 존재하지 않는 `--force-keyring` 플래그에 관한 절을 제거했습니다. ([#12455](https://github.com/pypa/pip/issues/12455))

### 프로세스

- 신뢰할 수 있는 게시(trusted publishing)를 구현하고 [**PEP 740**](https://peps.python.org/pep-0740/) 디지털 증명을 함께 제공하는 GitHub Actions CI/CD 워크플로에서 PyPI로 릴리스하기 시작했습니다.

## 24.3.1 (2024-10-27)

### 버그 수정

- 같은 요구 사항 파일을 여러 번 중첩하여 포함하는 것을 다시 허용합니다. ([#13046](https://github.com/pypa/pip/issues/13046))

## 24.3 (2024-10-27)

### 사용 중단과 제거

- [**PEP 440**](https://peps.python.org/pep-0440/)을 준수하지 않는 휠 파일 이름을 사용 중단 처리했습니다. ([#12918](https://github.com/pypa/pip/issues/12918))

### 기능

- 재귀적으로 참조하는 요구 사항 파일을 감지하고 사용자가 그 원인을 찾도록 돕습니다. ([#12653](https://github.com/pypa/pip/issues/12653))
- [**PEP 730**](https://peps.python.org/pep-0730/) iOS 휠을 지원합니다. ([#12961](https://github.com/pypa/pip/issues/12961))

### 버그 수정

- 이미 설치된 패키지에 잘못된 요구 사항이 있을 때 더 나은 오류 메시지를 표시합니다. ([#12953](https://github.com/pypa/pip/issues/12953))
- 빌드 환경을 준비할 때 `PIP_TARGET`과 `pip.conf`의 `global.target`을 무시합니다. ([#8438](https://github.com/pypa/pip/issues/8438))
- macOS 10.12 이하의 지원을 (truststore를 통해) 복원했습니다. ([#12901](https://github.com/pypa/pip/issues/12901))
- Windows의 가상 환경에서 pip을 편집 가능 모드로 설치할 수 있게 했습니다. ([#12666](https://github.com/pypa/pip/issues/12666))

### 내장 라이브러리

- certifi를 2024.8.30으로 업그레이드했습니다.
- distlib을 0.3.9로 업그레이드했습니다.
- truststore를 0.10.0으로 업그레이드했습니다.
- urllib3을 1.26.20으로 업그레이드했습니다.

## 24.2 (2024-07-28)

### 사용 중단과 제거

- [**PEP 660**](https://peps.python.org/pep-0660/)을 지원하지 않는 setuptools 버전(setuptools v63 이하)을 사용할 때 `pip install --editable`이 `setup.py develop`으로 폴백하는 동작을 사용 중단 처리했습니다. ([#11457](https://github.com/pypa/pip/issues/11457))

### 기능

- 현재 플랫폼에서 지원되지 않는 패키지가 있는지 확인합니다. ([#11054](https://github.com/pypa/pip/issues/11054))
- Python 3.10 이상에서 HTTPS 연결을 검증할 때 시스템 인증서와 certifi 인증서를 *모두* 사용합니다. Python 3.9 이하에서는 certifi만 사용합니다.

  이전 동작으로 되돌리려면 `--use-deprecated=legacy-certs` 플래그를 전달하세요. ([#11647](https://github.com/pypa/pip/issues/11647))
- `importlib.metadata` 백엔드로 배포판 메타데이터를 불러올 때(Python 3.11 이상에서 기본으로 사용) 설치된 패키지의 발견 성능을 개선했습니다. ([#12656](https://github.com/pypa/pip/issues/12656))
- 파싱한 요구 사항 문자열을 일관되게 캐시하여, 해결 과정에서 같은 요구 사항 문자열이 여러 번 나타날 때의 성능을 개선했습니다. ([#12663](https://github.com/pypa/pip/issues/12663))
- 버전을 반복해서 계산하지 않도록 하여 적용 가능한 패키지 후보를 찾는 성능을 소폭 개선했습니다. ([#12664](https://github.com/pypa/pip/issues/12664))
- PEP 517 빌드 요구 사항을 설치하기 위해 pip 하위 프로세스를 호출할 때 pip의 자체 버전 확인을 비활성화합니다. ([#12683](https://github.com/pypa/pip/issues/12683))
- 휠 캐시를 조회하는 동안 플랫폼 호환성 태그를 캐시하여 의존성 해결 성능을 개선했습니다. ([#12712](https://github.com/pypa/pip/issues/12712))
- `wheel`은 더 이상 `pip`의 빌드 의존성으로 명시되지 않습니다. `setuptools`가 `get_requires_for_build_wheel()` 훅에서 이 의존성을 주입하며, 최신 버전에서는 더 이상 필요하지 않습니다. ([#12728](https://github.com/pypa/pip/issues/12728))
- `pip check`와 `pip freeze`에서 `--require-virtualenv`를 무시합니다. ([#12842](https://github.com/pypa/pip/issues/12842))
- 패키지 다운로드 및 설치 성능을 개선했습니다.

  다운로드할 때(10 kB에서 256 kB로)와 파일을 읽을 때(8 kB에서 1 MB로)의 청크 크기를 늘렸습니다. 이에 따라 pip 진행 표시줄의 갱신 빈도가 줄어듭니다. ([#12810](https://github.com/pypa/pip/issues/12810))
- pip install 성능을 개선했습니다.

  이제 파일을 1MB 블록으로, 더 작은 파일은 파일 크기에 맞는 하나의 블록으로 추출합니다. 0바이트 파일을 추출할 때는 압축을 풀 데이터가 없어 필요하지 않으므로 더 이상 압축 해제기를 인스턴스화하지 않습니다. ([#12803](https://github.com/pypa/pip/issues/12803))

### 버그 수정

- 전역 `rich.Console` 인스턴스에 `no_color`를 설정합니다. ([#11045](https://github.com/pypa/pip/issues/11045))
- `Requires-Python`을 확인할 때 `--python-version`을 따르도록 해결 과정을 수정했습니다. ([#12216](https://github.com/pypa/pip/issues/12216))
- 해시를 비교할 때 대소문자를 구분하지 않습니다. ([#12680](https://github.com/pypa/pip/issues/12680))
- musl 빌드에서 glibc를 감지할 때 `dlopen`이 실패하지 않게 했습니다. ([#12716](https://github.com/pypa/pip/issues/12716))
- pip을 상세 모드로 실행할 때 keyring 로깅으로 비정상 종료하지 않게 했습니다. ([#12751](https://github.com/pypa/pip/issues/12751))
- 최상위 디렉터리를 무시하는 tar 파일에서 하드 링크 대상을 찾는 동작을 수정했습니다. ([#12781](https://github.com/pypa/pip/issues/12781))
- 필요한 상위 디렉터리를 휠의 모든 파일을 추출하기 전마다 만드는 대신 한 번만 만들어 pip install 성능을 개선했습니다. ([#12782](https://github.com/pypa/pip/issues/12782))
- 설치된 패키지의 출력 내용을 이차 시간 대신 선형 시간에 계산하여 pip install 성능을 개선했습니다. ([#12791](https://github.com/pypa/pip/issues/12791))

### 내장 라이브러리

- 내장된 tenacity를 제거했습니다.
- `pyproject_hooks`로 이름이 바뀐 `pep517`을 대체하도록 `DEBUNDLED` 사례의 사전 로드 목록을 업데이트했습니다.
- 사용할 수 있는 경우 tomli 대신 표준 라이브러리의 tomllib을 사용합니다.
- certifi를 2024.7.4로 업그레이드했습니다.
- platformdirs를 4.2.2로 업그레이드했습니다.
- pygments를 2.18.0으로 업그레이드했습니다.
- setuptools를 70.3.0으로 업그레이드했습니다.
- typing_extensions를 4.12.2로 업그레이드했습니다.

### 문서 개선

- (엠 대시가 포함된) `—-ignore-conflicts`를 `--ignore-conflicts`로 바로잡았습니다. ([#12851](https://github.com/pypa/pip/issues/12851))

## 24.1.2 (2024-07-07)

### 버그 수정

- 최상위 디렉터리를 무시하는 tar 파일에서 하드 링크 대상을 찾는 동작을 수정했습니다. ([#12781](https://github.com/pypa/pip/issues/12781))

## 24.1.1 (2024-06-26)

### 버그 수정

- truststore 기능이 활성화되어 있을 때 시스템 신뢰 저장소를 실제로 사용합니다.

### 내장 라이브러리

- requests를 2.32.3으로 업그레이드했습니다.

## 24.1 (2024-06-20)

### 내장 라이브러리

- truststore를 0.9.1로 업그레이드했습니다.

## 24.1b2 (2024-06-12)

### 기능

- 잘못된 요구 사항에 대해 유용한 메시지를 보고합니다. ([#12713](https://github.com/pypa/pip/issues/12713))

### 버그 수정

- 자체 버전 확인 로직을 미리 임포트하여, 동시에 pip을 업그레이드하거나 다운그레이드하는 동안 비정상 종료하지 않게 했습니다. ([#12675](https://github.com/pypa/pip/issues/12675))
- `setuptools`가 생성한 패키지에서 extra 이름의 기준이 되는 여러 출처가 서로 일치하지 않는 경우를 수용합니다. ([#12688](https://github.com/pypa/pip/issues/12688))
- 버전 문자열이 `+`로 끝나는 CPython 개발 버전을 수용합니다. ([#12691](https://github.com/pypa/pip/issues/12691))

### 내장 라이브러리

- packaging을 24.1로 업그레이드했습니다.
- requests를 2.32.0으로 업그레이드했습니다.
- 내장된 colorama를 제거했습니다.
- 내장된 six를 제거했습니다.
- 내장된 webencodings를 제거했습니다.
- 내장된 charset_normalizer를 제거했습니다.

  `requests`는 모호한 바이트를 처리할 때 일부 API에서 선택적으로 문자 감지를 지원합니다. 이는 pip의 작동과 관련이 없으며, 최근 업스트림 변경 덕분에 제거할 수 있게 되었습니다.

## 24.1b1 (2024-05-06)

### 사용 중단과 제거

- 지원이 종료된(EOL) Python 3.7의 지원을 중단했습니다. ([#11934](https://github.com/pypa/pip/issues/11934))
- 레거시 버전과 의존성 지정자의 지원을 제거했습니다.

  이제 해석기는 버전이나 의존성 지정자가 표준을 준수하지 않는 패키지를 무시합니다. 버전이나 의존성 지정자가 표준을 준수하지 않는 이미 설치된 패키지는 업그레이드하기 전에 제거해야 합니다. ([#12063](https://github.com/pypa/pip/issues/12063))

### 기능

- 캐싱을 늘려 큰 의존성 트리의 해결 성능을 개선했습니다. ([#12453](https://github.com/pypa/pip/issues/12453))
- 해시 계산을 캐시하여 큰 의존성 트리의 해결 성능을 더욱 개선했습니다. ([#12657](https://github.com/pypa/pip/issues/12657))
- 네트워크에 접근하지 않는 명령(예: show, freeze)의 시작 시간을 15-30% 줄였습니다. ([#4768](https://github.com/pypa/pip/issues/4768))
- 제거 오류의 문구를 다듬고 표시 방식을 개선했습니다. ([#10421](https://github.com/pypa/pip/issues/10421))
- 단순하고 파싱 가능한 다운로드 진행 보고를 위해 ‘raw’ progress_bar 유형을 추가했습니다. ([#11508](https://github.com/pypa/pip/issues/11508))
- `--outdated`나 `--uptodate`를 지정하지 않으면 `pip list`가 더 이상 pip 버전 확인을 수행하지 않습니다. ([#11677](https://github.com/pypa/pip/issues/11677))
- 사용할 수 있는 경우 tarball을 추출할 때 `data_filter`를 사용합니다. ([#12111](https://github.com/pypa/pip/issues/12111))
- Home-Page 메타데이터 필드가 설정되어 있지 않으면 `pip show`에서 “Home-page” 키에 Project-URL 값을 표시합니다.

  Project-URL 키를 감지할 때 대소문자를 구분하지 않으며 대시와 밑줄을 무시합니다. ([#11221](https://github.com/pypa/pip/issues/11221))

### 버그 수정

- `-vv`가 모든 `pip install` 빌드 환경 하위 프로세스에 전달되게 했습니다. ([#12577](https://github.com/pypa/pip/issues/12577))
- `pip show`의 `Requires` 필드에서 중복 항목을 제거합니다. ([#12165](https://github.com/pypa/pip/issues/12165))
- 상세 모드를 켠 상태에서 subversion과 bazaar 체크아웃 시 발생하던 오류를 수정했습니다. ([#11050](https://github.com/pypa/pip/issues/11050))
- COMP_CWORD가 설정되지 않았을 때 자동 완성에서 발생하던 예외를 수정했습니다. ([#12401](https://github.com/pypa/pip/issues/12401))
- pip을 업그레이드할 때 간헐적으로 발생하던 “cannot locate t64.exe” 오류를 수정했습니다. ([#12666](https://github.com/pypa/pip/issues/12666))
- 잘못된 휠 오류 메시지의 중복을 제거했습니다. ([#12579](https://github.com/pypa/pip/issues/12579))
- pip 휠에서 잘못된 pip3.x 콘솔 진입점을 제거했습니다. 이 콘솔 스크립트는 pip이 자기 자신을 설치할 때 계속 생성합니다. ([#12536](https://github.com/pypa/pip/issues/12536))
- PATH가 디렉터리가 아닌 경로를 가리킬 때 pip freeze에서 VCS 감지를 적절히 건너뜁니다. ([#12567](https://github.com/pypa/pip/issues/12567))
- `--proxy` 매개변수가 환경 변수보다 우선하게 했습니다. ([#10685](https://github.com/pypa/pip/issues/10685))

### 내장 라이브러리

- charset-normalizer 3.3.2를 추가했습니다.
- chardet를 제거했습니다.
- pyparsing을 제거했습니다.
- CacheControl을 0.14.0으로 업그레이드했습니다.
- certifi를 2024.2.2로 업그레이드했습니다.
- distro를 1.9.0으로 업그레이드했습니다.
- idna를 3.7로 업그레이드했습니다.
- msgpack을 1.0.8로 업그레이드했습니다.
- packaging을 24.0으로 업그레이드했습니다.
- platformdirs를 4.2.1로 업그레이드했습니다.
- pygments를 2.17.2로 업그레이드했습니다.
- rich를 13.7.1로 업그레이드했습니다.
- setuptools를 69.5.1로 업그레이드했습니다.
- tenacity를 8.2.3으로 업그레이드했습니다.
- typing_extensions를 4.11.0으로 업그레이드했습니다.
- urllib3을 1.26.18로 업그레이드했습니다.

### 문서 개선

- pip에 대해 수행한 UX 연구를 문서화했습니다. ([#10745](https://github.com/pypa/pip/issues/10745))
- zipapp을 직접 사용할 때 `./pip.pyz` / `.\pip.pyz`가 아니라 `python -m pip.pyz`로 표시되던 문제를 수정했습니다. ([#12043](https://github.com/pypa/pip/issues/12043))
- “Fallback behavior”의 코드 조각이 프로젝트에 유효한 `pyproject.toml` 코드 조각이 아님을 설명하는 경고를 추가하고, 대신 setuptools 문서로 연결했습니다. ([#12122](https://github.com/pypa/pip/issues/12122))
- Python 지원 정책을 업데이트했습니다. ([#12529](https://github.com/pypa/pip/issues/12529))
- CLI 옵션에 대응하는 환경 변수를 문서화했습니다. ([#12576](https://github.com/pypa/pip/issues/12576))
- 명령줄 인터페이스의 아키텍처 문서를 업데이트했습니다. ([#6831](https://github.com/pypa/pip/issues/6831))

### 프로세스

- 이제 모든 pip 프로젝트 메타데이터가 `pyproject.toml`에 선언되므로 `setup.py`를 제거했습니다.
- 남아 있던 pip 개발 도구 구성을 `pyproject.toml`로 옮겼습니다.

## 24.0 (2024-02-03)

### 기능

- HTTP 상태 코드 502에서 재시도합니다. ([#11843](https://github.com/pypa/pip/issues/11843))
- `pyproject.toml`이 없는 프로젝트에 `--config-settings`를 사용하면 자동으로 setuptools PEP 517 빌드 백엔드를 사용합니다. ([#11915](https://github.com/pypa/pip/issues/11915))
- 이름에 `_`가 포함된 패키지의 레거시 편집 가능한 설치에 대한 pip freeze와 pip uninstall을 `setuptools>=69.0.3`과 호환되게 했습니다. ([#12477](https://github.com/pypa/pip/issues/12477))
- 편집 가능한 설치에서 요구 사항별 `--config-settings`를 지원합니다. ([#12480](https://github.com/pypa/pip/issues/12480))

### 버그 수정

- 해당 디렉터리를 한 번만 스캔하고, 유효한 휠 또는 sdist 이름인 파일 이름만 고려하며, 디렉터리에서 설치와 관련된 파일만 고려하도록 하여 `--find-links=<path-to-dir>`의 사용을 최적화했습니다. ([#12327](https://github.com/pypa/pip/issues/12327))
- `pyproject.toml`이 없을 때 사용하는 `[build-system].requires` 목록 폴백에서 `wheel`을 제거했습니다. ([#12449](https://github.com/pypa/pip/issues/12449))

### 내장 라이브러리

- distlib을 0.3.8로 업그레이드했습니다.

### 문서 개선

- PIP_CONFIG_FILE의 작동 방식에 관한 설명을 수정했습니다. ([#11815](https://github.com/pypa/pip/issues/11815))
- 문서에서 pip install 인수에 관한 오래된 설명을 수정했습니다. ([#12417](https://github.com/pypa/pip/issues/12417))
- PEP로 연결되는 일부 링크를 [Python Packaging User Guide](index.md "(pypug에서)")의 정식 명세로 연결되는 링크로 바꾸었습니다. ([#12434](https://github.com/pypa/pip/issues/12434))
- `pyproject.toml` 문서에서 `wheel`을 빌드 의존성으로 직접 지정하라는 제안을 더 이상 하지 않도록 업데이트했습니다. ([#12449](https://github.com/pypa/pip/issues/12449))
- 개발 문서에서 지원되는 인터프리터를 업데이트했습니다. ([#12475](https://github.com/pypa/pip/issues/12475))

### 프로세스

- 이제 대부분의 프로젝트 메타데이터가 pip의 `pyproject.toml` 파일에 정적으로 정의됩니다.

## 23.3.2 (2023-12-17)

### 버그 수정

- 링크 요구 사항의 extras 처리 버그를 수정했습니다. ([#12372](https://github.com/pypa/pip/issues/12372))
- mercurial 리비전 “parse error”를 수정했습니다. `-r={ref}` 대신 `--rev={ref}`를 사용합니다. ([#12373](https://github.com/pypa/pip/issues/12373))

## 23.3.1 (2023-10-21)

### 버그 수정

- 자체 확인에서 날짜를 파싱할 때 시간대 표시 Z를 처리합니다. ([#12338](https://github.com/pypa/pip/issues/12338))
- 여러 pip 프로세스로 같은 패키지를 동시에 설치하면 실패할 수 있던 버그를 수정했습니다. ([#12361](https://github.com/pypa/pip/issues/12361))

## 23.3 (2023-10-15)

### 프로세스

- pip의 보안 정책에 [취약점 보고 지침](https://www.python.org/dev/security/)에 대한 참조를 추가했습니다.

### 사용 중단과 제거

- macOS에서 SecureTransport를 사용하는 폴백을 제거했습니다. 이 폴백은 pip이 1.0.1보다 오래된 OpenSSL을 감지했을 때 유용했지만, 현재 pip은 그렇게 오래된 OpenSSL 버전을 지원하는 Python 버전을 지원하지 않습니다. ([#12175](https://github.com/pypa/pip/issues/12175))

### 기능

- 같은 기본 패키지에 여러 제약이 있을 때의 extras 해결을 개선했습니다. ([#11924](https://github.com/pypa/pip/issues/11924))
- 자료 구조의 사용을 개선하여 후보 선택을 1.6배 빠르게 했습니다. ([#12204](https://github.com/pypa/pip/issues/12204))
- `pip install --dry-run`에서 플랫폼 및 ABI 재정의 옵션을 사용할 수 있게 했습니다. ([#12215](https://github.com/pypa/pip/issues/12215))
- 요구 사항이 인덱스에서 철회(yank)되었지만 [**PEP 592**](https://peps.python.org/pep-0592/)에 따라 pip이 여전히 선택했는지를 나타내는 불리언 항목 `is_yanked`를 설치 보고서(`--report`)에 추가했습니다. ([#12224](https://github.com/pypa/pip/issues/12224))

### 버그 수정

- 임시 디렉터리 정리 중 발생하는 오류를 무시합니다(대신 경고를 표시합니다). ([#11394](https://github.com/pypa/pip/issues/11394))
- 해석기에서 비교를 위해 패키지 메타데이터의 extras를 [**PEP 685**](https://peps.python.org/pep-0685/)에 따라 정규화합니다. 이로써 해당 extra를 제공하는 패키지가 표준에 따라 정규화된 값으로 빌드되었다면 extras가 올바르게 비교되고 병합됩니다. 단, 패키지 자체의 메타데이터에 정규화되지 않은 extra 값이 들어 있는 경우는 이 변경으로 *해결되지 않습니다*. ([#11649](https://github.com/pypa/pip/issues/11649))
- [**PEP 658**](https://peps.python.org/pep-0658/) 메타데이터가 있을 때 sdist를 두 번 내려받지 않게 했습니다. ([#11847](https://github.com/pypa/pip/issues/11847))
- 설치 보고서(`--report`)에 요청된 모든 extras를 포함합니다. ([#11924](https://github.com/pypa/pip/issues/11924))
- 내장 라이브러리가 아닌 코드에서 `datetime.datetime.utcnow` 사용을 제거했습니다. ([#12005](https://github.com/pypa/pip/issues/12005))
- 의존성이 extra에서 온 것인지를 일관되게 보고합니다. ([#12095](https://github.com/pypa/pip/issues/12095))
- zsh용 자동 완성 스크립트를 수정했습니다. ([#12166](https://github.com/pypa/pip/issues/12166))
- Python 3.12에서 `shutil.rmtree()`의 새로운 onexc 인수를 잘못 처리하던 문제를 수정했습니다. ([#12187](https://github.com/pypa/pip/issues/12187))
- 사용 가능한 버전 오류 메시지에서 철회된 링크를 걸러 냅니다. PEP 592에 따라 “(from versions: 1.0, 2.0, 3.0)”에 철회된 버전이 포함되지 않습니다. 철회된 버전이 있으면 별도의 오류 메시지에서 언급합니다. ([#12225](https://github.com/pypa/pip/issues/12225))
- git 버전 번호에 숫자와 점 이외의 것이 포함되어 있을 때 발생하던 비정상 종료를 수정했습니다. ([#12280](https://github.com/pypa/pip/issues/12280))
- Mercurial에서 참조를 지정할 때 `-r ...` 대신 `-r=...`를 사용합니다. ([#12306](https://github.com/pypa/pip/issues/12306))
- 몇몇 추가 위치에서 URL의 비밀번호를 가립니다. ([#12350](https://github.com/pypa/pip/issues/12350))
- 큰 패키지를 캐시할 때 pip이 메모리를 더 적게 사용합니다. 그 결과 새로운 디렉터리($PIP_CACHE_DIR/http-v2)에 저장되는 새로운 디스크 캐시 형식이 생겼습니다. ([#2984](https://github.com/pypa/pip/issues/2984))

### 내장 라이브러리

- certifi를 2023.7.22로 업그레이드했습니다.
- truststore 0.8.0을 추가했습니다.
- urllib3을 1.26.17로 업그레이드했습니다.

### 문서 개선

- PyPI에서 `pip search` 지원이 제거되었음을 문서화했습니다. ([#12059](https://github.com/pypa/pip/issues/12059))
- CLI와 문서에서 --prefer-binary를 명확히 설명했습니다. ([#12122](https://github.com/pypa/pip/issues/12122))
- OS가 제공하는 Python을 사용하면 pip의 테스트 모음이 잘못된 실패를 보고할 수 있음을 문서화했습니다. ([#12334](https://github.com/pypa/pip/issues/12334))

## 23.2.1 (2023-07-22)

### 버그 수정

- 레거시 해석기에서 [**PEP 658**](https://peps.python.org/pep-0658/) 메타데이터 가져오기를 비활성화합니다. ([#12156](https://github.com/pypa/pip/issues/12156))

## 23.2 (2023-07-15)

### 프로세스

- Python 3.11 이상에서 새로운 `importlib.metadata` 백엔드로 배포판 메타데이터를 불러올 때의 egg 지원을 사용 중단 처리했습니다. 이는 (확장자가 `.egg`인) egg *배포 형식*에만 영향을 줍니다. `.egg-info` *메타데이터 형식*을 사용하지만 실제로 egg는 아닌 배포판은 영향을 받지 않습니다. egg에 관한 자세한 내용은 [setuptools 문서의 관련 절](https://setuptools.pypa.io/en/stable/deprecated/python_eggs.html)을 참조하세요.

### 사용 중단과 제거

- [명세](https://packaging.python.org/en/latest/specifications/version-specifiers/#version-specifiers "(pypug에서)")를 준수하지 않는 레거시 버전과 버전 지정자를 사용 중단 처리했습니다. ([#12063](https://github.com/pypa/pip/issues/12063))
- `setuptools`, `distribute`, `wheel`이 기본적으로 가상 환경에 포함되지 않는 Python 3.12 이상에서 실행할 때 `freeze`가 더 이상 이들을 출력에서 제외하지 않습니다. 이러한 패키지를 제외하려면 `--exclude`를 사용하세요. ([#4256](https://github.com/pypa/pip/issues/4256))

### 기능

- 사용자가 구분할 수 있도록 1과 8의 거부 메시지를 서로 조금 다르게 했습니다. ([#12040](https://github.com/pypa/pip/issues/12040))

### 버그 수정

- `pip completion --zsh`를 수정했습니다. ([#11417](https://github.com/pypa/pip/issues/11417))
- [**PEP 658**](https://peps.python.org/pep-0658/) 메타데이터가 있을 때 파일을 두 번 내려받지 않게 했습니다. ([#11847](https://github.com/pypa/pip/issues/11847))
- 구성 전에 권한 확인을 추가했습니다. ([#11920](https://github.com/pypa/pip/issues/11920))
- Python 3.12에서 shutil.rmtree 사용으로 발생하던 사용 중단 경고를 수정했습니다. ([#11957](https://github.com/pypa/pip/issues/11957))
- 로컬에서 빌드한 휠의 캐시에 있는 잘못되었거나 읽을 수 없는 `origin.json` 파일을 무시합니다. ([#11985](https://github.com/pypa/pip/issues/11985))
- 정규화되지 않은 이름을 사용하는 [**PEP 658**](https://peps.python.org/pep-0658/) 메타데이터가 있는 패키지의 설치를 수정했습니다. ([#12038](https://github.com/pypa/pip/issues/12038))
- JSON 형식 인덱스 데이터의 `dist-info-metadata` 값을 올바르게 파싱합니다. ([#12042](https://github.com/pypa/pip/issues/12042))
- `--python` 옵션을 하위 명령 이름 뒤에 지정하면 오류와 함께 실패합니다. ([#12067](https://github.com/pypa/pip/issues/12067))
- `importlib.metadata`(Python 3.11 이상에서 pip이 메타데이터를 읽는 기본 방법)를 사용하고, 이미 설치된 패키지와 설치할 패키지가 많이 겹칠 때 느려지던 문제를 수정했습니다. ([#12079](https://github.com/pypa/pip/issues/12079))
- 리비전이 전달된다는 점을 명시하고 VCS URL을 통한 `hg` 옵션 주입을 방지하기 위해 mercurial에 `-r` 플래그를 전달합니다. pip에 전달되는 VCS URL을 통제할 수 없는 사용자는 업그레이드하는 것이 좋습니다. ([#12119](https://github.com/pypa/pip/issues/12119))

### 내장 라이브러리

- certifi를 2023.5.7로 업그레이드했습니다.
- platformdirs를 3.8.1로 업그레이드했습니다.
- pygments를 2.15.1로 업그레이드했습니다.
- pyparsing을 3.1.0으로 업그레이드했습니다.
- Requests를 2.31.0으로 업그레이드했습니다.
- rich를 13.4.2로 업그레이드했습니다.
- setuptools를 68.0.0으로 업그레이드했습니다.
- typing_extensions를 4.6.0으로 업데이트했습니다.
- typing_extensions를 4.7.1로 업그레이드했습니다.
- urllib3을 1.26.16으로 업그레이드했습니다.

## 23.1.2 (2023-04-26)

### 내장 라이브러리

- setuptools를 67.7.2로 업그레이드했습니다.

## 23.1.1 (2023-04-22)

### 버그 수정

- Python의 Windows Store 배포판으로 만든 가상 환경에서 문제를 일으키므로 [#11487](https://github.com/pypa/pip/pull/11487)을 되돌렸습니다. ([#11987](https://github.com/pypa/pip/issues/11987))

### 내장 라이브러리

- pkg_resources를 (setuptools를 통해) 65.6.3으로 되돌렸습니다.

### 문서 개선

- 해시 검사 모드에서 로컬에서 빌드한 휠의 캐시를 사용하는 새 동작을 반영하도록 문서를 업데이트했습니다. ([#11967](https://github.com/pypa/pip/issues/11967))

## 23.1 (2023-04-15)

### 사용 중단과 제거

- 사용 중단된 `--install-options` 지원을 제거했습니다. ([#11358](https://github.com/pypa/pip/issues/11358))
- `--no-binary`가 더 이상 `setup.py install`을 의미하지 않습니다. 대신 휠을 로컬에서 빌드하여 설치합니다. ([#11451](https://github.com/pypa/pip/issues/11451))
- `--no-binary`가 더 이상 로컬에서 빌드한 휠의 캐시를 비활성화하지 않습니다. “휠을 다운로드하지 않음”만을 의미합니다. ([#11453](https://github.com/pypa/pip/issues/11453))
- `--build-option`과 `--global-option`을 사용 중단했습니다. 사용자는 `--config-settings`로 전환하기를 권합니다. ([#11859](https://github.com/pypa/pip/issues/11859))
- `pyproject.toml`이 없는 프로젝트에 `--config-settings`를 사용하면 이제 사용 중단 경고를 출력합니다. 앞으로는 구성 설정이 있으면 레거시 프로젝트에 기본 빌드 백엔드가 자동으로 활성화되고 그 설정이 백엔드에 전달됩니다. ([#11915](https://github.com/pypa/pip/issues/11915))
- `pyproject.toml`이 없는 프로젝트에서 휠 빌드가 실패했을 때 `setup.py install`로 대체하던 동작을 제거했습니다. ([#8368](https://github.com/pypa/pip/issues/8368))
- `wheel` 패키지가 설치되어 있지 않으면 pip은 이제 `pyproject.toml`이 없는 프로젝트에 `setup.py install`과 `setup.py develop` 대신 기본 빌드 백엔드를 사용합니다. ([#8559](https://github.com/pypa/pip/issues/8559))

### 기능

- egg-link 위치가 설치된 위치와 일치하지 않을 때 어설션 메시지에 해당 위치를 명시하여 디버깅에 더 도움이 되는 오류 메시지를 제공합니다. ([#10476](https://github.com/pypa/pip/issues/10476))
- 설치 중 선택지가 거부될 때마다 충돌 정보를 표시합니다(표시하려면 `pip install`에 `-vv`를 전달하세요). ([#10937](https://github.com/pypa/pip/issues/10937))
- 각 Collecting/Processing 로그 줄에 의존성 사슬을 표시합니다. ([#11169](https://github.com/pypa/pip/issues/11169))
- 요구 사항 파일에서 요구 사항별 `--config-settings` 옵션을 지원합니다. ([#11325](https://github.com/pypa/pip/issues/11325))
- `--config-settings`/`-C` 옵션이 이제 같은 키를 여러 번 사용하는 것을 지원합니다. 같은 키를 여러 번 지정하면 모든 값이 목록으로 빌드 백엔드에 전달됩니다. 이전에는 같은 키를 여러 번 사용하면 pip이 마지막 값만 전달했습니다. ([#11681](https://github.com/pypa/pip/issues/11681))
- `--config-settings` 옵션의 짧은 형태로 `-C`를 추가했습니다. ([#11786](https://github.com/pypa/pip/issues/11786))
- 백점프 덕분에 해석기가 해를 더 효율적으로 찾으므로 해석기 라운드 수를 줄였습니다. 이에 따라 병적인 경우에도 더 빨리 실패합니다. ([#11908](https://github.com/pypa/pip/issues/11908))
- 요구 사항 파일에서 요구 사항이 없는 줄에 `--hash`를 사용하면 경고합니다. ([#11935](https://github.com/pypa/pip/issues/11935))
- CLI의 `--config-settings`를 빌드 의존성에 전파하지 않도록 했습니다. 요구 사항 파일로 제공된 요구 사항에는 이미 전파되지 않고 있었습니다. 같은 구성 설정을 여러 요구 사항에 전달하려면 요구 사항을 CLI 인수로 제공해야 합니다. ([#11941](https://github.com/pypa/pip/issues/11941))
- `--require-hashes`를 사용할 때 휠 캐시를 지원합니다. ([#5037](https://github.com/pypa/pip/issues/5037))
- `--keyring-provider` 플래그를 추가했습니다. 자세한 내용은 문서의 인증 페이지를 참고하세요. ([#8719](https://github.com/pypa/pip/issues/8719))
- 가상 환경의 경우 이제 기반 설치의 구성 파일도 포함됩니다. ([#9752](https://github.com/pypa/pip/issues/9752))

### 버그 수정

- 새 릴리스를 알리는 안내문의 “A new release of pip available:”을 “A new release of pip is available:”로 바꿔 문법을 수정했습니다. ([#11529](https://github.com/pypa/pip/issues/11529))
- 설치된 스크립트가 PATH에 있는지 확인하기 전에 경로를 정규화합니다. ([#11719](https://github.com/pypa/pip/issues/11719))
- keyring을 사용할 수 있는지 판단하는 방식을 바로잡았습니다. ([#11774](https://github.com/pypa/pip/issues/11774))
- setuptools 해결과 관련된 레거시 편법을 제거하여 의존성 해결의 백트래킹이 더 일관되게 동작합니다. ([#11837](https://github.com/pypa/pip/issues/11837))
- pip의 휠에 `AUTHORS.txt`를 포함합니다. ([#11882](https://github.com/pypa/pip/issues/11882))
- `uninstall`과 `install --force-reinstall` 명령이 더 이상 같은 경로에 `normalize_path()`를 반복해서 호출하지 않습니다. 대신 제거 작업이 진행되는 동안 그 결과를 캐시하며, 그 결과 특히 Windows에서 성능이 향상됩니다. ([#11889](https://github.com/pypa/pip/issues/11889))
- URL 프래그먼트에 포함된 해시의 파싱을 수정하고 개선했습니다. ([#11936](https://github.com/pypa/pip/issues/11936))
- 패키지 A가 링크에 해시가 포함된 직접 URL 의존성으로 제공된 패키지 B에 의존할 때, 패키지 B에 대한 사용자 제공 해시가 없어도 `--require-hashes` 옵션이 경고하지 않던 문제를 수정했습니다. ([#11938](https://github.com/pypa/pip/issues/11938))
- 로컬 디렉터리 설치에 extras를 지정했을 때 설치 보고서에 `requested_extras`를 올바르게 보고합니다. ([#11946](https://github.com/pypa/pip/issues/11946))
- 직접 URL이나 로컬 파일에서 아카이브를 설치할 때, 레거시 `download_info.archive_info.hash` 키와 더불어 설치 보고서의 `download_info.archive_info.hashes`도 채웁니다. ([#11948](https://github.com/pypa/pip/issues/11948))

### 내장 라이브러리

- msgpack을 1.0.5로 업그레이드했습니다.
- `jaraco.text` 의존성을 제거하도록 pkg_resources를 패치했습니다.
- platformdirs를 3.2.0으로 업그레이드했습니다.
- pygments를 2.14.0으로 업그레이드했습니다.
- resolvelib을 1.0.1로 업그레이드했습니다.
- rich를 13.3.3으로 업그레이드했습니다.
- setuptools를 67.6.1로 업그레이드했습니다.
- tenacity를 8.2.2로 업그레이드했습니다.
- typing_extensions를 4.5.0으로 업그레이드했습니다.
- urllib3을 1.26.15로 업그레이드했습니다.

### 문서 개선

- `--prefix` 플래그에서 `--python` 플래그를 상호 참조하고, 스크립트 설치와 관련된 `--prefix`의 제한 사항을 언급했습니다. ([#11775](https://github.com/pypa/pip/issues/11775))
- 정책을 공식화하기 위해 SECURITY.md를 추가했습니다. ([#11809](https://github.com/pypa/pip/issues/11809))
- SSH를 통한 Git 예시에 사용자 이름을 추가했습니다. ([#11838](https://github.com/pypa/pip/issues/11838))
- zsh처럼 기본적으로 글롭 한정자를 사용하는 셸을 고려하여 pip install 문서의 extras를 따옴표로 감쌌습니다. ([#11842](https://github.com/pypa/pip/issues/11842))
- 요구 사항/제약 파일이 URL일 수 있음을 명확히 했습니다. ([#11954](https://github.com/pypa/pip/issues/11954))

## 23.0.1 (2023-02-17)

### 기능

- `pip index`에서 PIP_REQUIRE_VIRTUALENV를 무시합니다. ([#11671](https://github.com/pypa/pip/issues/11671))
- `EXTERNALLY-MANAGED` Python 설치에 패키지를 설치할 수 있도록 허용하는 `--break-system-packages`를 구현했습니다. ([#11780](https://github.com/pypa/pip/issues/11780))

### 버그 수정

- Debian과 Homebrew처럼 Python의 설치 체계를 사용자 지정하는 플랫폼에서 격리된 빌드 환경의 처리를 개선했습니다. ([#11740](https://github.com/pypa/pip/issues/11740))
- `direct_url.json`에 형식이 잘못된 해시 필드가 있어도 비정상 종료하지 않습니다. ([#11773](https://github.com/pypa/pip/issues/11773))

## 23.0 (2023-01-30)

### 기능

- 설치 보고서의 해시를 매핑으로 변경했습니다. `direct_url.json`에 `archive_info.hashes` 딕셔너리를 내보냅니다. ([#11312](https://github.com/pypa/pip/issues/11312))
- [**PEP 668**](https://peps.python.org/pep-0668/)에 명시된 대로 `EXTERNALLY-MANAGED` 파일을 읽는 로직을 구현했습니다. 이를 통해 다운스트림 Python 배포자는 사용자가 pip으로 외부 관리 환경을 수정하지 못하게 할 수 있습니다. ([#11381](https://github.com/pypa/pip/issues/11381))
- `PATH`에서 찾은 `keyring`을 사용할 수 있게 했습니다. 이를 통해 `pipx`로 설치한 `keyring`을 `pip`에서 사용할 수 있습니다. ([#11589](https://github.com/pypa/pip/issues/11589))
- inspect 보고서와 설치 보고서 형식이 이제 안정 버전으로 선언되었으며, 버전이 `0`에서 `1`로 올라갔습니다. ([#11757](https://github.com/pypa/pip/issues/11757))

### 버그 수정

- 휠 캐시 동작을 이전 버전과 일치하도록 복원하여 캐시가 기존 항목을 찾을 수 있게 했습니다. ([#11527](https://github.com/pypa/pip/issues/11527))
- 접두사가 붙은 lib 경로를 얻을 때 사용할 수 있으면 “venv” 체계를 사용합니다. ([#11598](https://github.com/pypa/pip/issues/11598))
- URL 형식 요구 사항에서 `egg` 프래그먼트의 형식과 처리 방식에 있던 오랜 모호성을 사용 중단했습니다. [**PEP 508**](https://peps.python.org/pep-0508/) 이름처럼 보이지 않는 `egg` 프래그먼트는 이제 사용 중단 경고를 발생시킵니다. ([#11617](https://github.com/pypa/pip/issues/11617))
- Debian의 격리된 빌드 환경에서 스크립트 경로를 수정했습니다. ([#11623](https://github.com/pypa/pip/issues/11623))
- 패키지가 편집 가능하면 `pip show`가 편집 가능한 위치를 표시하도록 했습니다. ([#11638](https://github.com/pypa/pip/issues/11638))
- `build-system.build-backend` 없이 `build-system.requires`만 제공된 경우 `wheel`이 있는지 더 이상 확인하지 않습니다. (여전히 확인하는) `setuptools`가 어차피 이를 주입하기 때문입니다. ([#11673](https://github.com/pypa/pip/issues/11673))
- 이미 존재하는 메모리 내 배포판이 `pip install`에서 예외를 일으키던 문제를 수정했습니다. ([#11704](https://github.com/pypa/pip/issues/11704))

### 내장 라이브러리

- certifi를 2022.12.7로 업그레이드했습니다.
- chardet을 5.1.0으로 업그레이드했습니다.
- colorama를 0.4.6으로 업그레이드했습니다.
- distro를 1.8.0으로 업그레이드했습니다.
- 내장 패키지에서 pep517을 제거했습니다.
- platformdirs를 2.6.2로 업그레이드했습니다.
- pyproject-hooks 1.0.0을 추가했습니다.
- requests를 2.28.2로 업그레이드했습니다.
- rich를 12.6.0으로 업그레이드했습니다.
- urllib3을 1.26.14로 업그레이드했습니다.

### 문서 개선

- 문서에서 “--install-options” 옵션의 설명을 수정했습니다. ([#10265](https://github.com/pypa/pip/issues/10265))
- pip freeze가 VCS URL을 보고하려면 편집 가능한 설치가 필요하다는 언급을 제거했습니다. ([#11675](https://github.com/pypa/pip/issues/11675))
- egg URL 프래그먼트는 편집 가능한 VCS 설치에만 필요하며 그 밖의 경우에는 더 이상 필요하지 않음을 명확히 했습니다. ([#11676](https://github.com/pypa/pip/issues/11676))

## 22.3.1 (2022-11-05)

### 버그 수정

- 여러 자리로 된 Python 버전 구성 요소(예: 3.11의 “11” 부분)를 올바르게 고려하도록 `pip.X`, `pipX.Y`, `easy_install-X.Y`의 진입점 생성을 수정했습니다. ([#11547](https://github.com/pypa/pip/issues/11547))

## 22.3 (2022-10-15)

### 사용 중단과 제거

- pip이 `setuptools`의 사용 중단된 `install` 명령을 사용하도록 강제하는 `--install-options`를 사용 중단했습니다. ([#11358](https://github.com/pypa/pip/issues/11358))
- ‘pyproject.toml’이 없는 소스 배포판에 no-binary가 활성화된 경우 ‘setup.py install’로 설치하는 것을 사용 중단했습니다. ([#11452](https://github.com/pypa/pip/issues/11452))
- `` `--no-binary ``가 휠 캐시를 비활성화하는 동작을 사용 중단했습니다. ([#11454](https://github.com/pypa/pip/issues/11454))
- `--use-feature=2020-resolver` 사전 동의 플래그를 제거했습니다. 21.0에서 제거될 예정이었으나 해당 릴리스 주기에 누락되었습니다. ([#11493](https://github.com/pypa/pip/issues/11493))
- ‘pyproject.toml’이 없는 소스 배포판에서 ‘wheel’ 패키지가 없는 경우 ‘setup.py install’로 설치하는 것을 사용 중단했습니다. ([#8559](https://github.com/pypa/pip/issues/8559))
- `pip list --outdated`를 `--format=freeze`와 함께 사용하는 기능을 제거했습니다. ([#9789](https://github.com/pypa/pip/issues/9789))

### 기능

- `pip config edit`로 편집기를 열 때 `shell=True`를 사용합니다. ([#10716](https://github.com/pypa/pip/issues/10716))
- [**PEP 658**](https://peps.python.org/pep-0658/)의 `data-dist-info-metadata` 속성을 사용하여 배포판을 아직 다운로드하지 않고도 배포판 메타데이터를 해결합니다. ([#11111](https://github.com/pypa/pip/issues/11111))
- zipapp으로 빌드한 pip으로 테스트 모음을 실행하는 옵션을 추가했습니다. ([#11250](https://github.com/pypa/pip/issues/11250))
- pip이 설치된 환경이 아닌 다른 Python 환경을 pip으로 관리할 수 있게 하는 `--python` 옵션을 추가했습니다. ([#11320](https://github.com/pypa/pip/issues/11320))
- pip의 새로운 (실험적) zipapp 배포판을 문서화했습니다. ([#11459](https://github.com/pypa/pip/issues/11459))
- Bazaar 트리의 사본을 얻을 때 훨씬 빠른 ‘bzr co --lightweight’를 사용합니다. ([#5444](https://github.com/pypa/pip/issues/5444))

### 버그 수정

- 요구 사항 파일 안에 `--index-url`이나 `--extra-index-url`이 지정된 경우의 `--no-index`를 수정했습니다. ([#11276](https://github.com/pypa/pip/issues/11276))
- pip의 새 버전을 확인할 때 후보 `pip` 실행 파일이 존재하는지 확인합니다. ([#11309](https://github.com/pypa/pip/issues/11309))
- `importlib.metadata` 백엔드를 사용할 때 메타데이터의 `Name`이 유효하지 않은 배포판을 만나면 비정상 종료하는 대신 무시합니다. ([#11352](https://github.com/pypa/pip/issues/11352))
- shlex로 파싱할 수 없는 잘못된 형식의 요구 사항 옵션을 파싱할 때 RequirementsFileParseError를 발생시킵니다. ([#11491](https://github.com/pypa/pip/issues/11491))
- 일부 시스템 Python에서 빌드 환경 격리를 수정했습니다. ([#6264](https://github.com/pypa/pip/issues/6264))

### 내장 라이브러리

- certifi를 2022.9.24로 업그레이드했습니다.
- distlib을 0.3.6으로 업그레이드했습니다.
- idna를 3.4로 업그레이드했습니다.
- pep517을 0.13.0으로 업그레이드했습니다.
- pygments를 2.13.0으로 업그레이드했습니다.
- tenacity를 8.1.0으로 업그레이드했습니다.
- typing_extensions를 4.4.0으로 업그레이드했습니다.
- urllib3을 1.26.12로 업그레이드했습니다.

### 문서 개선

- 설치 보고서를 stdout에 쓸 때는 --quiet를 사용해야 한다는 점을 언급했습니다. ([#11357](https://github.com/pypa/pip/issues/11357))

## 22.2.2 (2022-08-03)

### 버그 수정

- setuptools가 제공하는 `_distutils_hack`을 제거할 때 그 구현이 없는 경우 `AttributeError`가 발생하지 않도록 했습니다. ([#11314](https://github.com/pypa/pip/issues/11314))
- 사용자 사이트에 pip을 다시 설치할 때 발생하던 가져오기 오류를 수정했습니다. ([#11319](https://github.com/pypa/pip/issues/11319))
- pip 사용 중단 경고를 기본적으로 표시합니다. ([#11330](https://github.com/pypa/pip/issues/11330))

## 22.2.1 (2022-07-27)

### 버그 수정

- pip 업그레이드 안내를 stderr로 보냅니다. ([#11282](https://github.com/pypa/pip/issues/11282))
- setuptools가 주입한 `distutils`를 기본적으로 사용할 수 있는 환경에서도 올바르게 동작하도록 했습니다. setuptools의 주입 로직과 협력하여 pip이 Python 표준 라이브러리의 `distutils`를 대신 사용하도록 보장하는 방식입니다. ([#11298](https://github.com/pypa/pip/issues/11298))
- `pip cache`의 휠 관련 출력이 로컬에서 빌드한 휠에 관한 것뿐임을 명확히 했습니다. ([#11300](https://github.com/pypa/pip/issues/11300))

## 22.2 (2022-07-21)

### 사용 중단과 제거

- 사용 중단된 `html5lib` 기능 플래그를 제거했습니다. ([#10825](https://github.com/pypa/pip/issues/10825))
- `--use-deprecated=backtrack-on-build-failures`를 제거했습니다. ([#11241](https://github.com/pypa/pip/issues/11241))

### 기능

- 대체 SSL 인증서 검증 백엔드로 [truststore](https://pypi.org/project/truststore/)를 사용하는 지원을 추가했습니다. Python 3.10 이상에서 환경에 `truststore`를 설치하고 여러 pip 명령에 `--use-feature=truststore` 플래그를 추가하면 이 백엔드를 활성화할 수 있습니다.

  `truststore`는 운영 체제의 신뢰 저장소를 사용한다는 점에서 (`certifi`가 제공하는) 현재의 기본 검증 백엔드와 다릅니다. 운영 체제의 신뢰 저장소는 비표준 인증서를 더 잘 지원하도록 더 세밀하게 제어하고 보강할 수 있습니다. 피드백에 따라 pip은 앞으로 이를 기본 인증서 검증 백엔드로 전환할 수도 있습니다. ([#11082](https://github.com/pypa/pip/issues/11082))
- `pip install`에 `--dry-run` 옵션을 추가하여, 대상 환경을 실제로 변경하지 않고 무엇을 설치할지 출력할 수 있게 했습니다. ([#11096](https://github.com/pypa/pip/issues/11096))
- 캐시된 휠을 빌드하기 위해 다운로드한 원본 아티팩트의 URL을 휠 캐시 항목에 기록합니다. 이 기록의 이름은 `origin.json`이며 PEP 610 직접 URL 형식을 사용합니다. ([#11137](https://github.com/pypa/pip/issues/11137))
- [PEP 691](https://peps.python.org/pep-0691/)을 지원합니다. ([#11158](https://github.com/pypa/pip/issues/11158))
- pip의 사용 중단 경고가 이제 내장 `DeprecationWarning`의 하위 클래스이며, Python 인터프리터를 `-W ignore::DeprecationWarning`으로 실행하여 억제할 수 있습니다. ([#11225](https://github.com/pypa/pip/issues/11225))
- 설치된 배포판 목록과 Python 환경에 관한 기타 정보를 JSON 형식으로 얻는 `pip inspect` 명령을 추가했습니다. ([#11245](https://github.com/pypa/pip/issues/11245))
- 환경마다 독립 실행형 설치를 만드는 대신 pip에 같은 소스를 사용하여 격리된 환경의 생성 속도를 크게 높였습니다. ([#11257](https://github.com/pypa/pip/issues/11257))
- 무엇이 설치되었는지에 대한 JSON 보고서를 생성하는 실험적 `--report` 옵션을 install 명령에 추가했습니다. `--dry-run` 및 `--ignore-installed`와 함께 사용하면 요구 사항을 해결하는 데 쓸 수 있습니다. ([#53](https://github.com/pypa/pip/issues/53))

### 버그 수정

- `pyproject.toml`의 `build-system.requires`와 `setup.py`의 `setup_requires` 양쪽에 사전 릴리스 빌드 의존성이 정의된 패키지에 대한 `pip install --pre`를 수정했습니다. ([#10222](https://github.com/pypa/pip/issues/10222))
- 휠 설치 중 pip이 스크립트의 셔뱅 줄을 다시 쓸 때, 해당하는 `RECORD` 파일 항목의 해시와 크기를 업데이트합니다. ([#10744](https://github.com/pypa/pip/issues/10744))
- 휠과 비슷한 zip 파일 안에서 발견된 `.dist-info` 디렉터리를 설치된 배포판의 메타데이터로 간주하지 않습니다. 휠 안의 패키지는 (정의상) 설치된 것이 아니며, 휠의 구조 때문에 동작이 보장되지 않습니다. ([#11217](https://github.com/pypa/pip/issues/11217))
- `pip debug`에서 `vendor.txt` 파일을 읽을 때 `importlib.resources`를 사용합니다. 이를 통해 zipapp에서도 이 명령을 안전하게 사용할 수 있습니다. ([#11248](https://github.com/pypa/pip/issues/11248))
- `download` 명령의 `--use-pep517` 옵션이 명령줄에 지정된 요구 사항뿐 아니라 그 의존성에도 적용되도록 했습니다. ([#9523](https://github.com/pypa/pip/issues/9523))

### 프로세스

- Python 3.11에서 사용 중단된 표준 라이브러리 cgi 모듈에 대한 의존을 제거했습니다.

### 내장 라이브러리

- html5lib을 제거했습니다.
- certifi를 2022.6.15로 업그레이드했습니다.
- chardet을 5.0.0으로 업그레이드했습니다.
- colorama를 0.4.5로 업그레이드했습니다.
- distlib을 0.3.5로 업그레이드했습니다.
- msgpack을 1.0.4로 업그레이드했습니다.
- pygments를 2.12.0으로 업그레이드했습니다.
- pyparsing을 3.0.9로 업그레이드했습니다.
- requests를 2.28.1로 업그레이드했습니다.
- rich를 12.5.1로 업그레이드했습니다.
- typing_extensions를 4.3.0으로 업그레이드했습니다.
- urllib3을 1.26.10으로 업그레이드했습니다.

## 22.1.2 (2022-05-31)

### 버그 수정

- Revert [#10979](https://github.com/pypa/pip/issues/10979) since it introduced a regression in certain edge cases. ([#10979](https://github.com/pypa/pip/issues/10979))
- 업그레이드 안내가 표시되지 못하게 하던 로깅 로직의 잘못된 어설션을 수정했습니다. ([#11136](https://github.com/pypa/pip/issues/11136))

## 22.1.1 (2022-05-20)

### 버그 수정

- 빌드 환경의 배포판을 확인할 때 선택적 의존성(즉 extras)을 올바르게 걸러 냅니다. ([#11112](https://github.com/pypa/pip/issues/11112))
- 빌드 환경의 의존성 확인을 명시적으로 선택해야 동작하도록 변경했습니다. ([#11116](https://github.com/pypa/pip/issues/11116))
- 빌드 요구 사항을 충족하는 데 사전 릴리스 버전을 사용할 수 있게 했습니다. 이는 수동으로 채운 빌드 환경에서 빌드 시점의 요구 사항 충돌을 더 정확하게 감지하는 데 도움이 됩니다. ([#11123](https://github.com/pypa/pip/issues/11123))

## 22.1 (2022-05-11)

### 프로세스

- Python 3.11 이상에서 `importlib.metadata` 메타데이터 구현을 기본적으로 활성화합니다. 환경 변수 `_PIP_USE_IMPORTLIB_METADATA`를 사용하면 여전히 3.10 이하에서 이 구현을 활성화하거나, 3.11에서 (`0` 또는 `false`로 설정하여) 비활성화할 수 있습니다.

### 버그 수정

- 특정 예외 상황에서 회귀를 일으켰으므로 [#9243](https://github.com/pypa/pip/issues/9243)을 되돌렸습니다. ([#10962](https://github.com/pypa/pip/issues/10962))
- URL 제약을 사용할 때 `REQUESTED` 메타데이터가 누락되던 문제를 수정했습니다. ([#11079](https://github.com/pypa/pip/issues/11079))
- `pip config`가 이제 밑줄을 대시로 변환하여 이름을 정규화합니다. ([#9330](https://github.com/pypa/pip/issues/9330))

## 22.1b1 (2022-04-30)

### 프로세스

- 배포판 메타데이터 구현을 `pkg_resources`에서 `importlib.metadata`로 이전하기 시작했습니다. 새 구현은 현재 사용자에게 어떤 방식으로도 노출되지 않지만, 개발을 쉽게 하기 위해 코드베이스에 포함되어 있습니다.

### 사용 중단과 제거

- 사용 중단 메시지에 따라 `--use-deprecated=out-of-tree-build`를 제거했습니다. ([#11001](https://github.com/pypa/pip/issues/11001))

### 기능

- install과 uninstall 명령에 root로 실행할 때의 경고를 끄는 옵션을 추가했습니다. ([#10556](https://github.com/pypa/pip/issues/10556))
- `pip show` 출력에 Project-URLs를 포함합니다. ([#10799](https://github.com/pypa/pip/issues/10799))
- `pip config edit`에 존재하지 않는 편집기가 지정되었을 때의 오류 메시지를 개선했습니다. ([#10812](https://github.com/pypa/pip/issues/10812))
- 빌드 백엔드에 구성 설정을 제공하는 사용자 인터페이스를 추가했습니다. ([#11059](https://github.com/pypa/pip/issues/11059))
- Powershell 자동 완성 지원을 추가했습니다. ([#9024](https://github.com/pypa/pip/issues/9024))
- *Requires-Python*이 충족되지 않을 때 지정된 버전을 가져올 수 없는 이유를 설명합니다. ([#9615](https://github.com/pypa/pip/issues/9615))
- `--no-build-isolation`을 사용할 때 빌드 의존성을 검증합니다. ([#9794](https://github.com/pypa/pip/issues/9794))

### 버그 수정

- Windows에서 `pip.exe`가 자기 자신을 수정하려고 하지 않도록 조건 검사를 수정했습니다. ([#10560](https://github.com/pypa/pip/issues/10560))
- Windows 정션 링크에서 편집 가능한 설치를 제거하는 동작을 수정했습니다. ([#10696](https://github.com/pypa/pip/issues/10696))
- 프로젝트에 `setup.py`가 있지만 `setuptools`를 가져올 수 없는 경우 pyproject.toml 기반 빌드로 대체합니다. ([#10717](https://github.com/pypa/pip/issues/10717))
- 빌드 환경의 충돌을 확인할 때, 현재 환경과 일치하지 않는 마커가 포함된 요구 사항을 올바르게 건너뜁니다. ([#10883](https://github.com/pypa/pip/issues/10883))
- pip으로 brotli를 제거하거나 업그레이드할 수 있도록 내장 urllib3에서 brotli 가져오기를 비활성화했습니다. ([#10950](https://github.com/pypa/pip/issues/10950))
- netrc보다 URL의 자격 증명을 우선합니다. ([#10979](https://github.com/pypa/pip/issues/10979))
- 제약 파일의 해시 선언을 사용하여 사용 가능한 배포판을 걸러 냅니다. ([#9243](https://github.com/pypa/pip/issues/9243))
- 네트워크 드라이브에서 편집 가능 모드로 설치한 패키지를 제거하려고 할 때 발생하던 오류를 수정했습니다. ([#9452](https://github.com/pypa/pip/issues/9452))
- Requests가 현재 세션에서 변수 우선순위를 처리하는 방식의 불일치 때문에 프록시 사용 시 발생하던 pip install 문제를 수정했습니다. ([#9691](https://github.com/pypa/pip/issues/9691))

### 내장 라이브러리

- CacheControl을 0.12.11로 업그레이드했습니다.
- distro를 1.7.0으로 업그레이드했습니다.
- platformdirs를 2.5.2로 업그레이드했습니다.
- 내장 의존성에서 `progress`를 제거했습니다.
- 시작 성능 개선을 위해 `pyparsing`을 3.0.8로 업그레이드했습니다.
- rich를 12.2.0으로 업그레이드했습니다.
- tomli를 2.0.1로 업그레이드했습니다.
- typing_extensions를 4.2.0으로 업그레이드했습니다.

### 문서 개선

- 문서에 전용 주제 페이지와 참조 페이지를 더 추가했습니다. ([#10899](https://github.com/pypa/pip/issues/10899))
- 제거할 때 표시되는 “Proceed (y/n)?”의 기본값으로 Y를 대문자로 표기합니다. ([#10936](https://github.com/pypa/pip/issues/10936))
- `--proxy` 옵션 설명에 `scheme://` 요구 사항을 추가했습니다. ([#10951](https://github.com/pypa/pip/issues/10951))
- wheel 명령이 이제 레거시 setuptools 동작을 기본값으로 설명하는 대신 빌드 인터페이스 절을 참조합니다. ([#10972](https://github.com/pypa/pip/issues/10972))
- `pip config --help` 출력의 유용성을 개선했습니다. ([#11074](https://github.com/pypa/pip/issues/11074))

## 22.0.4 (2022-03-06)

### 사용 중단과 제거

- 비준수 HTML 5를 사용하는 인덱스 페이지에 경고를 표시하던 doctype 검사를 제거했습니다. ([#10903](https://github.com/pypa/pip/issues/10903))

### 내장 라이브러리

- distlib을 0.3.3으로 다운그레이드했습니다.

## 22.0.3 (2022-02-03)

### 기능

- `--debug`로 실행할 때 `rich.traceback`을 통해 예외를 출력합니다. ([#10791](https://github.com/pypa/pip/issues/10791))

### 버그 수정

- 설치하거나 업그레이드할 패키지에 대해서만 위상 정렬 설치 순서를 계산합니다.

  이는 ‘이미 설치된 패키지의 업그레이드 + 의존성 변경 + 일부 패키지를 패키지 인덱스에서 가져오기’라는 매우 특정한 조합에서 설치 순서를 결정할 때 발생하던 AssertionError를 수정합니다. 이 조합은 특히 Read the Docs의 빌드에서 흔했습니다. ([#10851](https://github.com/pypa/pip/issues/10851))
- `--use-deprecated=html5lib`을 전달하지 않았을 때 `html5lib`으로 대체하는 대신 기본적으로 `html.parser`를 사용합니다. ([#10869](https://github.com/pypa/pip/issues/10869))

### 문서 개선

- 요구 사항별 재정의를 사용하면 휠 사용이 비활성화됨을 명확히 했습니다. ([#9674](https://github.com/pypa/pip/issues/9674))

## 22.0.2 (2022-01-30)

### 사용 중단과 제거

- 비준수 HTML 5를 사용하는 인덱스 페이지에서 실패하는 대신, 당분간 사용 중단 경고를 출력하고 `html5lib` 기반 파싱으로 대체합니다. 이러한 인덱스가 경고와 함께 동작하게 하여 비준수 인덱스 페이지의 이전을 쉽게 합니다. ([#10847](https://github.com/pypa/pip/issues/10847))

## 22.0.1 (2022-01-30)

### 버그 수정

- 인덱스 페이지에서 소문자 `<!doctype html>`을 허용합니다. ([#10844](https://github.com/pypa/pip/issues/10844))
- `--use-deprecated=html5lib`을 사용할 때 html5lib이 파싱한 링크를 올바르게 처리합니다. ([#10846](https://github.com/pypa/pip/issues/10846))

## 22.0 (2022-01-29)

### 프로세스

- 개발 워크플로에서 [tox](https://pypi.org/project/tox)를 [nox](https://pypi.org/project/nox)로 완전히 대체했습니다.

### 사용 중단과 제거

- 대체 진행률 표시줄 스타일을 사용 중단하고, 선택할 수 있는 값으로 `on`과 `off`만 남겼습니다. ([#10462](https://github.com/pypa/pip/issues/10462))
- Python 3.6 지원을 중단했습니다. ([#10641](https://github.com/pypa/pip/issues/10641))
- 3.10 이전 Python 버전에서 위치 불일치 경고를 비활성화했습니다.

  이 경고는 sysconfig -> distutils 전환 과정에서 잠재적 문제를 파악하는 데 도움이 되었으며, 이제는 전환에 관한 정보를 얻기 위해 이전 Python 버전의 보고에 의존할 필요가 없습니다. ([#10840](https://github.com/pypa/pip/issues/10840))

### 기능

- `PackageFinder`가 HTML 문서를 파싱할 때 `html5lib` 패키지 대신 표준 라이브러리의 [`html.parser.HTMLParser`](../python/library/html.parser.md#html.parser.HTMLParser "(in Python v3.15)") 클래스를 사용하도록 변경했습니다.

  당분간 사용 중단된 `html5lib` 코드는 남아 있으며 `--use-deprecated=html5lib` 명령줄 옵션으로 사용할 수 있습니다. 그러나 향후 pip 릴리스에서 제거될 것입니다. ([#10291](https://github.com/pypa/pip/issues/10291))
- pip의 기본 다운로드 진행률 표시줄을 표시하는 데 `rich`를 활용합니다. ([#10462](https://github.com/pypa/pip/issues/10462))
- 유효하지 않은 휠 파일을 만났을 때 그 파일이 어디에 있는지 더 많은 맥락을 제공하는 더 나은 오류 메시지를 표시합니다. ([#10535](https://github.com/pypa/pip/issues/10535))
- `pip install`의 `--require-virtualenv` 플래그를 문서화했습니다. ([#10588](https://github.com/pypa/pip/issues/10588))
- `pip install <tab>`이 경로를 자동 완성합니다. ([#10646](https://github.com/pypa/pip/issues/10646))
- Python 배포자가 `sysconfig._PIP_USE_SYSCONFIG`를 `True` 또는 `False`로 설정하여 `sysconfig` 설치 체계 백엔드의 사용 여부를 선택할 수 있게 했습니다. ([#10647](https://github.com/pypa/pip/issues/10647))
- cryptography 패키지를 설치할 수 없는 시스템에서 이 패키지가 필요한 테스트를 선택 해제할 수 있게 했습니다. ([#10686](https://github.com/pypa/pip/issues/10686))
- 오류 메시지를 일관된 형식으로 표시하기 위해 Rich를 사용하기 시작했습니다. ([#10703](https://github.com/pypa/pip/issues/10703))
- 하위 프로세스에서 발생한 오류의 표시를 개선했습니다. ([#10705](https://github.com/pypa/pip/issues/10705))
- pip의 상세 출력 구성을 VCS 도구에 전달하여 도구의 출력을 그에 맞게 제어합니다. ([#8819](https://github.com/pypa/pip/issues/8819))

### 버그 수정

- 간선이 매우 많은 복잡한 의존성 그래프를 이루는 요구 사항을 설치할 때 성능이 향상되도록 설치 순서 계산을 최적화했습니다. ([#10557](https://github.com/pypa/pip/issues/10557))
- 사용자가 어떤 패키지의 업그레이드를 요청했을 때, 사용자가 요청한 다른 패키지가 의존하는 같은 패키지의 extras 포함 변형도 동일한 패키지를 요청한다는 것을 올바르게 식별하고 그에 맞게 업그레이드합니다. ([#10613](https://github.com/pypa/pip/issues/10613))
- `==` 또는 `===` 연산자로 명시적으로 고정하지 않는 한 pip이 철회된(yanked) 릴리스를 설치하지 못하게 했습니다. ([#10617](https://github.com/pypa/pip/issues/10617))
- 빌드 실패 시 백트래킹하는 대신 실패를 사용자에게 알리고 즉시 중단합니다. 이 동작은 빌드 의존성 누락이나 플랫폼 비호환성 때문에 패키지를 빌드할 수 없을 때 더 즉각적인 피드백을 제공합니다. ([#10655](https://github.com/pypa/pip/issues/10655))
- Slackware에서 배포한 Python 3.9의 잘못된 패치로 인해 발생하던 `Value for <location> does not match` 경고를 표시하지 않습니다. ([#10668](https://github.com/pypa/pip/issues/10668))
- pip이 extras가 있는 의존성과 없는 의존성을 같은 것으로 간주하지 않던 문제를 수정했습니다. ([#9644](https://github.com/pypa/pip/issues/9644))

### 내장 라이브러리

- CacheControl을 0.12.10으로 업그레이드했습니다.
- certifi를 2021.10.8로 업그레이드했습니다.
- distlib을 0.3.4로 업그레이드했습니다.
- idna를 3.3으로 업그레이드했습니다.
- msgpack을 1.0.3으로 업그레이드했습니다.
- packaging을 21.3으로 업그레이드했습니다.
- platformdirs를 2.4.1로 업그레이드했습니다.
- pygments 2.11.2를 내장 의존성으로 추가했습니다.
- 배포판 크기를 줄이기 위해 내장 pygments에서 사용하지 않는 부분을 잘라 냈습니다.
- pyparsing을 3.0.7로 업그레이드했습니다.
- Requests를 2.27.1로 업그레이드했습니다.
- resolvelib을 0.8.1로 업그레이드했습니다.
- rich 11.0.0을 내장 의존성으로 추가했습니다.
- 배포판 크기를 줄이기 위해 내장 rich에서 사용하지 않는 부분을 잘라 냈습니다.
- typing_extensions 4.0.1을 내장 의존성으로 추가했습니다.
- urllib3을 1.26.8로 업그레이드했습니다.

## 21.3.1 (2021-10-22)

### 버그 수정

- `pyproject.toml`도 `setup.py`도 없는 프로젝트의 설치나 빌드를 항상 거부합니다. ([#10531](https://github.com/pypa/pip/issues/10531))
- Linux도 MacOS도 아닌 Unix 계열 시스템에서 `os.getuid`가 존재하면 이를 확인하도록 root 실행 감지를 조정했습니다. ([#10565](https://github.com/pypa/pip/issues/10565))
- `pyproject.toml`이 있는 프로젝트를 편집 가능 모드로 설치하고 빌드 백엔드가 [**PEP 660**](https://peps.python.org/pep-0660/)을 지원하지 않는 경우, `setup.py egg_info` 대신 `prepare_metadata_for_build_wheel`을 사용하여 메타데이터를 준비합니다. 또한 `setup.cfg`만 있고 `setup.py`도 `pyproject.toml`도 없는 프로젝트의 설치를 거부합니다. 이로써 21.3 이전의 동작이 복원됩니다. ([#10573](https://github.com/pypa/pip/issues/10573))
- MacOS에서 구성 파일을 불러오는 위치의 호환성을 복원했습니다(`Preferences/pip` 대신 다시 `Library/Application Support/pip`). ([#10585](https://github.com/pypa/pip/issues/10585))

### 내장 라이브러리

- pep517을 0.12.0으로 업그레이드했습니다.

## 21.3 (2021-10-11)

### 사용 중단과 제거

- 로컬 디렉터리에서 설치할 때 소스 트리를 복사하는 것에 관한 사용 중단 경고를 개선했습니다. ([#10128](https://github.com/pypa/pip/issues/10128))
- Python 소스 트리에서 pip을 호출하면 위치 불일치 경고를 억제하여, CPython의 `make install`에서 `ensurepip`이 경고를 내보내지 않게 했습니다. ([#10270](https://github.com/pypa/pip/issues/10270))
- Python 3.10 이상에서 설치 체계 백엔드가 `sysconfig`를 사용하도록 변경되었습니다. 이는 Python 3.10에서의 `distutils` 사용 중단과 3.12에서 예정된 제거에 대비하기 위한 것입니다. 호환성을 고려하여 Python 3.9 이하에서 실행되는 pip은 계속 `distutils`를 사용합니다. ([#10358](https://github.com/pypa/pip/issues/10358))
- `--build-dir` 옵션과 별칭을 마지막으로 한 번 더 제거했습니다. ([#10485](https://github.com/pypa/pip/issues/10485))
- 트리 내 빌드가 이제 기본값입니다. `--use-feature=in-tree-build`는 이제 무시됩니다. 전환을 쉽게 하기 위해 `--use-deprecated=out-of-tree-build`를 일시적으로 사용할 수 있습니다. ([#10495](https://github.com/pypa/pip/issues/10495))
- 소스 배포판 재설치 동작의 사용 중단을 철회했습니다. ([#8711](https://github.com/pypa/pip/issues/8711))

### 기능

- 내장 appdirs를 platformdirs로 대체했습니다. ([#10202](https://github.com/pypa/pip/issues/10202))
- `pip freeze`와 `pip list`에서 편집 가능한 설치를 감지하기 위해 [PEP 610](https://www.python.org/dev/peps/pep-0610/)을 지원합니다. `pip list`의 열 형식 출력에 새로운 `Editable project location` 열이 추가되고, JSON 출력에 새로운 `editable_project_location` 필드가 추가되었습니다. ([#10249](https://github.com/pypa/pip/issues/10249))
- `pip freeze`가 편집 가능한 요구 사항을 분석하다가 VCS 오류를 만나면 이제 항상 편집 가능한 프로젝트 위치를 보고하는 방식으로 대체합니다. 이전에는 요구 사항을 편집 가능하지 않은 것으로 보고하는 경우가 있었습니다. ([#10410](https://github.com/pypa/pip/issues/10410))
- `pip show`가 이제 `Requires`와 `Required-By`를 알파벳순으로 정렬합니다. ([#10422](https://github.com/pypa/pip/issues/10422))
- `pip cache purge/remove`에서 제거할 파일이 없을 때 오류를 발생시키지 않습니다. 대신 경고를 기록하고 계속 진행합니다(파일 0개를 제거했다고 기록합니다). ([#10459](https://github.com/pypa/pip/issues/10459))
- 의존성 해결 중 백트래킹할 때 가장 최근의 충돌과 관련된 의존성을 우선합니다. 이를 통해 필요한 백트래킹의 양을 크게 줄일 수 있습니다. ([#10479](https://github.com/pypa/pip/issues/10479))
- 요구 사항 문자열을 다시 파싱하는 횟수를 줄여 성능을 개선하도록 요구 사항 객체를 캐시합니다. ([#10550](https://github.com/pypa/pip/issues/10550))
- `pyproject.toml`이 있고 [**PEP 660**](https://peps.python.org/pep-0660/)을 지원하는 빌드 백엔드를 사용하는 프로젝트의 편집 가능한 설치를 지원합니다. ([#8212](https://github.com/pypa/pip/issues/8212))
- Git URL에 리비전이 지정된 경우 git의 부분 복제 기능을 사용하여 소스를 가져오는 속도를 높입니다. ([#9086](https://github.com/pypa/pip/issues/9086))
- 오류를 기록하지 않고 최상위 수준으로 전파하는 모드를 활성화하는 `--debug` 플래그를 추가했습니다. 주로 pip의 비정상 종료를 디버깅하는 데 도움을 주기 위한 것입니다. ([#9349](https://github.com/pypa/pip/issues/9349))
- 사용자가 (--trusted-host 옵션을 통해) 호스트를 신뢰할 수 있다고 명시적으로 지정하면 HTTPS 응답뿐 아니라 해당 호스트의 HTTP 응답도 캐시합니다. ([#9498](https://github.com/pypa/pip/issues/9498))

### 버그 수정

- `file:` URL을 찾을 수 없을 때 더 나은 오류 메시지를 표시합니다. ([#10263](https://github.com/pypa/pip/issues/10263))
- 인덱스 URL에 사용자 이름이 포함되어 있지만 비밀번호는 keyring 같은 외부 소스에서 오는 경우를 허용하도록 인증 자격 증명 캐시를 수정했습니다. ([#10269](https://github.com/pypa/pip/issues/10269))
- HTML `data-requires-python`과 `data-yanked` 속성의 이스케이프가 두 번 해제되던 문제를 수정했습니다. ([#10378](https://github.com/pypa/pip/issues/10378))
- 새 해석기: 의존성 해결 중 패키지의 깊이 순서를 수정했습니다. 예를 들어 2단계 깊이의 의존성은 3단계 깊이의 의존성보다 앞에 정렬됩니다. ([#10482](https://github.com/pypa/pip/issues/10482))
- pip 출력에서 메타데이터 준비 메시지를 올바르게 들여씁니다. ([#10524](https://github.com/pypa/pip/issues/10524))

### 내장 라이브러리

- 내장 의존성에서 appdirs를 제거했습니다.
- distlib을 0.3.3으로 업그레이드했습니다.
- distro를 1.6.0으로 업그레이드했습니다.
- appdirs 대신 platformdirs를 사용하도록 pkg_resources를 패치했습니다.
- platformdirs를 내장 의존성으로 추가했습니다.
- progress를 1.6으로 업그레이드했습니다.
- resolvelib을 0.8.0으로 업그레이드했습니다.
- urllib3을 1.26.7로 업그레이드했습니다.

### 문서 개선

- setuptools가 문서를 옮김에 따라 setuptools 링크를 업데이트했습니다. Simple Repository 링크는 이제 패키징 명세의 정식 위치인 PyPUG를 가리키며, setuptools의 `easy_install`은 사용 중단되었습니다. ([#10430](https://github.com/pypa/pip/issues/10430))
- pip이 빌드 시스템과 상호 작용하는 방식을 문서화하기 위해 “빌드 시스템 인터페이스” 참조 절을 만들었습니다. ([#10497](https://github.com/pypa/pip/issues/10497))

## 21.2.4 (2021-08-12)

### 버그 수정

- 링크 비교 로직의 3.6.0 호환성을 수정했습니다. ([#10280](https://github.com/pypa/pip/issues/10280))

## 21.2.3 (2021-08-06)

### 버그 수정

- CPython 3.10의 알파 릴리스와 호환되도록 `sysconfig.get_preferred_scheme` 함수 검사를 수정했습니다. ([#10252](https://github.com/pypa/pip/issues/10252))

## 21.2.2 (2021-07-31)

### 버그 수정

- 새 해석기: 패키지가 제약에서 extras와 함께 지정되고 제약이 아닌 요구 사항에서도 extras와 함께 지정된 경우, 이제 해석기가 제약의 존재를 올바르게 식별하고 백트래킹을 피합니다. ([#10233](https://github.com/pypa/pip/issues/10233))

## 21.2.1 (2021-07-25)

### 프로세스

- 소스 배포판 재설치 기능의 제거가 21.3으로 연기되었습니다.

## 21.2 (2021-07-24)

### 프로세스

- `pip freeze`, `pip list`, `pip show`가 더 이상 배포판 이름의 밑줄(`_`)을 대시(`-`)로 정규화하지 않습니다. 밑줄을 대시로 바꾸는 정규화 동작은 비표준이며 setuptools에만 있는 것이므로, 이는 `importlib.metadata`로 이전하면서 생긴 부수 효과입니다. pip은 내부적으로 setuptools와 별개로 표준 PEP 503 정규화를 수행하므로 pip의 다른 부분(예: `pip freeze` 결과를 다시 `pip install`에 전달할 때)에는 영향을 주지 않을 것입니다.

### 사용 중단과 제거

- 업스트림에서 PEP 440을 따르지 않는 버전의 파싱 로직이 제거될 예정이므로, 이에 대비해 이제 Git 버전을 정규 표현식으로 파싱합니다. ([#10117](https://github.com/pypa/pip/issues/10117))
- `distutils`-`sysconfig` 전환에 대한 새로운 피드백을 받기 위해 “Value for … does not match” 위치 경고를 다시 활성화했습니다. ([#10151](https://github.com/pypa/pip/issues/10151))
- `pip freeze`에서 사용 중단된 `--find-links` 옵션을 제거했습니다. ([#9069](https://github.com/pypa/pip/issues/9069))

### 기능

- 새 해석기: 직접 URL 참조의 동등성을 확인할 때 URL 비교 로직을 완화했습니다. 이 로직에는 다음과 같은 주목할 만한 특징이 있습니다.

  - URL의 인증 부분은 명시적으로 무시됩니다.
  - `egg=`을 포함한 프래그먼트 부분의 대부분은 명시적으로 무시됩니다. `subdirectory=`와 해시 값(예: `sha256=`)만 유지됩니다.
  - 순서 차이를 허용하도록 URL의 쿼리 부분을 파싱합니다. ([#10002](https://github.com/pypa/pip/issues/10002))
- `pyproject.toml`에서 TOML v1.0.0 구문을 지원합니다. ([#10034](https://github.com/pypa/pip/issues/10034))
- Windows에서 긴 경로가 비활성화되어 발생하는 오류에 대한 경고 메시지를 추가했습니다. ([#10045](https://github.com/pypa/pip/issues/10045))
- 로그 파일의 인코딩을 기본 텍스트 인코딩에서 UTF-8로 변경했습니다. ([#10071](https://github.com/pypa/pip/issues/10071))
- Git 저장소에서 패키지를 설치할 때 해결된 커밋 SHA를 기록합니다. ([#10149](https://github.com/pypa/pip/issues/10149))
- `pip uninstall`에 유효하지 않은 요구 사항을 전달할 때의 경고를 추가했습니다. ([#4958](https://github.com/pypa/pip/issues/4958))
- 인덱스와 상호 작용하는 데 사용하는 새 하위 명령 `pip index`를 추가하고, 패키지의 사용 가능한 버전을 나열하는 `pip index version`을 구현했습니다. ([#7975](https://github.com/pypa/pip/issues/7975))
- dist-info/RECORD 파일이 없는 프로젝트를 제거하라는 요청을 받으면 pip은 더 이상 FileNotFoundError 트레이스백을 내지 않고, 대신 다음과 같은 더 나은 오류 메시지를 제공합니다:

  ```python
  ERROR: Cannot uninstall foobar 0.1, RECORD file not found. You might be able to recover from this via: 'pip install --force-reinstall --no-deps foobar==0.1'.
  ```

  dist-info/INSTALLER가 있고 유용한 정보가 담겨 있으면 그 정보가 대신 오류 메시지에 포함됩니다:

  ```python
  ERROR: Cannot uninstall foobar 0.1, RECORD file not found. Hint: The package was installed by rpm.
  ```

  ([#8954](https://github.com/pypa/pip/issues/8954))
- 상세 출력 수준을 하나 더 추가했습니다. `--verbose`(및 단축형 `-v`)의 출력이 이제 크게 줄었으며, 완전한 디버그 수준 출력이 필요한 사용자는 이를 두 번(`--verbose --verbose` 또는 `-vv`) 전달해야 합니다. ([#9450](https://github.com/pypa/pip/issues/9450))
- 새 해석기: 의존성 그래프를 좀 더 너비 우선 방식으로 순회하도록 의존성 해결 순서를 조정했습니다. ([#9455](https://github.com/pypa/pip/issues/9455))
- `pip uninstall` 프롬프트에서 “yes”를 기본 선택으로 만들었습니다. ([#9686](https://github.com/pypa/pip/issues/9686))
- 설치할 때 사용자가 `-r` 플래그를 빠뜨린 경우의 특별한 오류 메시지를 추가했습니다. ([#9915](https://github.com/pypa/pip/issues/9915))
- 새 해석기: 이제 배포판의 `Requires-Python` 메타데이터를 Python 의존성보다 먼저 확인합니다. 이에 따라 인터프리터 버전 충돌이 있을 때 해석기가 더 빨리 실패합니다. ([#9925](https://github.com/pypa/pip/issues/9925))
- `--prefix`가 주어지면 “not on PATH” 경고를 억제합니다. ([#9931](https://github.com/pypa/pip/issues/9931))
- 시스템에 `rustc`가 있으면 pip의 `User-Agent`에 `rustc` 버전을 포함합니다. ([#9987](https://github.com/pypa/pip/issues/9987))

### 버그 수정

- 내장 six를 1.16.0으로, urllib3을 1.26.5로 업데이트했습니다. ([#10043](https://github.com/pypa/pip/issues/10043))
- `pip freeze`에서 PEP 517 프로젝트가 경고 없이 감지되도록 올바르게 허용합니다. ([#10080](https://github.com/pypa/pip/issues/10080))
- Windows 드라이브 표기가 있는 경로로 만든 `file://` URL에서 앞쪽 슬래시를 제거합니다. 이로써 Windows에서 `file://` URL을 요구 사항, 제약 또는 인덱스 URL로 올바르게 사용할 수 없던 버그가 수정됩니다. ([#10115](https://github.com/pypa/pip/issues/10115))
- 새 해석기: RFC 8089를 준수하도록 URL 비교 로직이 이제 `file://localhost/`와 `file:///`을 동등한 것으로 취급합니다. ([#10162](https://github.com/pypa/pip/issues/10162))
- 같은 도메인의 URL에서 이전에 얻은 자격 증명보다 URL의 자격 증명을 우선하여, 같은 인덱스 서버에서 `--extra-index-url` 옵션마다 다른 자격 증명을 사용할 수 있습니다. ([#3931](https://github.com/pypa/pip/issues/3931))
- tar에서 경로가 utf-8로 인코딩된 파일을 추출하는 동작을 수정했습니다. ([#7667](https://github.com/pypa/pip/issues/7667))
- 인코딩 오류가 발생하면 distutils 구성 파싱을 건너뜁니다. ([#8931](https://github.com/pypa/pip/issues/8931))
- 새 해석기: 이름 없는 요구 사항이 사용자가 지정한 것인지 (프로젝트 이름을 알기 위해 메타데이터를 빌드하여) 감지하므로 해석기에서 올바르게 정렬될 수 있습니다. ([#9204](https://github.com/pypa/pip/issues/9204))
- [pip freeze](cli/pip_freeze.md#pip-freeze)가 [git에서 설치한](topics/vcs-support.md#vcs-support) 패키지를 더 이상 지원되지 않는 예전 `git+git@` 형식이 아니라 올바른 `git+protocol://git.example.com/MyProject#egg=MyProject` 형식으로 출력하도록 수정했습니다. ([#9822](https://github.com/pypa/pip/issues/9822))
- Apple의 Command Line Tools가 배포하는 Python 프레임워크 빌드에서 설치 체계 선택에 관한 경고를 수정했습니다. ([#9844](https://github.com/pypa/pip/issues/9844))
- PyPy가 의도적으로 하위 호환성을 깨는 부분에서 나오는 위치 불일치 경고를 없애기 위해 인터프리터 감지를 완화했습니다. ([#9845](https://github.com/pypa/pip/issues/9845))

### 내장 라이브러리

- certifi를 2021.05.30으로 업그레이드했습니다.
- idna를 3.2로 업그레이드했습니다.
- packaging을 21.0으로 업그레이드했습니다.
- requests를 2.26.0으로 업그레이드했습니다.
- resolvelib을 0.7.1로 업그레이드했습니다.
- urllib3을 1.26.6으로 업그레이드했습니다.

## 21.1.3 (2021-06-26)

### 버그 수정

- 이전 버전의 Tornado가 pip을 망가뜨리지 않도록 내장 `tenacity`에서 사용하지 않는 선택적 `tornado` 가져오기를 제거했습니다. ([#10020](https://github.com/pypa/pip/issues/10020))
- pyproject.toml에 setuptools에 대한 명시적 의존성을 선언하도록 요구하여, `setup.cfg`만 있는 프로젝트는 PEP 517을 통해 빌드하도록 했습니다. ([#10031](https://github.com/pypa/pip/issues/10031))

## 21.1.2 (2021-05-23)

### 버그 수정

- 새 해석기: 이미 설치된 패키지의 버전이 호환되지 않는 것으로 알려진 경우 이를 올바르게 제외하여, 명확한 오류 메시지와 함께 의존성 해결 과정을 중지합니다. ([#9841](https://github.com/pypa/pip/issues/9841))
- ZIP이 타임스탬프가 1980년보다 이른 파일을 보관할 수 있게 했습니다. ([#9910](https://github.com/pypa/pip/issues/9910))
- 프로젝트 루트에 `pyproject.toml`, `setup.py`, `setup.cfg` 중 어느 것도 없을 때 더 명확한 오류 메시지를 내보냅니다. ([#9944](https://github.com/pypa/pip/issues/9944))
- PEP 517 빌드에서 기존의 독립 실행형 pip 인스턴스를 감지하는 동작을 수정했습니다. ([#9953](https://github.com/pypa/pip/issues/9953))

## 21.1.1 (2021-04-30)

### 사용 중단과 제거

- 일반 사용자에게 보이지 않도록 새로운 “Value for … does not match” 위치 경고의 수준을 일시적으로 *DEBUG*로 설정했습니다. 이는 pip 유지 관리자가 `distutils`-`sysconfig` 전환에 대해 처음 들어온 위치 불일치 이슈를 소화하는 동안, pip 21.1을 CPython에 포함할 수 있도록 준비하기 위한 것입니다. ([#9912](https://github.com/pypa/pip/issues/9912))

### 버그 수정

- 이 변경은 3.6.2에 추가된 Typing 기능과 관련하여 Python <=3.6.1에서 발생하던 버그를 수정합니다. ([#9831](https://github.com/pypa/pip/issues/9831))
- 가상 환경 밖에서 프로젝트 이름을 알 수 없을 때 distutils와 sysconfig 사이의 호환성을 수정했습니다. ([#9838](https://github.com/pypa/pip/issues/9838))
- PEP 517 빌드 요구 사항 자체를 격리된 환경에서 빌드해야 할 때의 Python 3.6 호환성을 수정했습니다. ([#9878](https://github.com/pypa/pip/issues/9878))

## 21.1 (2021-04-24)

### 프로세스

- 설치 체계를 `distutils`에서 `sysconfig`로 이전하기 시작했습니다. 두 구현의 차이를 감지하여 사용자의 보고를 장려하는 경고를 구현했으므로, 문제가 발생하기 전에 이를 방지할 수 있습니다.

### 기능

- 새 해석기가 URL 제약을 처리하는 기능을 추가했습니다. ([#8253](https://github.com/pypa/pip/issues/8253))
- 설치할 때 로컬 프로젝트를 제자리에서 빌드하는 `--use-feature=in-tree-build` 기능을 추가했습니다. 이는 pip 21.3에서 기본 동작이 될 예정입니다. 자세한 내용은 [로컬 패키지에서 설치하기](https://pip.pypa.io/en/stable/user_guide/#installing-from-local-packages)를 참고하세요. ([#9091](https://github.com/pypa/pip/issues/9091))
- 해결 실패 시 표시되던 “(from versions: …)” 메시지를 되살렸습니다. ([#9139](https://github.com/pypa/pip/issues/9139))
- setup.cfg 파일만 있는 프로젝트의 편집 가능한 설치 지원을 추가했습니다. ([#9547](https://github.com/pypa/pip/issues/9547))
- `pip install` 중 인덱스에서 가장 적합한 파일을 고를 때의 성능을 개선했습니다. ([#9748](https://github.com/pypa/pip/issues/9748))
- `--build-option`이 있는 상태에서 PEP 517 빌드를 수행할 때 오류로 중단하는 대신 경고합니다. `--global-option`이 있는 상태에서 PEP 517 빌드를 수행할 때 경고합니다. ([#9774](https://github.com/pypa/pip/issues/9774))

### 버그 수정

- `--target`이 `--editable` 설치와 함께 동작하도록 수정했습니다. ([#4390](https://github.com/pypa/pip/issues/4390))
- 가상 환경 밖에서 pip을 root로 사용하지 않도록 권고하는 경고를 추가했습니다. ([#6409](https://github.com/pypa/pip/issues/6409))
- 어간이 유효한 Python 배포판 이름이 아닌 `.dist-info` 디렉터리를 무시하여 `pip freeze` 등에 나타나지 않게 했습니다. ([#7269](https://github.com/pypa/pip/issues/7269))
- 실제로 401 오류를 일으키는 URL에 대해서만 keyring을 조회합니다. 이로써 (비밀번호로 보호되지 않는 기본 인덱스 URL을 사용할 때조차) pip install을 호출할 때마다 불필요하게 keyring 잠금 해제 프롬프트가 나타나는 것을 방지합니다. ([#8090](https://github.com/pypa/pip/issues/8090))
- 빌드 시점의 의존성을 채우는 동안 pip과 나란히 이미 설치된 패키지가 격리된 빌드 환경에 주입되지 않게 했습니다. ([#8214](https://github.com/pypa/pip/issues/8214))
- 이해하기 쉬운 오류 메시지를 표시하고 해결책을 제시하도록 `pip freeze`의 권한 거부 오류를 수정했습니다. ([#8418](https://github.com/pypa/pip/issues/8418))
- `--user`로 설치한 경우 (setuptools의 `scripts` 인수에서 온) 스크립트 파일을 올바르게 제거합니다. ([#8733](https://github.com/pypa/pip/issues/8733))
- 새 해석기: 요구 사항이 직접 URL(`req @ URL`)과 extras가 있는 버전 지정자(`req[extra]`) 양쪽으로 요청된 경우, 이제 해석기가 그 URL을 사용하여 extras가 있는 요구 사항을 올바르게 해결할 수 있습니다. ([#8785](https://github.com/pypa/pip/issues/8785))
- 새 해석기: 디버깅하기 쉽도록 사용자가 제공한 제약 파일의 관련 항목을 오류 메시지에 표시합니다. ([#9300](https://github.com/pypa/pip/issues/9300))
- 벤더링을 엉성하게 해제한 다운스트림 배포판에 대해 버전 확인이 더 견고하게 동작하도록 버전 파싱을 피합니다. ([#9348](https://github.com/pypa/pip/issues/9348))
- 가상 환경에서 pip이 권한 오류로 실패할 때 더 이상 `--user`를 잘못 제안하지 않습니다. ([#9409](https://github.com/pypa/pip/issues/9409))
- `Requires-Python` 충돌에 대한 잘못된 보고를 수정했습니다. ([#9541](https://github.com/pypa/pip/issues/9541))
- 휠 호환성 태그의 우선순위를 빌드 태그보다 더 중요하게 취급합니다. ([#9565](https://github.com/pypa/pip/issues/9565))
- 경고를 오류로 변환한 상태에서도 pip이 동작하도록 수정했습니다. ([#9779](https://github.com/pypa/pip/issues/9779))
- **보안**: git 참조에서 유니코드 구분자를 기준으로 분할하지 않도록 했습니다. 이는 저장소의 다른 리비전을 설치하는 데 악의적으로 사용될 수 있었습니다. ([#9827](https://github.com/pypa/pip/issues/9827))

### 내장 라이브러리

- CVE-2021-28363을 수정하기 위해 urllib3을 1.26.4로 업데이트했습니다.
- contextlib2를 제거했습니다.
- idna를 3.1로 업그레이드했습니다.
- pep517을 0.10.0으로 업그레이드했습니다.
- 내장 resolvelib을 0.7.0으로 업그레이드했습니다.
- tenacity를 7.0.0으로 업그레이드했습니다.

### 문서 개선

- 업스트림과 일치하도록 “setuptools extras” 링크를 업데이트했습니다. ([#4822829F-6A45-4202-87BA-A80482DF6D4E](https://github.com/pypa/pip/issues/4822829F-6A45-4202-87BA-A80482DF6D4E))
- SSL 인증서 검증 문서와 `--cert` 도움말 텍스트를 개선했습니다. ([#6720](https://github.com/pypa/pip/issues/6720))
- `pip freeze` 권한 거부 문제의 해결책을 제안하는 절을 문서에 추가했습니다. ([#8418](https://github.com/pypa/pip/issues/8418))
- `--extra-index-url`과 의존성 혼동(dependency confusion)에 관한 경고를 추가했습니다. ([#9647](https://github.com/pypa/pip/issues/9647))
- `--upgrade-strategy`와 직접 요구 사항을 명시적으로 설명하고 간단한 예시를 추가했습니다. ([#9692](https://github.com/pypa/pip/issues/9692))

## 21.0.1 (2021-01-30)

### 버그 수정

- commands: debug: 버전을 비교할 때 packaging.version.parse를 사용합니다. ([#9461](https://github.com/pypa/pip/issues/9461))
- 새 해석기: 같은 버전이 이미 로컬에 설치되어 있을 때 불필요한 네트워크 접근을 피하도록, 가능한 마지막 순간에만 배포판을 다운로드하고 준비합니다. ([#9516](https://github.com/pypa/pip/issues/9516))

### 내장 라이브러리

- packaging을 20.9로 업그레이드했습니다.

## 21.0 (2021-01-23)

### 사용 중단과 제거

- Python 2 지원을 중단했습니다. ([#6148](https://github.com/pypa/pip/issues/6148))
- 20.0보다 오래된 pip 버전으로 만든 레거시 휠 캐시 항목의 지원을 제거했습니다. ([#7502](https://github.com/pypa/pip/issues/7502))
- VCS 의사 URL 형식의 편집 가능한 요구 사항 지원을 제거했습니다. 버전 20.0부터 사용 중단 경고를 내보내고 있었습니다. ([#7554](https://github.com/pypa/pip/issues/7554))
- Python 2 지원 종료에 따라 코드베이스를 현대화했습니다. ([#8802](https://github.com/pypa/pip/issues/8802))
- Python 3.5 지원을 중단했습니다. ([#9189](https://github.com/pypa/pip/issues/9189))
- 편집 가능한 VCS 요구 사항에만 사용되었고 정확성 문제가 있던 VCS 내보내기 기능을 제거했습니다. ([#9338](https://github.com/pypa/pip/issues/9338))

### 기능

- pip download에 `--ignore-requires-python` 지원을 추가했습니다. ([#1884](https://github.com/pypa/pip/issues/1884))
- 새 해석기: 휠에 일관되지 않은 메타데이터가 있을 때 표시되는 오류 메시지에 파일 이름의 값과 내부 메타데이터의 값을 모두 포함하여 더 도움이 되도록 했습니다. ([#9186](https://github.com/pypa/pip/issues/9186))

### 버그 수정

- `pip wheel`이 편집 가능한 요구 사항에 대해 VCS 복제 대신 VCS 내보내기를 수행하던 회귀를 수정했습니다. 이 회귀 때문에 올바르게 빌드하려면 VCS 정보가 필요한 VCS 요구 사항이 동작하지 않았습니다. ([#9273](https://github.com/pypa/pip/issues/9273))
- 올바르게 빌드하려면 VCS 정보가 필요한 편집 가능한 VCS 요구 사항의 `pip download`를 수정했습니다. ([#9337](https://github.com/pypa/pip/issues/9337))

### 내장 라이브러리

- msgpack을 1.0.2로 업그레이드했습니다.
- requests를 2.25.1로 업그레이드했습니다.

### 문서 개선

- 문서의 뉴스 페이지에 아직 릴리스되지 않은 pip 버전의 변경 사항을 렌더링합니다. ([#9172](https://github.com/pypa/pip/issues/9172))
- 문서 피드백 배너의 깨진 이메일 링크를 수정했습니다. ([#9343](https://github.com/pypa/pip/issues/9343))

## 20.3.4 (2021-01-23)

### 기능

- `pip wheel`이 이제 빌드한 휠에 유효한 메타데이터가 있고 이후의 `pip install`로 설치할 수 있는지 검증합니다. `--no-verify`로 비활성화할 수 있습니다. ([#9206](https://github.com/pypa/pip/issues/9206))
- pip search에서 XMLRPC 오류의 표시를 개선했습니다. ([#9315](https://github.com/pypa/pip/issues/9315))

### 버그 수정

- VCS가 stderr에 많은 양의 데이터를 출력할 때 VCS 하위 프로세스 호출이 멈추던 문제를 수정했습니다. pip 20.2에서 실수로 제거된 VCS 오류 로깅을 복원했습니다. ([#8876](https://github.com/pypa/pip/issues/8876))
- 기존 비호환성을 백트래킹된 상태에 적용할 수 없을 때 발생하던 오류를 수정했습니다. ([#9180](https://github.com/pypa/pip/issues/9180))
- 새 해석기: 결함이 있는 배포판을 만나면 바로 종료하는 대신 버립니다. 이 구현은 20.2.2에서 가져온 것으로, 필요하지 않은 후보를 다운로드하지 않도록 해석기가 항상 인덱스의 후보를 지연 방식으로 순회하게 하는 수정이 포함되어 있습니다. ([#9203](https://github.com/pypa/pip/issues/9203))
- 새 해석기: 소스 배포판이 메타데이터 생성에 실패하면 바로 종료하는 대신 버립니다. 이 구현은 20.2.2에서 가져온 것으로, 필요하지 않은 후보를 다운로드하지 않도록 해석기가 항상 인덱스의 후보를 지연 방식으로 순회하게 하는 수정이 포함되어 있습니다. ([#9246](https://github.com/pypa/pip/issues/9246))

### 내장 라이브러리

- resolvelib을 0.5.4로 업그레이드했습니다.

## 20.3.3 (2020-12-15)

### 버그 수정

- “Skip candidate not providing valid metadata”를 되돌렸습니다. 이 변경 때문에 pip이 패키지 인덱스에서 지나치게 적극적으로 다운로드했기 때문입니다. ([#9264](https://github.com/pypa/pip/issues/9264))

## 20.3.2 (2020-12-15)

### 기능

- 새 해석기: 해석기 성능을 개선하기 위해 직접 요구 사항과 고정된(`==` 또는 `===`) 요구 사항을 먼저 해결합니다. ([#9185](https://github.com/pypa/pip/issues/9185))
- 특정 패키지의 해결을 지연시키는 메커니즘을 추가하고 이를 setuptools에 사용합니다. ([#9249](https://github.com/pypa/pip/issues/9249))

### 버그 수정

- 새 해석기: 의존성 해결 중 “Requirement already satisfied” 로그가 패키지마다 한 번만 출력되지 않습니다. ([#9117](https://github.com/pypa/pip/issues/9117))
- `--help`에서 URL의 인증 정보를 가리는 로직에 단일 문자열 대신 문자열 목록이 주어질 때 발생하던 비정상 종료를 수정했습니다. ([#9191](https://github.com/pypa/pip/issues/9191))
- 새 해석기: PEP 592를 올바르게 구현했습니다. 버전 범위를 철회된(yanked) 후보로만 충족할 수 있는 경우가 아니면 인덱스에서 철회된 버전을 반환하지 않습니다. ([#9203](https://github.com/pypa/pip/issues/9203))
- 새 해석기: 제약이 extras가 있는 패키지 변형에도 적용되도록 하여, 해석기가 이에 대한 백트래킹을 올바르게 피합니다. ([#9232](https://github.com/pypa/pip/issues/9232))
- 새 해석기: 후보가 소스에서 메타데이터를 제공하지 못하거나 제공된 메타데이터가 일관되지 않으면 바로 종료하는 대신 버립니다. ([#9246](https://github.com/pypa/pip/issues/9246))

### 내장 라이브러리

- vendoring을 20.8로 업데이트했습니다.

### 문서 개선

- Python 2 환경에서는 pip이 여전히 기본적으로 레거시 해석기를 사용한다는 점을 반영하도록 문서를 업데이트했습니다. ([#9269](https://github.com/pypa/pip/issues/9269))

## 20.3.1 (2020-12-03)

### 사용 중단과 제거

- 아직 --build-dir 옵션을 사용하는 도구의 전환을 완화하기 위해 이 옵션을 아무 동작도 하지 않는 형태로 복원했습니다. ([#9193](https://github.com/pypa/pip/issues/9193))

## 20.3 (2020-11-30)

### 사용 중단과 제거

- 사용 중단된 --unstable-feature 플래그를 제거했습니다. ([#9133](https://github.com/pypa/pip/issues/9133))

### 기능

- [**PEP 600**](https://peps.python.org/pep-0600/): 이식 가능한 Linux 빌드 배포판을 위한 향후 ‘manylinux’ 플랫폼 태그 지원을 추가했습니다. ([#9077](https://github.com/pypa/pip/issues/9077))
- 새 해석기가 이제 결정적인 순서로 패키지를 해결합니다. ([#9100](https://github.com/pypa/pip/issues/9100))
- MacOS Big Sur 호환성 태그 지원을 추가했습니다. ([#9138](https://github.com/pypa/pip/issues/9138))

### 버그 수정

- 새 해석기: 무한 루프에 빠지지 않도록 백트래킹과 상태 관리를 재작업했습니다. ([#9011](https://github.com/pypa/pip/issues/9011))
- 새 해석기: 휠이 파일 이름과 메타데이터에서 서로 다른 버전 정규화 로직을 사용한 예외 상황을 피하기 위해 `packaging.version`으로 버전 동등성을 확인합니다. ([#9083](https://github.com/pypa/pip/issues/9083))
- 새 해석기: 복잡함을 줄이기 위해 충돌 오류 메시지에 각 요구 사항을 한 번만 표시합니다. ([#9101](https://github.com/pypa/pip/issues/9101))
- `pip wheel`이 휠 디렉터리에 편집 가능한 요구 사항의 zip 파일을 생성하던 회귀를 수정했습니다. ([#9122](https://github.com/pypa/pip/issues/9122))
- VCS 하위 프로세스에서 발생하던 ResourceWarning을 수정했습니다. ([#9156](https://github.com/pypa/pip/issues/9156))
- 도움말 메시지의 URL에서 인증 정보를 가립니다. ([#9160](https://github.com/pypa/pip/issues/9160))
- 새 해석기: 이미 설치된 배포판이 편집 가능한지 여부와 관계없이 편집 가능한 설치를 수행합니다. ([#9169](https://github.com/pypa/pip/issues/9169))

### 내장 라이브러리

- certifi를 2020.11.8로 업그레이드했습니다.
- colorama를 0.4.4로 업그레이드했습니다.
- packaging을 20.7로 업그레이드했습니다.
- pep517을 0.9.1로 업그레이드했습니다.
- requests를 2.25.0으로 업그레이드했습니다.
- resolvelib을 0.5.3으로 업그레이드했습니다.
- toml을 0.10.2로 업그레이드했습니다.
- urllib3을 1.26.2로 업그레이드했습니다.

### 문서 개선

- 의존성 해결 중의 백트래킹을 다루는 절을 사용자 가이드에 추가했습니다. ([#9039](https://github.com/pypa/pip/issues/9039))
- 더 쉽게 따라 할 수 있도록 설치 안내의 순서를 바꾸고 내용을 다듬었습니다. ([#9131](https://github.com/pypa/pip/issues/9131))

## 20.3b1 (2020-10-31)

### 사용 중단과 제거

- `pip freeze`는 향후 버전에서 `pip freeze` 출력에서 `pip`, `setuptools`, `distribute`, `wheel` 패키지를 걸러 내지 않게 됩니다. 이전 동작을 유지하려면 새로운 `--exclude` 옵션을 사용해야 합니다. ([#4256](https://github.com/pypa/pip/issues/4256))
- Python 3.5 지원을 사용 중단했습니다. ([#8181](https://github.com/pypa/pip/issues/8181))
- 특정 제거 작업은 신속하게 진행할 수 있다는 점을 문서화했습니다. ([#8417](https://github.com/pypa/pip/issues/8417))
- Python 버전은 일반적으로 PyPI 사용량이 5% 아래로 떨어질 때까지 지원된다는 점을 문서화했습니다. ([#8927](https://github.com/pypa/pip/issues/8927))
- `pip freeze`의 `--find-links` 옵션을 사용 중단했습니다. ([#9069](https://github.com/pypa/pip/issues/9069))

### 기능

- 출력에서 패키지를 명시적으로 제외하는 `--exclude` 옵션을 `pip freeze`와 `pip list` 명령에 추가했습니다. ([#4256](https://github.com/pypa/pip/issues/4256))
- --abi와 --platform에 여러 값을 허용합니다. ([#6121](https://github.com/pypa/pip/issues/6121))
- `pip cache`의 하위 명령 `list`에 `--format` 옵션을 추가했습니다. `abspath`를 선택하면 휠 파일의 전체 경로를 출력합니다. ([#8355](https://github.com/pypa/pip/issues/8355))
- 환경에 메타데이터가 손상된 패키지가 있을 때의 오류 메시지를 더 친절하게 개선했습니다. ([#8676](https://github.com/pypa/pip/issues/8676))
- `setup.py install` 사용 중단 경고를 덜 번잡하게 만들었습니다. 둘 다 실패하는 상황은 대부분 이 사용 중단과 무관하므로, `setup.py install`이 성공하고 `setup.py bdist_wheel`이 실패한 경우에만 경고합니다. ([#8752](https://github.com/pypa/pip/issues/8752))
- `pip wheel`과 `pip download`에서 `fast-deps` 기능을 사용할 때, 가능하면 메타데이터를 가져오지 않도록 다운로드 디렉터리에 기존 휠이 있는지 확인합니다. ([#8804](https://github.com/pypa/pip/issues/8804))
- git clone 이후 로컬에 없는 커밋을 가리키는 git URL을 설치할 때 원격에서 해당 커밋을 가져오려고 시도합니다. ([#8815](https://github.com/pypa/pip/issues/8815))
- `pip cache info`와 `pip cache purge` 명령에 http 하위 디렉터리를 포함합니다. ([#8892](https://github.com/pypa/pip/issues/8892))
- pip 명령 세션 동안 안정적으로 유지되도록 인덱스 페이지의 패키지 목록을 캐시합니다. 이는 명령 세션 중 인덱스 페이지에 여러 번 접근할 때의 성능도 개선합니다. ([#8905](https://github.com/pypa/pip/issues/8905))
- 새 해석기: 사용자가 제공한 요구 사항이 충돌할 때의 사용자 경험을 개선하도록 해결 로직을 조정했습니다. ([#8924](https://github.com/pypa/pip/issues/8924))
- Python 3.9를 지원합니다. ([#8971](https://github.com/pypa/pip/issues/8971))
- 특정 패키지에서 백트래킹이 여러 라운드 걸릴 때 정보 메시지를 기록합니다. ([#8975](https://github.com/pypa/pip/issues/8975))
- 기본적으로 새 의존성 해석기로 전환했습니다. ([#9019](https://github.com/pypa/pip/issues/9019))
- 사용 중단에 따라 `--build-dir` 옵션을 제거했습니다. ([#9049](https://github.com/pypa/pip/issues/9049))

### 버그 수정

- keyring 인증이 예상대로 동작하도록 요구 사항 파일의 `--extra-index-url`을 세션 인증에 올바르게 전파합니다. ([#8103](https://github.com/pypa/pip/issues/8103))
- 구성 파일과 환경 변수를 통해 상세 출력 수준과 조용한 출력 수준을 지정할 수 있게 했습니다. 이전에는 CLI에서는 수준을 지정할 수 있었지만, 구성 파일과 환경 변수에서 읽을 때는 이 옵션들이 불리언 값으로 취급되었습니다. ([#8578](https://github.com/pypa/pip/issues/8578))
- POSIX 환경에서 파일 시스템 인코딩을 올바르게 구성하지 않은 경우의 회귀를 피하기 위해 Python 2에서만 Windows 경로를 유니코드로 변환합니다. ([#8658](https://github.com/pypa/pip/issues/8658))
- 새 해석기를 사용할 때 레거시 해석기와 동작이 같아지도록 `pip download`를 종료하기 전에 다운로드한 배포판을 나열합니다. ([#8696](https://github.com/pypa/pip/issues/8696))
- 새 해석기: 제약 파일의 해시 선언을 가져와 사용 가능한 배포판을 걸러 내는 데 사용합니다. ([#8792](https://github.com/pypa/pip/issues/8792))
- `pip download`나 `pip wheel`에 새 해석기를 사용할 때 해석 과정의 산출물이 대상 디렉터리를 어지럽히지 않게 했습니다. ([#8827](https://github.com/pypa/pip/issues/8827))
- 새 해석기: 사용자 지정에 같은 패키지가 서로 다른 `--hash` 옵션으로 여러 번 나타나면, 모든 지정에 공통으로 있는 해시만 허용합니다. ([#8839](https://github.com/pypa/pip/issues/8839))
- 새 해석기에서 의존성을 해석하는 동안의 출력을 다듬었습니다. ([#8861](https://github.com/pypa/pip/issues/8861))
- 새 해석기 로직에서 패키지(예: system-wide-packages에서 온 virtualenv 패키지)를 놓치지 않도록 설치된 배포판을 올바르게 검색합니다. ([#8963](https://github.com/pypa/pip/issues/8963))
- pip freeze가 editable=True인 `direct_url.json` 메타데이터 파일을 만나도 실패하지 않습니다. 현대적인 편집 가능한 설치가 표준화되고 지원될 때까지는 편집 가능하지 않은 `file://` URL로 표시합니다. ([#8996](https://github.com/pypa/pip/issues/8996))

### 내장 라이브러리

- `vendor.txt`를 제거하면 안 된다는 점을 명시하도록 내장 해제(devendoring) 지침을 수정했습니다. 이 파일은 `pip debug` 명령에 반드시 필요합니다.

### 문서 개선

- ‘.netrc’ 지원에 대한 문서를 추가했습니다. ([#7231](https://github.com/pypa/pip/issues/7231))
- OS별 명령에 OS 탭을 추가했습니다. ([#7311](https://github.com/pypa/pip/issues/7311))
- 인덱스 기본 인증의 키링 지원에 대한 참고 사항과 예시를 추가했습니다. ([#8636](https://github.com/pypa/pip/issues/8636))
- 문서에 초기 UX 피드백 위젯을 추가했습니다. ([#8783](https://github.com/pypa/pip/issues/8783), [#8848](https://github.com/pypa/pip/issues/8848))
- UX 문서를 추가했습니다. ([#8807](https://github.com/pypa/pip/issues/8807))
- 20.3에서 새 해석기가 기본값이 된 것을 반영하도록 사용자 문서를 업데이트했습니다. ([#9044](https://github.com/pypa/pip/issues/9044))
- 새 해석기의 동작 변경을 반영하도록 마이그레이션 가이드를 개선했습니다. ([#9056](https://github.com/pypa/pip/issues/9056))

## 20.2.4 (2020-10-16)

### 사용 중단과 제거

- 특정 제거 작업은 신속하게 진행할 수 있다는 점을 문서화했습니다. ([#8417](https://github.com/pypa/pip/issues/8417))
- Python 버전은 일반적으로 PyPI 사용량이 5% 아래로 떨어질 때까지 지원된다는 점을 문서화했습니다. ([#8927](https://github.com/pypa/pip/issues/8927))

### 기능

- 새 해석기: 설치된 후보가 우선되고 충분히 적합하다고 판단되면 인덱스에 접근하지 않습니다. ([#8023](https://github.com/pypa/pip/issues/8023))
- 환경에 메타데이터가 손상된 패키지가 있을 때의 오류 메시지를 더 친절하게 개선했습니다. ([#8676](https://github.com/pypa/pip/issues/8676))
- pip 명령 세션 동안 안정적으로 유지되도록 인덱스 페이지의 패키지 목록을 캐시합니다. 이는 명령 세션 중 인덱스 페이지에 여러 번 접근할 때의 성능도 개선합니다. ([#8905](https://github.com/pypa/pip/issues/8905))
- 새 해석기: 사용자가 제공한 요구 사항이 충돌할 때의 사용자 경험을 개선하도록 해결 로직을 조정했습니다. ([#8924](https://github.com/pypa/pip/issues/8924))

### 버그 수정

- 새 해석기: `--no-deps` 모드에서 `Requires-Python` 메타데이터를 올바르게 지켜 호환되지 않는 패키지를 거부합니다. ([#8758](https://github.com/pypa/pip/issues/8758))
- 새 해석기: 제약 파일의 해시 선언을 가져와 사용 가능한 배포판을 걸러 내는 데 사용합니다. ([#8792](https://github.com/pypa/pip/issues/8792))
- 새 해석기: 사용자 지정에 같은 패키지가 서로 다른 `--hash` 옵션으로 여러 번 나타나면, 모든 지정에 공통으로 있는 해시만 허용합니다. ([#8839](https://github.com/pypa/pip/issues/8839))

### 문서 개선

- UX 문서를 추가했습니다. ([#8807](https://github.com/pypa/pip/issues/8807))

## 20.2.3 (2020-09-08)

### 사용 중단과 제거

- Python 3.5 지원을 사용 중단했습니다. ([#8181](https://github.com/pypa/pip/issues/8181))

### 기능

- `setup.py install` 사용 중단 경고를 덜 번잡하게 만들었습니다. 둘 다 실패하는 상황은 대부분 이 사용 중단과 무관하므로, `setup.py install`이 성공하고 `setup.py bdist_wheel`이 실패한 경우에만 경고합니다. ([#8752](https://github.com/pypa/pip/issues/8752))

## 20.2.2 (2020-08-11)

### 버그 수정

- 키링 사용을 한 번만 시도하고, 실패하면 다시 시도하지 않습니다. 이로써 사용자가 키링을 잠금 해제할 수 없거나 원하지 않을 때 키링 잠금 해제 프롬프트가 여러 번 쏟아지는 일을 막습니다. ([#8090](https://github.com/pypa/pip/issues/8090))
- 가상 환경이 `system-site-packages`를 켠 상태로 구성되었을 때 시스템 site-packages의 배포판을 올바르게 찾지 못하던 회귀를 수정했습니다. ([#8695](https://github.com/pypa/pip/issues/8695))
- 범위 요청에 대한 캐싱을 비활성화했습니다. pip이 `fast-deps` 기능으로 메타데이터를 가져오려 할 때 이 캐싱 때문에 휠이 손상되었습니다. ([#8701](https://github.com/pypa/pip/issues/8701), [#8716](https://github.com/pypa/pip/issues/8716))
- 내장 `venv`와 일치하도록 `pyvenv.cfg`를 항상 UTF-8로 읽습니다. ([#8717](https://github.com/pypa/pip/issues/8717))
- 2020 해석기: 제약의 마커 평가를 올바르게 처리하고, 마커가 현재 환경과 일치하지 않으면 해당 제약을 제외합니다. ([#8724](https://github.com/pypa/pip/issues/8724))

## 20.2.1 (2020-08-04)

### 기능

- `pip list`에서 require-virtualenv를 무시합니다. ([#8603](https://github.com/pypa/pip/issues/8603))

### 버그 수정

- 이름에 점(`.`)이 있는 이미 설치된 배포판을 올바르게 찾고, 필요하면 제거합니다. ([#8645](https://github.com/pypa/pip/issues/8645))
- 휠의 잘못된 `.data` 파일 때문에 설치가 실패할 때 더 나은 오류 메시지를 표시합니다. ([#8654](https://github.com/pypa/pip/issues/8654))
- 대체 SVN 배포판의 SVN 버전 감지를 수정했습니다. ([#8665](https://github.com/pypa/pip/issues/8665))
- 새 해석기: `--no-deps` 모드에서 extras와 함께 지정된 경우 기본 패키지를 올바르게 포함합니다. ([#8677](https://github.com/pypa/pip/issues/8677))
- 비ASCII 경로가 예상대로 해석되도록, Python 2에서 PEP 427에 따라 ZIP 아카이브 항목을 UTF-8로 처리합니다. ([#8684](https://github.com/pypa/pip/issues/8684))

### 문서 개선

- 이전 해석기의 사용 중단과 제거에 대한 세부 정보를 마이그레이션 문서에 추가했습니다. ([#8371](https://github.com/pypa/pip/issues/8371))
- 문서의 기능 플래그 이름을 수정했습니다. ([#8660](https://github.com/pypa/pip/issues/8660))

## 20.2 (2020-07-29)

### 사용 중단과 제거

- `.egg-info` 디렉터리를 생성하지 않는 setup.py 기반 빌드를 사용 중단했습니다. ([#6998](https://github.com/pypa/pip/issues/6998), [#8617](https://github.com/pypa/pip/issues/8617))
- `--install-options`에 설치 위치 관련 인수를 전달하는 것을 허용하지 않습니다. ([#7309](https://github.com/pypa/pip/issues/7309))
- 잘못된 요구 사항 형식 “base>=1.0[extra]”에 대한 사용 중단 경고를 추가했습니다. ([#8288](https://github.com/pypa/pip/issues/8288))
- pyproject.toml이 없는 소스 배포판의 휠 빌드가 실패했을 때 레거시 setup.py install을 사용하는 방식을 사용 중단했습니다. ([#8368](https://github.com/pypa/pip/issues/8368))
- -b/--build/--build-dir/--build-directory를 사용 중단했습니다. 현재 동작은 혼란스러우며, 해석 과정에서 같은 배포판의 여러 버전을 빌드해야 하는 경우 문제를 일으킵니다. TMPDIR/TEMP/TMP 환경 변수를 사용하고 필요하면 --no-clean과 함께 쓰면 알려진 사용 사례를 충족합니다. ([#8372](https://github.com/pypa/pip/issues/8372))
- 문서화되지 않았고 사용 중단된 `--always-unzip` 옵션을 제거했습니다. ([#8408](https://github.com/pypa/pip/issues/8408))

### 기능

- `pip install --verbose`에서 pip에 대한 디버깅 정보를 로그로 남깁니다. ([#3166](https://github.com/pypa/pip/issues/3166))
- HTTP 오류가 발생했을 때 Python 트레이스백이 표시되지 않도록 오류 메시지를 개선했습니다. ([#5380](https://github.com/pypa/pip/issues/5380))
- 휠 파일을 임시 디렉터리에 추출하지 않고 바로 설치합니다. ([#6030](https://github.com/pypa/pip/issues/6030))
- pip의 차세대 의존성 해석기 베타 버전을 추가했습니다.

  pip의 새 해석기를 베타로 전환하고, `--unstable-feature=resolver` 플래그를 제거하고, `--use-feature=2020-resolver` 플래그를 활성화했습니다. 새 해석기는 호환되지 않는 지시를 받았을 때 훨씬 더 엄격하고 일관되게 동작하며, 특정 종류의 [제약 파일](user_guide.md#constraints-files)에 대한 지원을 줄이므로 일부 우회 방법과 작업 흐름이 깨질 수 있습니다. 테스트와 마이그레이션 방법, 문제 보고 방법에 대한 자세한 내용은 [해석기 변경 2020](user_guide.md#resolver-changes-2020)에 있습니다. 관리자들은 새 해석기가 기본으로 켜진 pip 20.3을 10월에 출시하려고 준비하고 있습니다. ([#6536](https://github.com/pypa/pip/issues/6536))
- pip이 충족할 수 없는 의존성 충돌을 만났을 때 발생하는 새 ResolutionImpossible 오류를 도입했습니다. ([#8546](https://github.com/pypa/pip/issues/8546), [#8377](https://github.com/pypa/pip/issues/8377))
- 사용 가능한 구성 소스와 그 안에 정의된 키-값 쌍을 나열하는 `debug` 하위 명령을 `pip config`에 추가했습니다. ([#6741](https://github.com/pypa/pip/issues/6741))
- 인덱스 페이지의 content-type이 예상과 다르면 경고합니다. ([#6754](https://github.com/pypa/pip/issues/6754))
- 요구 사항 파일에서 `--prefer-binary` 옵션을 지정할 수 있게 했습니다. ([#7693](https://github.com/pypa/pip/issues/7693))
- pip이 설치한 요구 사항 중 사용자가 직접 지정한 것에 대해 PEP 376 REQUESTED 메타데이터를 생성합니다. ([#7811](https://github.com/pypa/pip/issues/7811))
- 패키지 URL이 잘못된 스킴을 가진 VCS URL 또는 아카이브 URL이면 경고합니다. ([#8128](https://github.com/pypa/pip/issues/8128))
- `pip list`의 네트워크 작업을 병렬화했습니다. ([#8504](https://github.com/pypa/pip/issues/8504))
- 새 해석기가 HTTP 범위 요청으로 지연 다운로드한 휠에서 의존성 정보를 얻을 수 있게 했습니다. 이 기능을 활성화하려면 `pip`을 `--use-feature=fast-deps`와 함께 실행하세요. ([#8588](https://github.com/pypa/pip/issues/8588))
- 요구 사항 파일에서 `--use-feature`를 지원합니다. ([#8601](https://github.com/pypa/pip/issues/8601))

### 버그 수정

- 이미 설치된 패키지를 조회할 때 정규화된 패키지 이름을 사용합니다. ([#5021](https://github.com/pypa/pip/issues/5021))
- Windows에서 다른 논리 디스크에 패키지를 설치할 때의 경로 정규화를 수정했습니다. ([#7625](https://github.com/pypa/pip/issues/7625))
- pip이 하위 프로세스로 실행하는 VCS 명령이 더 이상 stdout과 stderr을 합치지 않아, 이후 명령의 출력 파싱이 개선되었습니다. ([#7968](https://github.com/pypa/pip/issues/7968))
- 휠의 비ASCII 진입점 선언을 올바르게 처리하여 Windows에서 설치할 수 있게 했습니다. ([#8342](https://github.com/pypa/pip/issues/8342))
- pypa-dev 목록의 폐지를 반영하도록 구성과 테스트의 작성자 이메일을 업데이트했습니다. ([#8454](https://github.com/pypa/pip/issues/8454))
- 휠이 .data 디렉터리로 제공하는 헤더가 이제 pip이 실행 중인 가상 환경이 아니라 `--prefix`처럼 사용자가 지정한 위치에 올바르게 설치됩니다. ([#8521](https://github.com/pypa/pip/issues/8521))

### 내장 라이브러리

- 내장된 htmlib5가 Python 3에서 더 이상 사용 중단된 xml.etree.cElementTree를 가져오지 않습니다.
- appdirs를 1.4.4로 업그레이드했습니다.
- certifi를 2020.6.20으로 업그레이드했습니다.
- distlib을 0.3.1로 업그레이드했습니다.
- html5lib을 1.1로 업그레이드했습니다.
- idna를 2.10으로 업그레이드했습니다.
- packaging을 20.4로 업그레이드했습니다.
- requests를 2.24.0으로 업그레이드했습니다.
- six를 1.15.0으로 업그레이드했습니다.
- toml을 0.10.1로 업그레이드했습니다.
- urllib3을 1.25.9로 업그레이드했습니다.

### 문서 개선

- pip 문서에 `--no-input` 옵션을 추가했습니다. ([#7688](https://github.com/pypa/pip/issues/7688))
- 요구 사항 파일에서 지원하는 옵션 목록을 수동으로 관리하는 대신 신뢰할 수 있는 단일 원본에서 추출합니다. ([#7908](https://github.com/pypa/pip/issues/7908))
- 문서에서 하위 명령이 올바르게 렌더링되도록 pip config의 docstring을 수정했습니다. ([#8072](https://github.com/pypa/pip/issues/8072))
- 이전 pypa-dev 메일링 리스트 링크를 <https://mail.python.org/mailman3/lists/distutils-sig.python.org/> 로 교체했습니다. ([#8353](https://github.com/pypa/pip/issues/8353))
- 여러 값을 지원하는 옵션에 여러 값을 정의하는 예시를 수정했습니다. ([#8373](https://github.com/pypa/pip/issues/8373))
- 사용자가 의존성 충돌을 해결하도록 돕는 ResolutionImpossible 오류 문서를 추가했습니다. ([#8459](https://github.com/pypa/pip/issues/8459))
- 문서에 기능 플래그를 추가했습니다. ([#8512](https://github.com/pypa/pip/issues/8512))
- git 브랜치와 소스 배포판에서 패키지 extras를 설치하는 방법을 문서화했습니다. ([#8576](https://github.com/pypa/pip/issues/8576))

## 20.2b1 (2020-05-21)

### 버그 수정

- 비ASCII 파일 내용을 포함한 휠을 올바르게 처리하여 Windows에서 설치할 수 있게 했습니다. ([#5712](https://github.com/pypa/pip/issues/5712))
- 키링 백엔드가 비밀번호를 반환하지 않으면 사용자에게 비밀번호를 묻습니다. ([#7998](https://github.com/pypa/pip/issues/7998))

### 문서 개선

- 의존성 해석기가 실패했을 때 보고하기 위한 GitHub 이슈 템플릿을 추가했습니다. ([#8207](https://github.com/pypa/pip/issues/8207))

## 20.1.1 (2020-05-19)

### 사용 중단과 제거

- 로컬 디렉터리를 제자리에서 빌드하는 방식을 되돌리고, 임시 디렉터리로 복사하던 20.1 이전의 동작을 복원했습니다. ([#7555](https://github.com/pypa/pip/issues/7555))
- `pip list --outdated`에서 병렬화를 제거했습니다. ([#8167](https://github.com/pypa/pip/issues/8167))

### 버그 수정

- umask에 실행 비트가 설정되어 있을 때의 메타데이터 권한 문제를 수정했습니다. ([#8164](https://github.com/pypa/pip/issues/8164))
- 어차피 휠이 빌드되지 않았을 상황에서는 wheel 패키지가 설치되지 않았다는 불필요한 메시지를 표시하지 않습니다. 또한 메시지를 더 명확하게 다듬었습니다. ([#8178](https://github.com/pypa/pip/issues/8178))

## 20.1 (2020-04-28)

### 프로세스

- pip 21.0에서 Python 2.7 지원이 중단된다는 점을 문서화했습니다.

### 기능

- 캐시 디렉터리를 표시하는 `pip cache dir`을 추가했습니다. ([#7350](https://github.com/pypa/pip/issues/7350))

### 버그 수정

- 캐시가 비활성화되어 있으면 pip cache 명령을 일찍 중단합니다. ([#8124](https://github.com/pypa/pip/issues/8124))
- 권한이 없는 사용자도 시스템 site-packages를 읽을 수 있도록, 휠을 설치할 때 메타데이터 파일의 권한을 올바르게 설정합니다. ([#8139](https://github.com/pypa/pip/issues/8139))

## 20.1b1 (2020-04-21)

### 사용 중단과 제거

- 스팸에 악용되지 않도록 AUTHORS.txt에서 이메일을 제거하고, 릴리스 시점에만 AUTHORS.txt에 이름을 채웁니다. ([#5979](https://github.com/pypa/pip/issues/5979))
- 사용 중단된 `--skip-requirements-regex` 옵션을 제거했습니다. ([#7297](https://github.com/pypa/pip/issues/7297))
- 이제 로컬 디렉터리를 디렉터리 트리의 사본이 담긴 임시 위치가 아니라 제자리에서 빌드합니다. ([#7555](https://github.com/pypa/pip/issues/7555))
- 사용하지 않는 `tests/scripts/test_all_pip.py` 테스트 스크립트와 `tests/scripts` 폴더를 제거했습니다. ([#7680](https://github.com/pypa/pip/issues/7680))

### 기능

- pip이 이제 PEP 610을 구현하므로, 직접 URL 요구 사항에서 설치된 배포판이 있을 때 `pip freeze`의 정확도가 높아졌습니다. ([#609](https://github.com/pypa/pip/issues/609))
- pip의 휠 캐시를 살펴보고 관리하는 `pip cache` 명령을 추가했습니다. ([#6391](https://github.com/pypa/pip/issues/6391))
- `pip install`에서 `--user`와 `--target`을 함께 사용하면 오류를 발생시킵니다. ([#7249](https://github.com/pypa/pip/issues/7249))
- `--find-links`가 매우 큰 HTML 페이지를 가리킬 때의 성능을 크게 개선했습니다. ([#7729](https://github.com/pypa/pip/issues/7729))
- `wheel` 패키지가 없어서 휠 빌드를 건너뛸 때 이를 알립니다. ([#7768](https://github.com/pypa/pip/issues/7768))
- trusted-host 소스의 응답을 항상 캐시하도록 기본 동작을 변경했습니다. ([#7847](https://github.com/pypa/pip/issues/7847))
- `--unstable-feature=resolver`로 새 해석기의 알파 버전을 사용할 수 있습니다. ([#988](https://github.com/pypa/pip/issues/988))

### 버그 수정

- 편집 가능한 VCS 패키지가 다른 VCS 저장소 안에 중첩되어 있을 때 올바르게 freeze합니다. ([#3988](https://github.com/pypa/pip/issues/3988))
- URL 매개변수의 `%2F`가 실수로 `/`로 이스케이프 해제되지 않도록 올바르게 처리합니다. ([#6446](https://github.com/pypa/pip/issues/6446))
- 리비전이 비어 있는 VCS URL을 거부합니다. ([#7402](https://github.com/pypa/pip/issues/7402))
- `--index-url`에 잘못된 URL이 전달되면 경고합니다. ([#7430](https://github.com/pypa/pip/issues/7430))
- 설치된 파일(RECORD)과 설치 프로그램(INSTALLER)에 대한 메타데이터를 기록할 때 임시 파일을 처리하는 더 나은 메커니즘을 사용합니다. ([#7699](https://github.com/pypa/pip/issues/7699))
- PyPA의 virtualenv>=20.0으로 만든 가상 환경에서 전역 site-packages를 사용할 수 있는지 올바르게 감지합니다. ([#7718](https://github.com/pypa/pip/issues/7718))
- `python -m pip <command>`로 실행할 때 `sys.path`에서 현재 디렉터리를 제거합니다. ([#7731](https://github.com/pypa/pip/issues/7731))
- 존재하지 않는 파일을 제거하려 할 때 더 이상 패키지 제거가 실패하지 않습니다. ([#7856](https://github.com/pypa/pip/issues/7856))
- `$TMPDIR`이 소스 디렉터리 안에 있을 때 `pip wheel`에서 발생하던 무한 재귀를 방지합니다. ([#7872](https://github.com/pypa/pip/issues/7872))
- 인덱스와의 상호 작용을 병렬화하여 `pip list --outdated`의 속도를 크게 높였습니다. ([#7962](https://github.com/pypa/pip/issues/7962))
- 폴더의 쓰기 가능 여부를 감지할 때의 Windows 호환성을 개선했습니다. ([#8013](https://github.com/pypa/pip/issues/8013))

### 내장 라이브러리

- appdirs가 내장된 것을 반영하도록 준공식 지원 내장 해제(debundling) 스크립트를 업데이트했습니다.
- ResolveLib을 내장 의존성으로 추가했습니다.
- certifi를 2020.04.05.1로 업그레이드했습니다.
- contextlib2를 0.6.0.post1로 업그레이드했습니다.
- distro를 1.5.0으로 업그레이드했습니다.
- idna를 2.9로 업그레이드했습니다.
- msgpack을 1.0.0으로 업그레이드했습니다.
- packaging을 20.3으로 업그레이드했습니다.
- pep517을 0.8.2로 업그레이드했습니다.
- pyparsing을 2.4.7로 업그레이드했습니다.
- 내장 의존성에서 pytoml을 제거했습니다.
- requests를 2.23.0으로 업그레이드했습니다.
- toml을 내장 의존성으로 추가했습니다.
- urllib3을 1.25.8로 업그레이드했습니다.

### 문서 개선

- git, git+git, git+http를 사용하는 VCS URL은 인증과 암호화가 없어 안전하지 않다는 점을 강조했습니다. ([#1983](https://github.com/pypa/pip/issues/1983))
- --no-binary 명령의 사용법을 명확히 했습니다. ([#3191](https://github.com/pypa/pip/issues/3191))
- 프로그램에서 pip 사용하기의 예시에서 freeze 명령의 사용법을 명확히 했습니다. ([#7008](https://github.com/pypa/pip/issues/7008))
- “저작권” 페이지를 추가했습니다. ([#7767](https://github.com/pypa/pip/issues/7767))
- 여러 값을 지원하는 옵션에 여러 값을 정의하는 예시를 추가했습니다. ([#7803](https://github.com/pypa/pip/issues/7803))

## 20.0.2 (2020-01-24)

### 버그 수정

- 호환성 태그 생성의 회귀를 수정했습니다. ([#7626](https://github.com/pypa/pip/issues/7626))

### 내장 라이브러리

- packaging을 20.1로 업그레이드했습니다.

## 20.0.1 (2020-01-21)

### 버그 수정

- 불완전한 제거로 인한 ImportError를 피하기 위해 내부 모듈의 이름을 변경했습니다. ([#7621](https://github.com/pypa/pip/issues/7621))

## 20.0 (2020-01-21)

### 프로세스

- 의존성을 내장하는 데 전용 CLI 도구를 사용하도록 전환했습니다.

### 사용 중단과 제거

- pip에서 휠 태그 계산을 제거하고 `packaging.tags`를 사용합니다. 이전 릴리스보다 더 많은 태그를 더 나은 순서로 제공할 것입니다. ([#6908](https://github.com/pypa/pip/issues/6908))
- `.egg-info` 디렉터리를 생성하지 않는 setup.py 기반 빌드를 사용 중단했습니다. ([#6998](https://github.com/pypa/pip/issues/6998))
- pip>=20의 휠 캐시는 이전 버전과 하위 호환되지 않습니다. pip 21.0까지는 pip이 기존 레거시 캐시 항목을 계속 활용합니다. ([#7296](https://github.com/pypa/pip/issues/7296))
- 문서화되지 않은 `--skip-requirements-regex` 옵션을 사용 중단했습니다. ([#7297](https://github.com/pypa/pip/issues/7297))
- `--install-option`으로 설치 위치 관련 옵션을 전달하는 것을 사용 중단했습니다. ([#7309](https://github.com/pypa/pip/issues/7309))
- CPython 3.x의 휠 태그에 리터럴 “abi3”을 사용합니다. 이 플랫폼에 대해서만 abi3을 정의하는 PEP 384에 맞추기 위한 것입니다. ([#7327](https://github.com/pypa/pip/issues/7327))
- `cp3-none-any`와 같은 인터프리터별 메이저 버전 태그를 고려 대상에서 제거했습니다. 이 동작은 엄밀히 문서화된 적이 없으며, 특히 이 태그는 [유용하지 않습니다](https://snarky.ca/the-challenges-in-designing-a-library-for-pep-425/). 사용 사례가 있다면 누구나 pypa/packaging에 이슈를 만들 수 있습니다. ([#7355](https://github.com/pypa/pip/issues/7355))
- 휠 처리에서 최상위 .dist-info 디렉터리가 둘 이상인 휠을 더 이상 허용하지 않습니다. ([#7487](https://github.com/pypa/pip/issues/7487))
- `git+git@` 형식의 VCS 요구 사항 지원은 사용 중단되며 pip 21.0에서 제거될 예정입니다. `git+https://` 또는 `git+ssh://`로 전환하세요. `git+git://`도 동작하지만 안전하지 않으므로 권장하지 않습니다. ([#7543](https://github.com/pypa/pip/issues/7543))

### 기능

- 기본 site-packages 디렉터리에 쓸 수 없고 사용자 site-packages가 활성화되어 있으면, 기본적으로 (`--user`가 전달된 것처럼) 사용자 설치를 수행합니다. ([#1668](https://github.com/pypa/pip/issues/1668))
- `pip install` 중 PATH의 경로가 물결표로 시작하면 경고합니다. ([#6414](https://github.com/pypa/pip/issues/6414))
- 커밋 해시를 가리키므로 불변으로 간주되는 Git 요구 사항에서 빌드한 휠을 캐시합니다. ([#6640](https://github.com/pypa/pip/issues/6640))
- Python 버전 사용 중단 관련 경고를 숨기는 `--no-python-version-warning` 옵션을 추가했습니다. ([#6673](https://github.com/pypa/pip/issues/6673))
- `pip install`의 동작과 일치하도록 `pip wheel`이 로컬에서 빌드한 휠을 캐시합니다. 이는 특히 `pip wheel`을 [설치 전 빌드](https://pip.pypa.io/en/stable/user_guide/#installing-from-local-packages) 용도로 사용하는 작업 흐름의 성능에 도움이 됩니다. 원래 동작을 원하는 사용자는 `pip wheel --no-cache-dir`을 사용할 수 있습니다. ([#6852](https://github.com/pypa/pip/issues/6852))
- `pip debug`에 CA 정보를 표시합니다. ([#7146](https://github.com/pypa/pip/issues/7146))
- PyPI에서 다운로드할 때 전체 URL 대신 파일 이름만 표시합니다. ([#7225](https://github.com/pypa/pip/issues/7225))
- 현재 pip 명령을 `pip`으로 사용할 수 없을 때 혼란을 피하도록, pip 자체를 업그레이드하는 더 견고한 명령을 제안합니다. ([#7376](https://github.com/pypa/pip/issues/7376))
- 오래된 래퍼 스크립트의 가져오기 문제를 방지하기 위해 이전 pip 콘솔 스크립트 진입점을 모두 정의했습니다. ([#7498](https://github.com/pypa/pip/issues/7498))
- 이제 `pip wheel`의 빌드 단계는 먼저 모든 휠을 캐시에 빌드한 다음 한꺼번에 휠 디렉터리로 복사합니다. 이전에는 임시 디렉터리에 빌드한 뒤 하나씩 휠 디렉터리로 옮겼습니다. ([#7517](https://github.com/pypa/pip/issues/7517))
- 경로 옵션, 구성, 환경 변수에서 `~` 접두사를 사용자 디렉터리로 확장합니다. 모호함을 피하기 위해 URL일 수도 있고 경로일 수도 있는 값은 현재 지원하지 않습니다:

  - `--find-links`
  - `--constraint`, `-c`
  - `--requirement`, `-r`
  - `--editable`, `-e` ([#980](https://github.com/pypa/pip/issues/980))

### 버그 수정

- venv(PEP 405)로 만든 가상 환경에서 시스템 site-packages를 올바르게 처리합니다. ([#5702](https://github.com/pypa/pip/issues/5702), [#7155](https://github.com/pypa/pip/issues/7155))
- -r 옵션과 함께 사용할 때 pip freeze가 대소문자를 구분해 비교하던 문제를 수정했습니다. ([#5716](https://github.com/pypa/pip/issues/5716))
- `pyproject.toml`의 `build-system.requires`에 PEP 508 요구 사항 형식을 강제합니다. ([#6410](https://github.com/pypa/pip/issues/6410))
- `ensure_dir()`이 Windows에서 나타나는 `ENOTEMPTY`도 무시하게 했습니다. ([#6426](https://github.com/pypa/pip/issues/6426))
- pyproject.toml에 `backend-path`를 지정한 패키지의 빌드를 수정했습니다. ([#6599](https://github.com/pypa/pip/issues/6599))
- `pep517` 빌드 오류가 발생한 뒤에는 `setup.py`가 없을 수 있으므로 `setup.py clean`을 실행하지 않습니다. ([#6642](https://github.com/pypa/pip/issues/6642))
- “Downloading <url>” 메시지의 index-url에 비밀번호가 노출되던 문제를 수정했습니다. ([#6783](https://github.com/pypa/pip/issues/6783))
- noxfile.py에서 사용하는 메서드를 shutil.remove에서 shutil.rmtree로 변경했습니다. ([#7191](https://github.com/pypa/pip/issues/7191))
- svn이 설치되어 있지 않으면 subversion이 필요한 테스트를 건너뜁니다. ([#7193](https://github.com/pypa/pip/issues/7193))
- `--trusted-host`를 사용할 때 클라이언트 인증서를 보내지 않던 문제를 수정했습니다. ([#7207](https://github.com/pypa/pip/issues/7207))
- `pip wheel`이 Python 구현 태그가 붙은 순수 Python 휠을 절대 출력하지 않게 했습니다. 이름에 구현 태그가 붙은 순수 Python 휠을 캐시하는 대신 구현별 휠 캐시를 사용하여 [#3025](https://github.com/pypa/pip/issues/3025) 문제를 더 잘 수정하고 우회합니다. ([#7296](https://github.com/pypa/pip/issues/7296))
- 캐시 키에 `subdirectory` URL 프래그먼트를 포함합니다. ([#7333](https://github.com/pypa/pip/issues/7333))
- requirements.txt에서 `--build-option`, `--global-option`, `--install-option` 중 하나를 사용할 때 나오는 경고 메시지의 오타를 수정했습니다. ([#7340](https://github.com/pypa/pip/issues/7340))
- 캐시된 HTTP 응답이 다운로드 중인 것으로 로그에 표시되던 문제를 수정했습니다. ([#7393](https://github.com/pypa/pip/issues/7393))
- http 캐시와 마찬가지로, 휠 캐시에 쓸 수 없으면 휠 캐시를 실질적으로 비활성화합니다. ([#7488](https://github.com/pypa/pip/issues/7488))
- --cache-dir로 제공된 상대 캐시 디렉터리를 올바르게 처리합니다. ([#7541](https://github.com/pypa/pip/issues/7541))

### 내장 라이브러리

- CacheControl을 0.12.5로 업그레이드했습니다.
- certifi를 2019.9.11로 업그레이드했습니다.
- colorama를 0.4.1로 업그레이드했습니다.
- distlib을 0.2.9.post0으로 업그레이드했습니다.
- ipaddress를 1.0.22로 업그레이드했습니다.
- packaging을 20.0으로 업그레이드했습니다.
- pkg_resources를 44.0.0으로 업그레이드했습니다 (setuptools 경유).
- pyparsing을 2.4.2로 업그레이드했습니다.
- six를 1.12.0으로 업그레이드했습니다.
- urllib3을 1.25.6으로 업그레이드했습니다.

### 문서 개선

- requirements.txt에서 “coding: utf-8”이 지원된다는 점을 문서화했습니다. ([#7182](https://github.com/pypa/pip/issues/7182))
- [시작하기](https://pip.pypa.io/en/stable/development/getting-started/)에서 pip의 소스 코드를 얻는 방법을 설명합니다. ([#7197](https://github.com/pypa/pip/issues/7197))
- URL의 기본 인증 자격 증명이 어떻게 동작하는지 설명합니다. ([#7201](https://github.com/pypa/pip/issues/7201))
- 더 명확한 설치 지침을 추가했습니다. ([#7222](https://github.com/pypa/pip/issues/7222))
- 인덱스 옵션의 문서 링크를 수정했습니다. ([#7347](https://github.com/pypa/pip/issues/7347))
- 요구 사항 파일 형식을 더 잘 문서화했습니다. ([#7385](https://github.com/pypa/pip/issues/7385))

## 19.3.1 (2019-10-17)

### 기능

- Python 3.8 지원을 문서화했습니다. ([#7219](https://github.com/pypa/pip/issues/7219))

### 버그 수정

- `setup.py`가 없는 PEP 517 패키지를 설치할 수 없던 버그를 수정했습니다. ([#6606](https://github.com/pypa/pip/issues/6606))

## 19.3 (2019-10-14)

### 사용 중단과 제거

- SVN 저장소를 가리키는 접두사 없는 URL 요구 사항에 대한 문서화되지 않은 지원을 제거했습니다. 이에 의존하던 사용자는 URL 앞에 `svn+`를 붙이면(하위 호환됨) 원래 동작을 사용할 수 있습니다. ([#7037](https://github.com/pypa/pip/issues/7037))
- `pip config`에서 사용 중단된 `--venv` 옵션을 제거했습니다. ([#7163](https://github.com/pypa/pip/issues/7163))

### 기능

- `--no-binary` 또는 `--only-binary`에 `-`로 시작하는 인수가 주어지면 더 나은 오류 메시지를 출력합니다. ([#3191](https://github.com/pypa/pip/issues/3191))
- `pip show`가 찾을 수 없는 패키지에 대해 경고하게 했습니다. ([#6858](https://github.com/pypa/pip/issues/6858))
- HTTP와 HTTPS 모두에서 `--trusted-host`에 포트 번호를 포함할 수 있도록 지원합니다. ([#6886](https://github.com/pypa/pip/issues/6886))
- 로그 메시지의 URL에서 단일 부분 로그인 자격 증명을 가립니다. ([#6891](https://github.com/pypa/pip/issues/6891))
- manylinux2014 플랫폼 태그 지원을 구현했습니다. manylinux2014는 manylinux2010의 후속입니다. 신중하게 컴파일된 바이너리 휠을 호환되는 Linux 플랫폼에 설치할 수 있게 합니다. manylinux2014 플랫폼 태그의 정의는 [PEP599](https://www.python.org/dev/peps/pep-0599/)에서 찾을 수 있습니다. ([#7102](https://github.com/pypa/pip/issues/7102))

### 버그 수정

- 아카이브에 추출 위치 밖에 놓이게 될 파일이 들어 있으면 설치를 중단합니다. ([#3907](https://github.com/pypa/pip/issues/3907))
- pip의 CLI 자동 완성 코드가 중단되어도 더 이상 트레이스백을 출력하지 않습니다. ([#3942](https://github.com/pypa/pip/issues/3942))
- `hg+file` 스킴과 관련된 불일치를 바로잡았습니다. ([#4358](https://github.com/pypa/pip/issues/4358))
- 존재하지 않는 디렉터리를 건너뛰도록 `rmtree_errorhandler`를 수정했습니다. ([#4910](https://github.com/pypa/pip/issues/4910))
- 로컬 소스 설치에서 소켓 파일을 복사할 때 발생하는 오류를 무시합니다(Python 3). ([#5306](https://github.com/pypa/pip/issues/5306))
- 아카이브 파일을 가리키는 URL이 있는 PEP 440 요구 사항을 올바르게 처리하도록 요구 사항 줄 파서를 수정했습니다. ([#6202](https://github.com/pypa/pip/issues/6202))
- `pip-wheel-metadata` 디렉터리는 pip 실행 사이에 유지될 필요가 없으므로, 현재의 `setup.py` 디렉터리 대신 임시 디렉터리를 사용합니다. ([#6213](https://github.com/pypa/pip/issues/6213))
- 호스트에 사용된 모든 포트 번호를 신뢰하도록 HTTPS에서의 `--trusted-host` 처리를 수정했습니다. ([#6705](https://github.com/pypa/pip/issues/6705))
- 새 `distlib` 휠 스크립트 템플릿으로 전환했습니다. 최종 사용자에게는 기능상 동일합니다. ([#6763](https://github.com/pypa/pip/issues/6763))
- .tox와 .nox 디렉터리를 임시 빌드 디렉터리로 복사하지 않습니다. ([#6770](https://github.com/pypa/pip/issues/6770))
- URL의 토큰(단일 부분 자격 증명) 처리를 수정했습니다. ([#6795](https://github.com/pypa/pip/issues/6795))
- `--find-links` 경로에서 `~` 확장이 일어나지 않던 회귀를 수정했습니다. ([#6804](https://github.com/pypa/pip/issues/6804))
- Windows에서 pip 업그레이드 경고가 우회되던 문제를 수정했습니다. ([#6841](https://github.com/pypa/pip/issues/6841))
- SOABI를 제공하지 않는 플랫폼의 Python 3.8에서 ABI 태그에 ‘m’ 플래그가 잘못 추가되던 문제를 수정했습니다. ([#6885](https://github.com/pypa/pip/issues/6885))
- 버전 관리 시스템(VCS) 명령 실행과 관련된 로그 메시지에서 비밀번호처럼 보안에 민감한 문자열을 숨깁니다. ([#6890](https://github.com/pypa/pip/issues/6890))
- `flit install --symlink` 같은 도구가 virtualenv에 설치한 심볼릭 링크를 올바르게 제거합니다. ([#6892](https://github.com/pypa/pip/issues/6892))
- Windows에서 pip이 업그레이드되지 않을 경우에는 pip.exe를 사용한 설치가 실패하지 않습니다. ([#6924](https://github.com/pypa/pip/issues/6924))
- `pip show`에서 `Required-By`를 계산할 때 정규화된 배포판 이름을 사용합니다. ([#6947](https://github.com/pypa/pip/issues/6947))
- 자체 검사 상태 파일을 잠그는 데 하드 링크를 사용하지 않습니다. ([#6954](https://github.com/pypa/pip/issues/6954))
- `pip config`에서 “require_virtualenv”를 무시합니다. ([#6991](https://github.com/pypa/pip/issues/6991))
- 하위 디렉터리를 사용하는 mercurial 패키지에 대해 `pip freeze`가 올바른 항목을 표시하지 않던 문제를 수정했습니다. ([#7071](https://github.com/pypa/pip/issues/7071))
- AWS Lambda에서처럼 `sys.stdin`이 `None`으로 설정되어 있을 때 발생하던 비정상 종료를 수정했습니다. ([#7118](https://github.com/pypa/pip/issues/7118), [#7119](https://github.com/pypa/pip/issues/7119))

### 내장 라이브러리

- certifi를 2019.9.11로 업그레이드했습니다.
- contextlib2 0.6.0을 내장 의존성으로 추가했습니다.
- 내장 의존성에서 Lockfile을 제거했습니다.
- msgpack을 0.6.2로 업그레이드했습니다.
- packaging을 19.2로 업그레이드했습니다.
- pep517을 0.7.0으로 업그레이드했습니다.
- pyparsing을 2.4.2로 업그레이드했습니다.
- pytoml을 0.1.21로 업그레이드했습니다.
- setuptools를 41.4.0으로 업그레이드했습니다.
- urllib3을 1.25.6으로 업그레이드했습니다.

### 문서 개선

- 제거할 때 UNC 경로에 관한 주의 사항을 문서화하고 .pth 단위 테스트를 추가했습니다. ([#6516](https://github.com/pypa/pip/issues/6516))
- 아키텍처 개요 문서를 추가했습니다. ([#6637](https://github.com/pypa/pip/issues/6637))
- `--ignore-installed`가 위험하다는 점을 문서화했습니다. ([#6794](https://github.com/pypa/pip/issues/6794))

## 19.2.3 (2019-08-25)

### 버그 수정

- SOABI를 제공하지 않는 플랫폼의 Python 3.8에서 ABI 태그에 ‘m’ 플래그가 잘못 추가되던 문제를 수정했습니다. ([#6885](https://github.com/pypa/pip/issues/6885))

## 19.2.2 (2019-08-11)

### 버그 수정

- URL의 토큰(단일 부분 자격 증명) 처리를 수정했습니다. ([#6795](https://github.com/pypa/pip/issues/6795))
- `--find-links` 경로에서 `~` 확장이 일어나지 않던 회귀를 수정했습니다. ([#6804](https://github.com/pypa/pip/issues/6804))

## 19.2.1 (2019-07-23)

### 버그 수정

- 해시를 평가할 때 해시가 제공되지 않으면 발생하던 `NoneType` `AttributeError`를 수정했습니다. ([#6772](https://github.com/pypa/pip/issues/6772))

## 19.2 (2019-07-22)

### 사용 중단과 제거

- 지원이 종료된(EOL) Python 3.4의 지원을 중단했습니다. ([#6685](https://github.com/pypa/pip/issues/6685))
- 기능이 제거될 버전을 포함하도록 사용 중단 메시지를 개선했습니다. ([#6549](https://github.com/pypa/pip/issues/6549))

### 기능

- 이제 keyring이 설치되어 있으면 이를 사용해 자격 증명을 불러옵니다. ([#5948](https://github.com/pypa/pip/issues/5948))
- 요구 사항 파일 안에서 `--trusted-host`를 사용하는 것을 완전히 지원합니다. ([#3799](https://github.com/pypa/pip/issues/3799))
- 밀리초를 포함하도록 pip의 `--log` 파일에 기록되는 타임스탬프를 업데이트했습니다. ([#6587](https://github.com/pypa/pip/issues/6587))
- 파일이 simple 저장소에서 “yanked”로 표시되었는지를 존중합니다(자세한 내용은 [PEP 592](https://www.python.org/dev/peps/pep-0592/) 참고). ([#6633](https://github.com/pypa/pip/issues/6633))
- 설치할 후보를 선택할 때 사용자가 제공한 해시 중 하나와 일치하는 해시를 가진 후보를 우선합니다. ([#5874](https://github.com/pypa/pip/issues/5874))
- 메타데이터에 접근할 때 `METADATA` 또는 `PKG-INFO`가 None인 경우의 오류 메시지를 개선했습니다. ([#5082](https://github.com/pypa/pip/issues/5082))
- 현재 Python의 호환 태그 목록 등을 표시할 수 있는 새 명령 `pip debug`를 추가했습니다. ([#6638](https://github.com/pypa/pip/issues/6638))
- 검색 결과에 사전 릴리스 버전이 포함되어 있으면 --pre로 설치하는 방법에 대한 힌트를 표시합니다. ([#5169](https://github.com/pypa/pip/issues/5169))
- `PIP_IS_CI` 환경 변수가 설정되어 있으면 pip이 CI에서 실행 중임을 Warehouse에 보고합니다. ([#5499](https://github.com/pypa/pip/issues/5499))
- `--python-version`을 점으로 구분된 버전 문자열(예: `3.7` 또는 `3.7.3`)로 전달할 수 있게 했습니다. ([#6585](https://github.com/pypa/pip/issues/6585))
- 휠 빌드가 끝나면 `.whl` 파일의 최종 파일 이름과 SHA256을 로그로 남깁니다. ([#5908](https://github.com/pypa/pip/issues/5908))
- 후보 휠 링크가 호환되지 않는 것으로 확인되면 로그 메시지의 설명에 휠의 태그를 포함합니다. ([#6121](https://github.com/pypa/pip/issues/6121))
- `--target` 설치를 지원하기 위해 `pip freeze`에 `--path` 인수를 추가했습니다. ([#6404](https://github.com/pypa/pip/issues/6404))
- `--target` 설치를 지원하기 위해 `pip list`에 `--path` 인수를 추가했습니다. ([#6551](https://github.com/pypa/pip/issues/6551))

### 버그 수정

- setuptools가 경로를 `-c`로 여기지 않도록, setuptools shim을 통해 `setup.py`를 호출할 때 `sys.argv[0]`을 실제 `setup.py`로 설정합니다. ([#1890](https://github.com/pypa/pip/issues/1890))
- `"Requires-Python"`을 확인할 때 주어진 `--python-version`을 따르도록 `pip download`를 업데이트했습니다. ([#5369](https://github.com/pypa/pip/issues/5369))
- 버전 관리 URL(예: `git`)에서 설치할 때 `--global-option`과 `--install-option`을 따릅니다. ([#5518](https://github.com/pypa/pip/issues/5518))
- “ascii” 진행 표시줄이 유니코드가 아니라 실제로 “ascii”가 되게 했습니다. ([#5671](https://github.com/pypa/pip/issues/5671))
- 구성에 형식이 잘못된 키를 설정하려 할 때 깔끔하게 실패합니다. ([#5963](https://github.com/pypa/pip/issues/5963))
- 전역 환경에 prefix가 지정되어 있고 --target을 사용할 때 DistutilsOptionError가 발생하지 않게 했습니다. ([#6008](https://github.com/pypa/pip/issues/6008))
- 링크를 평가할 때 `--ignore-requires-python`을 따르도록 `pip install`을 수정했습니다. ([#6371](https://github.com/pypa/pip/issues/6371))
- 버전 관리되지 않는 편집 가능한 요구 사항을 freeze할 때의 디버그 로그 메시지를 수정했습니다. ([#6383](https://github.com/pypa/pip/issues/6383))
- pip을 대화형으로 실행할 때 Subversion을 대화형 모드로 호출하는 동작을 Subversion 1.8 이상으로 확장했습니다. ([#6386](https://github.com/pypa/pip/issues/6386))
- 예를 들어 악의적인 서버가 `../`나 `..\\`가 포함된 파일 이름을 담은 `Content-Disposition` 헤더를 보내는 경우에 `pip install <url>`이 디렉터리 순회를 허용하지 않게 했습니다. ([#6413](https://github.com/pypa/pip/issues/6413))
- `--find-links`를 사용할 때 출력에서 비밀번호를 숨깁니다. ([#6489](https://github.com/pypa/pip/issues/6489))
- `pip freeze`가 특정 배포판의 요구 사항 문자열을 생성할 수 없으면 로그 메시지에 더 자세한 정보를 포함합니다. ([#6513](https://github.com/pypa/pip/issues/6513))
- 특정 상황에서 잘못된 요구 사항 파일을 읽을 때 오류 메시지에 줄 번호와 파일 위치를 추가합니다. ([#6527](https://github.com/pypa/pip/issues/6527))
- glibc 버전 정보를 추출할 때 `ctypes`보다 `os.confstr`을 우선합니다. ([#6543](https://github.com/pypa/pip/issues/6543), [#6675](https://github.com/pypa/pip/issues/6675))
- 잘못된 편집 가능한 요구 사항이 제공되었을 때 출력되는 오류 메시지를 개선했습니다. ([#6648](https://github.com/pypa/pip/issues/6648))
- 하위 프로세스에서 명령이 오류로 종료될 때의 오류 메시지 형식을 개선했습니다. ([#6651](https://github.com/pypa/pip/issues/6651))

### 내장 라이브러리

- certifi를 2019.6.16으로 업그레이드했습니다.
- distlib을 0.2.9.post0으로 업그레이드했습니다.
- msgpack을 0.6.1로 업그레이드했습니다.
- requests를 2.22.0으로 업그레이드했습니다.
- urllib3을 1.25.3으로 업그레이드했습니다.
- 내장된 html5lib이 가능한 경우 collections.abc를 우선 사용하도록 패치했습니다.

### 문서 개선

- Python 2.7 지원을 어떻게 유지할지 문서화했습니다. ([#6726](https://github.com/pypa/pip/issues/6726))
- 문서를 빌드하는 데 사용하는 Sphinx 버전을 업그레이드했습니다. ([#6471](https://github.com/pypa/pip/issues/6471))
- 하위 명령 man 페이지의 생성을 수정했습니다. ([#6724](https://github.com/pypa/pip/issues/6724))
- pip이 git ref에서 설치할 수 있다는 점을 언급했습니다. ([#6512](https://github.com/pypa/pip/issues/6512))
- extras를 포함한 pip 설치의 동작하지 않는 예시를 동작하는 예시로 교체했습니다. ([#4733](https://github.com/pypa/pip/issues/4733))

## 19.1.1 (2019-05-06)

### 기능

- 편집 가능한 모드로 설치할 때 `--no-use-pep517`을 추가할 필요가 없도록 `pyproject.toml` 처리를 pip 19.0.3 때의 방식으로 복원했습니다. ([#6434](https://github.com/pypa/pip/issues/6434))

### 버그 수정

- pypiserver 링크에서 @가 인용 처리되던 회귀를 수정했습니다. 이 때문에 VCS URL에서 리비전 문자열을 파싱하는 데 문제가 있었습니다. ([#6440](https://github.com/pypa/pip/issues/6440))

## 19.1 (2019-04-23)

### 기능

- 이제 구성 파일을 `sys.prefix` 아래에도 저장할 수 있습니다. ([#5060](https://github.com/pypa/pip/issues/5060))
- 내보낼 때 Bazaar 브랜치의 불필요한 로컬 복제본을 만들지 않습니다. ([#5443](https://github.com/pypa/pip/issues/5443))
- pip이 CI에서 실행 중인 것으로 보이는지를 pip의 User-Agent 문자열에 포함합니다. ([#5499](https://github.com/pypa/pip/issues/5499))
- 이제 `PIP_USER_AGENT_USER_DATA` 환경 변수를 사용해 pip의 User-Agent에 사용자 정의 (JSON 인코딩) 문자열을 추가할 수 있습니다. ([#5549](https://github.com/pypa/pip/issues/5549))
- 일관성을 위해 `--no-cache-dir`을 전달해도 더 이상 휠의 빌드 여부에 영향을 주지 않습니다. 이 경우 임시 디렉터리를 사용합니다. ([#5749](https://github.com/pypa/pip/issues/5749))
- `subprocess` 로그 메시지의 명령 인수를 이제 `shlex.quote()`로 인용 처리합니다. ([#6290](https://github.com/pypa/pip/issues/6290))
- 로그 출력의 경고 메시지와 오류 메시지 앞에 WARNING과 ERROR를 붙입니다. ([#6298](https://github.com/pypa/pip/issues/6298))
- PEP 517 빌드에서 `--build-options`를 사용하면 이제 옵션을 조용히 무시하는 대신 오류와 함께 실패합니다. ([#6305](https://github.com/pypa/pip/issues/6305))
- `pyproject.toml` 방식(PEP 517)의 소스 트리를 `--editable` 모드로 설치하려 하면 유용한 정보를 담은 메시지와 함께 오류로 종료합니다. ([#6314](https://github.com/pypa/pip/issues/6314))
- 패키지를 다운로드할 때 가독성을 높이기 위해 이제 예상 완료 시간과 평균 속도를 1초에 한 번만 갱신합니다. ([#6319](https://github.com/pypa/pip/issues/6319))

### 버그 수정

- pip이 하위 프로세스로 실행하는 VCS 명령(예: `git`, `hg` 등)의 stdout과 stderr이 더 이상 pip의 stdout에 섞이지 않습니다. ([#1219](https://github.com/pypa/pip/issues/1219))
- 의존성의 내장을 해제했을 때의 requests 예외 처리를 수정했습니다. ([#4195](https://github.com/pypa/pip/issues/4195))
- 현재 설치된 버전이 안정 버전이면 pip의 자체 버전 검사가 사전 릴리스로의 업그레이드를 권장하지 않게 했습니다. ([#5175](https://github.com/pypa/pip/issues/5175))
- URL이 없는 의존성에서 비롯된 요구 사항을 URL로 설치할 때 발생하던 비정상 종료를 수정했습니다. ([#5889](https://github.com/pypa/pip/issues/5889))
- 파일 URI 처리를 개선했습니다. file://localhost/…를 올바르게 처리하고, Unix에서 UNC 경로를 사용하려 하지 않습니다. ([#5892](https://github.com/pypa/pip/issues/5892))
- 잘못된 인코딩에서 발생하던 `utils.encoding.auto_decode()`의 `LookupError`를 수정했습니다. `utils.encoding.auto_decode()`는 리틀 엔디언에서 빅 엔디언 BOM 바이트 문자열을 디코딩하거나 그 반대의 경우에 제대로 동작하지 않았습니다. ([#6054](https://github.com/pypa/pip/issues/6054))
- IPv6 주소의 잘못된 URL 인용 처리를 수정했습니다. ([#6285](https://github.com/pypa/pip/issues/6285))
- `pip -v`를 사용할 때 추가 인덱스 URL의 비밀번호를 가립니다. ([#6295](https://github.com/pypa/pip/issues/6295))
- 스피너가 필요 없는 하위 프로세스 호출 뒤에는 스피너가 더 이상 완료 메시지를 표시하지 않습니다. 또한 성공한 일부 Git 하위 프로세스 호출 뒤에 오류를 잘못 보고하지 않습니다. ([#6312](https://github.com/pypa/pip/issues/6312))
- `pyproject.toml`이 있지만 PEP 517이 소스 트리를 `pyproject.toml` 방식으로 취급하도록 요구하지 않을 때, 설치 중 편집 가능한 모드의 처리를 수정했습니다. ([#6370](https://github.com/pypa/pip/issues/6370))
- 잘못된 요구 사항을 처리할 때 발생하던 `NameError`를 수정했습니다. ([#6419](https://github.com/pypa/pip/issues/6419))

### 내장 라이브러리

- certifi를 2019.3.9로 업그레이드했습니다.
- distro를 1.4.0으로 업그레이드했습니다.
- progress를 1.5로 업그레이드했습니다.
- pyparsing을 2.4.0으로 업그레이드했습니다.
- pkg_resources를 41.0.1로 업그레이드했습니다 (setuptools 경유).

### 문서 개선

- 텍스트에 `--find-links` 같은 긴 옵션을 표시할 때 대시가 올바르게 렌더링되게 했습니다. ([#6422](https://github.com/pypa/pip/issues/6422))

## 19.0.3 (2019-02-20)

### 버그 수정

- 휠의 레거시 빌드가 실패할 때 `IndexError`로 발생하던 비정상 종료를 수정했습니다. ([#6252](https://github.com/pypa/pip/issues/6252))
- 휠을 설치할 때 설치된 파일의 RECORD 파일에 있는 파일 이름이 갱신되지 않던, 19.0.2에서 도입된 회귀를 수정했습니다. ([#6266](https://github.com/pypa/pip/issues/6266))

## 19.0.2 (2019-02-09)

### 버그 수정

- 내부적으로 빌드 디렉터리를 마무리 처리하지 않아, `--no-cache-dir`을 사용하는 PEP 517 기반 빌드가 일부 상황에서 `AssertionError`로 실패하던 비정상 종료를 수정했습니다. ([#6197](https://github.com/pypa/pip/issues/6197))
- `pyproject.toml`은 있지만 `setup.py`가 없는 디렉터리를 편집 가능하게 설치하려 할 때 더 나은 오류 메시지를 제공합니다. ([#6170](https://github.com/pypa/pip/issues/6170))
- `build-backend`를 명시적으로 지정하지 않고 `pyproject.toml` 파일을 제공하는 프로젝트에 사용되는 암시적 기본 백엔드가 이제 `setup.py`를 직접 실행하는 것에 더 가깝게 동작하므로, `pip` 19.0으로 설치할 수 없던 프로젝트와의 호환성이 복원될 것입니다. 이에 따라 이러한 빌드에 필요한 `setuptools`의 최소 버전이 40.8.0으로 올라갔습니다. ([#6163](https://github.com/pypa/pip/issues/6163))
- 요소가 세 개를 넘는 `RECORD` 줄을 허용하고 경고를 표시합니다. ([#6165](https://github.com/pypa/pip/issues/6165))
- 쓸 수 없는 디렉터리에서 `AdjacentTempDirectory`가 제거 명령을 멈추게 하는 대신 실패합니다. ([#6169](https://github.com/pypa/pip/issues/6169))
- 실패한 제거가 더 안정적으로 롤백되고 이름 충돌을 더 잘 피하게 했습니다. ([#6194](https://github.com/pypa/pip/issues/6194))
- PEP 517 배포판을 빌드할 때 올바른 휠 파일이 복사되도록 보장합니다. ([#6196](https://github.com/pypa/pip/issues/6196))
- Python 2 지원 종료 경고가 이제 지원 종료 계획을 발표한 구현인 CPython에서만 표시됩니다. ([#6207](https://github.com/pypa/pip/issues/6207))

### 문서 개선

- README와 문서 색인을 다시 작성했습니다. ([#5815](https://github.com/pypa/pip/issues/5815))

## 19.0.1 (2019-01-23)

### 버그 수정

- PEP 517 배포판에 --no-cache-dir을 사용할 때 발생하던 비정상 종료를 수정했습니다. ([#6158](https://github.com/pypa/pip/issues/6158), [#6171](https://github.com/pypa/pip/issues/6171))

## 19.0 (2019-01-22)

### 사용 중단과 제거

- Python 3.4 지원을 사용 중단했습니다. ([#6106](https://github.com/pypa/pip/issues/6106))
- 임박한 Python 2.7 지원 종료를 알리고 사용자에게 Python 3으로의 마이그레이션을 시작하도록 안내하기 위해 Python 2.7에서 경고를 출력하기 시작했습니다. ([#6148](https://github.com/pypa/pip/issues/6148))
- 사용 중단된 `--process-dependency-links` 옵션을 제거했습니다. ([#6060](https://github.com/pypa/pip/issues/6060))
- freeze 중 의존성 링크를 기반으로 편집 가능한 SVN 설치를 감지하던 사용 중단된 기능을 제거했습니다. ([#5866](https://github.com/pypa/pip/issues/5866))

### 기능

- PEP 517을 구현했습니다(프로젝트가 pyproject.toml을 통해 빌드 백엔드를 지정할 수 있게 함). ([#5743](https://github.com/pypa/pip/issues/5743))
- manylinux2010 플랫폼 태그 지원을 구현했습니다. manylinux2010은 manylinux1의 후속입니다. 신중하게 컴파일된 바이너리 휠을 호환되는 Linux 플랫폼에 설치할 수 있게 합니다. ([#5008](https://github.com/pypa/pip/issues/5008))
- 빌드 격리를 개선했습니다. `.pth` 파일을 처리하여 Python 3.2 이하에서 네임스페이스 패키지를 올바르게 지원합니다. ([#5656](https://github.com/pypa/pip/issues/5656))
- 패키지가 설치되어 있지 않으면 freeze 경고에 패키지 이름을 포함합니다. ([#5943](https://github.com/pypa/pip/issues/5943))
- 기존 로컬 디렉터리를 가리키는 `--[extra-]index-url` 값을 버릴 때 경고합니다. ([#5827](https://github.com/pypa/pip/issues/5827))
- pip의 `--log` 파일의 각 줄 앞에 타임스탬프를 붙입니다. ([#6141](https://github.com/pypa/pip/issues/6141))

### 버그 수정

- 패키지를 제거할 때 지나치게 긴 임시 경로를 만들지 않습니다. ([#3055](https://github.com/pypa/pip/issues/3055))
- 여러 로그 메시지의 URL에서 비밀번호를 가립니다. ([#4746](https://github.com/pypa/pip/issues/4746), [#6124](https://github.com/pypa/pip/issues/6124))
- 패키지를 제거할 때 지나치게 긴 임시 경로를 만들지 않습니다. ([#3055](https://github.com/pypa/pip/issues/3055))
- 잘못된 요구 사항이 주어졌을 때 스택 트레이스를 출력하지 않습니다. ([#5147](https://github.com/pypa/pip/issues/5147))
- URL에 대해 사용자 이름/비밀번호가 통하지 않으면 401 경고를 표시합니다. ([#4833](https://github.com/pypa/pip/issues/4833))
- 일부 인덱스에 연결할 수 없을 때 pip이 조용히 실패하게 만들던, `PackageFinder`에서 발생하는 `requests.exceptions.RetryError`를 처리합니다. ([#5270](https://github.com/pypa/pip/issues/5270), [#5483](https://github.com/pypa/pip/issues/5483))
- 끊어진 stdout 파이프를 더 매끄럽게 처리합니다(예: `pip list | head`를 실행할 때). ([#4170](https://github.com/pypa/pip/issues/4170))
- `PIP_NO_CACHE_DIR=yes`를 설정할 때 발생하던 비정상 종료를 수정했습니다. ([#5385](https://github.com/pypa/pip/issues/5385))
- 설치된 패키지를 확인할 때 파싱할 수 없는 요구 사항으로 인해 발생하던 비정상 종료를 수정했습니다. ([#5839](https://github.com/pypa/pip/issues/5839))
- 아카이브와 비슷한 이름의 디렉터리를 패키지 소스로 사용할 때의 콘텐츠 유형 감지를 수정했습니다. ([#5838](https://github.com/pypa/pip/issues/5838))
- `pip list --outdated --not-required`에서 설치된 패키지의 의존성이 아닌 오래된 패키지를 나열하는 기능을 수정했습니다. ([#5737](https://github.com/pypa/pip/issues/5737))
- 일부 패키지를 설치할 때 `move_wheel_files()`에서 발생하던 정렬 `TypeError`를 수정했습니다. ([#5868](https://github.com/pypa/pip/issues/5868))
- `python src/pip ...`으로 pip을 실행하는 기능의 지원을 수정했습니다. ([#5841](https://github.com/pypa/pip/issues/5841))
- 큰 파일이 포함된 휠을 설치할 때의 메모리 사용량을 크게 줄였습니다. ([#5848](https://github.com/pypa/pip/issues/5848))
- VCS가 아닌 편집 가능한 설치를 이제 편집 가능한 상태로 freeze합니다. ([#5031](https://github.com/pypa/pip/issues/5031))
- 원격 저장소가 없는 편집 가능한 Git 설치를 이제 편집 가능한 상태로 freeze합니다. ([#4759](https://github.com/pypa/pip/issues/4759))
- `pip install`에 전달된 정규화된 패키지 이름과 일치시킬 수 있도록 sdist 파일 이름을 정규화합니다. ([#5870](https://github.com/pypa/pip/issues/5870))
- SVN URL 자격 증명의 특수 문자를 올바르게 디코딩합니다. ([#5968](https://github.com/pypa/pip/issues/5968))
- `PIP_NO_CACHE_DIR`이 `"true"`, `"yes"`, `"1"` 등 참으로 간주되는 값에서도 캐시를 비활성화하게 했습니다. ([#5735](https://github.com/pypa/pip/issues/5735))

### 내장 라이브러리

- 내장된 서드파티 라이브러리의 라이선스 전문을 포함합니다. ([#5213](https://github.com/pypa/pip/issues/5213))
- certifi를 2018.11.29로 업그레이드했습니다.
- colorama를 0.4.1로 업그레이드했습니다.
- distlib을 0.2.8로 업그레이드했습니다.
- idna를 2.8로 업그레이드했습니다.
- packaging을 19.0으로 업그레이드했습니다.
- pep517을 0.5.0으로 업그레이드했습니다.
- pkg_resources를 40.6.3으로 업그레이드했습니다 (setuptools 경유).
- pyparsing을 2.3.1로 업그레이드했습니다.
- pytoml을 0.1.20으로 업그레이드했습니다.
- requests를 2.21.0으로 업그레이드했습니다.
- six를 1.12.0으로 업그레이드했습니다.
- urllib3을 1.24.1로 업그레이드했습니다.

### 문서 개선

- 문서에 내장(vendoring) 정책을 포함했습니다. ([#5958](https://github.com/pypa/pip/issues/5958))
- 소스에서 pip을 실행하는 방법을 개발 문서에 추가했습니다. ([#5949](https://github.com/pypa/pip/issues/5949))
- 제거된 `#egg=<name>-<version>` 기능에 대한 언급을 제거했습니다. ([#5888](https://github.com/pypa/pip/issues/5888))
- HTML 사용법 문서에서 명령 이름이 누락되던 문제를 수정했습니다. ([#5984](https://github.com/pypa/pip/issues/5984))

## 18.1 (2018-10-05)

### 기능

- PEP 508 URL 요구 사항을 의존성으로 사용할 수 있게 했습니다.

  보안 조치로서, PyPI에서 설치하는 패키지가 PyPI에 호스팅되지 않은 패키지에 의존하면 pip이 예외를 발생시킵니다. 앞으로 PyPI는 이러한 외부 URL 의존성이 있는 패키지의 업로드를 직접 차단할 예정입니다. ([#4187](https://github.com/pypa/pip/issues/4187))
- --target으로 설치할 때 배포 옵션(--abi, --python-version, --platform, --implementation)을 허용합니다. ([#5355](https://github.com/pypa/pip/issues/5355))
- 사용자 이름이 포함된 `svn+ssh` URL을 `pip install -e`에 전달하는 것을 지원합니다. ([#5375](https://github.com/pypa/pip/issues/5375))
- 이제 pip은 휠 파일에서 설치할 때 RECORD 파일이 정렬되도록 보장합니다. ([#5525](https://github.com/pypa/pip/issues/5525))
- Python 3.7 지원을 추가했습니다. ([#5561](https://github.com/pypa/pip/issues/5561))
- 형식이 잘못된 구성 파일에 대해 이제 트레이스백 대신 도움이 되는 오류 메시지를 표시합니다. ([#5798](https://github.com/pypa/pip/issues/5798))

### 버그 수정

- 편집 가능한 Git 설치를 할 때 올바른 브랜치를 체크아웃합니다. ([#2037](https://github.com/pypa/pip/issues/2037))
- 자체 버전 검사를 모든 실행에서 시도했다가 옵션이 없어 실패하는 대신, 인덱스에 접근할 수 있는 명령에서만 실행합니다. ([#5433](https://github.com/pypa/pip/issues/5433))
- 기존 설치 위에 Git ref를 설치할 수 있게 했습니다. ([#5624](https://github.com/pypa/pip/issues/5624))
- 구성 옵션의 값이 잘못되었을 때 더 나은 오류 메시지를 표시합니다. ([#5644](https://github.com/pypa/pip/issues/5644))
- 캐시된 simple API 페이지를 최대 10분 동안 무조건 캐시하는 대신 항상 다시 검증합니다. ([#5670](https://github.com/pypa/pip/issues/5670))
- 캐시가 비활성화되어 있으면 자체 버전 검사 정보를 캐시하지 않습니다. ([#5679](https://github.com/pypa/pip/issues/5679))
- CLI에서 플래그 뒤에 자동 완성을 사용할 때 트레이스백을 출력하지 않습니다. ([#5751](https://github.com/pypa/pip/issues/5751))
- pip이 패키지 이름을 추측해야 할 때 egg 이름을 잘못 파싱하던 문제를 수정했습니다. ([#5819](https://github.com/pypa/pip/issues/5819))

### 내장 라이브러리

- certifi를 2018.8.24로 업그레이드했습니다.
- packaging을 18.0으로 업그레이드했습니다.
- pyparsing을 2.2.1로 업그레이드했습니다.
- pep517 버전 0.2를 추가했습니다.
- pytoml을 0.1.19로 업그레이드했습니다.
- pkg_resources를 40.4.3으로 업그레이드했습니다 (setuptools 경유).

### 문서 개선

- 사용자 가이드의 “요구 사항 파일” 참조를 수정했습니다. ([#user_guide_fix_requirements_file_ref](https://github.com/pypa/pip/issues/user_guide_fix_requirements_file_ref))

## 18.0 (2018-07-22)

### 프로세스

- 달력 기반 버전 관리 체계로 전환했습니다.
- 최소 6개월 동안 사용 중단 경고를 제공하는 것으로 사용 중단 절차를 공식 문서화했습니다.
- NEWS 조각 작성 스타일을 채택하고 문서화했습니다.
- 버그 수정이 아닌 새 pip 버전을 3개월마다 출시하는 방식으로 전환했습니다.

### 사용 중단과 제거

- pip list에서 레거시 형식을 제거했습니다. (#3651, #3654)
- Python 3.3 지원을 중단했습니다. (#3796)
- #egg 프래그먼트의 접미사를 정리하는 기능의 지원을 제거했습니다. (#4174)
- 이전 get-pip.py 위치를 위한 shim을 제거했습니다. (#5520)

  지난 2년 동안 이 shim은 사용자에게 더 새로운 <https://bootstrap.pypa.io/get-pip.py> 위치를 사용하도록 안내하기만 했습니다.

### 기능

- 더 새로운 소스 패키지보다 더 오래된 휠을 우선하는 새 --prefer-binary 플래그를 도입했습니다. (#3785)
- 메타변수가 `<file>`, `<dir>`, `<path>`인 옵션 뒤의 파일 이름 완성에 대한 자동 완성 기능을 개선했습니다. (#4842, #5125)
- PEP 518 빌드 의존성을 소스에서 설치하는 기능의 지원을 추가했습니다. (#5229)
- only-if-needed 전략 때문에 업그레이드를 건너뛸 때의 상태 메시지를 개선했습니다. (#5319)

### 버그 수정

- virtualenv 전용 파일을 사용하지 않고 cache-dir을 따르도록 pip의 자체 검사 로직을 업데이트했습니다. (#3905)
- 휠 패키지의 컴파일된 pyo 파일을 제거합니다. (#4471)
- 새로 설치된 패키지 버전의 출력 속도를 높였습니다. (#5127)
- 설치 시점의 의존성 경고를 직접 의존하는 패키지로 제한했습니다. (#5196, #5457)

  전체 패키지 집합에 대해 경고하자 사용자가 pip이 왜 이런 경고를 출력하는지 혼란스러워했습니다.
- PEP 518 빌드 요구 사항의 처리를 개선하여 환경 마커와 extras를 지원합니다. (#5230, #5265)
- 기본 인증을 사용하는 인덱스를 이용할 때 로그 메시지에서 사용자 이름/비밀번호를 제거합니다. (#5249)
- 거짓 음성을 피하기 위해 PATH 디렉터리 끝의 os.sep을 제거합니다. (#5293)
- “pip을 사용해 pip 자체를 수정하지 마세요” 검사 때문에 “pip wheel pip”이 차단되던 문제를 수정했습니다. (#5311, #5312)
- 다른 패키지 관리자로 설치된 경우 pip의 버전 검사(와 업그레이드 메시지)를 비활성화합니다. (#5346)

  이는 Linux 배포판에서 더 잘 동작합니다. 이런 배포판에서는 pip의 업그레이드 메시지를 본 사용자가 OS의 패키지 관리자가 관리해야 할 파일을 수정하는 방식으로 pip을 실행할 수 있기 때문입니다.
- 휠 설치 중 기존 파일을 덮어쓸 때 파일이 있는지 확인하고 먼저 연결을 해제(unlink)합니다. (#5366)
- PKG-INFO에 나열된 파일을 찾을 수 없을 때의 오류 메시지를 더 구체적으로 개선했습니다. (#5381)
- `pyproject.toml`을 항상 UTF-8로 읽습니다. 이로써 Windows와 Python 2에서의 유니코드 처리가 수정됩니다. (#5482)
- 스크립트 위치 경고를 생성하는 동안 PATH가 설정되어 있지 않으면 발생하던 비정상 종료를 수정했습니다. (#5558)
- build-system 테이블이 비어 있는 `pyproject.toml` 파일을 가진 패키지를 허용하지 않습니다. (#5627)

### 내장 라이브러리

- CacheControl을 0.12.5로 업그레이드했습니다.
- certifi를 2018.4.16으로 업그레이드했습니다.
- distro를 1.3.0으로 업그레이드했습니다.
- idna를 2.7로 업그레이드했습니다.
- ipaddress를 1.0.22로 업그레이드했습니다.
- pkg_resources를 39.2.0으로 업그레이드했습니다 (setuptools 경유).
- progress를 1.4로 업그레이드했습니다.
- pytoml을 0.1.16으로 업그레이드했습니다.
- requests를 2.19.1로 업그레이드했습니다.
- urllib3을 1.23으로 업그레이드했습니다.

### 문서 개선

- 프록시 서버와 함께 pip을 사용하는 방법을 문서화했습니다. (#512, #5574)
- pip show의 출력이 RFC를 준수하는 메일 헤더 형식이라는 점을 문서화했습니다. (#5261)

## 10.0.1 (2018-04-19)

### 기능

- 기본 저장소를 <https://pypi.org/> 에서 실행되는 새 “PyPI 2.0”으로 전환했습니다. (#5214)

### 버그 수정

- Windows에서 이름을 바꾸지 않으면 get-pip.py를 사용할 수 없던 버그를 수정했습니다. (#5219)
- Python 2.7의 이전 버전에서 캐시를 불러올 때 발생하던 TypeError를 수정했습니다. (#5231)
- 설치 중 EnvironmentError가 발생할 때의 오류 메시지를 수정하고 개선했습니다. (#5237)
- VCS 요구 사항에서 다시 설치할 때 발생하던 비정상 종료를 수정했습니다. (#5251)
- pip이 사용자 site에 설치되어 있을 때의 PEP 518 지원을 수정했습니다. (#5524)

### 내장 라이브러리

- distlib을 0.2.7로 업그레이드했습니다.

## 10.0.0 (2018-04-14)

### 버그 수정

- 불완전한 이름 정규화로 인한 거짓 양성 설치 경고를 방지합니다. (#5134)
- 짧은 SHA로 Git에서 설치하면 실패하던 문제를 수정했습니다. (#5140)
- pip check 또는 pip install로 충돌을 확인할 때 사전 릴리스 버전을 허용합니다. (#5141)
- `ioctl(fd, termios.TIOCGWINSZ, ...)`에는 8바이트의 데이터가 필요합니다. (#5150)
- sys.executable이 들어 있는 디렉터리에 설치할 때는 스크립트 위치에 대해 경고하지 않습니다. virtualenv를 활성화하지 않고 ‘pip install’을 실행하는 경우가 이에 해당합니다. (#5157)
- PEP 518 지원을 수정했습니다. (#5188)
- `--target`이 지정되면 스크립트 위치에 대해 경고하지 않습니다. (#5203)

## 10.0.0b2 (2018-04-02)

### 버그 수정

- CA 번들의 줄 끝을 수정했습니다. 10.0.0b1이 실수로 Windows 줄 끝으로 릴리스되었습니다. (#5131)

## 10.0.0b1 (2018-03-31)

### 사용 중단과 제거

- `pip install`에서 사용 중단된 `--egg` 매개변수를 제거했습니다. (#1749)
- distutils로 설치된 프로젝트를 제거하는 기능의 지원을 없앴습니다. distutils로 설치된 프로젝트에는 어떤 파일이 해당 설치에 속하는지 나타내는 메타데이터가 없습니다. 따라서 실제 파일은 모두 남겨 둔 채 설치되었다고 알리는 메타데이터만 제거하는 것이 아니라 *실제로* 제거하는 것은 불가능합니다. (#2386)
- `pip install`에서 사용 중단된 `--download` 옵션을 제거했습니다. (#2643)
- `pip install`과 `pip wheel`에서 사용 중단된 --(no-)use-wheel 플래그를 제거했습니다. (#2699)
- 사용 중단된 `--allow-external`, `--allow-all-external`, `--allow-unverified` 옵션을 제거했습니다. (#3070)
- `pip list`의 기본값을 columns 형식으로 전환하고 레거시 형식을 사용 중단했습니다. (#3654, #3686)
- Python 3.3 지원을 사용 중단했습니다. (#3796)
- 사용 중단된 `--default-vcs` 옵션을 제거했습니다. (#4052)
- 테스트를 실행하는 지원 수단으로 유지 관리되지 않고 있었으므로 sdist에서 `setup.py test` 지원을 제거했습니다. (#4203)
- Python 2.6 지원을 중단했습니다. (#4343)
- 의미가 없었으므로 pip download에서 --editable 플래그를 제거했습니다. (#4362)
- `pip freeze`에서 의존성 링크를 기반으로 한 SVN 감지를 사용 중단했습니다. (#4449)
- pip의 모든 API를 pip._internal 패키지로 옮겨, 현재 pip에 공개 API가 없다는 사실을 제대로 반영했습니다. (#4696, #4700)

### 기능

- `pip download`, `pip install`, `pip wheel` 명령에 --progress-bar <progress_bar>를 추가하여 특정 진행 표시기를 선택할 수 있게 했습니다. 완전히 숨기려면(예: CI 환경) [``](#id1)--progress-bar off```를 사용하세요. (#2369, #2756)
- pip에 --no-color를 추가했습니다. 이 플래그가 감지되면 모든 색상 출력을 비활성화합니다. (#2449)
- 이제 pip uninstall은 요구 사항이 없으면 이를 무시하고 경고를 출력합니다. (#3016, #4642)
- HTTP 캐시의 메모리 및 디스크 효율을 개선했습니다. (#3515)
- pyproject.toml에 빌드 의존성을 지정하는 패키지를 지원합니다([PEP 518](https://www.python.org/dev/peps/pep-0518/) 참고). 이 방식으로 하나 이상의 빌드 의존성을 지정한 패키지는 해당 의존성이 설치된 격리된 환경에서 휠로 빌드됩니다. (#3691)
- 이제 pip은 모든 플랫폼에서 `${VARIABLE}` 구문만 사용하는 요구 사항 파일의 환경 변수 확장을 지원합니다. (#3728)
- -q와 -v의 조합이 합리적으로 동작하게 했습니다. 따라서 이슈에서 언급된 경고는 필요하지 않습니다. (#4008)
- 설치된 패키지 목록에서 편집 가능한 패키지를 제외하도록 `pip freeze`와 `pip list`에 --exclude-editable을 추가했습니다. (#4015, #4016)
- 흔히 발생하는 `pip install ./requirements.txt` 사례의 오류 메시지를 개선했습니다. (#4127)
- PEP 508의 새 `@ url` 구문 지원을 추가했습니다. (#4175)
- BigQuery로 전송되는 통계에 setuptools 버전을 추가했습니다. (#4209)
- 요구 사항 파일을 사용할 때 해시 오류를 일으킨 줄을 보고합니다. (#4227)
- 구성 파일을 관리하는 pip config 명령을 추가했습니다. (#4240)
- `--no-deps`가 설정되어 있으면 특정 플랫폼을 지정해 `pip download`를 사용할 수 있게 했습니다. (#4289)
- 휠 버전의 빌드 번호를 지원하고, 빌드 번호를 이용한 정렬을 지원합니다. (#4299)
- 인터넷에 연결되지 않은 환경의 로컬 미러를 최신 버전에 대한 신뢰할 수 있는 원본으로 사용할 수 있도록, pip outdated가 PackageFinder로 버전을 조회하게 변경했습니다. (#4336)
- 이제 pip은 간헐적인 실패에 대해 더 많은 HTTP 상태 코드에서 재시도합니다. 이전에는 표준인 503에서만 재시도했습니다. 이제 500(AWS S3의 일시적 실패), 520과 527(Cloudflare의 일시적 실패)에서도 재시도합니다. (#4473)
- 이제 기본이 아닌 위치를 사용하면 pip이 패키지를 찾는 위치를 표시합니다. (#4483)
- Windows에서 pip을 수정하려면 어떤 명령을 실행해야 하는지 알려 주는 메시지를 표시합니다. (#4490)
- pip의 man 페이지를 추가했습니다. (#4491)
- 제거 명령의 기본 출력을 덜 장황하게 했습니다. (#4493)
- 기본 업그레이드 전략을 ‘only-if-needed’로 전환했습니다. (#4500)
- 이제 로컬 디렉터리나 VCS URL에서 설치하면 `setup.py install`을 실행하는 대신 설치할 휠을 빌드합니다. 이러한 소스에서 빌드한 휠은 캐시하지 않습니다. (#4501)
- Git에서 의존성을 설치할 때 이름이 커밋 해시처럼 보이면 경고를 로그로 남기지 않습니다. (#4507)
- 이제 pip이 휠의 스크립트를 PATH 밖에 설치하면 경고를 표시합니다. 이 경고는 새 --no-warn-script-location 옵션으로 숨길 수 있습니다. (#4553)
- 이제 Windows에서 슬래시를 사용해 로컬 패키지를 참조할 수 있습니다. (#4563)
- pip show에 새 Required-by 필드가 생겼습니다. 이 필드는 현재 설치된 패키지 중 표시된 패키지에 의존하는 패키지를 나열합니다. (#4564)
- 명령줄 자동 완성 엔진이 이제 `pip show`에서 설치된 배포판 이름을 자동 완성합니다. (#4749)
- 문서 테마를 Python 문서와 일관되도록 변경했습니다. (#4758)
- 짧은 옵션의 자동 완성을 추가했습니다. (#4954)
- ‘setup.py develop’을 pep518 빌드 환경 안에서 실행합니다. (#4999)
- 이제 pip install이 호환되지 않는 버전의 의존성을 설치하면 오류 메시지를 출력합니다. (#5000)
- ‘pip list’에서 pip으로 설치한 패키지와 시스템 패키지 관리자로 설치한 패키지를 구별하는 방법을 추가했습니다. 구체적으로, 패키지에 해당 메타데이터가 있으면 ‘pip list -v’가 패키지의 설치 프로그램도 표시합니다. (#949)
- list 명령을 “-v” 옵션과 함께 실행하면 설치 위치를 표시합니다. (#979)

### 버그 수정

- `GIT_DIR`과 `GIT_WORK_TREE` 환경 변수가 설정되어 있어도 pip이 동작하게 했습니다. (#1130)
- `pip install --force-reinstall`에 `--upgrade`를 전달할 필요가 없게 했습니다. (#1139)
- pip install, pip download, pip wheel을 요구 사항 없이 호출하면 실패 종료 상태를 반환합니다. (#2720)
- 대화형 setup.py 파일이 더 이상 무기한 멈추지 않습니다. (#2732, #4982)
- 진행 표시줄이 표시되는 동안 예외가 발생하면 터미널을 올바르게 재설정합니다. (#3015)
- “URL 자격 증명에서 URL 인코딩된 문자를 지원합니다.” (#3236)
- sys.__stderr__.encoding이 존재한다고 가정하지 않습니다. (#3356)
- `easy-install.pth` 끝에 줄바꿈이 없을 때의 `pip uninstall`을 수정했습니다. (#3741)
- requirements.txt의 설치 옵션이 다른 곳으로 새어 나가지 않게 했습니다. (#3763)
- pip은 더 이상 한 패키지의 전역 옵션을 같은 요구 사항 파일의 이후 패키지로 전달하지 않습니다. (#3830)
- Git ref에서 설치하는 것을 지원합니다. (#3876)
- 이름에 콜론을 허용하기 위해 pkg_resources로 진입점 파일을 파싱합니다. (#3901)
- `-q`를 한 번 지정하면 로깅 수준이 CRITICAL이 아니라 WARNING으로 올바르게 설정됩니다. 이전 동작을 원하면 -qqq를 사용하세요. (#3994)
- 셸 자동 완성 스크립트가 이제 올바른 실행 파일 이름(예: `pip` 대신 `pip3`)을 사용합니다. (#3997)
- 내장 라이브러리의 인코딩 표기를 `utf8`에서 `utf-8`로 변경했습니다. (#4076)
- `pip install --target`을 사용할 때 data_files의 대상 디렉터리를 수정했습니다. (#4092)
- requests의 pyopenssl 비활성화를 Windows로만 제한했습니다. (Windows가 아닌 환경에서) “SNIMissingWarning / InsecurePlatformWarning not fixable with pip 9.0 / 9.0.1” 문제를 수정합니다. (#4098)
- 파일 이름의 버전이 PEP 440을 따르지 않는 휠의 설치를 지원합니다. (#4169)
- pip.utils.encoding.auto_decode에서 locale.getpreferredencoding()이 None을 반환하면 sys.getdefaultencoding()으로 대체합니다. (#4184)
- shim을 호출하기 전에 상대 경로를 절대 경로로 변환하여, 상대 경로 요구 사항에 대해 SETUPTOOLS_SHIM이 잘못 호출되던 버그를 수정했습니다. (#4208)
- 검색 결과에 최신 버전 번호를 반환합니다. (#4219)
- 권한 오류가 발생했을 때의 오류 메시지를 개선했습니다. (#4233)
- `/etc/image_version`(또는 다른 배포판 버전 파일)이 존재하는 것으로 보이지만 읽을 수 없을 때 매끄럽게 실패합니다. (#4249)
- setuptools의 의존성 중 하나를 업그레이드할 때 발생하는 경쟁 상태를 피하기 위해 부모 pip 프로세스에서 setuptools를 가져오지 않습니다. (#4264)
- 패키지가 `freeze`에 전달된 여러 요구 사항 파일에 포함되어 있을 때 나오던 잘못된 `freeze` 경고 메시지를 수정했습니다. 이제 pip은 패키지가 설치되어 있지 않다고 잘못 경고하는 대신, 패키지가 여러 번 선언되었다고 경고하고 해당 패키지가 들어 있는 각 요구 사항 파일의 이름을 나열합니다. (#4293)
- `compile`/`no-compile` 플래그의 도움말 텍스트를 일반화했습니다. (#4316)
- 현재 사용자가 `/etc`를 읽을 수 없는 경우, 하드코딩된 릴리스 파일 이름 후보 목록을 사용하여 처리합니다. (#4320)
- Python 2.7에서 `FileNotFoundError`를 잡으려고 할 때 발생하던 `NameError`를 수정했습니다. (#4322)
- USER_SITE가 올바르게 초기화되도록 했습니다. (#4437)
- Git에서 편집 가능한 패키지를 다시 설치할 때 더 이상 `master` 브랜치가 있다고 가정하지 않습니다. (#4448)
- pip에서 git을 사용하려 하지만 git이 path 환경 변수에 없어 pip이 사용할 수 없는 경우의 문제를 수정했습니다. 무엇이 잘못되었을 수 있는지 사용자에게 제안하도록 오류 메시지를 명확히 했습니다. (#4461)
- 빌드 도구의 텍스트 출력 처리를 개선했습니다(유니코드 오류 방지). (#4486)
- --prefix를 사용할 때 발생하던 “No such file or directory” 오류를 수정했습니다. (#4495)
- 명령이 --require-venv의 적용을 받지 않도록 선택할 수 있게 했습니다. 이에 따라 환경 변수 PIP_REQUIRE_VIRTUALENV가 설정되어 있어도 pip help가 동작합니다. (#4496)
- 설치 중 버전이 일치하지 않을 때의 경고 메시지를 수정했습니다. (#4655)
- 이제 pip이 설치된 파일을 결정적인 방식으로 기록하여 재현성이 향상됩니다. (#4667)
- Git url에 `pip install -e`를 실행할 때, 지정한 브랜치나 태그 이름이 우연히 현재 `HEAD` 커밋 해시의 접두사와 일치하면 업데이트에 실패하던 문제를 수정했습니다. (#4675)
- try 절에서 할당한 변수를 except 절에서 접근하여 except 절에서 정의되지 않은 변수 오류가 발생하던 문제를 수정했습니다. (#4811)
- 환경 마커 때문에 패키지를 무시할 때 로그 수준으로 warning 대신 info를 사용합니다. (#4876)
- subversion 지원의 오타를 바로잡았습니다. (#4908)
- 이제 Windows에서 Python 3을 사용할 때 터미널 크기를 올바르게 추론합니다. (#4966)
- 구성을 읽는 중 인코딩 오류가 발생하면 중단합니다. (#4976)
- `--no-user` 옵션을 추가하고 빌드 의존성을 설치할 때 사용합니다. (#5085)

### 내장 라이브러리

- appdirs를 1.4.3으로 업그레이드했습니다.
- CacheControl을 0.12.3으로 업그레이드했습니다.
- certifi 2017.7.27.1을 내장했습니다.
- chardet 3.0.4를 내장했습니다.
- colorama를 0.3.9로 업그레이드했습니다.
- distlib를 0.2.6으로 업그레이드했습니다.
- distro를 1.2.0으로 업그레이드했습니다.
- idna를 idna==2.6으로 내장했습니다.
- ipaddress를 1.0.18로 업그레이드했습니다.
- msgpack-python 0.4.8을 내장했습니다.
- 내장된 ordereddict를 제거했습니다.
- progress를 1.3으로 업그레이드했습니다.
- pyparsing을 2.2.0으로 업그레이드했습니다.
- pytoml을 0.1.14로 업그레이드했습니다.
- requests를 2.18.4로 업그레이드했습니다.
- pkg_resources를 (setuptools를 통해) 36.6.0으로 업그레이드했습니다.
- six를 1.11.0으로 업그레이드했습니다.
- urllib3 1.22를 내장했습니다.
- webencodings를 0.5.1로 업그레이드했습니다.

### 문서 개선

- --build 명령줄 옵션 사용법에 대한 문서를 추가했습니다. (#4262)
- (#4358)
- 코드에서 pip을 호출하는 방법을 문서화했으며, Python API를 제공하지 않는다는 사실도 포함했습니다. (#4743)

## 9.0.3 (2018-03-21)

- 내장된 requests가 내부의 내장 접두사 안으로만 자신을 올바르게 한정하지 못하던 오류를 수정했습니다.
- 2.6과의 호환성을 복원했습니다.

## 9.0.2 (2018-03-16)

- macOS에서 링크된 OpenSSL이 너무 오래되어 TLSv1.2를 지원하지 않으면 SecureTransport를 대신 사용합니다.

## 9.0.1 (2016-11-06)

- --format을 지정하지 않았을 때의 사용 중단 메시지가 잘못된 설정 이름(`list_format`) 대신 올바른 설정 이름(`format`)을 사용하도록 바로잡았습니다. (#4058)
- `pip check`가 로컬 배포판뿐만 아니라 사용 가능한 모든 배포판을 확인하도록 수정했습니다. (#4083)
- lsb_release에서 나온 비 ASCII 문자로 인해 발생하던 비정상 종료를 수정했습니다. (#4062)
- 내장된 의존성의 사용되지 않는 모듈에 있던 SyntaxError를 수정했습니다. (#4059)
- Windows의 UNC 경로를 수정했습니다. (#4064)

## 9.0.0 (2016-11-02)

- **하위 호환 불가** URL에서 요구 사항 이름을 자동 감지하려는 시도를 제거했습니다. URL에는 `#egg=`로 이름을 포함해야 합니다.
- **사용 중단** `pip install --egg`는 사용이 중단되었으며 향후 제거될 예정입니다. 이 “기능”에는 단점이 아주 많으며, pip의 다른 거의 모든 기능을 미묘하고 진단하기 어려운 방식으로 망가뜨립니다.
- **사용 중단** `--default-vcs` 옵션. (#4052)
- **경고** 패키지 저장소가 청크 응답을 허용하는 경우, pip 9 캐시는 이전 pip 버전과의 상위 호환성을 깨뜨릴 수 있습니다. (#4078)
- 의존성 업그레이드를 관리하는 방식을 제어하는 `--upgrade-strategy` 옵션을 `pip install`에 추가했습니다. (#3972)
- 설치된 패키지의 의존성을 확인하는 `pip check` 명령을 추가했습니다. (#3750)
- 파일/디렉터리가 존재하는 경우 사용자가 pip 작업을 중단할 수 있는 옵션을 추가했습니다.
- Appveyor CI를 추가했습니다.
- 같은 패키지를 편집 가능한 방식으로 설치할 때 기존 패키지를 제거합니다. (#1548)
- `pip show`의 출력이 기본적으로 더 간결해졌습니다. `--verbose`는 여러 줄 필드를 출력합니다. (#3858)
- `pip list`에 선택적 열 형식을 추가했습니다. (#3651)
- 다른 패키지의 의존성이 아닌 패키지를 나열하는 `--not-required` 옵션을 `pip list`에 추가했습니다.
- `/tmp` 디렉터리가 심볼릭 링크인 시스템에서 numpy와 같은 사용자 지정 빌드가 실패하던 문제를 수정했습니다. (#3701)
- `pip freeze`의 회귀를 수정했습니다. git remote가 둘 이상이면 `origin`이라는 remote에 우선순위를 부여합니다. (#3708, #3616).
- 유효하지 않은 요구 사항이 설치된 상태에서 `pip freeze`를 호출할 때 발생하던 비정상 종료를 수정했습니다. (#3704, #3681)
- `pip freeze`에서 여러 `--requirement` 파일을 허용합니다. (#3703)
- pep-503의 `data-requires-python`을 구현했습니다. 릴리스 링크에 이 필드가 있으면, 요구 사항을 충족하지 않는 Python 버전에 설치할 때 pip이 해당 다운로드를 무시합니다.
- 이제 `pip wheel`이 편집 가능한 패키지에도 동작합니다(이전에는 편집 가능한 의존성에만 동작했습니다). 이에 따라 편집 가능한 요구 사항이 있을 때 `pip freeze`의 결과에 `pip wheel`을 실행할 수 있습니다. (#3695, #3291)
- `.netrc` 파일에서 자격 증명을 불러옵니다. (#3715, #3569)
- `pip download`에 `--platform`, `--python-version`, `--implementation`, `--abi` 매개변수를 추가했습니다. 이를 통해 유틸리티와 고급 사용자가 pip을 실행 중인 인터프리터가 아닌 다른 인터프리터용 배포판을 모을 수 있습니다. (#3760)
- venv/bin/python이 끊어진 심볼릭 링크인 경우에도 가상 환경 검사를 건너뜁니다.
- `fish` 셸에 대한 `pip completion` 지원을 추가했습니다.
- Windows의 Python 2에서 사용자 이름이나 호스트 이름에 비 ASCII 문자가 포함된 경우의 문제를 수정했습니다. (#3463, #3970, #4000)
- `git fetch --tags`를 사용하여 평소에 가져오는 모든 것에 더해 태그도 가져옵니다. 이는 git 요구 사항 url이 브랜치에 없는 태그나 커밋을 가리키는 경우에 필요합니다. (#3791)
- `pip show`에서 패키지 이름을 사용하기 전에 정규화합니다. (#3976)
- Requires-Python이 실행 중인 버전과 일치하지 않으면 예외를 발생시키며, 우회 수단으로 `--ignore-requires-python` 옵션을 추가했습니다. (#3846)
- 일부 특수한 경우에 업그레이드를 수행할 때 설치된 버전을 올바르게 보고합니다. (#2382
- `pip search`에 `--index` 플래그의 축약형인 `-i`를 추가했습니다.
- requests에서 C 의존성을 선택적으로 불러오지 않습니다. (#1840, #2930, #3024)
- SVN url을 `svn`에 전달하기 전에 인증 정보를 제거합니다. (#3697, #3209)
- `--target` 옵션을 사용할 때 platlib에도 설치합니다. (#3694, #3682)
- `pip freeze`에 전달하는 요구 사항 파일에서 인라인 주석을 사용할 수 있는 기능을 복원했습니다. (#3680)

## 8.1.2 (2016-05-10)

- 로캘이 초기화되지 않은 시스템에서 발생하던 회귀를 수정했습니다. (#3575)
- 필요한 휠이 지원되는지 판단하기 전에 환경 마커를 사용하여 패키지를 걸러냅니다. (#3254)
- 실제 환경에서 볼 수 있는 다양한 glibc 버전에 대해 manylinux1 지원을 위한 glibc 구문 분석을 더 견고하게 했습니다. (#3588)
- 레거시 방식과 PEP 508 방식의 환경 마커를 완전히 지원하도록 환경 마커 지원을 업데이트했습니다. (#3624)
- `--log` 파일에는 항상 디버그 로깅을 사용합니다. (#3351)
- 터미널 창이 극도로 좁은 경우 검색 결과의 줄바꿈을 시도하지 않습니다. (#3655)

## 8.1.1 (2016-03-17)

- Python 2에서 비 ASCII 요구 사항 파일과 관련된 회귀를 수정하고, 요구 사항 파일의 인코딩 헤더 지원을 추가했습니다. (#3548, #3547)

## 8.1.0 (2016-03-05)

- manylinux1 플랫폼 태그 지원을 추가하는 PEP 513을 구현하여, 신중하게 컴파일된 바이너리 휠을 호환되는 Linux 플랫폼에 설치할 수 있게 했습니다.
- 특정 Python 인터프리터에는 한정되지 않지만 특정 플랫폼에 한정되는 휠을 허용합니다. (#3202)
- 자식 프로세스가 실패했을 때 `call_subprocess`가 디버그 데이터를 출력하려다 비정상 종료되던 문제를 수정했습니다. (#3521, #3522)
- pip freeze 출력에서 wheel 패키지를 제외합니다(pip 및 setuptools와 같음). (#2989)
- 편집 가능하지 않은 모드에서 vcs 저장소의 하위 디렉터리에 있는 모듈을 설치할 수 있게 했습니다. (#3217, #3466)
- pip wheel과 pip download가 subdirectory 옵션이 있는 vcs url에서 동작하도록 했습니다. (#3466)
- `pip show`에 분류자를 표시합니다.
- `pip show`에 PEP376 Installer를 표시합니다. (#3517)
- completion 명령을 더 이상 숨기지 않습니다. (#1810)
- `pip search` 결과에 최신 버전 번호를 표시합니다. (#1415)
- 요구 사항 파일에 BOM이 있으면 그에 따라 디코딩합니다. (#3485, #2865)
- url 경로에서 패키지 이름을 감지하는 기능을 수정하고 사용 중단했습니다. (#3523, #3495)
- 인터프리터별 태그(예: cp34)가 해당 인터프리터에만 사용되지 않고 같은 인터프리터의 이후 버전에도 사용되던 동작을 바로잡았습니다. (#3472)
- 64비트 macOS 머신에서 실행되는 32비트 Python에 pip이 잘못하여 64비트 휠을 설치하던 문제를 수정했습니다.
- 모든 git 저장소에 origin remote가 있다고 가정하지 않습니다.
- `--require-hashes`가 활성화된 경우 URL 기반 의존성에 대해 requirements.txt에 추가할 줄을 올바르게 표시합니다.

## 8.0.3 (2016-02-25)

- `install --quiet`이 정말로 조용히 동작하도록 했습니다. (#3418)
- python 3에서 패키지를 제거할 때의 버그를 수정했습니다. 콜론이 있는 진입점 이름을 허용하도록 entry_point.txt 파일의 INI 방식 구문 분석을 비활성화했습니다. (#3434)
- RECORD 파일에서 생성된 스크립트 파일의 경로를 정규화합니다. (#3448)
- 사용자가 `-v` / `--verbose`를 지정해도 하위 명령 출력이 표시되지 않던, 8.0.0에서 도입된 버그를 수정했습니다. (#3486)
- PipDeprecationWarning에 대해 python -W를 사용할 수 있게 했습니다. (#3455)
- distlib를 0.2.2로 업그레이드했습니다.
- 출력 스크립트에서 실행 파일을 따옴표로 묶을 때의 Jython 지원을 개선했습니다. (#3467)
- 보통 건너뛰는 패키지(pip, setuptools, wheel 등)를 freeze 출력에 포함하는 --all 옵션을 pip freeze에 추가했습니다. (#1610)

## 8.0.2 (2016-01-21)

- 시스템 CA 신뢰 저장소가 손상되어 있는 경우가 매우 흔하고 서로 호환되지 않는 방식으로 손상된 경우도 많으므로, 이를 신뢰하려는 시도를 중단했습니다. (#3416)

## 8.0.1 (2016-01-21)

- CAPath를 제공하는 플랫폼에서 CAFile에 더해 CAPath도 감지합니다.
- argparse나 wsgiref를 설치해도 더 이상 경고나 오류가 발생하지 않습니다. 설치해도 쓸모가 없을 수 있지만(설치된 것이 표준 라이브러리에 가려지므로) pip은 설치를 허용합니다.
- 가상 환경 안에서, 가상 환경 밖에 distutils로 설치된 항목을 업그레이드해도 더 이상 경고나 오류가 발생하지 않습니다.
- `--pre` 플래그가 없는데도 `pip list --outdated`에 사전 릴리스가 표시되던 버그를 수정했습니다.
- SOABI 에뮬레이션에서 RuntimeWarning 대신 디버그 로깅을 사용하도록 전환했습니다.
- distutils로 설치된 항목을 제거하는 기능의 삭제를 향후 시점까지 되돌렸습니다.

## 8.0.0 (2016-01-19)

- **하위 호환 불가** Python 3.2 지원을 중단했습니다.
- **하위 호환 불가** 인덱스나 find-links 페이지에서 직접 링크된 파일이 아닌 파일을 찾는 기능을 제거했습니다.
- **하위 호환 불가** 6.0에서 사용 중단되어 아무 동작도 하지 않던 `--download-cache`를 제거했습니다.
- **하위 호환 불가** 6.0에서 사용 중단된 `--log-explicit-levels`를 제거했습니다.
- **하위 호환 불가** pip wheel --wheel-dir의 기본 경로를 <cwd>/wheelhouse에서 <cwd>로 변경했습니다.
- PEP 438의 일부로 추가되었던 `--allow-external`, `--allow-all-external`, `--allow-unverified` 기능을 사용 중단하고 아무 동작도 하지 않게 했습니다. PEP 470에서 저장소 프로토콜이 변경됨에 따라 이 옵션들은 더 이상 기능하지 않습니다.
- 요구 사항 파일 안에서 `--trusted-host`를 허용합니다. (#2822)
- 요구 사항 파일 안에서 `--process-dependency-links`를 허용합니다. (#1274)
- 요구 사항 파일 안에서 `--pre`를 허용합니다. (#1273)
- 보안 전송을 사용하는 저장소 URL을 신뢰할 수 있는 것으로 간주합니다. (예: “git+ssh”는 괜찮습니다.) (#2811)
- 최상위 `pip download` 명령을 구현하고 `pip install --download`를 사용 중단했습니다.
- 제거할 때 심볼릭 링크된 디렉터리가 포함된 경로가 있는지 확인합니다. (#3141, #3154)
- 설치할 때 휠 빌드가 실패하면, 소스 설치로 대체하기 전에 빌드 디렉터리를 정리합니다. (#3047)
- `HOME=/`일 때의 사용자 디렉터리 확장을 수정했습니다. Python 버그 <https://bugs.python.org/issue14768> 에 대한 우회책입니다. (#2996)
- 요구 사항 파일의 줄 번호 보고를 바로잡았습니다. (#3009, #3125)
- subversion >= 1.7에서 `pip freeze`와 `pip list` 명령을 실행할 때 발생하던 Exception(IOError)을 수정했습니다. (#1062, #3346)
- `setup.py`로 패키지를 설치하거나 빌드할 때 진행 중임을 보여 주는 스피너를 제공합니다. 이를 통해 빌드 시간이 유난히 긴 프로젝트에서 pip이 멈춘 것처럼 보인다는 우려가 줄어들 것입니다.
- `peep`의 기능을 pip에 포함하여, 요구 사항 파일에 해시를 넣고 내려받는 패키지가 그 해시 중 하나와 일치하는지 확인할 수 있게 했습니다. 이는 선택적으로 사용하는 추가 보안 수단으로, 사용하면 저장소를 신뢰할 필요가 없어집니다.
- 최신 버전의 OSX에서 실행할 때, Python 자체를 컴파일한 것보다 이후의 OSX SDK로 컴파일된 휠을 pip이 선택하지 않던 버그를 수정했습니다.
- 휠과 sdist를 지원하는 새로운 `--prefix` 옵션을 `pip install`에 추가했습니다. (#3252)
- setup.py가 시스템과 다른 인코딩을 사용할 때의 휠 빌드 문제를 수정했습니다. (#2042)
- PasteScript 전용 egg_info 편법을 제거했습니다. (#3270)
- pip list의 --editable 옵션을 --outdated/--uptodate와 함께 사용할 수 있게 했습니다. (#933)
- 프로젝트가 자신의 관리하에 있는지 여부를 VCS 구현이 직접 판단할 수 있게 했습니다. (#3258)
- 이제 `setup.py`가 Git 저장소 루트에 없거나 `package_dir`을 사용하는 경우에도 Git 감지가 동작하므로, 더 많은 경우에 `pip freeze`가 동작합니다. (#3258)
- &subdirectory 옵션이 있을 때 Git develop 패키지를 올바르게 freeze합니다. (#3258)
- 이제 편집 가능한 패키지를 감지할 때 VCS를 찾는 대신 `.egg-link`의 존재 여부에 의존하므로, `pip list -e`가 더 안정적으로 동작합니다. (#3258)
- `sys.prefix` 대신 사용할 루트 접두사를 지정할 수 있는 `--prefix` 플래그를 `pip install`에 추가했습니다. (#3252)
- extras만 다른 경우 중복 지정을 허용하고, 지정된 모든 extras를 합칩니다. (#3198)
- OSX에서 OSX SDK 버전을 판단할 때 사용자의 현재 플랫폼을 감지하는 방식을 수정했습니다. (#3232)
- 자동으로 빌드된 휠을 특정 Python 버전과 특정 인터프리터 전용으로 만들어, 해당 휠이 여러 Python 버전에 맞게 올바르게 구성되지 않았을 수 있는데도 여러 버전에서 잘못 사용되는 것을 방지합니다. (#3225)
- Python 2.x에서, 인터프리터 안에서 얻을 수 있는 정보로 가능한 한 비슷하게 Python 2.x 휠의 SOABI 지원을 에뮬레이션합니다. (#3075)
- git이 특정 커밋 해시로 고정되어 있고 그 해시가 이미 로컬에 있으면 네트워크를 왕복하지 않습니다. (#3066)
- OSX에서 이전 SDK로 빌드된 휠보다 최신 SDK로 빌드된 휠을 우선합니다. (#3163)
- 휠로 설치된 프로젝트의 진입점을 표시합니다. (#3122)
- 존재하지 않는 경로를 --find-links 옵션에 전달했을 때의 메시지를 개선했습니다. (#2968)
- pip freeze가 더 이상 #egg=… 프래그먼트에 VCS 브랜치/태그 이름을 추가하지 않습니다. (#3312)
- 제공된 #egg=name 부분이 setup.py egg_info가 생성한 메타데이터와 일치하지 않으면 편집 가능한 설치 시 경고합니다. (#3143)
- 이를 지원하는 python 버전(>= 3.3)에서 .xz 파일 지원을 추가했습니다. (#722)

## 7.1.2 (2015-08-22)

- 최신 pip 버전을 확인할 때 pip이 설치되어 있지 않아도 오류를 발생시키지 않습니다.

## 7.1.1 (2015-08-20)

- 휠 캐시 디렉터리에 캐시 파일을 쓰려고 하기 전에 쓰기 가능한지 확인합니다.
- pip 버전 확인을 모든 설치가 수행된 *이후로* 옮겨, pip을 업그레이드할 때 나타나던 불필요한 경고를 제거했습니다.
- 캐시된 휠을 사용할 때의 디버그 로깅을 추가했습니다.
- platlib가 purelib와 분리된 플랫폼에서는 기본적으로 platlib를 따릅니다.
- packaging을 15.3으로 업그레이드했습니다. - rev/r 접두사에 대해 사후 릴리스 표기를 정규화합니다.
- distlib를 0.2.1로 업그레이드했습니다. - UTF-8을 사용하여 셔뱅을 디코딩하도록 런처를 업데이트했습니다. 이에 따라 비 ASCII 경로 이름을 올바르게 처리할 수 있습니다. - 셔뱅에 기록되는 실행 파일의 대소문자가 정규화되도록 했습니다. - Jython에서 더 잘 동작하도록 ScriptMaker를 변경했습니다.
- ipaddress를 1.0.13으로 업그레이드했습니다.

## 7.1.0 (2015-06-30)

- pip 명령으로 무엇이 설치될지 정확히 알지 못해도 버전을 전역으로 제한할 수 있게 했습니다. (#2731)
- pip.conf를 통해 --no-binary와 --only-binary를 받습니다. (#2867)
- 요구 사항 파일 안에서 `--allow-all-external`을 허용합니다.
- distutils 구성 파일에 `--prefix`가 사용된 경우 `--user`를 사용할 수 없던 문제를 수정했습니다.
- Python 3.5에서 SOABI 태그가 올바르게 생성되지 않던 문제를 수정했습니다.
- Windows에서는 항상 실패하는데도 Windows 사용자에게 pip을 직접 실행하여 업그레이드하라고 안내하던 문제를 수정했습니다.
- 모든 상황에서 캐시 디렉터리 안의 `~`가 확장되도록 했습니다.

## 7.0.3 (2015-06-01)

- `--no-cache-dir`이 예외를 발생시키던 회귀를 수정했습니다. (#2855)

## 7.0.2 (2015-06-01)

- **하위 호환 불가** 요구 사항 파일에서 환경 마커가 포함된 지정자를 따옴표로 묶도록 요구한 변경(v7.0.0에서 릴리스됨)을 되돌렸습니다. (#2841)
- **하위 호환 불가** `requirements` 파일에서 요구 사항, 버전 지정자 등과 섞여 있는 옵션을 지원하도록 실수로 도입된 변경을 되돌렸습니다. (#2841)
- 휠을 캐시할 때 캐시 디렉터리의 `~`를 확장합니다. (#2816)
- Windows 사용자에게 업그레이드 명령을 권장할 때 `pip` 대신 `python -m pip`을 사용합니다.

## 7.0.1 (2015-05-22)

- VCS에서 편집 가능하지 않은 방식으로 설치할 때 휠을 빌드하거나 캐시하지 않습니다.
- requirements.txt 파일 안에서 `--allow-all-external`을 허용하여 7.0의 회귀를 수정했습니다.

## 7.0.0 (2015-05-21)

- **하위 호환 불가** 사용 중단된 `--mirror`, `--use-mirrors`, `-M` 옵션을 제거했습니다.
- **하위 호환 불가** 사용 중단된 `zip`과 `unzip` 명령을 제거했습니다.
- **하위 호환 불가** 사용 중단된 `--no-install`과 `--no-download` 옵션을 제거했습니다.
- **하위 호환 불가** 안전하지 않은 출처를 더 이상 암묵적으로 지원하지 않으며, 대신 `--trusted-host` 옵션으로 안전하지 않은 출처를 명시적으로 신뢰하도록 요구합니다.
- **하위 호환 불가** 특별한 형식의 주석을 찾아 HTML 주석을 구문 분석하려 하던, 사용 중단된 링크 스크래핑을 제거했습니다.
- **하위 호환 불가** 구문 분석기 변경에 따라 요구 사항 파일에서 마커가 포함된 요구 사항은 이제 따옴표로 묶어야 합니다. 예를 들어 단순히 `SomeProject; python_version < '2.7'`이 아니라 `"SomeProject; python_version < '2.7'"`을 사용합니다. (#2697, #2725)
- 이제 get-pip.py가 “wheel” 패키지가 아직 설치되어 있지 않으면 설치합니다. (#2800)
- Python이 bz2 지원 없이 컴파일된 경우 bz2 아카이브를 무시합니다. (#497)
- 요구 사항 파일에서 요구 사항별로 `--install-option`과 `--global-option`을 지원합니다. (#2537)
- sdist에서 설치하기 전에 휠을 빌드하고, pip 캐시 디렉터리에 캐시하여 이후 설치 속도를 높입니다. (#2618)
- 휠과 소스 빌드의 사용을 세밀하게 제어할 수 있게 했습니다. (#2699)
- `--no-use-wheel`과 `--use-wheel`은 새 옵션 `--no-binary`와 `--only-binary`로 대체되어 사용이 중단되었습니다. `--no-use-wheel`에 해당하는 것은 `--no-binary=:all:`입니다. (#2699)
- `--install-option`, `--global-option`, `--build-option`을 사용하면 휠 사용과 휠 자동 빌드가 비활성화됩니다. (#2711, #2677)
- 요구 사항 마커가 환경과 일치하지 않을 때의 로깅을 개선했습니다. (#2735)
- distribute를 setuptools와 충돌하는 것으로 간주할 수 있게 했던 임시 수정(distribute와 setuptools가 병합된 pip v1.4에서 시작됨)을 제거했습니다. `pip install -U setuptools`는 더 이상 “distribute”를 “setuptools”로 업그레이드하지 않습니다. 대신 `pip install -U distribute`를 사용하세요. (#2767)
- 최신 버전이 최종 릴리스이고 이미 설치된 버전의 사후 릴리스가 아닌 경우에만 pip을 업그레이드하라는 경고를 표시합니다. (#2766)
- Python이 SSL 지원과 함께 컴파일되지 않았는데 HTTPS를 사용하는 저장소에 접근하려고 하면 경고를 표시합니다. (#2761)
- 편집 가능한 설치를 사용하지 않고도 파일 경로에서 설치할 때 extras를 사용할 수 있게 했습니다. (#2785)
- 하드 링크를 지원하지 않는 파일 시스템에 캐시 디렉터리가 있을 때 발생하던 무한 루프를 수정했습니다. (#2796)
- 호출할 때마다 기록되던 암묵적 디버그 로그를 제거했습니다. 로그가 필요한 사용자는 대신 `--log`를 사용해야 합니다. (#2798)

## 6.1.1 (2015-04-07)

- 표준 라이브러리에 추가된 의존성을 더 이상 무시하지 않고 계속 설치합니다.

## 6.1.0 (2015-04-07)

- 의존성에 대해 현재 설치 외에 잠재적인 링크를 찾지 못했을 때 업그레이드가 실패하던 문제를 수정했습니다. (#2538, #2502)
- 터미널이 처리할 수 있으면 더 부드러운 진행률 표시줄을 사용하고, 그렇지 않으면 원래의 ASCII 기반 진행률 표시줄로 대체합니다.
- pip install이 성공하면 출력을 훨씬 적게 표시합니다. 성공했을 때는 사용자가 컴파일과 설치의 온갖 세부 사항에 관심이 없을 것이기 때문입니다. pip install이 실패하면 실패한 설치 출력을 두 번이 아니라 한 번 표시합니다. 한 번이면 충분하기 때문입니다. (#2487)
- 번들로 포함된 requests를 2.6.0으로 업그레이드하여 CVE-2015-2296을 수정했습니다.
- `pip list --outdated`를 사용할 때 최신 패키지의 형식을 표시합니다. (#2475)
- Windows에서는 항상 ctypes를 사용할 수 있으므로 pywin32를 사용하지 않습니다. pywin32를 사용하면 Windows에서 pywin32를 제거할 수 없었습니다. ([#2467](https://github.com/pypa/pip/pull/2467))
- `--wheel-dir` 옵션을 정규화하여, `~` 같은 구문이 사용되면 확장합니다. (#2441)
- 정의되지 않은 extra를 요청하면 경고를 표시합니다. (#2142)
- 특정한 경우 디렉터리 전체를 복사하는 대신 sdist를 만들어 디렉터리 설치 속도를 높였습니다. (#2535)
- 파일을 제거할 때 심볼릭 링크를 따라가지 않습니다. (#2552)
- 번들로 포함된 cachecontrol을 0.11.1에서 0.11.2로 업그레이드했습니다. (#2481, #2595)
- 설치 순서를 더 똑똑하게 선택하여, 의존성을 그에 의존하는 프로젝트보다 먼저 설치하려고 시도합니다. (#2616)
- 표준 라이브러리에 속한 라이브러리는 설치를 시도하지 않고 건너뜁니다. (#2636, #2602)
- 특정 Python ABI에 묶이지 않은 아키텍처별 휠을 지원합니다. (#2561)
- 경고와 오류를 stdout 대신 stderr로 출력합니다. (#2543)
- 유효 사용자가 root인 경우에만 소유권을 확인하도록 캐시 디렉터리 파일 검사를 조정했습니다. (#2396)
- 가상 환경 안에서는 모든 헤더를 루트 디렉터리에 설치하는 대신 프로젝트 이름별 디렉터리에 설치합니다. (#2421)

## 6.0.8 (2015-02-04)

- `--download` 플래그를 사용하면 pip이 더 이상 무작위 빌드 디렉터리를 사용하지 않던 문제를 수정했습니다.
- PEP 440의 에포크 구분자(`!`)와 같은 문자가 포함된 퍼센트 인코딩 URL을 pip이 올바르게 디코딩하지 못하던 문제를 수정했습니다.
- distutils로 설치된 프로젝트가 실제로는 제거되지 않던 문제를 수정하고, 이러한 프로젝트를 제거하려는 시도 자체를 사용 중단했습니다.
- 바이러스 백신과 같은 프로세스가 디렉터리를 일시적으로 열어 두고 있는 경우에 대비해 디렉터리 삭제를 재시도합니다.
- Windows에서 pip이 커서를 숨긴 뒤 다시 표시하지 않던 문제를 수정했습니다.

## 6.0.7 (2015-01-28)

- Numpy를 올바르게 빌드하려면 심볼릭 링크가 없는 빌드 경로가 필요한데 이를 충족하지 못하던 회귀를 수정했습니다.
- 요구 사항 없이 `pip wheel`을 실행할 때의 잘못된 로그 메시지를 수정했습니다.
- 파일을 내려받는 중 발생한 네트워크 오류를 해시 실패로 가리지 않습니다.
- pip 버전 확인이 일주일에 한 번만 이루어지도록 상태 파일을 올바르게 생성합니다.
- Python 3과 Python 2 사이를 전환하면 캐시된 항목이 제거되던 문제를 수정했습니다.
- 정규화된 버전이 없는 프로젝트를 pip이 성공적으로 제거하지 못하던 회귀를 수정했습니다.

## 6.0.6 (2015-01-03)

- 완전하지 않았던 6.0.5의 회귀 수정을 이어서 진행했습니다.

## 6.0.5 (2015-01-03)

- Windows에 `os.geteuid()` 함수가 없어 Windows에서 대부분의 명령이 예외를 발생시키던 6.0.4의 회귀를 수정했습니다.

## 6.0.4 (2015-01-03)

- Windows 셸이 ANSI 이스케이프 코드를 지원하지 않는데도 Windows에서 이를 사용하여 진행률 표시줄에 이상한 문자가 나타나던 문제를 수정했습니다.
- -v를 사용하면 `TypeError: not all arguments converted during string formatting`이라는 예외가 발생하던 문제를 수정했습니다.
- 의존성 링크와 함께 -v를 사용하면 `TypeError: 'InstallationCandidate' object is not iterable`이라는 예외가 발생하던 문제를 수정했습니다.
- distribute를 업그레이드하면 `TypeError: expected string or buffer`라는 예외가 발생하던 문제를 수정했습니다.
- 캐시 디렉터리가 현재 사용자의 소유가 아니면 경고를 표시하고 캐시 디렉터리 사용을 비활성화합니다. 이는 흔히 `-H` 플래그 없이 `sudo`를 사용할 때 발생합니다.
- PEP 440의 최신 변경 사항을 처리하도록 PEP 440 지원을 업데이트했습니다. 특히 `>V`와 `<V`가 더 이상 `!=V.*`를 암시하지 않도록 한 변경이 포함됩니다.
- 운영 체제별 기본 캐시 디렉터리를 문서화했습니다.
- pip 버전 확인에서 캐시 디렉터리에 저장해야 할 때, 조용히 오류를 로깅하는 대신 캐시 디렉터리를 생성합니다.
- `-q` 플래그가 진행률 표시줄의 표시를 올바르게 억제하지 않던 회귀를 수정했습니다.

## 6.0.3 (2014-12-23)

- PyPI에 접근할 수 없을 때, pip 6.0에 새로 도입된 암묵적 버전 확인으로 인해 pip이 최대 75초 동안 멈출 수 있던 문제를 수정했습니다.
- `--no-index`가 `--disable-pip-version-check`를 함께 적용하도록 했습니다.

## 6.0.2 (2014-12-23)

- 업그레이드 중 패키지가 설치되었다는 출력이 새 버전 대신 이전 버전을 보고하던 문제를 수정했습니다.
- 문서에 남아 있던 병합 충돌 표시를 수정했습니다.
- 하위 호환되지 않는 PEP 440 변경을 6.0.0 변경 이력에 문서화했습니다.

## 6.0.1 (2014-12-22)

- distutils scripts 옵션을 사용할 때 휠 파일의 실행 파일 권한을 수정했습니다.
- pip 실행 중 특정 지점에서 예외가 발생했을 때 나타나던 혼란스러운 오류 메시지를 수정했습니다.
- 지정자와 일치하는 버전을 찾을 수 없을 때 버전 목록이 누락되던 문제를 수정했습니다.
- 주어진 지정자가 아무것과도 일치하지 않을 때, > 사용에 문제가 있을 수 있다는 경고를 추가했습니다.
- 디렉터리에서 설치할 때 일부 디렉터리가 제외되어 복사되지 않던 문제를 수정했습니다. 일부 빌드 시스템은 이러한 디렉터리에 의존합니다.

## 6.0 (2014-12-22)

- **프로세스** 이제 버전 번호는 앞의 `1`을 뺀 단순한 `X.Y` 형식입니다.
- **하위 호환 불가** Python 3.1 지원을 중단했습니다.
- **하위 호환 불가** 1.4에서 사용 중단된 번들 지원을 제거했습니다. (#1806)
- **하위 호환 불가** 이제 pip show -f가 생성하는 파일 목록은 (명시되지 않은) 한 단계 아래 디렉터리가 아니라 show가 보고하는 위치를 루트로 합니다. (#1933)
- **하위 호환 불가** FTP 프로토콜로 파일을 설치하는 기능이 pip 1.5에서 실수로 사라졌으며, 이제 이 기능을 복원하지 않기로 결정했습니다.
- **하위 호환 불가** 이제 PEP 440이 완전히 구현되었습니다. 따라서 일부 경우에 버전 정렬이 달라지거나 버전 지정자가 이전과 다르게 해석될 수 있습니다. 일반적인 경우는 모두 이전과 비슷하게 동작할 것입니다.
- **사용 중단** `pip install --download-cache`와 `pip wheel --download-cache` 명령줄 플래그의 사용이 중단되고 기능이 제거되었습니다. 이제 pip이 `--download-cache`를 대체하는 내부 HTTP 캐시를 자동으로 구성하고 사용하므로, 기존 옵션은 기능하지 않게 되었지만 pip v8.0에서 제거될 때까지는 계속 받아들여집니다. 자세한 내용은 <https://pip.pypa.io/en/stable/reference/pip_install.html#caching> 을 참고하세요
- **사용 중단** `pip install --build`와 `pip install --no-clean`은 이제 사용 중단 대상이 *아닙니다*. 이는 v1.5.3에서 이루어진 사용 중단을 되돌리는 것입니다. (#906)
- **사용 중단** 안전한 출처가 아닌 출처를 가리키는 URL에 암묵적으로 접근하는 것을 사용 중단하고, 대신 새로운 `--trusted-host` 플래그를 사용하여 호스트별로 명시적으로 허용하도록 요구합니다(`pip install --trusted-host example.com foo`).
- 새로운 `--trusted-host` 플래그로 특정 호스트 이름에 대한 TLS 검증도 비활성화할 수 있게 했습니다.
- 사용자 site 디렉터리만 확인하는 `--user` 플래그를 `pip freeze`와 `pip list`에 추가했습니다.
- 설치가 성공하면 바이트 컴파일 오류를 표시하지 않습니다. (#1873)
- virtualenv별 구성 파일을 추가했습니다. (#1364)
- 사이트 전체 구성 파일을 추가했습니다. (1978)
- 업데이트된 버전의 pip을 사용할 수 있으면 경고하는 자동 확인 기능을 추가했습니다. (#2049)
- 이제 wsgiref와 argparse(>py26인 경우)가 pip list와 pip freeze에서 제외됩니다. (#1606, #1369)
- SSL 클라이언트 인증서를 위한 `--client-cert` 옵션을 추가했습니다. (#1424)
- 휠로 설치한 경우 pip show --files가 제대로 동작하지 않았습니다. (#1635, #1484)
- distutils 구성을 읽을 때 install_lib가 우선해야 합니다. (#1642, #1641)
- 내려받는 파일을 이중으로 압축하는 일부 서버가 그렇게 하지 않도록 하기 위해, 파일을 내려받을 때 Accept-Encoding: identity를 보냅니다. (#1688)
- 대문자로 입력한 pip 명령에서 더 이상 오류가 발생하지 않습니다. (#1559, #1725)
- pip이 더 이상 중복된 로깅 소비자를 추가하지 않으므로, 여러 번 호출해도 중복된 출력이 생기지 않습니다. (#1618, #1723)
- 이제 pip wheel은 휠이 하나라도 빌드에 실패하면 오류 코드를 반환합니다. (#1769)
- pip wheel이 편집 가능한 요구 사항의 의존성에 대한 휠을 빌드하지 않던 문제입니다. (#1775)
- 요구 사항 파일 안에서 `--no-use-wheel`을 사용할 수 있게 했습니다. (#1859)
- 가능하면 포함된 CA 번들 대신 사용할 시스템 TLS 인증서를 찾으려고 시도합니다. (#1680, #1866)
- 휠과 그 밖의 zip 파일에서 Zip64 확장을 사용할 수 있게 했습니다. (#1319, #1868)
- href 속성이 없는 <base>가 있는 인덱스 또는 --find-links 대상을 올바르게 처리합니다. (#1101, #1869)
- 프로젝트가 휠로 설치될 때 extras를 올바르게 처리합니다. (#1885, #1896)
- `pip search`에서 프록시를 따르도록 지원을 추가했습니다. (#1180, #932, #1104, #1902)
- pip install --download가 vcs 링크에서 동작합니다. (#798, #1060, #1926)
- localhost를 사용할 때 안전하지 않은 인덱스 호스트에 대한 경고를 비활성화했습니다. #1718의 Guy Rozendorn의 작업을 기반으로 합니다. (#1456, #1967)
- 단순히 `$HOME`을 기준으로 한 파일 대신 OS 표준 사용자 구성 파일을 사용할 수 있게 했습니다. (#2021)
- 휠 경로나 url에서 직접 설치할 때 이전 버전이 제거되지 않던 문제입니다. (#1825, #804, #1838)
- 디렉터리를 나열하는 기록 파일에 의존하는 대신, `.egg-info` 디렉터리 안에 있는 파일을 찾아 해당 디렉터리의 위치를 감지합니다. (#2075, #2076)
- 가능하면 무작위로 생성된 안전한 기본 빌드 디렉터리를 사용합니다. (#1964, #1935, #676, #2122, CVE-2014-8991)
- requirements.txt 파일에서 환경 마커를 지원합니다. (#1433, #2134)
- 실패한 HTTP 요청을 기본적으로 자동 재시도합니다. (#1444, #2147)
- 브라우저의 처리 방식과 더 비슷한 방법을 사용하여 HTML 인코딩을 더 잘 처리합니다. (#1100, #1874)
- pip 명령의 기본 출력을 더 간결하게 했습니다. (#2175, #2177, #2178)
- [#2031](https://github.com/pypa/pip/issues/2031) 수정 - 휠에서 설치할 때 OSX에서 sys.executable을 따릅니다.
- PyPI가 아닌 저장소에서 내려받을 때 내려받는 파일의 전체 URL을 표시합니다. (#2183)
- 소스 배포판에서 setuptools 방식의 환경 마커를 지원합니다. (#2153)

## 1.5.6 (2014-05-16)

- Python 3.4.1에서의 프록시 문제를 수정하기 위해 requests를 2.3.0으로 업그레이드했습니다. (#1821)

## 1.5.5 (2014-05-03)

- debian화된 pypy에서의 제거 문제, 특히 setuptools 업그레이드와 관련된 문제입니다. (#1632, #1743)
- pip을 부트스트랩할 때 <https://bootstrap.pypa.io/get-pip.py> 를 가리키도록 문서를 업데이트했습니다.
- <https://pip.pypa.io/> 를 가리키도록 문서를 업데이트했습니다
- 번들로 포함된 프로젝트를 업그레이드했습니다(distlib==0.1.8, html5lib==1.0b3, six==1.6.1, colorama==0.3.1, setuptools==3.4.4).

## 1.5.4 (2014-02-21)

- --build 값이 기본값과 다를 때만 알리도록 `pip install --build`의 사용 중단 경고를 바로잡았습니다.

## 1.5.3 (2014-02-20)

- **사용 중단** `pip install --build`와 `pip install --no-clean`은 이제 사용이 중단되었습니다. (#906)
- 휠 경로/url에서 직접 내려받을 수 없던 문제와, 요구 사항 지정자를 사용하여 휠을 내려받을 때 의존성이 내려받아지지 않던 문제를 수정했습니다. (#1112, #1527)
- `pip wheel`이 이미 존재하는 휠을 내려받지 않던 문제입니다. (#1320, #1524)
- 로컬 `--find-links`를 사용할 때 `pip install --download`가 실패하던 문제입니다. (#1111, #1524)
- Python 버그 <https://bugs.python.org/issue20053> 에 대한 우회책입니다. (#1544)
- Python 2.x에서 setup.py에 유니코드 __file__을 전달하지 않습니다. (#1583)
- 휠 버전이 이 pip과 호환되는지 확인합니다. (#1569)

## 1.5.2 (2014-01-26)

- 내장된 `pkg_resources`와 `_markerlib`를 setuptools 2.1로 업그레이드했습니다.
- pyopenssl, ndg-httpsclient, pyasn1이 설치되어 있으면 PyPI에 접근할 수 없던 오류를 수정했습니다.
- 요구 사항 파일에서 줄 끝 주석이 URL의 일부로 잘못 포함되던 문제를 수정했습니다.

## 1.5.1 (2014-01-20)

- 이제 pip은 src에서(즉, 휠이 아닌 것에서) 배포판을 설치할 때만 setuptools(특정 버전이 아닌 임의의 setuptools)를 요구합니다. (#1434)
- 이제 get-pip.py가 setuptools가 아직 설치되어 있지 않으면 설치합니다. (#1475)
- `Content-Encoding` 헤더가 있는 내려받은 파일을 디코딩하지 않습니다. (#1435)
- 한 자리 버전이 있는 휠 파일 이름을 올바르게 구문 분석하도록 수정했습니다. (#1445)
- --allow-unverified를 사용하면 --allow-external도 의미하는 것으로 가정합니다. (#1457)

## 1.5 (2014-01-01)

- **하위 호환 불가** pip은 더 이상 `--use-mirrors`, `-M`, `--mirrors` 플래그를 지원하지 않습니다. 미러링 지원이 제거되었습니다. 미러를 사용하려면 `-i` 또는 `--index-url`로 기본 인덱스로 지정하거나, `--extra-index-url`로 추가 인덱스로 지정하세요. (#1098, CVE-2013-5123)
- **하위 호환 불가** pip은 더 이상 기본적으로 안전하지 않은 외부 url을 스크래핑하지 않으며, 외부에서 호스팅되는 파일도 기본적으로 설치하지 않습니다. 사용자는 `--allow-external PROJECT`와 `--allow-unverified PROJECT`를 사용하여 외부에서 호스팅되거나 안전하지 않은 파일 또는 url의 설치를 선택할 수 있습니다. (#1055)
- **하위 호환 불가** pip은 더 이상 기본적으로 의존성 링크를 따르지 않습니다. 사용자는 `--process-dependency-links`를 사용하여 다시 따르도록 선택할 수 있습니다.
- **사용 중단** `pip install --no-install`과 `pip install --no-download`는 이제 공식적으로 사용이 중단되었습니다. 향후 릴리스에서 가능한 대안 또는 대안의 부재에 대한 논의는 #906을 참고하세요.
- **사용 중단** `pip zip`과 `pip unzip`은 이제 공식적으로 사용이 중단되었습니다.
- 이제 pip이 PyPI에서 Mac OSX 플랫폼 휠을 설치합니다. ([#1278](https://github.com/pypa/pip/pull/1278))
- 이제 pip이 휠을 설치할 때 플랫폼에 맞는 콘솔 스크립트를 생성합니다. (#1251)
- 이제 pip이 경로나 url에서 직접 설치할 때 휠이 지원되는지 확인합니다. (#1315)
- v0.8.3에서 #14를 수정하면서 의도치 않게 망가졌던 `--ignore-installed`가 이제 다시 설계대로 동작합니다. (#1097, #1352)
- --user로 설치한 패키지를 제거할 때 전역 스크립트가 제거되던 버그를 수정했습니다. (#1353)
- 휠에서 스크립트를 설치할 때 `--user`가 적용되지 않던 문제입니다. (#1163, #1176)
- 휠 파일 이름의 버전에서 ‘_’를 ‘-‘로 간주합니다. (#1150, #1158)
- 설치에 실패할 때 --log를 사용하면 발생하던 오류입니다. (#219, #1205)
- Python 3에서 로깅이 버퍼링되어 끊기던 문제를 수정했습니다. (#1131)
- --timeout을 무시하지 않습니다. (#70, #1202)
- PIP_EXISTS_ACTION을 설정할 때 발생하던 오류를 수정했습니다. (#772, #1201)
- 중요한 경고와 오류에 주의를 끌기 위해 로깅 출력에 색상을 추가했습니다. (#1109)
- 안전하지 않은 인덱스, find-link, 의존성 링크를 사용할 때의 경고를 추가했습니다. (#1121)
- 편집 가능한 설치 옵션 `subdirectory`를 사용하여 저장소의 하위 디렉터리에서 패키지를 설치하는 기능의 지원을 추가했습니다. (#1082)
- --find-links를 사용하여 휠을 설치할 때 일부 경우에 발생하던 “TypeError: bad operand type for unary”를 수정했습니다. (#1192, #1218)
- 이제 아카이브 내용은 시스템 기본값과 umask에 따라 기록됩니다(즉, 권한이 보존되지 않습니다). 단, 실행 권한이 하나라도 있는 일반 파일에는 기록된 뒤 “chmod +x”에 해당하는 권한이 적용됩니다. (#1133, #317, #1146)
- 이제 PreviousBuildDirError가 0이 아닌 종료 코드를 반환하며, 모든 경우에 이전 빌드 디렉터리가 정리되지 않도록 합니다. (#1162)
- --allow-insecure의 이름을 --allow-unverified로 바꾸었습니다. 단, 이전 이름도 당분간 계속 동작합니다. (#1257)
- Python 3에서 심볼릭 링크가 있는 로컬 프로젝트를 설치할 때 발생하던 오류를 수정했습니다. (#1006, #1311)
- 이전에 숨겨져 있던 `--log-file` 옵션이 이제 일반 옵션으로 표시됩니다. (#1316)

## 1.4.1 (2013-08-07)

- **새 서명 키** 릴리스 1.4.1은 평소와 다른 키를 사용하며, 지문은 다음과 같습니다: 7C6B 7C5D 5E2B 6356 A926 F04F 6E3C BCE9 3372 DCFA
- pybundle 파일에서 설치할 때의 문제를 수정했습니다. (#1116)
- sysconfig 모듈이 예외를 던질 때 발생하던 오류를 수정했습니다. (#1095)
- 이미 설치된 사전 릴리스를 무시하지 않습니다. (#1076)
- setuptools 업그레이드와 관련된 문제를 수정했습니다. (#1092)
- --download가 휠 아카이브에서 동작하도록 수정했습니다. (#1113)
- 전역 빌드 디렉터리의 인식 및 정리와 관련된 문제를 수정했습니다. (#1080)

## 1.4 (2013-07-23)

- **하위 호환 불가** 이제 pip은 기본적으로 안정 버전만 설치하며, 사전 릴리스와 개발 버전도 찾을 수 있는 새로운 `--pre` 옵션을 제공합니다. (#834)
- **하위 호환 불가** Python 2.5 지원을 중단했습니다. pip 1.4가 지원하는 최소 Python 버전은 Python 2.6입니다.
- 휠 아카이브의 설치 및 빌드 지원을 추가했습니다. Daniel Holth, Marcus Smith, Paul Moore, Michele Lacchia에게 감사드립니다. (#845)
- 인증서 DNS 와일드카드 일치와 관련된 pip의 ssl 지원에 보안 패치를 적용했습니다(<https://bugs.python.org/issue17980>).
- pip의 setuptools 요구 사항을 충족하기 위해, 이제 pip은 distribute가 아니라 setuptools>=0.8을 권장합니다. setuptools와 distribute는 이제 ‘setuptools’라는 하나의 프로젝트로 병합되었습니다. (#1003)
- 이제 pip은 인덱스 외부에서 호스팅되거나 해시로 검증할 수 없는 파일을 설치할 때 경고합니다. 향후 pip은 기본적으로 이러한 파일을 설치하지 않으며, 각각 --allow-external NAME과 --allow-insecure NAME 플래그를 요구할 것입니다. (#985)
- 이미 내려받았거나 캐시된 파일의 해시가 잘못된 경우, 오류로 종료하는 대신 다시 내려받습니다. (#963)
- `pip bundle`과 pybundle 파일에서 설치하는 기능의 지원은 이제 사용 중단된 것으로 간주되며 pip v1.5에서 제거됩니다.
- 빌드 디렉터리를 정리하고 재사용하지 않는 것과 관련된 여러 문제를 수정했습니다. (#413, #709, #634, #602, #939, #865, #948)
- 로그에서 pip을 식별할 수 있도록 User Agent를 추가했습니다. (#901)
- get-pip.py에 ssl 및 --user 지원을 추가했습니다. Gabriel de Perthuis에게 감사드립니다. (#895)
- pip 1.3.x에서 망가졌던 프록시 지원을 수정했습니다. (#840)
- 서버가 content-type 헤더를 보내지 않을 때 pip이 실패하던 문제를 수정했습니다. Hugo Lopes Tavares와 Kelsey Hightower에게 감사드립니다. (#32, #872)
- distlib를 pip.vendor.distlib로 “내장화”했습니다(<https://distlib.readthedocs.io/>).
- git 1.8.3에서 git VCS 백엔드를 수정했습니다. (#967)

## 1.3.1 (2013-03-08)

- 1.3에 실수로 포함된, 외부에서 호스팅되는 패키지 URL의 구문 분석에 대한 하위 호환되지 않는 중대한 변경을 수정했습니다.

## 1.3 (2013-03-07)

- SSL 인증서 검증을 도입하고, PyPI 접근에 https를 기본값으로 사용합니다. James Cleveland, Giovanni Bajo, Marcus Smith를 비롯한 많은 분에게 감사드립니다. (#791, CVE-2013-1629)
- 설치된 패키지와 사용 가능한 최신 버전을 나열하는 “pip list”를 추가했습니다. Rafael Caricio, Miguel Araujo, Dmitry Gladkov에게 감사드립니다. (#752)
- pip의 임시 빌드 디렉터리 사용과 관련된 보안 문제를 수정했습니다. David(d1b)와 Thomas Guttler에게 감사드립니다. (#780, CVE-2013-1888)
- sphinx 문서와 cli 도움말을 개선했습니다. (#773)
- 전역 NumPy 설치가 실패하게 하던 macOS 임시 디렉터리 처리 문제를 수정했습니다. (#707, #768)
- 도움말 출력을 일반 옵션 그룹과 명령별 옵션 그룹으로 나누었습니다. Georgi Valkov에게 감사드립니다. (#744, #721)
- 대문자가 포함된 프로젝트 이름의 아카이브에서 설치할 때의 의존성 해결을 수정했습니다. (#724)
- [file://](https://pip.pypa.io/en/stable/news/file:.html) find-links를 사용할 때 항상 재설치가 발생하던 문제를 수정했습니다. (#683, #702)
- 이제 “pip install -v”가 아카이브 이름뿐만 아니라 전체 다운로드 url을 표시합니다. Marc Abramowitz에게 감사드립니다. (#687)
- 불필요한 PyPI 리디렉션을 방지하도록 수정했습니다. Alex Gronholm에게 감사드립니다. (#695)
- Python 3에서 같은 버전의 패키지가 서로 다른 두 URL에서 발견될 때 발생하던 설치 실패를 수정했습니다. Paul Moore에게 감사드립니다. (#670, #671)
- git 서브모듈의 재귀적 업데이트를 수정했습니다. Roey Berman에게 감사드립니다. (#674)
- html 페이지를 찾을 때 rel=’download’ 링크를 명시적으로 무시합니다. Maxime R.에게 감사드립니다. (#677)
- 이제 --user/--upgrade 설치 옵션이 함께 동작합니다. 문제를 발견해 준 ‘eevee’에게 감사드립니다. (#705)
- 대상 파일이 이미 존재하면 다시 내려받지 않도록 `install --download`에 검사를 추가했습니다. Andrey Bulgakov에게 감사드립니다. (#669)
- --find-links의 인수로 단순 경로(상대 경로 포함)를 사용하는 기능의 지원을 추가했습니다. 패치 초안을 작성해 준 Paul Moore에게 감사드립니다.
- 요구 사항 파일에서 --no-index 지원을 추가했습니다.
- 설치된 패키지에 대한 정보를 얻는 “pip show” 명령을 추가했습니다. Kelsey Hightower와 Rafael Caricio에게 감사드립니다. (#131)
- 루트 디렉터리를 지정하는 --root 옵션을 “pip install”에 추가했습니다. distutils의 같은 옵션처럼 동작하지만 pip의 egg-info와도 잘 어울립니다. Przemek Wrzos에게 감사드립니다. (#253, #693)

## 1.2.1 (2012-09-06)

- 현재 환경에서 제거할 파일을 찾지 못하면 예외를 발생시키던, 1.2에서 도입된 회귀를 수정했습니다. 수정해 준 Marcus Smith에게 감사드립니다.

## 1.2 (2012-09-01)

- **Python 2.4 지원 중단** 이제 지원되는 최소 Python 버전은 Python 2.5입니다.
- 일부 DNS 응답에서 PyPI 미러 지원이 망가지던 문제를 수정했습니다. philwhin에게 감사드립니다. (#605)
- pip uninstall이 자신이 설치하지 않은 파일을 제거하던 문제를 수정했습니다. pjdelport에게 감사드립니다. (#355)
- 사용자 설치 방식의 지원 개선과 관련된 여러 문제를 수정했습니다. Marcus Smith에게 감사드립니다. (#493, #494, #440, #573)
- 기본 위치에 쓸 수 없으면 실패 로그를 임시 파일에 기록합니다. andreigc에게 감사드립니다.
- 편집 가능한 git 체크아웃에서 서브모듈을 가져옵니다. Hsiaoming Yang과 Markus Hametner에게 감사드립니다. (#289, #421)
- virtualenv 밖에서는 임시 디렉터리를 기본 빌드 위치로 사용합니다. Ben Rosser에게 감사드립니다. (#339, #381)
- 편집 가능한 로컬 설치에서 extras를 지정하는 기능의 지원을 추가했습니다. Nick Stenning에게 감사드립니다.
- 플랫 설치가 아닌 egg 방식의 설치를 요청하는 `--egg` 플래그를 추가했습니다. Kamal Bin Mustafa에게 감사드립니다. (#3)
- 예를 들어 `gmpy2-2.0.tar.gz`가 `pip install gmpy` 요청과 일치하는 것을 방지합니다. sdist 파일 이름은 전체 프로젝트 이름과 그 뒤의 대시로 시작해야 합니다. 보고해 준 casevh에게 감사드립니다. (#510)
- 패키지 URL에 쿼리 문자열을 허용합니다. W. Trevor King에게 감사드립니다. (#504)
- 이제 pip freeze는 편집 가능한 패키지의 원본 저장소를 판단할 수 없을 때 비정상 종료되는 대신 편집 가능하지 않은 형식으로 대체합니다. Rory McCann에게 감사드립니다. (#58)
- 이를 지원하는 Python 버전에서 python -m pip을 사용할 수 있도록 __main__.py 파일을 추가했습니다. Alexey Luchko에게 감사드립니다.
- 인덱스에 존재하는 프로젝트를 VCS url에서 업그레이드하는 동작을 수정했습니다. 보고해 준 Andrew Knapp에게 감사드립니다. (#487)
- 인덱스에 배포판이 없는 프로젝트를 VCS url에서 업그레이드하는 동작을 수정했습니다. 보고해 준 Andrew Knapp에게 감사드립니다. (#486)
- 형식이 잘못된 VCS url에 대해 더 명확한 오류 메시지를 추가했습니다. Thomas Fenzl에게 감사드립니다. (#427)
- `hashlib`에 내장되어 보장되는 모든 알고리즘을 체크섬 해시로 사용하는 기능의 지원을 추가했습니다.
- 현재 작업 디렉터리를 찾을 수 없거나 접근할 수 없으면 예외를 발생시킵니다. (#321)
- 사용자 디렉터리에 대한 특별 처리를 제거하고 대신 Python 기본값을 사용합니다. (#82)
- 실제로 버전 충돌이 있을 때만 경고합니다. 이에 따라 요구 사항 파일에서 `==dev`를 다시 사용할 수 있습니다. (#436)
- 테스트를 Travis CI에서 실행하도록 옮겼습니다: <https://travis-ci.org/pypa/pip>
- 더 나은 도움말 포매터를 추가했습니다.

## 1.1 (2012-02-16)

- 패키지의 setup.py가 UTF-8을 출력한 뒤 실패해도 비정상 종료되지 않습니다. Marc Abramowitz에게 감사드립니다. (#326)
- 임의의 디렉터리에 직접 설치하는 `--target` 옵션을 추가했습니다. Stavros Korokithakis에게 감사드립니다.
- Subversion 저장소 인증 지원을 추가했습니다. Qiangning Hong에게 감사드립니다.
- 이제 `--download`가 의존성도 내려받습니다. Qiangning Hong에게 감사드립니다. (#315)
- 하위 프로세스의 오류에 현재 작업 디렉터리를 표시합니다. Antti Kaihola에게 감사드립니다.
- Subversion 1.7과의 호환성을 수정했습니다. Qiangning Hong에게 감사드립니다. setuptools는 여전히 Subversion 1.7과 호환되지 않으므로, pip의 지원을 활용하려면 setuptools가 아닌 Distribute를 사용해야 합니다. (#369)
- 파인더에서 py2app이 생성한 macOS mpkg zip 파일을 무시합니다. Rene Dudfield에게 감사드립니다. (#57)
- macOS 프레임워크 설치에서는 기본적으로 ~/Library/Logs/에 로그를 기록합니다. 보고하고 패치를 제공해 준 Dan Callahan에게 감사드립니다. (#182)
- sdist 파일 이름에서 부 버전이 없는 버전 태그(“py3”)를 이해합니다. 보고해 준 Stuart Andrews와 패치를 제공해 준 Olivier Girardot에게 감사드립니다. (#310)
- 이제 pip이 setuptools “extras” 의존성의 선택적 설치를 지원합니다. 예: “pip install Paste[openid]”. Matt Maker와 Olivier Girardot에게 감사드립니다. (#7)
- freeze가 더 이상 --index-url이나 --find-links가 있는 요구 사항 파일에서 오류를 일으키지 않습니다. Herbert Pfennig에게 감사드립니다. (#391)
- 심볼릭 링크를 올바르게 처리합니다. 패치를 제공해 준 lebedov에게 감사드립니다. (#288)
- pip install -U가 더 이상 같은 버전의 패키지를 다시 설치하지 않습니다. 풀 리퀘스트를 보내 준 iguananaut에게 감사드립니다. (#49)
- `-E`/`--environment` 옵션과 `PIP_RESPECT_VIRTUALENV`를 제거했습니다. 둘 다 제대로 동작하지 않는 venv 내 재시작 메커니즘을 사용하며, 이제 모든 virtualenv 안에 pip이 있으므로 어느 쪽도 유용하지 않습니다. `pip -E path/to/venv install Foo`를 `virtualenv path/to/venv && path/to/venv/pip install Foo`로 바꾸세요.
- pip이 scraped_rel_links를 호출할 때 IndexError를 던지던 문제를 수정했습니다. (#366)
- pip search는 유용한 셸 상태 코드를 설정하고 반환해야 합니다. (#22)
- 스크립트 파일 존재 충돌을 더 쉽게 처리할 수 있도록 전역 `--exists-action` 명령줄 옵션을 추가했습니다. 예를 들어 저장소 URL이 변경된 VCS의 편집 가능한 요구 사항에서 이러한 충돌이 발생합니다. (#351, #365)

## 1.0.2 (2011-07-16)

- 문서 문제를 수정했습니다.
- `install -I` 옵션을 사용하면 패키지를 다시 설치합니다. (#295)
- origin/master와 같은 커밋을 가리키는 Git 태그를 찾습니다. (#283)
- setup.py에서 문서 경로에 절대 경로를 사용합니다. (#279)
- Python3에서 예외를 올바르게 처리합니다. (#314)
- 요구 사항 파일의 `--editable` 줄을 올바르게 구문 분석합니다. (#320)

## 1.0.1 (2011-04-30)

- git-flow를 사용하기 시작했습니다.
- find_command는 AttributeError를 발생시키지 않아야 합니다. (#274)
- Content-Disposition 헤더를 따릅니다. Bradley Ayers에게 감사드립니다. (#273)
- Windows에서의 pathext 처리. (#233)
- svn+svn 프로토콜. (#252)
- 여러 CLI 검색. (#44)
- setup.py clean을 실행할 때의 현재 작업 디렉터리. (#266)

## 1.0 (2011-04-04)

- Python 3 지원을 추가했습니다! Vinay Sajip, Vitaly Babiy, Kelsey Hightower, Alex Gronholm을 비롯한 여러분에게 깊이 감사드립니다.
- 다운로드 진행률은 실제 TTY에서만 표시됩니다. Alex Morega에게 감사드립니다.
- VCS 바이너리를 찾을 때 이름이 같은 디렉터리에 속지 않도록 수정했습니다. Alex Morega에게 감사드립니다.
- Debian/Ubuntu python-setuptools 패키지 사용자가 시스템 Python에서 패키지를 제거할 때의 문제를 수정했습니다(Debian과 Ubuntu에서 수정될 때까지의 우회책).
- [get-pip.py](https://raw.github.com/pypa/pip/master/contrib/get-pip.py) 설치 프로그램을 추가했습니다. 내려받은 다음 원하는 Python 인터프리터를 사용하여 실행하기만 하면 됩니다:

  ```python
  $ curl -O https://raw.github.com/pypa/pip/master/contrib/get-pip.py
  $ python get-pip.py
  ```

  root로 실행해야 할 수도 있습니다.

  참고

  설치 프로그램을 사용하기 전에 [distribute](http://pypi.python.org/pypi/distribute)가 설치되어 있는지 확인하세요!

## 0.8.3

- 주 저장소를 GitHub으로 옮겼습니다: <https://github.com/pypa/pip>
- 주 유지 관리를 Ian에서 Jannis Leidel, Carl Meyer, Brian Rosner로 이관했습니다
- URL 패키지를 업그레이드할 때 기존 패키지가 제거되지 않던 문제를 수정했습니다. Oliver Tonnhofer에게 감사드립니다. (#14)
- egg 이름이 올바르게 해석되지 않던 문제를 수정했습니다. Igor Sobreira에게 감사드립니다. (#163)
- 요구 사항이 알파벳순이 아닌 순서로 설치되던 문제를 수정했습니다. Igor Sobreira에게 감사드립니다. (#178)
- 문서에서 --index-url 대신 --index를 언급하던 문제를 수정했습니다. Kelsey Hightower에게 감사드립니다. (#199)
- mercurial.py에서 rmtree가 정의되지 않은 문제입니다. Kelsey Hightower에게 감사드립니다. (#204)
- 재설치 중에 망가지던 Git vcs 백엔드의 버그를 수정했습니다.
- pip freeze 및 브랜치/태그 해석과 관련된 Mercurial vcs 백엔드의 버그를 수정했습니다.
- “-dev” 접미사와 관련된 버전 문자열 구문 분석의 버그를 수정했습니다.

## 0.8.2

- 번들의 중복된 압축 해제를 방지합니다(pwaller 제공)
- 편집 가능한 Git 요구 사항을 업데이트할 때 올바른 태그/브랜치/커밋을 체크아웃하도록 수정했습니다. (#32, #150, #161)
- 버전 관리 요구 사항을 편집 가능하게 만들지 않고 설치하는 기능을 추가했습니다. 예:

  ```python
  pip install git+https://github.com/pypa/pip/
  ```

  (#49)
- macOS에서 빌드 및 소스 디렉터리의 위치를 올바르게 찾습니다. (#175)
- Git VCS 백엔드에 `git+https://` 스킴을 추가했습니다.

## 0.8.1

- --install-option=”--user”의 단축형으로 전역 --user 플래그를 추가했습니다. Ronny Pfannschmidt가 제공했습니다.
- [PEP 381](https://www.python.org/dev/peps/pep-0381/)에 정의된 [PyPI 미러](http://pypi.python.org/mirrors) 지원을 추가했습니다. Jannis Leidel이 제공했습니다.
- git 리비전이 무시되던 문제를 수정했습니다. John-Scott Atlakson에게 감사드립니다. (#138)
- 태그에서 github 패키지를 처음으로 편집 가능하게 설치할 때 실패하던 문제를 수정했습니다. John-Scott Atlakson에게 감사드립니다. (#95)
- cwd에 설치하려는 패키지와 이름이 같은 디렉터리가 있을 때의 설치를 수정했습니다. (#107)
- -e와 함께 사용하면 --install-option=”--prefix=~/.local”이 무시되던 문제입니다. Ronny Pfannschmidt와 Wil Tan에게 감사드립니다. (#39)

## 0.8

- pip이 생성하는 `build/` 디렉터리를 추적하고, 직접 생성하지 않은 디렉터리는 절대 제거하지 않습니다. Hugo Lopes Tavares가 제공했습니다.
- 이제 pip이 [file://](https://pip.pypa.io/en/stable/news/file:.html) 인덱스 URL을 받습니다. Dave Abrahams에게 감사드립니다.
- 테스트 실행을 더 일관되고 덜 취약하게 만들기 위해 여러 가지를 정리했습니다. Dave Abrahams에게 감사드립니다.
- (테스트를 통과하는) 진정한 Windows 지원을 추가했습니다. Dave Abrahams에게 감사드립니다.
- `pip-2.7` 등의 스크립트가 생성됩니다(Python 버전별 스크립트)
- `contrib/build-standalone` 스크립트가 pip의 실행 가능한 `.zip` 형식을 만듭니다. Jannis Leidel이 제공했습니다
- 편집 가능한 git 저장소를 다시 설치하면 업데이트됩니다
- 여러 `.egg-info/` 디렉터리가 발견될 때 `--editable`에서 발생하던 문제를 수정했습니다.
- `pip freeze`의 VCS 관련 문제를 여러 건 수정했습니다. Hugo Lopes Tavares가 제공했습니다.
- 테스트 프레임워크를 크게 변경했습니다. Hugo Lopes Tavares가 제공했습니다.

## 0.7.2

- pip이 zip 파일로 설치되어 일부 사용자가 겪고 있는 문제를 피하기 위해 zip_safe=False를 설정했습니다.

## 0.7.1

- 디렉터리 이름이 없는 로그 파일을 여는 동작을 수정했습니다. Alexandre Conrad에게 감사드립니다.
- 특히 번들을 설치한 뒤에 임시 파일을 일관되게 정리합니다. 이 역시 Alex Conrad가 제공했습니다.
- 이제 테스트에 ScriptTest 1.0.3 이상이 필요합니다.

## 0.7

- Windows에서의 제거를 수정했습니다
- `pip search` 명령을 추가했습니다.
- `pip uninstall`에서 설치된 배포판의 이름을 탭으로 완성합니다.
- 하위 명령 앞에 전역 옵션이 있을 때 탭 완성을 지원합니다.
- virtualenv 밖에서 설치할 때 헤더 파일을 표준(설치 방식의 기본) 위치에 설치합니다. virtualenv 안에서는 조금 더 일관된 비표준 위치에 설치합니다(표준 위치는 전역 위치를 가리키는, 쓰기가 불가능한 심볼릭 링크이기 때문입니다).
- 이제 pip은 (곳곳에 `pip-log.txt`를 만드는 대신) 기본적으로 중앙 위치에 로그를 기록하며 해당 파일을 계속 덮어씁니다. Unix와 macOS에서는 `'$HOME/.pip/pip.log'`이고 Windows에서는 `'%HOME%\\pip\\pip.log'`입니다. 여전히 `$PIP_LOG_FILE` 환경 변수로 이 위치를 재정의할 수 있습니다. 완전한(내용이 추가되는) 로그 파일이 필요하면 별도의 `'--log'` 명령줄 옵션을 사용하세요.
- 기본 동작으로도 충분했을 경우에도 Git이 편집 가능한 패키지를 원격 브랜치의 체크아웃 상태로 남겨 두던 문제를 수정했습니다.
- 이전 버전의 Git에서 Git 태그로부터 설치하는 동작을 수정했습니다.
- 로그 파일과 다운로드 캐시 경로의 “~”를 확장합니다.
- 작업 사본을 여러 번 업데이트하지 않고 복제하여 Mercurial 저장소에서의 설치 속도를 높였습니다.
- 디렉터리에서 직접 설치하는 동작을 수정했습니다(예: `pip install path/to/dir/`).
- `svn+ssh` URL을 사용하는 편집 가능한 패키지의 설치를 수정했습니다.
- freeze 명령을 실행할 때 원하지 않는 디버그 정보를 출력하지 않습니다.
- 로그 파일 디렉터리를 자동으로 생성합니다. Alexandre Conrad에게 감사드립니다.
- 테스트 스위트를 더 쉽게 성공적으로 실행할 수 있게 했습니다. Dave Abrahams에게 감사드립니다.
- “pip install .”과 “pip install ..”을 수정했으며, setup.py가 없는 디렉터리에 대한 오류를 개선했습니다. Alexandre Conrad에게 감사드립니다.
- zip 명령에서 Debian/Ubuntu의 “dist-packages”를 지원합니다. duckx에게 감사드립니다.
- 상대 경로로 지정한 --src 폴더를 수정했습니다. Simon Cross에게 감사드립니다.
- VCS가 없는 경우를 오류 메시지로 처리합니다. Alexandre Conrad에게 감사드립니다.
- install에 --no-download 옵션을 추가했습니다. --no-install과 짝을 이루어 다운로드와 설치를 두 단계로 분리합니다. Simon Cross에게 감사드립니다.
- -f, -i, --extra-index-url이 포함된 요구 사항 파일로 제거하는 동작을 수정했습니다.
- 이제 남은 빌드 디렉터리가 제거됩니다. Alexandre Conrad에게 감사드립니다.

## 0.6.3

- Windows에서 하위 호환성 패키지와 관련된 import 오류를 수정했습니다

## 0.6.2

- /tmp가 다른 파일 시스템에 있을 때의 제거를 수정했습니다.
- 네임스페이스 패키지가 있는 배포판의 제거를 수정했습니다.

## 0.6.1

- Mercurial 백엔드에 `https`와 `http-static` 스킴 지원을, Bazaar 백엔드에 `ftp` 스킴 지원을 추가했습니다.
- easy_install로 설치된 스크립트의 제거를 수정했습니다.
- 링크를 찾는 동안 무한 루프가 발생할 수 있던 패키지 파인더의 문제를 수정했습니다.
- `pip bundle`과 로컬 파일의 문제(번들에 복사되지 않던 문제)를 수정했습니다. Whit Morriss가 제공했습니다.

## 0.6

- `pip uninstall`과 업그레이드 전 제거 기능을 추가했습니다(Carl Meyer 제공).
- 구성 파일과 환경 변수를 통한 구성 기능을 확장했습니다.
- 패키지를 업그레이드할 수 있게 했습니다. 예를 들어 `pip install Package==0.1`을 실행한 다음 `pip install Package==0.2`를 실행할 수 있습니다.
- Package==dev를 설치하거나 이 버전으로 업그레이드할 수 있게 했습니다(“Source version does not match target version” 오류 수정).
- bash와 zsh용 명령 및 옵션 완성을 추가했습니다.
- 활성화된 virtualenv를 자동으로 사용하는 옵션과 활성화된 virtualenv를 찾지 못하면 경고하는 옵션을 제공하여 virtualenv와의 통합을 확장했습니다.
- pip install --download와 편집 가능한 패키지를 사용할 때 디렉터리가 0000 권한으로 설정되던 버그를 수정했습니다. 이제 기본값은 755입니다.
- easy_install로 설치된 console_scripts의 제거를 수정했습니다.
- macOS Framework 레이아웃 설치에서의 제거를 수정했습니다
- 소스가 venv 밖에 있는 편집 가능한 패키지를 제거할 수 없던 버그를 수정했습니다.
- 다운로드 캐시 디렉터리가 없으면 생성합니다.

## 0.5.1

- git 및 확장자와 관련된 사소한 버그 몇 가지를 수정했습니다.

## 0.5

- 환경 변수 `$PIP_LOG_FILE`로 기본 로그 파일 이름(`pip-log.txt`)을 재정의하는 기능을 추가했습니다.
- freeze 명령이 설치된 패키지를 파일에 쓰는 대신 stdout으로 출력하도록 했습니다. 요구 사항이 담긴 파일을 얻으려면 단순한 리디렉션(예: `pip freeze > stable-req.txt`)을 사용하세요.
- Git 저장소의 편집 가능한 패키지를 freeze할 때의 문제를 수정했습니다.
- HTML 페이지를 구문 분석할 때 `<base href='...'>`를 사용하는 기준 URL 지원을 추가했습니다.
- 버전 관리 시스템에서 편집 가능하지 않은 패키지를 설치하는 동작을 수정했습니다.
- Bazaar의 bzr+ssh 스킴 문제를 수정했습니다.
- 패키지 아카이브를 가져오는 --download-dir 옵션을 install 명령에 추가했습니다. 편집 가능한 패키지를 지정하면 그 아카이브를 생성합니다.
- `--find-links`에 로컬 파일과 디렉터리 경로를 전달하는 기능을 추가했습니다. 예: `--find-links=file:///path/to/my/private/archive`
- 배포판을 찾기 위해 페이지를 가져오는 데 문제가 있을 때의 콘솔 로그 메시지 양을 줄였습니다. 전체 메시지는 pip-log.txt에서 확인할 수 있습니다.
- 패키지 의존성을 무시하는 `--no-deps` 옵션을 install에 추가했습니다
- 패키지 인덱스(PyPI)를 일시적으로 무시하는 `--no-index` 옵션을 추가했습니다
- Git 브랜치에서 편집 가능한 패키지를 설치하는 동작을 수정했습니다.
- Mercurial 저장소의 편집 가능한 패키지를 freeze하는 동작을 수정했습니다.
- 빌드 파일의 읽기 전용 속성 처리를 수정했습니다(예: Windows에서의 Subversion과 Bazaar).
- 리디렉션을 통해 파일을 내려받을 때, 리디렉션된 위치의 확장자를 사용하여 압축 방식을 추측합니다(특히 bitbucket.org tip.gz 파일로 리디렉션될 때 발생합니다).
- 이제 편집 가능한 패키지의 freeze URL은 이동할 수 있는 tip이나 브랜치 이름 대신 항상 리비전 해시/id를 사용합니다.
- 끝에 있는 슬래시의 유무나 특수 문자의 퍼센트 인코딩 여부와 같은 부수적인 차이 때문에 “ignore/switch/wipe/backup” 선택이 나타나지 않도록 저장소 URL 비교를 수정했습니다.
- 비어 있지 않고 저장소도 아닌 디렉터리에 편집 가능한 설치를 체크아웃하려는 시도의 처리를 수정했습니다.

## 0.4

- 로컬 hg 저장소에서 `-e`가 더 잘 동작하도록 했습니다
- easy_install이 URL을 구성하는 것과 정확히 같은 방식으로 PyPI URL을 구성합니다(슬래시에 민감한 사용자 지정 인덱스를 사용한다면 이를 알아차릴 수 있습니다).
- Windows 지원을 개선했습니다([Ionel Maries Cristian](https://ionelmc.wordpress.com/) 제공).
- 비공개 git 저장소를 설치할 수 없던 문제를 수정했습니다.
- `pip zip`이 첫 번째 인수만이 아니라 모든 인수를 압축하도록 했습니다.
- Windows에서의 일부 파일 이름 문제를 수정했습니다.
- 요구 사항 파일에서 `-i`와 `--extra-index-url` 옵션을 허용합니다.
- 번들이 동작하도록 번들 구성 요소의 압축을 풀고 옮기는 방식을 수정했습니다.
- virtualenv를 생성할 경우 전역 site-packages에 접근할 수 있게 하는 `-s` 옵션을 추가했습니다.
- Subversion 1.6 지원을 수정했습니다.

## 0.3.1

- win32에서의 virtualenv 재시작과 여러 경로/정리 문제를 개선했습니다.
- (`-e`를 사용하지 않을 때) svn 저장소에서 설치하는 동작의 회귀를 수정했습니다.
- 소스를 하위 디렉터리(예: `src/`)에 두는 편집 가능한 패키지를 설치할 때의 문제를 수정했습니다.
- `pip -h`를 개선했습니다

## 0.3

- Git, Mercurial, Bazaar 저장소에서 만든 편집 가능한 패키지의 지원과 이를 freeze하는 기능을 추가했습니다. 버전 관리 시스템 지원을 리팩터링했습니다.
- 코드 내부에서 `sys.exit()`를 사용하지 않고 대신 return을 사용합니다. 이렇게 하면 프로그래밍 방식으로 호출하기가 더 쉬워집니다.
- 설치 기록을 `Package.egg-info/installed-files.txt`에 넣습니다(이전에는 `site-packages/install-record-Package.txt`에 들어갔습니다).
- svn 구조가 특이할 때 `pip freeze`가 `-e svn+`를 포함하지 않던 문제를 수정했습니다.
- `pip -E`가 상위 환경과 다른 버전의 Python을 사용하는 virtualenv에서 동작하도록 했습니다.
- Win32 virtualenv(`-E`) 옵션을 수정했습니다.
- `-f`로 전달된 링크에서 패키지를 검색합니다.
- 파일에 `.zip` 확장자가 없고 잘못된 Content-Type으로 제공되더라도 zip 파일을 감지합니다.
- 이제 기존 소스에서 편집 가능한 설치를 할 수 있습니다. 예를 들어 `pip install -e some/path/`는 `some/path/`에 있는 패키지를 설치합니다. 가장 중요한 점은 해당 패키지에 필요한 모든 것도 pip이 설치한다는 것입니다.
- `pip un/zip`에 `--path` 옵션을 추가하여, 예상한 위치 밖에 있는 파일을 압축하는 것을 피할 수 있습니다.
- `pip zip`에 `--simulate` 옵션을 추가했습니다.

## 0.2.1

- pip을 실제로 설치하지 않으면 `pip.py`를 사용할 수 없던 작은 문제를 수정했습니다.
- 업그레이드된 패키지를 내려받아 설치하는 것처럼 보이지만 실제로는 기존 패키지를 다시 설치하기만 하던 `--upgrade`를 수정했습니다.
- Windows에서 설치 기록을 올바른 위치에 넣고 Setuptools로 `pip` 스크립트를 생성할 때의 문제를 수정했습니다.
- 공백이나 그 밖의 안전하지 않은 문자가 포함된 링크를 내려받습니다(해당 문자는 %로 인코딩됩니다).
- 요구 사항 파일에서의 URL 사용과 일부 빈 줄 관련 문제를 수정했습니다.
- 일부 tar 파일 오류를 경고로 바꾸었습니다.

## 0.2

- 이름을 `pip`으로 바꾸었으며, 이제 설치하려면 `pip install PACKAGE`를 실행합니다
- `pip zip PACKAGE`와 `pip unzip PACKAGE` 명령을 추가했습니다. 특히 Google App Engine에서 라이브러리를 관리하여 파일 1000개 제한을 넘지 않도록 하기 위한 것입니다.
- 번들과 관련된 몇 가지 문제를 수정했습니다. 특히 편집 가능한 패키지와, 이름 없는 패키지(예: `#egg=Package`가 없는 svn 저장소)를 사용하여 번들을 만드는 경우가 해당합니다.

## 0.1.4

- `setup.py install`에 인수를 전달하는 `--install-option` 옵션을 추가했습니다
- `.svn/` 디렉터리는 특정 svn 버전에 종속되므로 더 이상 번들에 포함되지 않습니다. svn 1.5가 있는 시스템에서 번들을 빌드하면 svn 1.4가 있는 시스템에서는 그 체크아웃을 사용할 수 없습니다. 대신 원래 위치와 리비전, 그리고 이를 다시 svn 체크아웃으로 되돌리는 데 사용할 수 있는 명령을 기록한 `svn-checkout.txt` 파일이 포함됩니다. (번들의 압축을 풀 때 아마도 선택적으로 이 정보를 다시 만들어야 하겠지만, 이는 현재 구현되어 있지 않으며 네트워크 접근이 필요할 것입니다.)
- 프로젝트 이름의 대소문자로 인한 모호성을 방지합니다. 예를 들어 MyPackage와 mypackage가 서로 다른 패키지로 간주되는 경우가 있었습니다. 이는 특히 `MyPackage/`와 `mypackage/`가 같은 디렉터리인 Mac에서 문제를 일으켰습니다.
- 패키지 다운로드를 캐시하는 환경 변수 `$PIP_DOWNLOAD_CACHE`의 지원을 추가하여, 이후 설치에서 대용량 다운로드가 필요하지 않게 했습니다. 여전히 네트워크 접근이 필요하지만, 이를 사용하면 일부 다운로드를 피할 수 있습니다.

## 0.1.3

- `tag_svn_revision` 설정이 패키지의 리비전을 제공하도록 항상 (`export`가 아니라) `svn checkout`을 사용합니다.
- `.pybundle` 파일에서 온 체크아웃은 업데이트하지 않습니다.

## 0.1.2

- 패키지를 찾는 과정에서 HTML 페이지를 가져오다 오류가 발생했을 때의 오류 텍스트를 개선했습니다.
- 번들을 개선했습니다. 빈 디렉터리를 포함하고, 편집 가능한 패키지에서도 동작하도록 했습니다.
- `-E env`를 사용할 때 `env/` 환경이 존재하지 않으면 새 가상 환경이 생성됩니다.
- 패키지를 찾기 위한 `dependency_links`를 수정했습니다.

## 0.1.1

- virtualenv 환경 밖에서 pip을 실행할 때 발생하던 NameError 예외를 수정했습니다.
- HTTP 프록시 지원을 추가했습니다(Prabhu Ramachandran 제공)
- python2.5+에서의 `hashlib.md5` 사용을 수정했습니다(이 역시 Prabhu Ramachandran 제공)

## 0.1

- 최초 릴리스
