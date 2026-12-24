<!-- 원문: https://docs.python.org/3.15/library/crypto.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 암호화 서비스

이 장에서 설명하는 모듈은 다양한 암호화 알고리즘을 구현합니다. 가용성은 설치에 달려있습니다. 다음은 개요입니다:

- [`hashlib` — 보안 해시와 메시지 요약](hashlib.md)
  - [해시 알고리즘](hashlib.md#hash-algorithms)
  - [사용법](hashlib.md#usage)
  - [생성자](hashlib.md#constructors)
  - [어트리뷰트](hashlib.md#attributes)
  - [해시 객체](hashlib.md#hash-objects)
  - [SHAKE 가변 길이 요약](hashlib.md#shake-variable-length-digests)
  - [파일 해싱](hashlib.md#file-hashing)
  - [키 파생](hashlib.md#key-derivation)
  - [BLAKE2](hashlib.md#blake2)
    - [해시 객체 만들기](hashlib.md#creating-hash-objects)
    - [상수](hashlib.md#constants)
    - [예](hashlib.md#examples)
      - [간단한 해싱](hashlib.md#simple-hashing)
      - [다른 요약 크기 사용하기](hashlib.md#using-different-digest-sizes)
      - [키 해싱](hashlib.md#keyed-hashing)
      - [무작위 해싱](hashlib.md#randomized-hashing)
      - [개인화](hashlib.md#personalization)
      - [트리 모드](hashlib.md#tree-mode)
    - [크레딧](hashlib.md#credits)
- [`hmac` — 메시지 인증을 위한 키 해싱](hmac.md)
- [`secrets` — 비밀 관리를 위한 안전한 난수 생성](secrets.md)
  - [난수](secrets.md#random-numbers)
  - [토큰 생성](secrets.md#generating-tokens)
    - [토큰은 몇 바이트를 사용해야 합니까?](secrets.md#how-many-bytes-should-tokens-use)
  - [기타 함수](secrets.md#other-functions)
  - [조리법과 모범 사례](secrets.md#recipes-and-best-practices)
