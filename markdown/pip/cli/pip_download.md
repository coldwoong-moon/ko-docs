<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_download.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip download

## 사용법

Unix/macOSWindows

```python
python -m pip download [options] <requirement specifier> [package-index-options] ...
python -m pip download [options] -r <requirements file> [package-index-options] ...
python -m pip download [options] <vcs project url> ...
python -m pip download [options] <local project path> ...
python -m pip download [options] <archive url/path> ...
```

```python
py -m pip download [options] <requirement specifier> [package-index-options] ...
py -m pip download [options] -r <requirements file> [package-index-options] ...
py -m pip download [options] <vcs project url> ...
py -m pip download [options] <local project path> ...
py -m pip download [options] <archive url/path> ...
```

## 설명

다음에서 패키지를 내려받습니다.

- 요구 사항 지정자를 사용하여 PyPI(와 다른 인덱스).
- VCS 프로젝트 URL.
- 로컬 프로젝트 디렉터리.
- 로컬 또는 원격 소스 아카이브.

pip은 내려받을 전체 환경을 쉽게 지정할 수 있는 “요구 사항 파일”에서 내려받는 것도 지원합니다.

### 개요

`pip download`는 `pip install`과 같은 해결과 다운로드를 수행하지만, 의존성을 설치하는 대신 내려받은 배포판을 지정한 디렉터리(기본값은 현재 디렉터리)에 모읍니다. 이 디렉터리는 나중에 `pip install --find-links`의 값으로 전달하여 오프라인이거나 제한된 환경에서 패키지를 설치하는 데 활용할 수 있습니다.

`pip download`에 `--platform`, `--python-version`, `--implementation`, `--abi` 옵션을 사용하면 pip이 실행 중인 것과 다른 인터프리터 및 시스템의 의존성을 가져올 수 있습니다. 이러한 옵션을 사용할 때는 `--only-binary=:all:`이나 `--no-deps`가 필요합니다. 이 옵션들의 기본값은 모두 가장 제한적인 제약(예: 플랫폼 any, abi none 등)이 아니라 현재 시스템/인터프리터라는 점에 유의해야 합니다. (대상 인터프리터가 아닌) 현재 인터프리터의 제약과 우연히 일치하는 의존성을 가져오지 않으려면, 이 옵션 중 하나를 지정할 때 모두 지정하는 것이 좋습니다. 범용 의존성(예: 유니버설 휠이나 플랫폼, abi, 구현 제약이 없는 의존성)은 제약이 지나치게 많은 다운로드 요구 사항과도 여전히 일치합니다. 일부 의존성이 바이너리로 제공되지 않으면 대상 플랫폼용으로 직접 빌드한 다음 `--find-links`를 사용하여 어디에서 찾을 수 있는지 pip download에 알려 줄 수 있습니다.

참고

`--python-version`과 `--platform`에 적절한 값을 알아내려면 다음 명령으로 대상 시스템을 조회하면 됩니다.

- Python 버전은 [`sysconfig.get_python_version()`](../../python/library/sysconfig.md#sysconfig.get_python_version "(in Python v3.15)")을 사용합니다.
- 플랫폼은 `packaging.tags.platform_tags()`를 사용합니다.

## 옵션

**-c, --constraint <file>**
  주어진 제약 파일을 사용하여 버전을 제한합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_CONSTRAINT`)

**--build-constraint <file>**
  주어진 제약 파일을 사용하여 빌드 의존성을 제한합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_BUILD_CONSTRAINT`)

**-r, --requirement <file>**
  주어진 요구 사항 파일에서 설치합니다. 파일이나 URL은 pip의 requirements.txt 형식이거나 pylock.toml 형식일 수 있습니다. 파일 이름에 [extras]를 덧붙여 pylock.toml 파일에서 extras를 선택할 수 있습니다. pylock.toml 지원은 실험적입니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_REQUIREMENT`)

**--requirements-from-script <file>**
  PEP 723 인라인 메타데이터로 정의된, 주어진 스크립트 파일의 의존성을 설치합니다.

  (환경 변수: `PIP_REQUIREMENTS_FROM_SCRIPT`)

**--no-deps**
  패키지 의존성을 설치하지 않습니다.

  (환경 변수: `PIP_NO_DEPS`, `PIP_NO_DEPENDENCIES`)

**--only-deps**
  제공된 요구 사항 자체가 아니라 그 의존성만 고려합니다. --no-deps, --group, --requirement, --requirements-from-script와 함께 사용할 수 없습니다. 사용자가 제공한 요구 사항은 다른 사용자 제공 요구 사항의 의존성이더라도 처리되지 않습니다.

  (환경 변수: `PIP_ONLY_DEPS`, `PIP_ONLY_DEPENDENCIES`)

**--src <dir>**
  편집 가능한 프로젝트를 체크아웃할 디렉터리. virtualenv에서 기본값은 “<venv path>/src”입니다. 전역 설치의 기본값은 “<current dir>/src”입니다.

  (환경 변수: `PIP_SRC`, `PIP_SOURCE`, `PIP_SOURCE_DIR`, `PIP_SOURCE_DIRECTORY`)

**--require-hashes**
  반복 가능한 설치를 위해 각 요구 사항을 검사할 해시를 요구합니다. 요구 사항 파일의 어떤 패키지에든 --hash 옵션이 있으면 이 옵션이 자동으로 적용됩니다.

  (환경 변수: `PIP_REQUIRE_HASHES`)

**--no-require-hashes**
  해시가 있는 요구 사항을 만났을 때 --require-hashes를 자동으로 활성화하지 않습니다.

  (환경 변수: `PIP_NO_REQUIRE_HASHES`)

**--progress-bar <progress_bar>**
  진행률 표시줄을 사용할지 지정합니다. ‘auto’ 모드에서는 --quiet가 모든 진행률 표시줄을 숨깁니다. [auto, on, off, raw] (기본값: auto)

  (환경 변수: `PIP_PROGRESS_BAR`)

**--no-build-isolation**
  최신 방식의 소스 배포판을 빌드할 때 격리를 비활성화합니다. 이 옵션을 사용하면 PEP 518로 지정된 빌드 의존성이 이미 설치되어 있어야 합니다.

  (환경 변수: `PIP_NO_BUILD_ISOLATION`)

**--check-build-dependencies**
  빌드 의존성을 확인합니다.

  (환경 변수: `PIP_CHECK_BUILD_DEPENDENCIES`)

**--ignore-requires-python**
  Requires-Python 정보를 무시합니다.

  (환경 변수: `PIP_IGNORE_REQUIRES_PYTHON`)

**-d, --dest <dir>**
  패키지를 <dir>에 내려받습니다.

  (환경 변수: `PIP_DEST`, `PIP_DESTINATION_DIR`, `PIP_DESTINATION_DIRECTORY`)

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
  URL이나 html 파일 경로이면 sdist(.tar.gz)나 휠(.whl) 파일 같은 아카이브 링크를 찾기 위해 파싱합니다. 로컬 경로이거나 디렉터리를 가리키는 [file://](https://pip.pypa.io/en/stable/cli/pip_download/file:.html) URL이면 디렉터리 목록에서 아카이브를 찾습니다. VCS 프로젝트 URL 링크는 지원되지 않습니다.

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

1. 패키지와 모든 의존성을 내려받습니다

   Unix/macOSWindows

   ```shell
   python -m pip download SomePackage
   python -m pip download -d . SomePackage  # equivalent to above
   python -m pip download --no-index --find-links=/tmp/wheelhouse -d /tmp/otherwheelhouse SomePackage
   ```

   ```shell
   py -m pip download SomePackage
   py -m pip download -d . SomePackage  # equivalent to above
   py -m pip download --no-index --find-links=/tmp/wheelhouse -d /tmp/otherwheelhouse SomePackage
   ```
2. OSX 전용 인터프리터 제약을 적용하여 패키지와 모든 의존성을 내려받습니다. 이는 OSX 10.10 이하와의 호환성을 강제합니다. OSX 의존성은 상위 호환되므로 `macosx_10_9_x86_64`, `macosx_10_8_x86_64`, `macosx_10_8_intel` 등과도 일치합니다. 플랫폼이 `any`인 의존성과도 일치합니다. 또한 인터프리터 버전을 `27`(또는 더 일반적인 `2`)로, 구현을 `cp`(또는 더 일반적인 `py`)로 강제합니다.

   Unix/macOSWindows

   ```shell
   python -m pip download \
      --only-binary=:all: \
      --platform macosx_10_10_x86_64 \
      --python-version 27 \
      --implementation cp \
      SomePackage
   ```

   ```shell
   py -m pip download ^
      --only-binary=:all: ^
      --platform macosx_10_10_x86_64 ^
      --python-version 27 ^
      --implementation cp ^
      SomePackage
   ```
3. 리눅스 전용 제약을 적용하여 패키지와 의존성을 내려받습니다. 인터프리터를 py3k의 임의 마이너 버전으로 강제하고, abi로는 `cp34m`이나 `none`만 허용합니다.

   Unix/macOSWindows

   ```shell
   python -m pip download \
      --only-binary=:all: \
      --platform linux_x86_64 \
      --python-version 3 \
      --implementation cp \
      --abi cp34m \
      SomePackage
   ```

   ```shell
   py -m pip download ^
      --only-binary=:all: ^
      --platform linux_x86_64 ^
      --python-version 3 ^
      --implementation cp ^
      --abi cp34m ^
      SomePackage
   ```
4. 플랫폼, 구현, abi에 구애받지 않는 의존성을 강제합니다.

   Unix/macOSWindows

   ```shell
   python -m pip download \
      --only-binary=:all: \
      --platform any \
      --python-version 3 \
      --implementation py \
      --abi none \
      SomePackage
   ```

   ```shell
   py -m pip download ^
      --only-binary=:all: ^
      --platform any ^
      --python-version 3 ^
      --implementation py ^
      --abi none ^
      SomePackage
   ```
5. 제약이 지나치게 많더라도 pip 유니버설 휠은 올바르게 가져옵니다.

   Unix/macOSWindows

   ```console
   $ python -m pip download \
      --only-binary=:all: \
      --platform linux_x86_64 \
      --python-version 33 \
      --implementation cp \
      --abi cp34m \
      pip>=8
   ```

   ```console
   $ ls pip-8.1.1-py2.py3-none-any.whl
   pip-8.1.1-py2.py3-none-any.whl
   ```

   ```console
   C:\> py -m pip download ^
      --only-binary=:all: ^
      --platform linux_x86_64 ^
      --python-version 33 ^
      --implementation cp ^
      --abi cp34m ^
      pip>=8
   ```

   ```console
   C:\> dir pip-8.1.1-py2.py3-none-any.whl
   pip-8.1.1-py2.py3-none-any.whl
   ```
6. 여러 ABI와 플랫폼 중 하나를 지원하는 패키지를 내려받습니다. 이는 pip이 실행 중인 것과 다르지만 지원하는 ABI와 플랫폼이 알려져 있고 고정되어 있는, 명확히 정의된 인터프리터용 휠을 가져올 때 유용합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip download \
      --only-binary=:all: \
      --platform manylinux1_x86_64 --platform linux_x86_64 --platform any \
      --python-version 36 \
      --implementation cp \
      --abi cp36m --abi cp36 --abi abi3 --abi none \
      SomePackage
   ```

   ```console
   C:> py -m pip download ^
      --only-binary=:all: ^
      --platform manylinux1_x86_64 --platform linux_x86_64 --platform any ^
      --python-version 36 ^
      --implementation cp ^
      --abi cp36m --abi cp36 --abi abi3 --abi none ^
      SomePackage
   ```
