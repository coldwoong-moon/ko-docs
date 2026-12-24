<!-- 원문: https://docs.python.org/3.15/library/fileformats.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 파일 형식

이 장에서 설명하는 모듈들은 마크업 언어가 아니고 전자 메일과 무관한 다양한 파일 형식을 구문 분석합니다.

- [`csv` — CSV 파일 읽기와 쓰기](csv.md)
  - [모듈 내용](csv.md#module-contents)
  - [방언과 포맷팅 매개변수](csv.md#dialects-and-formatting-parameters)
  - [판독기 객체](csv.md#reader-objects)
  - [기록기 객체](csv.md#writer-objects)
  - [예제](csv.md#examples)
- [`configparser` — 구성 파일 구문 분석기](configparser.md)
  - [빠른 시작](configparser.md#quick-start)
  - [지원되는 데이터형](configparser.md#supported-datatypes)
  - [대체 값](configparser.md#fallback-values)
  - [지원되는 INI 파일 구조](configparser.md#supported-ini-file-structure)
  - [이름 없는 섹션](configparser.md#unnamed-sections)
  - [값의 보간](configparser.md#interpolation-of-values)
  - [매핑 프로토콜 액세스](configparser.md#mapping-protocol-access)
  - [구문 분석기 동작 사용자 정의](configparser.md#customizing-parser-behaviour)
  - [레거시 API 예제](configparser.md#legacy-api-examples)
  - [ConfigParser 객체](configparser.md#configparser-objects)
  - [RawConfigParser 객체](configparser.md#rawconfigparser-objects)
  - [예외](configparser.md#exceptions)
- [`tomllib`: TOML 파일 구문 분석](tomllib.md)
  - [예](tomllib.md#examples)
  - [변환 표](tomllib.md#conversion-table)
  - [제한 및 상호 운용성 고려 사항](tomllib.md#limits-and-interoperability-considerations)
- [`netrc` — netrc 파일 처리](netrc.md)
  - [netrc 객체](netrc.md#netrc-objects)
- [`plistlib` — 애플 `.plist` 파일 생성과 구문 분석](plistlib.md)
  - [예제](plistlib.md#examples)
