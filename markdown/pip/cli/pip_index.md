<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_index.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip index

## 사용법

Unix/macOSWindows

```python
python -m pip index versions <package>
```

```python
py -m pip index versions <package>
```

## 설명

패키지 인덱스에서 사용할 수 있는 정보를 검사합니다.

## 옵션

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

**--ignore-requires-python**
  Requires-Python 정보를 무시합니다.

  (환경 변수: `PIP_IGNORE_REQUIRES_PYTHON`)

**--json**
  데이터를 기계가 읽을 수 있는 JSON 형식으로 출력합니다.

  (환경 변수: `PIP_JSON`)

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
  URL이나 html 파일 경로이면 sdist(.tar.gz)나 휠(.whl) 파일 같은 아카이브 링크를 찾기 위해 파싱합니다. 로컬 경로이거나 디렉터리를 가리키는 [file://](https://pip.pypa.io/en/stable/cli/pip_/file:.html) URL이면 디렉터리 목록에서 아카이브를 찾습니다. VCS 프로젝트 URL 링크는 지원되지 않습니다.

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

1. “peppercorn” 버전을 검색합니다

   Unix/macOSWindows

   ```console
   $ python -m pip index versions peppercorn
   peppercorn (0.6)
   Available versions: 0.6, 0.5, 0.4, 0.3, 0.2, 0.1
   ```

   ```console
   C:\> py -m pip index peppercorn
   peppercorn (0.6)
   Available versions: 0.6, 0.5, 0.4, 0.3, 0.2, 0.1
   ```
