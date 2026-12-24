<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_install.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip install

## 사용법

Unix/macOSWindows

```python
python -m pip install [options] <requirement specifier> [package-index-options] ...
python -m pip install [options] -r <requirements file> [package-index-options] ...
python -m pip install [options] [-e] <vcs project url> ...
python -m pip install [options] [-e] <local project path> ...
python -m pip install [options] <archive url/path> ...
```

```python
py -m pip install [options] <requirement specifier> [package-index-options] ...
py -m pip install [options] -r <requirements file> [package-index-options] ...
py -m pip install [options] [-e] <vcs project url> ...
py -m pip install [options] [-e] <local project path> ...
py -m pip install [options] <archive url/path> ...
```

## 설명

다음에서 패키지를 설치합니다.

- 요구 사항 지정자를 사용하여 PyPI(와 다른 인덱스).
- VCS 프로젝트 URL.
- 로컬 프로젝트 디렉터리.
- 로컬 또는 원격 소스 아카이브.

pip은 설치할 전체 환경을 쉽게 지정할 수 있는 “요구 사항 파일”에서 설치하는 것도 지원합니다.

### 개요

`pip install`은 여러 단계로 이루어집니다.

1. 기본 요구 사항을 식별합니다. 사용자가 제공한 인자를 여기서 처리합니다.
2. 의존성을 해결합니다. 무엇을 설치할지 여기서 결정합니다.
3. 휠을 빌드합니다. 가능한 모든 의존성을 휠로 빌드합니다.
4. 패키지를 설치합니다(그리고 업그레이드/교체되는 것을 제거합니다).

`--upgrade`를 지정하지 않는 한 `pip install`은 설치된 버전을 그대로 두는 것을 선호합니다.

### 인자 처리

설치할 항목을 살펴볼 때 pip은 다음 순서로 각 항목이 어떤 유형인지 확인합니다.

1. 프로젝트 또는 아카이브 URL.
2. 로컬 디렉터리(`pyproject.toml`이나 `setup.py`가 있어야 하며, 그렇지 않으면 pip이 오류를 보고합니다).
3. 로컬 파일(sdist 또는 휠 형식의 아카이브로, 해당 형식의 명명 규칙을 따르는 것).
4. [버전 지정자](https://packaging.python.org/en/latest/specifications/version-specifiers/#version-specifiers "(pypug에서)").

식별된 각 항목은 설치가 충족해야 할 요구 사항 집합에 추가됩니다.

### 이름과 버전 알아내기

각 후보 항목에 대해 pip은 프로젝트 이름과 버전을 알아야 합니다. (`.whl` 파일 확장자로 식별되는) 휠의 경우 휠 명세에 따라 파일 이름에서 이를 얻을 수 있습니다. 로컬 디렉터리나 명시적으로 지정한 소스 배포판(sdist)의 경우 pip은 프로젝트의 빌드 백엔드를 사용하여 프로젝트 메타데이터를 알아냅니다. 인덱스를 통해 찾은 sdist의 경우 파일 이름을 파싱하여 이름과 프로젝트 버전을 얻습니다(이론적으로는 배포판에서 메타데이터를 얻는 것보다 약간 덜 신뢰할 수 있지만, 불필요하게 많은 파일을 내려받고 처리하지 않아도 됩니다).

[직접 URL 요구 사항 구문](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)")을 사용하여 프로젝트 이름을 명시적으로 지정할 수 있습니다([VCS 지원](../topics/vcs-support.md) 참고).

### 요구 사항 충족하기

충족해야 할 요구 사항 집합이 정해지면, pip은 주어진 제약을 충족하는 최신 버전을 설치한다는 간단한 규칙에 따라 설치할 각 요구 사항의 버전을 선택합니다(단, 사전 릴리스 버전에 관한 예외는 [여기](#pre-release-versions)를 참고하세요). 선택한 버전의 소스가 둘 이상 있으면 어떤 소스든 허용되는 것으로 간주합니다(그렇지 않다면 버전이 달랐을 것이기 때문입니다).

### 설치된 항목에 대한 정보 얻기

install 명령에는 pip이 설치한 항목에 대한 JSON 보고서를 생성하는 `--report` 옵션이 있습니다. `--dry-run` 및 `--ignore-installed`와 함께 사용하면 실제로 설치하지 않고 요구 사항 집합을 *해결*할 수 있습니다.

보고서는 파일에 쓰거나 (`--quiet`와 함께 `--report -`를 사용하여) 표준 출력에 쓸 수 있습니다.

JSON 보고서의 형식은 [설치 보고서](../reference/installation-report.md)에 설명되어 있습니다.

### 설치 순서

참고

이 섹션은 런타임 의존성의 설치 순서만 다루며, 빌드 의존성에는 적용되지 않습니다(빌드 의존성은 [[build-system] 테이블](https://packaging.python.org/en/latest/specifications/pyproject-toml/#pyproject-build-system-table "(pypug에서)")을 사용하여 지정합니다).

v6.1.0부터 pip은 의존 대상을 의존하는 패키지보다 먼저, 즉 “위상 순서”로 설치합니다. 이것이 현재 순서와 관련하여 pip이 약속하는 유일한 사항입니다. pip이 install 인자의 순서나 요구 사항 파일의 항목 순서대로 설치하는 일이 우연히 있을 수 있지만, 이는 약속된 것이 아닙니다.

의존성 순환(“순환 의존성”이라고도 함)이 있는 경우, (나중에 바뀔 수도 있는) 현재 구현에서는 순환에서 처음 만난 구성원이 마지막에 설치됩니다.

예를 들어 quux가 foo에 의존하고, foo는 bar에, bar는 baz에, baz는 foo에 의존한다면 다음과 같습니다.

Unix/macOSWindows

```console
$ python -m pip install quux
...
Installing collected packages baz, bar, foo, quux

$ python -m pip install bar
...
Installing collected packages foo, baz, bar
```

```console
C:\> py -m pip install quux
...
Installing collected packages baz, bar, foo, quux

C:\> py -m pip install bar
...
Installing collected packages foo, baz, bar
```

v6.1.0 이전의 pip은 설치 순서에 대해 아무런 약속도 하지 않았습니다.

위상 순서로 설치하기로 한 결정은, 설치가 각 단계에서 환경을 사용 가능한 상태로 유지하는 방식으로 진행되어야 한다는 원칙에 기반합니다. 여기에는 두 가지 주요한 실용적 이점이 있습니다.

1. 설치 중에 환경을 동시에 사용해도 작동할 가능성이 높아집니다.
2. 설치에 실패해도 깨진 환경이 남을 가능성이 낮아집니다. pip은 궁극적으로 실패 시 롤백을 지원하고자 하지만, 그때까지는 이것이 개선점입니다.

새로운 설치 순서는 빌드 의존성을 선언하는 `setup_requires`의 사용을 대체하기 위한 것이 아니며 실제로 대체하지도 않습니다. 하지만 다음 조건에 맞는 일부 프로젝트가 (이전에는 실패할 수 있었던) sdist에서의 설치에 성공하는 데 도움이 될 수 있습니다.

1. `install_requires`를 사용하여 설치 의존성으로도 선언된 빌드 의존성이 있습니다.
2. 빌드 의존성이 설치되지 않아도 `python setup.py egg_info`가 작동합니다.
3. 어떤 이유로든 `setup_requires`를 사용하여 빌드 의존성을 선언하지 않거나 선언하려 하지 않습니다.

요구 사항 파일 형식

이 섹션은 [요구 사항 파일 형식](../reference/requirements-file-format.md)으로 옮겨졌습니다.

요구 사항 지정자

이 섹션은 [요구 사항 지정자](../reference/requirement-specifiers.md)로 옮겨졌습니다.

요구 사항별 재정의

이 내용은 이제 [요구 사항 파일 형식](../reference/requirements-file-format.md)에서 다룹니다.

### 사전 릴리스 버전

v1.4부터 pip은 기본적으로 [pre-releases](https://www.python.org/dev/peps/pep-0440/#handling-of-pre-releases)에 명시된 안정 버전만 설치합니다. 버전을 [규격을 준수하는](https://packaging.python.org/en/latest/specifications/version-specifiers/#version-specifiers "(pypug에서)") 버전으로 파싱할 수 없으면 사전 릴리스로 간주합니다.

요구 사항 지정자에 사전 릴리스나 개발 버전(예: `>=0.0.dev0`)이 포함되어 있으면 pip은 해당 요구 사항에 대해 사전 릴리스와 개발 버전을 허용합니다. != 플래그는 여기에 포함되지 않습니다.

`pip install` 명령은 사전 릴리스와 개발 릴리스의 설치를 활성화하는 [--pre](#install-pre) 플래그도 지원합니다.

VCS 지원

이 내용은 이제 [VCS 지원](../topics/vcs-support.md)에서 다룹니다.

### 패키지 찾기

Pip은 [HTTP simple 인터페이스](https://pypi.org/simple/)를 사용하여 [PyPI](https://pypi.org/)에서 패키지를 검색합니다. 이 인터페이스는 [이 문서](https://packaging.python.org/specifications/simple-repository-api/)와 [이 문서](https://www.python.org/dev/peps/pep-0503/)에 설명되어 있습니다.

Pip은 패키지를 찾는 방법을 수정하는 여러 패키지 인덱스 옵션을 제공합니다.

Pip은 여러 곳에서 패키지를 찾습니다. PyPI(또는 `--no-index`로 비활성화하지 않은 경우 `--index-url`로 지정한 인덱스), 로컬 파일 시스템, 그리고 `--find-links`나 `--extra-index-url`로 지정한 추가 저장소가 그 대상입니다. 검색하는 위치에는 우선순위가 없습니다. 모든 위치를 확인하고 요구 사항에 “가장 잘” 맞는 것(버전 번호 기준 - 자세한 내용은 [명세](https://packaging.python.org/en/latest/specifications/version-specifiers/#version-specifiers "(pypug에서)") 참고)을 선택합니다.

[pip install 예시](#pip-install-examples)를 참고하세요.

SSL 인증서 검증

이 내용은 이제 [HTTPS 인증서](../topics/https-certificates.md)에서 다룹니다.

캐싱

이 내용은 이제 [캐싱](../topics/caching.md)에서 다룹니다.

휠 캐시

이 내용은 이제 [캐싱](../topics/caching.md)에서 다룹니다.

해시 검사 모드

이 내용은 이제 [안전한 설치](../topics/secure-installs.md)에서 다룹니다.

로컬 프로젝트 설치

이 내용은 이제 [로컬 프로젝트 설치](../topics/local-project-installs.md)에서 다룹니다.

편집 가능한 설치

이 내용은 이제 [로컬 프로젝트 설치](../topics/local-project-installs.md)에서 다룹니다.

빌드 시스템 인터페이스

이 내용은 이제 [빌드 시스템 인터페이스](../reference/build-system.md)에서 다룹니다.

## 옵션

**-r, --requirement <file>**
  주어진 요구 사항 파일에서 설치합니다. 파일이나 URL은 pip의 requirements.txt 형식이거나 pylock.toml 형식일 수 있습니다. 파일 이름에 [extras]를 덧붙여 pylock.toml 파일에서 extras를 선택할 수 있습니다. pylock.toml 지원은 실험적입니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_REQUIREMENT`)

**-c, --constraint <file>**
  주어진 제약 파일을 사용하여 버전을 제한합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_CONSTRAINT`)

**--build-constraint <file>**
  주어진 제약 파일을 사용하여 빌드 의존성을 제한합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_BUILD_CONSTRAINT`)

**--requirements-from-script <file>**
  PEP 723 인라인 메타데이터로 정의된, 주어진 스크립트 파일의 의존성을 설치합니다.

  (환경 변수: `PIP_REQUIREMENTS_FROM_SCRIPT`)

**--no-deps**
  패키지 의존성을 설치하지 않습니다.

  (환경 변수: `PIP_NO_DEPS`, `PIP_NO_DEPENDENCIES`)

**--only-deps**
  제공된 요구 사항 자체가 아니라 그 의존성만 고려합니다. --no-deps, --group, --requirement, --requirements-from-script와 함께 사용할 수 없습니다. 사용자가 제공한 요구 사항은 다른 사용자 제공 요구 사항의 의존성이더라도 처리되지 않습니다.

  (환경 변수: `PIP_ONLY_DEPS`, `PIP_ONLY_DEPENDENCIES`)

**-e, --editable <path/url>**
  로컬 프로젝트 경로나 VCS URL에서 프로젝트를 편집 가능 모드(즉, setuptools “develop 모드”)로 설치합니다.

  (환경 변수: `PIP_EDITABLE`)

**--dry-run**
  실제로는 아무것도 설치하지 않고 무엇이 설치될지만 출력합니다. --ignore-installed와 함께 사용하여 요구 사항을 ‘해결’할 수 있습니다.

  (환경 변수: `PIP_DRY_RUN`)

**-t, --target <dir>**
  패키지를 <dir>에 설치합니다. 기본적으로 <dir>에 있는 기존 파일/폴더를 교체하지 않습니다. <dir>의 기존 패키지를 새 버전으로 교체하려면 --upgrade를 사용하세요.

  (환경 변수: `PIP_TARGET`)

**--platform <platform>**
  <platform>과 호환되는 휠만 사용합니다. 기본값은 실행 중인 시스템의 플랫폼입니다. 대상 인터프리터가 지원하는 여러 플랫폼을 지정하려면 이 옵션을 여러 번 사용하세요.

  (환경 변수: `PIP_PLATFORM`)

**--python-version <python_version>**
  휠과 “Requires-Python” 호환성 검사에 사용할 Python 인터프리터 버전. 기본값은 실행 중인 인터프리터에서 얻은 버전입니다. 버전은 점으로 구분된 최대 세 개의 정수로 지정할 수 있습니다(예: 3.0.0은 “3”, 3.7.0은 “3.7”, 또는 “3.7.3”). 메이저-마이너 버전은 점 없는 문자열로도 지정할 수 있습니다(예: 3.7.0은 “37”).

  (환경 변수: `PIP_PYTHON_VERSION`)

**--implementation <implementation>**
  Python 구현 <implementation>과 호환되는 휠만 사용합니다. 예: ‘pp’, ‘jy’, ‘cp’, ‘ip’. 지정하지 않으면 현재 인터프리터 구현을 사용합니다. 구현에 구애받지 않는 휠을 강제하려면 ‘py’를 사용하세요.

  (환경 변수: `PIP_IMPLEMENTATION`)

**--abi <abi>**
  Python abi <abi>와 호환되는 휠만 사용합니다. 예: ‘pypy_41’. 지정하지 않으면 현재 인터프리터의 abi 태그를 사용합니다. 대상 인터프리터가 지원하는 여러 abi를 지정하려면 이 옵션을 여러 번 사용하세요. 이 옵션을 사용할 때는 일반적으로 --implementation, --platform, --python-version을 지정해야 합니다.

  (환경 변수: `PIP_ABI`)

**--user**
  플랫폼의 Python 사용자 설치 디렉터리에 설치합니다. 보통 ~/.local/ 이며 Windows에서는 %APPDATA%Python 입니다. (자세한 내용은 site.USER_BASE에 대한 Python 문서를 참고하세요.)

  (환경 변수: `PIP_USER`)

**--root <dir>**
  모든 것을 이 대체 루트 디렉터리를 기준으로 설치합니다.

  (환경 변수: `PIP_ROOT`)

**--prefix <dir>**
  lib, bin 및 기타 최상위 폴더가 위치하는 설치 접두사. 설치 결과에는 `--prefix`의 Python 인터프리터가 아니라 pip의 Python 인터프리터를 참조하는 스크립트와 기타 리소스가 포함될 수 있습니다. 다른 환경(pip이 없을 수도 있는)에 패키지를 설치하려는 것이라면 `--python` 옵션도 참고하세요.

  (환경 변수: `PIP_PREFIX`)

**--src <dir>**
  편집 가능한 프로젝트를 체크아웃할 디렉터리. virtualenv에서 기본값은 “<venv path>/src”입니다. 전역 설치의 기본값은 “<current dir>/src”입니다.

  (환경 변수: `PIP_SRC`, `PIP_SOURCE`, `PIP_SOURCE_DIR`, `PIP_SOURCE_DIRECTORY`)

**-U, --upgrade**
  지정한 모든 패키지를 사용 가능한 최신 버전으로 업그레이드합니다. 의존성 처리는 사용하는 upgrade-strategy에 따라 다릅니다.

  (환경 변수: `PIP_UPGRADE`)

**--upgrade-strategy <upgrade_strategy>**
  의존성 업그레이드를 처리하는 방법을 결정합니다 [기본값: only-if-needed]. “eager” - 현재 설치된 버전이 업그레이드된 패키지의 요구 사항을 충족하는지와 관계없이 의존성을 업그레이드합니다. “only-if-needed” - 업그레이드된 패키지의 요구 사항을 충족하지 않을 때만 업그레이드합니다.

  (환경 변수: `PIP_UPGRADE_STRATEGY`)

**--force-reinstall**
  이미 최신 상태이더라도 모든 패키지를 다시 설치합니다.

  (환경 변수: `PIP_FORCE_REINSTALL`)

**-I, --ignore-installed**
  설치된 패키지를 무시하고 덮어씁니다. 기존 패키지의 버전이 다르거나 다른 패키지 관리자로 설치된 경우 시스템이 손상될 수 있습니다!

  (환경 변수: `PIP_IGNORE_INSTALLED`)

**--ignore-requires-python**
  Requires-Python 정보를 무시합니다.

  (환경 변수: `PIP_IGNORE_REQUIRES_PYTHON`)

**--no-build-isolation**
  최신 방식의 소스 배포판을 빌드할 때 격리를 비활성화합니다. 이 옵션을 사용하면 PEP 518로 지정된 빌드 의존성이 이미 설치되어 있어야 합니다.

  (환경 변수: `PIP_NO_BUILD_ISOLATION`)

**--check-build-dependencies**
  빌드 의존성을 확인합니다.

  (환경 변수: `PIP_CHECK_BUILD_DEPENDENCIES`)

**--break-system-packages**
  pip이 EXTERNALLY-MANAGED Python 설치를 수정하도록 허용합니다

  (환경 변수: `PIP_BREAK_SYSTEM_PACKAGES`)

**-C, --config-settings <settings>**
  빌드 백엔드에 전달할 구성 설정. 설정은 KEY=VALUE 형식입니다. 백엔드에 여러 키를 전달하려면 --config-settings 옵션을 여러 번 사용하세요.

  (환경 변수: `PIP_CONFIG_SETTINGS`)

**--compile**
  Python 소스 파일을 바이트코드로 컴파일합니다

  (환경 변수: `PIP_COMPILE`)

**--no-compile**
  Python 소스 파일을 바이트코드로 컴파일하지 않습니다

  (환경 변수: `PIP_NO_COMPILE`)

**--no-warn-script-location**
  PATH 밖에 스크립트를 설치할 때 경고하지 않습니다

  (환경 변수: `PIP_NO_WARN_SCRIPT_LOCATION`)

**--no-warn-conflicts**
  깨진 의존성에 대해 경고하지 않습니다

  (환경 변수: `PIP_NO_WARN_CONFLICTS`)

**--require-hashes**
  반복 가능한 설치를 위해 각 요구 사항을 검사할 해시를 요구합니다. 요구 사항 파일의 어떤 패키지에든 --hash 옵션이 있으면 이 옵션이 자동으로 적용됩니다.

  (환경 변수: `PIP_REQUIRE_HASHES`)

**--no-require-hashes**
  해시가 있는 요구 사항을 만났을 때 --require-hashes를 자동으로 활성화하지 않습니다.

  (환경 변수: `PIP_NO_REQUIRE_HASHES`)

**--progress-bar <progress_bar>**
  진행률 표시줄을 사용할지 지정합니다. ‘auto’ 모드에서는 --quiet가 모든 진행률 표시줄을 숨깁니다. [auto, on, off, raw] (기본값: auto)

  (환경 변수: `PIP_PROGRESS_BAR`)

**--root-user-action <root_user_action>**
  pip을 루트 사용자로 실행할 때의 동작 [warn, ignore] (기본값: warn)

  (환경 변수: `PIP_ROOT_USER_ACTION`)

**--report <file>**
  제공된 요구 사항을 설치하기 위해 pip이 수행한 작업을 설명하는 JSON 파일을 생성합니다. --dry-run 및 --ignore-installed와 함께 사용하여 요구 사항을 ‘해결’할 수 있습니다. 파일 이름으로 -를 사용하면 stdout에 씁니다. stdout에 쓸 때는 pip 로깅 출력과 JSON 출력이 섞이지 않도록 --quiet 옵션과 함께 사용하세요.

  (환경 변수: `PIP_REPORT`)

**--group <[path:]group>**
  ”pyproject.toml” 또는 “pylock.toml” 파일에서 이름이 지정된 의존성 그룹을 설치합니다. 이름이 지정된 “pylock.<name>.toml” 파일도 지원됩니다. 기본적으로 현재 디렉터리의 “pyproject.toml”을 사용합니다.

  (환경 변수: `PIP_GROUP`)

**--no-clean**
  빌드 디렉터리를 정리하지 않습니다.

  (환경 변수: `PIP_NO_CLEAN`)

**-i, --index-url <url>**
  Python 패키지 인덱스의 기본 URL(기본값 <https://pypi.org/simple>). PEP 503(simple 저장소 API)을 준수하는 저장소나 같은 형식으로 배치된 로컬 디렉터리를 가리켜야 합니다.

  (환경 변수: `PIP_INDEX_URL`, `PIP_PYPI_URL`)

**--extra-index-url <url>**
  --index-url에 더하여 사용할 패키지 인덱스의 추가 URL. --index-url과 같은 규칙을 따라야 합니다.

  (환경 변수: `PIP_EXTRA_INDEX_URL`)

**--no-index**
  패키지 인덱스를 무시합니다(대신 --find-links URL만 확인).

  (환경 변수: `PIP_NO_INDEX`)

**--refresh-package <refresh_package>**
  캐시된 응답을 사용하는 대신 지정한 패키지의 패키지 인덱스 정보를 새로 고칩니다. 모든 패키지에 적용하는 ‘:all:’ 또는 쉼표로 구분된 패키지 이름 목록을 받습니다.

  (환경 변수: `PIP_REFRESH_PACKAGE`)

**-f, --find-links <url>**
  URL이나 html 파일 경로이면 sdist(.tar.gz)나 휠(.whl) 파일 같은 아카이브 링크를 찾기 위해 파싱합니다. 로컬 경로이거나 디렉터리를 가리키는 [file://](https://pip.pypa.io/en/stable/cli/pip_install/file:.html) URL이면 디렉터리 목록에서 아카이브를 찾습니다. VCS 프로젝트 URL 링크는 지원되지 않습니다.

  (환경 변수: `PIP_FIND_LINKS`)

**--uploaded-prior-to <datetime_or_duration>**
  주어진 값 이전에 업로드된 패키지만 고려합니다. ISO 8601 날짜시간(예: ‘2023-01-01T00:00:00Z’, 지정하지 않으면 로컬 시간대 사용)이나 P<n>D 구문의 정수 일수 기간(예: 최소 3일 전에 업로드된 패키지는 ‘P3D’)을 받습니다. 업로드 시각 메타데이터를 제공하는 인덱스를 사용할 때만 효과가 있습니다.

  (환경 변수: `PIP_UPLOADED_PRIOR_TO`)

**--pre**
  사전 릴리스와 개발 버전을 포함합니다. 기본적으로 pip은 안정 버전만 찾습니다.

  (환경 변수: `PIP_PRE`)

**--all-releases <release_control>**
  패키지에 대해 (사전 릴리스를 포함한) 모든 릴리스 유형을 허용합니다. 여러 번 제공할 수 있으며, 매번 기존 값에 추가됩니다. 모든 패키지에 사전 릴리스를 허용하는 “:all:”, 집합을 비우는 “:none:”(콜론에 유의), 또는 쉼표로 구분된 하나 이상의 패키지 이름(콜론 없음)을 받습니다. --pre와 함께 사용할 수 없습니다.

  (환경 변수: `PIP_ALL_RELEASES`)

**--only-final <release_control>**
  패키지에 대해 최종 릴리스만 허용합니다(사전 릴리스 제외). 여러 번 제공할 수 있으며, 매번 기존 값에 추가됩니다. 모든 패키지의 사전 릴리스를 비활성화하는 “:all:”, 집합을 비우는 “:none:”, 또는 쉼표로 구분된 하나 이상의 패키지 이름을 받습니다. --pre와 함께 사용할 수 없습니다.

  (환경 변수: `PIP_ONLY_FINAL`)

**--no-binary <format_control>**
  바이너리 패키지를 내려받지 않습니다. 캐시된 바이너리 패키지는 여전히 사용될 수 있습니다. 여러 번 제공할 수 있으며, 매번 기존 값에 추가됩니다. 모든 바이너리 패키지를 비활성화하는 ‘:all:’, 집합을 비우는 ‘:none:’(콜론에 유의), 또는 쉼표로 구분된 하나 이상의 패키지 이름(콜론 없음)을 받습니다. 일부 패키지는 컴파일하기 까다로워 이 옵션을 사용하면 설치에 실패할 수 있습니다.

  (환경 변수: `PIP_NO_BINARY`)

**--only-binary <format_control>**
  소스 패키지를 사용하지 않습니다. 여러 번 제공할 수 있으며, 매번 기존 값에 추가됩니다. 모든 소스 패키지를 비활성화하는 “:all:”, 집합을 비우는 “:none:”, 또는 쉼표로 구분된 하나 이상의 패키지 이름을 받습니다. 바이너리 배포판이 없는 패키지에 이 옵션을 사용하면 설치에 실패합니다.

  (환경 변수: `PIP_ONLY_BINARY`)

**--prefer-binary**
  소스 패키지가 더 최신이더라도 소스 패키지보다 바이너리 패키지를 선호합니다.

  (환경 변수: `PIP_PREFER_BINARY`)

## 예시

1. [요구 사항 지정자](../reference/requirement-specifiers.md#requirement-specifiers)를 사용하여 [PyPI](https://pypi.org/)에서 `SomePackage`와 그 의존성을 설치합니다

   Unix/macOSWindows

   ```shell
   python -m pip install SomePackage            # latest version
   python -m pip install 'SomePackage==1.0.4'   # specific version
   python -m pip install 'SomePackage>=1.0.4'   # minimum version
   ```

   ```shell
   py -m pip install SomePackage            # latest version
   py -m pip install "SomePackage==1.0.4"   # specific version
   py -m pip install "SomePackage>=1.0.4"   # minimum version
   ```
2. 파일에 지정한 요구 사항 목록을 설치합니다. [요구 사항 파일](../user_guide.md#requirements-files)을 참고하세요.

   Unix/macOSWindows

   ```shell
   python -m pip install -r requirements.txt
   ```

   ```shell
   py -m pip install -r requirements.txt
   ```
3. 이미 설치된 `SomePackage`를 PyPI의 최신 버전으로 업그레이드합니다.

   Unix/macOSWindows

   ```shell
   python -m pip install --upgrade SomePackage
   ```

   ```shell
   py -m pip install --upgrade SomePackage
   ```

   참고

   `SomePackage`는 직접 요구 사항이므로 반드시 업데이트되며, 설치된 의존성 버전이 `SomePackage`의 최소 요구 사항을 충족하지 않으면 의존성도 업그레이드될 수 있습니다. 필수가 아닌 의존성(간접 요구 사항)의 업데이트는 `--upgrade-strategy` 명령의 영향을 받습니다.
4. 로컬 프로젝트를 “편집 가능” 모드로 설치합니다. [편집 가능한 설치](../topics/local-project-installs.md#editable-installs) 섹션을 참고하세요.

   Unix/macOSWindows

   ```shell
   python -m pip install -e .                # project in current directory
   python -m pip install -e path/to/project  # project in another directory
   ```

   ```shell
   py -m pip install -e .                 # project in current directory
   py -m pip install -e path/to/project   # project in another directory
   ```
5. VCS에서 프로젝트를 설치합니다

   Unix/macOSWindows

   ```shell
   python -m pip install 'SomeProject@git+https://git.repo/some_pkg.git@1.3.1'
   ```

   ```shell
   py -m pip install "SomeProject@git+https://git.repo/some_pkg.git@1.3.1"
   ```
6. VCS에서 프로젝트를 “편집 가능” 모드로 설치합니다. [VCS 지원](../topics/vcs-support.md)와 [편집 가능한 설치](../topics/local-project-installs.md#editable-installs) 섹션을 참고하세요.

   Unix/macOSWindows

   ```shell
   python -m pip install -e 'SomePackage @ git+https://git.repo/some_pkg.git'          # from git
   python -m pip install -e 'SomePackage @ hg+https://hg.repo/some_pkg.git'            # from mercurial
   python -m pip install -e 'SomePackage @ svn+svn://svn.repo/some_pkg/trunk/'         # from svn
   python -m pip install -e 'SomePackage @ git+https://git.repo/some_pkg.git@feature'  # from 'feature' branch
   python -m pip install -e 'SomePackage @ git+https://git.repo/some_repo.git#subdirectory=subdir_path' # install a python package from a repo subdirectory
   ```

   ```shell
   py -m pip install -e "SomePackage @ git+https://git.repo/some_pkg.git"          # from git
   py -m pip install -e "SomePackage @ hg+https://hg.repo/some_pkg.git"            # from mercurial
   py -m pip install -e "SomePackage @ svn+svn://svn.repo/some_pkg/trunk/"         # from svn
   py -m pip install -e "SomePackage @ git+https://git.repo/some_pkg.git@feature"  # from 'feature' branch
   py -m pip install -e "SomePackage @ git+https://git.repo/some_repo.git#subdirectory=subdir_path" # install a python package from a repo subdirectory
   ```
7. extras, 즉 선택적 의존성([명세](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)"))과 함께 패키지를 설치합니다.

   Unix/macOSWindows

   ```shell
   python -m pip install 'SomePackage[PDF]'
   python -m pip install 'SomePackage[PDF] @ git+https://git.repo/SomePackage@main#subdirectory=subdir_path'
   python -m pip install '.[PDF]'  # project in current directory
   python -m pip install 'SomePackage[PDF]==3.0'
   python -m pip install 'SomePackage[PDF,EPUB]'  # multiple extras
   ```

   ```shell
   py -m pip install "SomePackage[PDF]"
   py -m pip install "SomePackage[PDF] @ git+https://git.repo/SomePackage@main#subdirectory=subdir_path"
   py -m pip install ".[PDF]"  # project in current directory
   py -m pip install "SomePackage[PDF]==3.0"
   py -m pip install "SomePackage[PDF,EPUB]"  # multiple extras
   ```
8. 특정 소스 아카이브 파일을 설치합니다.

   Unix/macOSWindows

   ```shell
   python -m pip install './downloads/SomePackage-1.0.4.tar.gz'
   python -m pip install 'http://my.package.repo/SomePackage-1.0.4.zip'
   ```

   ```shell
   py -m pip install "./downloads/SomePackage-1.0.4.tar.gz"
   py -m pip install "http://my.package.repo/SomePackage-1.0.4.zip"
   ```
9. 직접 참조([명세](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)"))를 따라 특정 소스 아카이브 파일을 설치합니다.

   Unix/macOSWindows

   ```shell
   python -m pip install 'SomeProject@http://my.package.repo/SomeProject-1.2.3-py33-none-any.whl'
   python -m pip install 'SomeProject @ http://my.package.repo/SomeProject-1.2.3-py33-none-any.whl'
   python -m pip install 'SomeProject@http://my.package.repo/1.2.3.tar.gz'
   ```

   ```shell
   py -m pip install "SomeProject@http://my.package.repo/SomeProject-1.2.3-py33-none-any.whl"
   py -m pip install "SomeProject @ http://my.package.repo/SomeProject-1.2.3-py33-none-any.whl"
   py -m pip install "SomeProject@http://my.package.repo/1.2.3.tar.gz"
   ```
10. 대체 패키지 저장소에서 설치합니다.

    [PyPI](https://pypi.org/)가 아닌 다른 인덱스에서 설치합니다

    Unix/macOSWindows

    ```shell
    python -m pip install --index-url http://my.package.repo/simple/ SomePackage
    ```

    ```shell
    py -m pip install --index-url http://my.package.repo/simple/ SomePackage
    ```

    아카이브가 들어 있는 로컬 단일 디렉터리에서 설치합니다(인덱스는 검색하지 않음).

    Unix/macOSWindows

    ```shell
    python -m pip install --no-index --find-links=file:///local/dir/ SomePackage
    python -m pip install --no-index --find-links=/local/dir/ SomePackage
    python -m pip install --no-index --find-links=relative/dir/ SomePackage
    ```

    ```shell
    py -m pip install --no-index --find-links=file:///local/dir/ SomePackage
    py -m pip install --no-index --find-links=/local/dir/ SomePackage
    py -m pip install --no-index --find-links=relative/dir/ SomePackage
    ```

    설치 중에 [PyPI](https://pypi.org/)와 더불어 추가 인덱스를 검색합니다

    경고

    `--extra-index-url` 옵션을 사용하여 메인 저장소에 없는 패키지(예: 비공개 패키지)를 검색하는 것은 안전하지 않습니다. 이는 [의존성 혼동(dependency confusion)](https://azure.microsoft.com/en-us/resources/3-ways-to-mitigate-risk-using-private-package-feeds/)이라고 알려진 보안 문제입니다. 공격자가 공개 인덱스에 같은 이름의 패키지를 게시하면 비공개 패키지 대신 그 패키지가 선택될 수 있습니다.

    Unix/macOSWindows

    ```shell
    python -m pip install --extra-index-url http://my.package.repo/simple SomePackage
    ```

    ```shell
    py -m pip install --extra-index-url http://my.package.repo/simple SomePackage
    ```
11. 안정 버전에 더하여 사전 릴리스와 개발 버전도 찾습니다. 기본적으로 pip은 안정 버전만 찾습니다.

    Unix/macOSWindows

    ```shell
    python -m pip install --pre SomePackage
    ```

    ```shell
    py -m pip install --pre SomePackage
    ```
12. 소스에서 패키지를 설치합니다.

    바이너리 패키지를 전혀 사용하지 않습니다

    Unix/macOSWindows

    ```shell
    python -m pip install SomePackage1 SomePackage2 --no-binary :all:
    ```

    ```shell
    py -m pip install SomePackage1 SomePackage2 --no-binary :all:
    ```

    `SomePackage1`을 소스에서 설치하도록 지정합니다.

    Unix/macOSWindows

    ```shell
    python -m pip install SomePackage1 SomePackage2 --no-binary SomePackage1
    ```

    ```shell
    py -m pip install SomePackage1 SomePackage2 --no-binary SomePackage1
    ```
