<!-- 원문: https://docs.python.org/3.15/library/urllib.robotparser.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `urllib.robotparser` — robots.txt 구문 분석기

**소스 코드:** [Lib/urllib/robotparser.py](https://github.com/python/cpython/tree/3.15/Lib/urllib/robotparser.py)

---

이 모듈은 단일 클래스 [`RobotFileParser`](#urllib.robotparser.RobotFileParser "urllib.robotparser.RobotFileParser")를 제공하는데, 특정 사용자 에이전트가 `robots.txt` 파일을 게시한 웹 사이트에 있는 URL을 가져올 수 있는지에 대한 질문에 답합니다. `robots.txt` 파일의 구조에 대한 자세한 내용은 [**RFC 9309**](https://datatracker.ietf.org/doc/html/rfc9309.html)를 참조하세요.

**class urllib.robotparser.RobotFileParser(*url=''*)**
  이 클래스는 *url*에 있는 `robots.txt` 파일을 읽고, 구문 분석하고, 그에 대한 질문에 대답하는 메서드를 제공합니다.

  **set_url(*url*)**
    `robots.txt` 파일을 가리키는 URL을 설정합니다.

  **read()**
    `robots.txt` URL을 읽어서 구문 분석기에 넘깁니다.

  **parse(*lines*)**
    lines 인자를 구문 분석합니다.

  **can_fetch(*useragent*, *url*)**
    구문 분석된 `robots.txt` 파일에 포함된 규칙에 따라, *useragent*가 *url*를 가져올 수 있으면 `True`를 반환합니다.

  **mtime()**
    `robots.txt` 파일을 마지막으로 가져온 시간을 반환합니다. 이것은 새 `robots.txt` 파일을 주기적으로 확인해야 하는 장기 실행 웹 스파이더에 유용합니다.

  **modified()**
    `robots.txt` 파일을 마지막으로 가져온 시간을 현재 시각으로 설정합니다.

  **crawl_delay(*useragent*)**
    `robots.txt`에서 해당 *useragent*에 대한 `Crawl-delay` 파라미터의 값을 반환합니다. 해당 파라미터가 없거나, 지정된 *useragent*에 적용되지 않거나, 이 파라미터에 대한 `robots.txt` 항목이 잘못된 구문이면 `None`을 반환합니다.

    버전 3.6에 추가.

  **request_rate(*useragent*)**
    `robots.txt`에서 `Request-rate` 파라미터의 내용을 [네임드 튜플](../glossary.md#term-named-tuple) `RequestRate(requests, seconds)`로 반환합니다. 해당 파라미터가 없거나, 지정된 *useragent*에 적용되지 않거나, 이 파라미터에 대한 `robots.txt` 항목이 잘못된 구문이면 `None`을 반환합니다.

    버전 3.6에 추가.

  **site_maps()**
    `robots.txt`에서 `Sitemap` 매개 변수의 내용을 [`list()`](../builtins/stdtypes.md#list "list") 형식으로 반환합니다. 해당 매개 변수가 없거나 `robots.txt`의 이 매개 변수 항목이 잘못된 문법이면 `None`을 반환합니다.

    버전 3.8에 추가.

다음 예제는 [`RobotFileParser`](#urllib.robotparser.RobotFileParser "urllib.robotparser.RobotFileParser") 클래스의 기본 사용을 보여줍니다:

```python
>>> import urllib.robotparser
>>> rp = urllib.robotparser.RobotFileParser()
>>> rp.set_url("http://www.pythontest.net/robots.txt")
>>> rp.read()
>>> rrate = rp.request_rate("*")
>>> rrate.requests
1
>>> rrate.seconds
1
>>> rp.crawl_delay("*")
6
>>> rp.can_fetch("*", "http://www.pythontest.net/")
True
>>> rp.can_fetch("*", "http://www.pythontest.net/no-robots-here/")
False
```
