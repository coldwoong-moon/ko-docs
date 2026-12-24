<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_list.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip list

## 사용법

Unix/macOSWindows

```python
python -m pip list [options]
```

```python
py -m pip list [options]
```

## 설명

편집 가능한 패키지를 포함하여 설치된 패키지를 나열합니다.

패키지는 대소문자를 구분하지 않고 정렬된 순서로 나열됩니다.

## 옵션

**-o, --outdated**
  오래된 패키지를 나열합니다

  (환경 변수: `PIP_OUTDATED`)

**-u, --uptodate**
  최신 상태인 패키지를 나열합니다

  (환경 변수: `PIP_UPTODATE`)

**-e, --editable**
  편집 가능한 프로젝트를 나열합니다.

  (환경 변수: `PIP_EDITABLE`)

**-l, --local**
  전역 접근 권한이 있는 virtualenv인 경우 전역으로 설치된 패키지를 나열하지 않습니다.

  (환경 변수: `PIP_LOCAL`)

**--user**
  user-site에 설치된 패키지만 출력합니다.

  (환경 변수: `PIP_USER`)

**--path <path>**
  패키지를 나열할 때 지정한 설치 경로로 제한합니다(여러 번 사용할 수 있음).

  (환경 변수: `PIP_PATH`)

**--format <list_format>**
  출력 형식을 columns(기본값), freeze, json 중에서 선택합니다. ‘freeze’ 형식은 --outdated 옵션과 함께 사용할 수 없습니다.

  (환경 변수: `PIP_FORMAT`)

**--not-required**
  설치된 패키지의 의존성이 아닌 패키지를 나열합니다.

  (환경 변수: `PIP_NOT_REQUIRED`)

**--exclude-editable**
  편집 가능한 패키지를 출력에서 제외합니다.

  (환경 변수: `PIP_EXCLUDE_EDITABLE`)

**--include-editable**
  편집 가능한 패키지를 출력에 포함합니다.

  (환경 변수: `PIP_INCLUDE_EDITABLE`)

**--exclude <package>**
  지정한 패키지를 출력에서 제외합니다

  (환경 변수: `PIP_EXCLUDE`)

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
  URL이나 html 파일 경로이면 sdist(.tar.gz)나 휠(.whl) 파일 같은 아카이브 링크를 찾기 위해 파싱합니다. 로컬 경로이거나 디렉터리를 가리키는 [file://](https://pip.pypa.io/en/stable/cli/pip_list/file:.html) URL이면 디렉터리 목록에서 아카이브를 찾습니다. VCS 프로젝트 URL 링크는 지원되지 않습니다.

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

1. 설치된 패키지를 나열합니다(기본 열 형식 사용).

   Unix/macOSWindows

   ```console
   $ python -m pip list
   Package Version
   ------- -------
   docopt  0.6.2
   idlex   1.13
   jedi    0.9.0
   ```

   ```console
   C:\> py -m pip list
   Package Version
   ------- -------
   docopt  0.6.2
   idlex   1.13
   jedi    0.9.0
   ```
2. 오래된 패키지를 열 형식으로 나열합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip list --outdated --format columns
   Package    Version Latest Type
   ---------- ------- ------ -----
   retry      0.8.1   0.9.1  wheel
   setuptools 20.6.7  21.0.0 wheel
   ```

   ```console
   C:\> py -m pip list --outdated --format columns
   Package    Version Latest Type
   ---------- ------- ------ -----
   retry      0.8.1   0.9.1  wheel
   setuptools 20.6.7  21.0.0 wheel
   ```
3. 다른 패키지의 의존성이 아닌 패키지를 나열합니다. 다른 옵션과 함께 사용할 수 있습니다.

   Unix/macOSWindows

   ```console
   $ python -m pip list --outdated --not-required
   Package  Version Latest Type
   -------- ------- ------ -----
   docutils 0.14    0.17.1 wheel
   ```

   ```console
   C:\> py -m pip list --outdated --not-required
   Package  Version Latest Type
   -------- ------- ------ -----
   docutils 0.14    0.17.1 wheel
   ```
4. json 형식 사용

   Unix/macOSWindows

   ```console
   $ python -m pip list --format=json
   [{'name': 'colorama', 'version': '0.3.7'}, {'name': 'docopt', 'version': '0.6.2'}, ...
   ```

   ```console
   C:\> py -m pip list --format=json
   [{'name': 'colorama', 'version': '0.3.7'}, {'name': 'docopt', 'version': '0.6.2'}, ...
   ```
5. freeze 형식 사용

   Unix/macOSWindows

   ```console
   $ python -m pip list --format=freeze
   colorama==0.3.7
   docopt==0.6.2
   idlex==1.13
   jedi==0.9.0
   ```

   ```console
   C:\> py -m pip list --format=freeze
   colorama==0.3.7
   docopt==0.6.2
   idlex==1.13
   jedi==0.9.0
   ```
6. 편집 가능 모드로 설치된 패키지 나열

   일부 패키지가 편집 가능 모드로 설치되어 있으면 `pip list`는 편집 가능한 프로젝트가 위치한 디렉터리(즉, `pyproject.toml`이나 `setup.py` 파일이 있는 디렉터리)를 보여주는 열을 추가로 출력합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip list
   Package          Version  Editable project location
   ---------------- -------- -------------------------------------
   pip              21.2.4
   pip-test-package 0.1.1    /home/you/.venv/src/pip-test-package
   setuptools       57.4.0
   wheel            0.36.2
   ```

   ```console
   C:\> py -m pip list
   Package          Version  Editable project location
   ---------------- -------- ----------------------------------------
   pip              21.2.4
   pip-test-package 0.1.1    C:\Users\You\.venv\src\pip-test-package
   setuptools       57.4.0
   wheel            0.36.2
   ```

   json 형식은 `editable_project_location` 필드를 추가로 출력합니다.

   Unix/macOSWindows

   ```console
   $ python -m pip list --format=json | python -m json.tool
   [
     {
       "name": "pip",
       "version": "21.2.4",
     },
     {
       "name": "pip-test-package",
       "version": "0.1.1",
       "editable_project_location": "/home/you/.venv/src/pip-test-package"
     },
     {
       "name": "setuptools",
       "version": "57.4.0"
     },
     {
       "name": "wheel",
       "version": "0.36.2"
     }
   ]
   ```

   ```console
   C:\> py -m pip list --format=json | py -m json.tool
   [
     {
       "name": "pip",
       "version": "21.2.4",
     },
     {
       "name": "pip-test-package",
       "version": "0.1.1",
       "editable_project_location": "C:\Users\You\.venv\src\pip-test-package"
     },
     {
       "name": "setuptools",
       "version": "57.4.0"
     },
     {
       "name": "wheel",
       "version": "0.36.2"
     }
   ]
   ```

참고

`freeze` 명령과 달리 `pip list --format=freeze`는 편집 가능한 설치 정보를 보고하지 않고, 설치된 시점의 패키지 버전을 보고합니다.
