<!-- 원문: https://docs.python.org/3.15/library/binary.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 바이너리 데이터 서비스

이 장에서 설명하는 모듈은 바이너리 데이터를 다루기 위한 기본 서비스 연산을 제공합니다. 파일 포맷, 네트워크 프로토콜과 관련 있는 바이너리 데이터에 대한 연산은 관련 절에서 설명합니다.

[텍스트 처리 서비스](text.md#textservices)에서 설명한 일부 라이브러리는 ASCII 호환 바이너리 형식 (예를 들면, [`re`](re.md#module-re "re: Regular expression operations.")) 또는 모든 바이너리 데이터 (예를 들면, [`difflib`](difflib.md#module-difflib "difflib: Helpers for computing differences between objects."))에 사용할 수 있습니다.

또한, 파이썬 내장 바이너리 데이터형에 대한 설명은 [바이너리 시퀀스 형 — bytes, bytearray, memoryview](../builtins/stdtypes.md#binaryseq) 문서를 참고하세요.

- [`struct` — 패킹 된 바이너리 데이터로 바이트열을 해석](struct.md)
  - [함수와 예외](struct.md#functions-and-exceptions)
  - [포맷 문자열](struct.md#format-strings)
    - [바이트 순서, 크기 및 정렬](struct.md#byte-order-size-and-alignment)
    - [형 코드](struct.md#format-characters)
    - [예](struct.md#examples)
  - [응용](struct.md#applications)
    - [네이티브 포맷](struct.md#native-formats)
    - [표준 포맷](struct.md#standard-formats)
  - [클래스](struct.md#classes)
- [`codecs` — 코덱 레지스트리와 베이스 클래스](codecs.md)
  - [코덱 베이스 클래스](codecs.md#codec-base-classes)
    - [에러 처리기](codecs.md#error-handlers)
    - [상태 없는 인코딩과 디코딩](codecs.md#stateless-encoding-and-decoding)
    - [증분 인코딩과 디코딩](codecs.md#incremental-encoding-and-decoding)
      - [IncrementalEncoder 객체](codecs.md#incrementalencoder-objects)
      - [IncrementalDecoder 객체](codecs.md#incrementaldecoder-objects)
    - [스트림 인코딩과 디코딩](codecs.md#stream-encoding-and-decoding)
      - [StreamWriter 객체](codecs.md#streamwriter-objects)
      - [StreamReader 객체](codecs.md#streamreader-objects)
      - [StreamReaderWriter 객체](codecs.md#streamreaderwriter-objects)
      - [StreamRecoder 객체](codecs.md#streamrecoder-objects)
  - [인코딩과 유니코드](codecs.md#encodings-and-unicode)
  - [표준 인코딩](codecs.md#standard-encodings)
  - [파이썬 특정 인코딩](codecs.md#python-specific-encodings)
    - [텍스트 인코딩](codecs.md#text-encodings)
    - [바이너리 변환](codecs.md#binary-transforms)
    - [독립형 코덱 함수](codecs.md#standalone-codec-functions)
    - [텍스트 변환](codecs.md#text-transforms)
  - [`encodings` — encodings 패키지](codecs.md#module-encodings)
  - [`encodings.idna` — 응용 프로그램에서의 국제화된 도메인 이름](codecs.md#module-encodings.idna)
  - [`encodings.mbcs` — 윈도우 ANSI 코드 페이지](codecs.md#module-encodings.mbcs)
  - [`encodings.utf_8_sig` — BOM 서명이 있는 UTF-8 코덱](codecs.md#module-encodings.utf_8_sig)
