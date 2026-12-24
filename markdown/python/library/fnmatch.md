<!-- 원문: https://docs.python.org/3.15/library/fnmatch.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `fnmatch` — 유닉스 파일명 패턴 일치

**소스 코드:** [Lib/fnmatch.py](https://github.com/python/cpython/tree/3.15/Lib/fnmatch.py)

---

이 모듈은 유닉스 셸 스타일의 와일드카드를 지원하며, 이는 정규식([`re`](re.md#module-re "re: Regular expression operations.") 모듈에서 설명합니다)과는 *다릅니다*. 셸 스타일 와일드카드에 사용되는 특수 문자는 다음과 같습니다:

| 패턴 | 의미 |
| --- | --- |
| `*` | 모든 것과 일치합니다 |
| `?` | 모든 단일 문자와 일치합니다 |
| `[seq]` | *seq*의 모든 문자와 일치합니다. |
| `[!seq]` | *seq*에 없는 모든 문자와 일치합니다 |

리터럴 일치의 경우, 대괄호 안에 메타 문자를 넣습니다. 예를 들어, `'[?]'`는 `'?'` 문자와 일치합니다.

파일명 분리 기호(유닉스에서 `'/'`)는 이 모듈에서 특수하지 *않습니다*. 경로명 확장은 모듈 [`glob`](glob.md#module-glob "glob: Unix shell style pathname pattern expansion.")을 참조하십시오 (`glob`은 경로명 세그먼트와 일치시키기 위해 [`filter()`](#fnmatch.filter "fnmatch.filter")를 사용합니다). 마찬가지로, 마침표로 시작하는 파일명은 이 모듈에서 특수하지 않으며, `*` 및 `?` 패턴과 일치합니다.

달리 명시되지 않는 한, “파일 이름 문자열”과 “패턴 문자열”은 [`str`](../builtins/stdtypes.md#str "str")이나 `ISO-8859-1`로 인코딩된 [`bytes`](../builtins/stdtypes.md#bytes "bytes") 객체를 가리킵니다. 아래에 설명된 함수들은 `bytes` 패턴을 `str` 파일 이름과 섞어 쓰는 것과 그 반대를 허용하지 않음에 유의하십시오.

마지막으로, *maxsize*가 32768인 [`@functools.lru_cache`](functools.md#functools.lru_cache "functools.lru_cache")가 다음 함수들에서 (형이 지정된) 컴파일된 정규식 패턴을 캐시 하는 데 사용됨에 유의하십시오: [`fnmatch()`](#fnmatch.fnmatch "fnmatch.fnmatch"), [`fnmatchcase()`](#fnmatch.fnmatchcase "fnmatch.fnmatchcase"), [`filter()`](#fnmatch.filter "fnmatch.filter"), [`filterfalse()`](#fnmatch.filterfalse "fnmatch.filterfalse").

**fnmatch.fnmatch(*name*, *pat*)**
  파일명 문자열 *name*이 패턴 문자열 *pat*와 일치하는지를 검사하여, `True` 나 `False`를 반환합니다. 두 매개 변수는 모두 [`os.path.normcase()`](os.path.md#os.path.normcase "os.path.normcase")를 사용하여 대소 문자를 정규화합니다. [`fnmatchcase()`](#fnmatch.fnmatchcase "fnmatch.fnmatchcase")는 운영 체제의 표준인지에 관계없이, 대소문자를 구분하는 비교를 수행하는 데 사용할 수 있습니다.

  이 예제는 현재 디렉터리의 확장자 `.txt` 인 모든 파일 이름을 인쇄합니다:

  ```python
  import fnmatch
  import os

  for file in os.listdir('.'):
      if fnmatch.fnmatch(file, '*.txt'):
          print(file)
  ```

**fnmatch.fnmatchcase(*name*, *pat*)**
  파일명 문자열 *name*이 패턴 문자열 *pat*와 일치하는지를 검사하여, `True` 나 `False`를 반환합니다; 비교는 대소 문자를 구분하며, [`os.path.normcase()`](os.path.md#os.path.normcase "os.path.normcase")를 적용하지 않습니다.

**fnmatch.filter(*names*, *pat*)**
  패턴 문자열 *pat*와 일치하는 파일명 문자열의 [이터러블](../glossary.md#term-iterable) *names*의 요소로 리스트를 구축합니다. `[n for n in names if fnmatch(n, pat)]`과 같지만, 더 효율적으로 구현됩니다.

**fnmatch.filterfalse(*names*, *pat*)**
  파일 이름 문자열의 [이터러블](../glossary.md#term-iterable) *names*의 요소 중 패턴 문자열 *pat*과 일치하지 않는 것들로 리스트를 만듭니다. `[n for n in names if not fnmatch(n, pat)]`와 같지만, 더 효율적으로 구현됩니다.

  버전 3.14에 추가.

**fnmatch.translate(*pat*)**
  셸 스타일 패턴 *pat*을 [`re.prefixmatch()`](re.md#re.prefixmatch "re.prefixmatch")와 함께 사용하기 위한 정규식으로 변환하여 반환합니다. 패턴은 [`str`](../builtins/stdtypes.md#str "str")이어야 합니다.

  예제:

  ```python
  >>> import fnmatch, re
  >>>
  >>> regex = fnmatch.translate('*.txt')
  >>> regex
  '(?s:.*\\.txt)\\z'
  >>> reobj = re.compile(regex)
  >>> reobj.prefixmatch('foobar.txt')
  <re.Match object; span=(0, 10), match='foobar.txt'>
  ```

더 보기

**모듈 [`glob`](glob.md#module-glob "glob: Unix shell style pathname pattern expansion.")**
  유닉스 셸 스타일 경로 확장.
