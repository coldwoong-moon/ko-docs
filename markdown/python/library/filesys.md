<!-- 원문: https://docs.python.org/3.15/library/filesys.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 파일과 디렉터리 액세스

이 장에서 설명하는 모듈은 디스크 파일과 디렉터리를 다룹니다. 예를 들어, 파일의 속성을 읽고, 이식성 있는 방식으로 경로를 조작하고, 임시 파일을 만드는 모듈이 있습니다. 이 장의 전체 모듈 목록은 다음과 같습니다:

- [`pathlib` — 객체 지향 파일 시스템 경로](pathlib.md)
  - [기본 사용](pathlib.md#basic-use)
  - [예외](pathlib.md#exceptions)
  - [순수한 경로](pathlib.md#pure-paths)
    - [일반 속성](pathlib.md#general-properties)
    - [연산자](pathlib.md#operators)
    - [개별 부분에 액세스하기](pathlib.md#accessing-individual-parts)
    - [메서드와 프로퍼티](pathlib.md#methods-and-properties)
  - [구상 경로](pathlib.md#concrete-paths)
    - [URI 구문 분석과 생성](pathlib.md#parsing-and-generating-uris)
    - [경로 확장과 결정](pathlib.md#expanding-and-resolving-paths)
    - [파일 유형과 상태 조회](pathlib.md#querying-file-type-and-status)
    - [파일을 읽고 쓰기](pathlib.md#reading-and-writing-files)
    - [디렉터리 읽기](pathlib.md#reading-directories)
    - [파일과 디렉터리 만들기](pathlib.md#creating-files-and-directories)
    - [복사, 이동 및 삭제](pathlib.md#copying-moving-and-deleting)
    - [권한과 소유권](pathlib.md#permissions-and-ownership)
  - [패턴 언어](pathlib.md#pattern-language)
  - [`glob` 모듈과의 비교](pathlib.md#comparison-to-the-glob-module)
  - [`os`와 `os.path` 모듈과의 비교](pathlib.md#comparison-to-the-os-and-os-path-modules)
    - [해당 도구](pathlib.md#corresponding-tools)
  - [프로토콜](pathlib.md#module-pathlib.types)
- [`os.path` — 일반적인 경로명 조작](os.path.md)
- [`stat` — `stat()` 결과 해석하기](stat.md)
- [`filecmp` — 파일과 디렉터리 비교](filecmp.md)
  - [`dircmp` 클래스](filecmp.md#the-dircmp-class)
- [`tempfile` — 임시 파일과 디렉터리 생성](tempfile.md)
  - [예](tempfile.md#examples)
  - [폐지된 함수와 변수](tempfile.md#deprecated-functions-and-variables)
- [`glob` — 유닉스 스타일 경로명 패턴 확장](glob.md)
  - [예제](glob.md#examples)
- [`fnmatch` — 유닉스 파일명 패턴 일치](fnmatch.md)
- [`linecache` — 텍스트 줄에 대한 무작위 액세스](linecache.md)
- [`shutil` — 고수준 파일 연산](shutil.md)
  - [디렉터리와 파일 연산](shutil.md#directory-and-files-operations)
    - [플랫폼 의존적 효율적인 복사 연산](shutil.md#platform-dependent-efficient-copy-operations)
    - [copytree 예](shutil.md#copytree-example)
    - [rmtree 예](shutil.md#rmtree-example)
  - [아카이브 연산](shutil.md#archiving-operations)
    - [아카이브 예](shutil.md#archiving-example)
    - [*base_dir*을 사용한 아카이브 예](shutil.md#archiving-example-with-base-dir)
  - [출력 터미널의 크기 조회하기](shutil.md#querying-the-size-of-the-output-terminal)

더 보기

**모듈 [`os`](os.md#module-os "os: Miscellaneous operating system interfaces.")**
  운영 체제 인터페이스. 파이썬 [파일 객체](../glossary.md#term-file-object)보다 저수준으로 파일을 다루는 함수를 포함합니다.

**모듈 [`io`](io.md#module-io "io: Core tools for working with streams.")**
  파이썬의 내장 I/O 라이브러리. 추상 클래스와 파일 I/O와 같은 구상 클래스를 모두 포함합니다.

**내장 함수 [`open()`](../builtins/functions.md#open "open")**
  파이썬으로 읽고 쓰기 위해 파일을 여는 표준 방법.
