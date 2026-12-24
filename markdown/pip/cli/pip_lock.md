<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_lock.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip lock

## 사용법

Unix/macOSWindows

```python
python -m pip lock [options] [-e] <local project path> ...
python -m pip lock [options] <requirement specifier> [package-index-options] ...
python -m pip lock [options] -r <requirements file> [package-index-options] ...
python -m pip lock [options] <archive url/path> ...
```

```python
py -m pip lock [options] [-e] <local project path> ...
py -m pip lock [options] <requirement specifier> [package-index-options] ...
py -m pip lock [options] -r <requirements file> [package-index-options] ...
py -m pip lock [options] <archive url/path> ...
```

## 설명

실험적 기능 - 다음에서 패키지와 그 의존성을 잠급니다.

- 요구 사항 지정자를 사용하여 PyPI(와 다른 인덱스).
- VCS 프로젝트 URL.
- 로컬 프로젝트 디렉터리.
- 로컬 또는 원격 소스 아카이브.

pip은 설치할 전체 환경을 쉽게 지정할 수 있는 “요구 사항 파일”에서 잠그는 것도 지원합니다.

생성된 잠금 파일은 현재 Python 버전과 플랫폼에서만 유효함이 보장됩니다.

## 옵션

**-o, --output <path>**
  잠금 파일 이름(기본값=pylock.toml). stdout에는 -를 사용하세요.

  (환경 변수: `PIP_OUTPUT`)

**-r, --requirement <file>**
  주어진 요구 사항 파일에서 설치합니다. 파일이나 URL은 pip의 requirements.txt 형식이거나 pylock.toml 형식일 수 있습니다. 파일 이름에 [extras]를 덧붙여 pylock.toml 파일에서 extras를 선택할 수 있습니다. pylock.toml 지원은 실험적입니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_REQUIREMENT`)

**--requirements-from-script <file>**
  PEP 723 인라인 메타데이터로 정의된, 주어진 스크립트 파일의 의존성을 설치합니다.

  (환경 변수: `PIP_REQUIREMENTS_FROM_SCRIPT`)

**-c, --constraint <file>**
  주어진 제약 파일을 사용하여 버전을 제한합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_CONSTRAINT`)

**--build-constraint <file>**
  주어진 제약 파일을 사용하여 빌드 의존성을 제한합니다. 이 옵션은 여러 번 사용할 수 있습니다.

  (환경 변수: `PIP_BUILD_CONSTRAINT`)

**--no-deps**
  패키지 의존성을 설치하지 않습니다.

  (환경 변수: `PIP_NO_DEPS`, `PIP_NO_DEPENDENCIES`)

**--only-deps**
  제공된 요구 사항 자체가 아니라 그 의존성만 고려합니다. --no-deps, --group, --requirement, --requirements-from-script와 함께 사용할 수 없습니다. 사용자가 제공한 요구 사항은 다른 사용자 제공 요구 사항의 의존성이더라도 처리되지 않습니다.

  (환경 변수: `PIP_ONLY_DEPS`, `PIP_ONLY_DEPENDENCIES`)

**-e, --editable <path/url>**
  로컬 프로젝트 경로나 VCS URL에서 프로젝트를 편집 가능 모드(즉, setuptools “develop 모드”)로 설치합니다.

  (환경 변수: `PIP_EDITABLE`)

**--src <dir>**
  편집 가능한 프로젝트를 체크아웃할 디렉터리. virtualenv에서 기본값은 “<venv path>/src”입니다. 전역 설치의 기본값은 “<current dir>/src”입니다.

  (환경 변수: `PIP_SRC`, `PIP_SOURCE`, `PIP_SOURCE_DIR`, `PIP_SOURCE_DIRECTORY`)

**--ignore-requires-python**
  Requires-Python 정보를 무시합니다.

  (환경 변수: `PIP_IGNORE_REQUIRES_PYTHON`)

**--no-build-isolation**
  최신 방식의 소스 배포판을 빌드할 때 격리를 비활성화합니다. 이 옵션을 사용하면 PEP 518로 지정된 빌드 의존성이 이미 설치되어 있어야 합니다.

  (환경 변수: `PIP_NO_BUILD_ISOLATION`)

**--check-build-dependencies**
  빌드 의존성을 확인합니다.

  (환경 변수: `PIP_CHECK_BUILD_DEPENDENCIES`)

**-C, --config-settings <settings>**
  빌드 백엔드에 전달할 구성 설정. 설정은 KEY=VALUE 형식입니다. 백엔드에 여러 키를 전달하려면 --config-settings 옵션을 여러 번 사용하세요.

  (환경 변수: `PIP_CONFIG_SETTINGS`)

**--require-hashes**
  반복 가능한 설치를 위해 각 요구 사항을 검사할 해시를 요구합니다. 요구 사항 파일의 어떤 패키지에든 --hash 옵션이 있으면 이 옵션이 자동으로 적용됩니다.

  (환경 변수: `PIP_REQUIRE_HASHES`)

**--no-require-hashes**
  해시가 있는 요구 사항을 만났을 때 --require-hashes를 자동으로 활성화하지 않습니다.

  (환경 변수: `PIP_NO_REQUIRE_HASHES`)

**--progress-bar <progress_bar>**
  진행률 표시줄을 사용할지 지정합니다. ‘auto’ 모드에서는 --quiet가 모든 진행률 표시줄을 숨깁니다. [auto, on, off, raw] (기본값: auto)

  (환경 변수: `PIP_PROGRESS_BAR`)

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
  URL이나 html 파일 경로이면 sdist(.tar.gz)나 휠(.whl) 파일 같은 아카이브 링크를 찾기 위해 파싱합니다. 로컬 경로이거나 디렉터리를 가리키는 [file://](https://pip.pypa.io/en/stable/cli/pip_lock/file:.html) URL이면 디렉터리 목록에서 아카이브를 찾습니다. VCS 프로젝트 URL 링크는 지원되지 않습니다.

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

1. 현재 디렉터리의 프로젝트에 대한 `pylock.toml`을 생성합니다

   Unix/macOSWindows

   ```shell
   python -m pip lock -e .
   ```

   ```shell
   py -m pip lock -e .
   ```
