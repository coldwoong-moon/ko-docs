<!-- 원문: https://pip.pypa.io/en/stable/reference/inspect-report.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# `pip inspect` JSON 출력 명세

버전 22.2에 추가.

버전 23.0에서 변경: `version`이 `1`로 올라가고 형식이 안정적인 것으로 선언되었습니다.

`pip inspect` 명령은 설치된 배포판을 포함한 Python 환경에 대한 상세한 JSON 보고서를 생성합니다.

## 명세

보고서는 다음 속성을 가진 JSON 객체입니다.

- `version`: 문자열 `1`. 필수 필드를 제거하거나 기존 필드의 의미나 데이터 타입을 변경하는 등 하위 호환되지 않는 변경이 도입되는 경우에만 바뀝니다. 하위 호환되지 않는 변경은 사용 중단 주기나 기능 플래그 같은 일반적인 pip 절차에 따라 도입됩니다. 도구는 해당 버전을 지원하는지 이 필드를 확인해야 합니다.
- `pip_version`: 보고서를 생성하는 데 사용한 pip의 버전 문자열.
- `installed`: 설치된 배포 패키지를 나타내는 [`InspectReportItem`](#inspectreportitem)의 배열.
- `environment`: 설치 보고서가 생성된 환경을 설명하는 객체. 자세한 내용은 [dependency-specifiers](https://packaging.python.org/en/latest/specifications/dependency-specifiers/#dependency-specifiers "(pypug에서)") 명세의 환경 마커 섹션을 참고하세요. 값은 문자열 타입입니다.

`InspectReportItem`은 설치된 배포 패키지를 설명하는 객체로, 다음 속성을 가집니다.

- `metadata`: 배포판의 메타데이터를 [PEP 566 변환](https://www.python.org/dev/peps/pep-0566/#json-compatible-metadata)에 따라 JSON 객체로 변환한 것.
- `metadata_location`: 설치된 배포판의 메타데이터 위치. 대부분의 경우 `.dist-info` 디렉터리입니다. 레거시 설치의 경우 `.egg-info` 디렉터리입니다.

  경고

  이 필드가 반드시 디렉터리를 가리키는 것은 아닙니다. 예를 들어 오래된 `.egg` 설치가 그렇습니다.
- `direct_url`: 설치에 직접 URL을 사용한 경우, [직접 URL 데이터 구조](https://packaging.python.org/en/latest/specifications/direct-url-data-structure/)를 사용한 해당 URL 정보. 대부분의 경우 이 필드는 [`direct_url.json`](https://packaging.python.org/en/latest/specifications/direct-url) 메타데이터에 해당하지만, 레거시 편집 가능한 설치에서는 에뮬레이션됩니다.
- `requested`: `REQUESTED` 메타데이터가 있으면 `true`, 그렇지 않으면 `false`. 이 필드는 최신 `.dist-info` 설치에만 있습니다.

  참고

  모든 설치 관리자가 `REQUESTED` 메타데이터를 생성하는 것은 아닙니다. pip은 20.2 버전부터 이를 생성합니다.
- `installer`: `INSTALLER` 메타데이터가 있고 비어 있지 않은 경우 그 내용.

## 예시

`pip`이 편집 가능 모드로 설치되어 있고 `packaging`도 설치된 환경에서 `pip inspect` 명령을 실행하면 다음과 비슷한 출력이 생성됩니다(간결함을 위해 메타데이터는 축약함).

```json
{
  "version": "1",
  "pip_version": "22.2.dev0",
  "installed": [
    {
      "metadata": {
        "metadata_version": "2.1",
        "name": "pyparsing",
        "version": "3.0.9",
        "summary": "pyparsing module - Classes and methods to define and execute parsing grammars",
        "description_content_type": "text/x-rst",
        "author_email": "Paul McGuire <ptmcg.gm+pyparsing@gmail.com>",
        "classifier": [
          "Development Status :: 5 - Production/Stable",
          "Intended Audience :: Developers",
          "Intended Audience :: Information Technology",
          "License :: OSI Approved :: MIT License",
          "Operating System :: OS Independent",
          "Programming Language :: Python",
          "Programming Language :: Python :: 3",
          "Programming Language :: Python :: 3.6",
          "Programming Language :: Python :: 3.7",
          "Programming Language :: Python :: 3.8",
          "Programming Language :: Python :: 3.9",
          "Programming Language :: Python :: 3.10",
          "Programming Language :: Python :: 3 :: Only",
          "Programming Language :: Python :: Implementation :: CPython",
          "Programming Language :: Python :: Implementation :: PyPy",
          "Typing :: Typed"
        ],
        "requires_dist": [
          "railroad-diagrams ; extra == \"diagrams\"",
          "jinja2 ; extra == \"diagrams\""
        ],
        "requires_python": ">=3.6.8",
        "project_url": [
          "Homepage, https://github.com/pyparsing/pyparsing/"
        ],
        "provides_extra": [
          "diagrams"
        ],
        "description": "..."
      },
      "metadata_location": "/home/me/.virtualenvs/demoenv/lib/python3.8/site-packages/pyparsing-3.0.9.dist-info",
      "installer": "pip",
      "requested": false
    },
    {
      "metadata": {
        "metadata_version": "2.1",
        "name": "packaging",
        "version": "21.3",
        "platform": [
          "UNKNOWN"
        ],
        "summary": "Core utilities for Python packages",
        "description_content_type": "text/x-rst",
        "home_page": "https://github.com/pypa/packaging",
        "author": "Donald Stufft and individual contributors",
        "author_email": "donald@stufft.io",
        "license": "BSD-2-Clause or Apache-2.0",
        "classifier": [
          "Development Status :: 5 - Production/Stable",
          "Intended Audience :: Developers",
          "License :: OSI Approved :: Apache Software License",
          "License :: OSI Approved :: BSD License",
          "Programming Language :: Python",
          "Programming Language :: Python :: 3",
          "Programming Language :: Python :: 3 :: Only",
          "Programming Language :: Python :: 3.6",
          "Programming Language :: Python :: 3.7",
          "Programming Language :: Python :: 3.8",
          "Programming Language :: Python :: 3.9",
          "Programming Language :: Python :: 3.10",
          "Programming Language :: Python :: Implementation :: CPython",
          "Programming Language :: Python :: Implementation :: PyPy"
        ],
        "requires_dist": [
          "pyparsing (!=3.0.5,>=2.0.2)"
        ],
        "requires_python": ">=3.6",
        "description": "..."
      },
      "metadata_location": "/home/me/.virtualenvs/demoenv/lib/python3.8/site-packages/packaging-21.3.dist-info",
      "installer": "pip",
      "requested": true
    },
    {
      "metadata": {
        "metadata_version": "2.1",
        "name": "pip",
        "version": "22.2.dev0",
        "summary": "The PyPA recommended tool for installing Python packages.",
        "home_page": "https://pip.pypa.io/",
        "author": "The pip developers",
        "author_email": "distutils-sig@python.org",
        "license": "MIT",
        "classifier": [
          "Development Status :: 5 - Production/Stable",
          "Intended Audience :: Developers",
          "License :: OSI Approved :: MIT License",
          "Topic :: Software Development :: Build Tools",
          "Programming Language :: Python",
          "Programming Language :: Python :: 3",
          "Programming Language :: Python :: 3 :: Only",
          "Programming Language :: Python :: 3.7",
          "Programming Language :: Python :: 3.8",
          "Programming Language :: Python :: 3.9",
          "Programming Language :: Python :: 3.10",
          "Programming Language :: Python :: Implementation :: CPython",
          "Programming Language :: Python :: Implementation :: PyPy"
        ],
        "requires_python": ">=3.7",
        "project_url": [
          "Documentation, https://pip.pypa.io",
          "Source, https://github.com/pypa/pip",
          "Changelog, https://pip.pypa.io/en/stable/news/"
        ],
        "description": "..."
      },
      "metadata_location": "/home/me/pip/src/pip.egg-info",
      "direct_url": {
        "url": "file:///home/me/pip/src",
        "dir_info": {
          "editable": true
        }
      }
    }
  ],
  "environment": {
    "implementation_name": "cpython",
    "implementation_version": "3.8.10",
    "os_name": "posix",
    "platform_machine": "x86_64",
    "platform_release": "5.13-generic",
    "platform_system": "Linux",
    "platform_version": "...",
    "python_full_version": "3.8.10",
    "platform_python_implementation": "CPython",
    "python_version": "3.8",
    "sys_platform": "linux"
  }
}
```
