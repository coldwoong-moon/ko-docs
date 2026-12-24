<!-- 원문: https://pip.pypa.io/en/stable/cli/pip_search.html | pip 26.3.1 | 라이선스: MIT | 번역 상태: 완료 -->

# pip search

## 사용법

Unix/macOSWindows

```python
python -m pip search [options] <query>
```

```python
py -m pip search [options] <query>
```

## 설명

주의

PyPI는 더 이상 `pip search`(또는 XML-RPC 검색)를 지원하지 않습니다. 대신 (브라우저에서) <https://pypi.org/search> 를 사용하세요. 자세한 내용은 <https://warehouse.pypa.io/api-reference/xml-rpc/#deprecated-methods> 를 참고하세요.

하지만 PyPI가 아닌 다른 인덱스에서는 여전히 XML-RPC 검색(과 이 명령)을 지원할 수 있습니다.

이름이나 요약에 <query>가 포함된 PyPI 패키지를 검색합니다.

## 옵션

**-i, --index <url>**
  Python 패키지 인덱스의 기본 URL(기본값 <https://pypi.org/pypi>)

  (환경 변수: `PIP_INDEX`)

## 예시

1. “peppercorn”을 검색합니다

   Unix/macOSWindows

   ```console
   $ python -m pip search peppercorn
   pepperedform    - Helpers for using peppercorn with formprocess.
   peppercorn      - A library for converting a token stream into [...]
   ```

   ```console
   C:\> py -m pip search peppercorn
   pepperedform    - Helpers for using peppercorn with formprocess.
   peppercorn      - A library for converting a token stream into [...]
   ```
