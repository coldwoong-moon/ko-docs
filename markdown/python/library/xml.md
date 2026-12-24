<!-- 원문: https://docs.python.org/3.15/library/xml.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# XML 처리 모듈

**소스 코드:** [Lib/xml/](https://github.com/python/cpython/tree/3.15/Lib/xml/)

---

XML 처리를 위한 파이썬의 인터페이스는 `xml` 패키지로 묶여있습니다.

참고

신뢰할 수 없거나 인증되지 않은 데이터를 구문 분석해야 하면, [XML 보안](#xml-security)를 참조하세요.

`xml` 패키지의 모듈은 최소한 하나의 SAX 호환 XML 구문 분석기를 사용할 수 있어야 한다는 점에 유의하는 것이 중요합니다. Expat 구문 분석기가 파이썬에 포함되어 있으므로, [`xml.parsers.expat`](pyexpat.md#module-xml.parsers.expat "xml.parsers.expat: An interface to the Expat non-validating XML parser.") 모듈은 항상 사용할 수 있습니다.

[`xml.dom`](xml.dom.md#module-xml.dom "xml.dom: Document Object Model API for Python.") 과 [`xml.sax`](xml.sax.md#module-xml.sax "xml.sax: Package containing SAX2 base classes and convenience functions.") 패키지에 대한 설명서는 DOM과 SAX 인터페이스에 대한 파이썬 바인딩의 정의입니다.

XML 처리 서브 모듈은 다음과 같습니다:

- [`xml.etree.ElementTree`](xml.etree.elementtree.md#module-xml.etree.ElementTree "xml.etree.ElementTree: Implementation of the ElementTree API."): ElementTree API, 간단하고 가벼운 XML 프로세서

- [`xml.dom`](xml.dom.md#module-xml.dom "xml.dom: Document Object Model API for Python."): DOM API 정의
- [`xml.dom.minidom`](xml.dom.minidom.md#module-xml.dom.minidom "xml.dom.minidom: Minimal Document Object Model (DOM) implementation."): 최소 DOM 구현
- [`xml.dom.pulldom`](xml.dom.pulldom.md#module-xml.dom.pulldom "xml.dom.pulldom: Support for building partial DOM trees from SAX events."): 부분 DOM 트리 구축 지원

- [`xml.sax`](xml.sax.md#module-xml.sax "xml.sax: Package containing SAX2 base classes and convenience functions."): SAX2 베이스 클래스와 편리 함수
- [`xml.parsers.expat`](pyexpat.md#module-xml.parsers.expat "xml.parsers.expat: An interface to the Expat non-validating XML parser."): Expat 구문 분석기 바인딩

이 모듈은 유틸리티 함수도 정의합니다.

**xml.is_valid_name(*name*)**
  문자열이 유효한 요소나 어트리뷰트 이름이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  제어 문자와, 구분자이거나 구분자로 사용될 만한 문자를 제외한 거의 모든 문자가 이름에 허용됩니다. “:”, “-”, “.”, “_” 및 “·”와 같은 문자는 허용되지만, “<”, “/”, “!”, “?” 및 “=”는 금지됩니다. 이름은 숫자나 “-”, “.” 및 “·”와 같은 문자로 시작할 수 없습니다.

  버전 3.15에 추가.

**xml.is_valid_text(*data*)**
  문자열이 적법한 XML 1.0 문자의 시퀀스이면 `True`를, 그렇지 않으면 `False`를 반환합니다.

  C0 제어 문자(TAB, CR 및 LF는 제외), 서로게이트 문자 및 특수 유니코드 문자 U+FFFE와 U+FFFF를 제외한 거의 모든 문자가 XML 1.0 문서에 허용됩니다.

  버전 3.15에 추가.

## XML 보안

공격자가 제어하는 XML을 구문 분석할 때, 파이썬에서든 다른 곳에서든, 공격자는 XML 기능을 악용하여 서비스 거부 공격을 수행하거나, 로컬 파일에 액세스하거나, 다른 기기로의 네트워크 연결을 생성하거나, 방화벽을 우회할 수 있습니다.

파이썬의 내장 XML 구문 분석기는 XML을 구문 분석하는 데, 흔히 Expat이라고 부르는 라이브러리 [libexpat](https://github.com/libexpat/libexpat) 에 의존합니다.

기본적으로, Expat 자체는 로컬 파일에 액세스하거나 네트워크 연결을 만들지 않습니다.

2.7.2보다 낮은 Expat 버전은 “billion laughs”, “quadratic blowup” 및 “large tokens” 취약점이나 동적 메모리의 불균형한 사용에 취약할 수 있습니다. 파이썬은 Expat의 사본을 번들로 포함하며, 파이썬이 번들로 포함된 Expat을 사용하는지 시스템 전체의 Expat을 사용하는지는 여러분의 환경에서 파이썬 인터프리터가 [`어떻게 구성되었는지`](../using/configure.md#cmdoption-with-system-expat)에 따라 다릅니다. 그러한 이전 버전의 Expat을 사용하면 파이썬이 취약할 수 있습니다. `pyexpat.EXPAT_VERSION`을 확인하세요.

[`xmlrpc`](xmlrpc.md#module-xmlrpc "xmlrpc: Server and client modules implementing XML-RPC.")는 “압축 해제 폭탄(decompression bomb)” 공격에 **취약합니다**.

**billion laughs(억만 웃음) / exponential entity expansion(지수적 엔티티 확장)**
  지수적 엔티티 확장으로도 알려진, [Billion Laughs](https://en.wikipedia.org/wiki/Billion_laughs) 공격은 여러 수준의 중첩된 엔티티를 사용합니다. 각 엔티티는 다른 엔티티를 여러 번 참조하며, 최종 엔티티 정의에는 작은 문자열이 포함됩니다. 지수적인 확장으로 수 기가바이트의 텍스트가 생성되고 많은 메모리와 CPU 시간이 소모됩니다.

**quadratic blowup entity expansion(이차 폭발 엔티티 확장)**
  이차 폭발 공격은 [Billion Laughs](https://en.wikipedia.org/wiki/Billion_laughs) 공격과 유사합니다; 이 역시 엔티티 확장을 남용합니다. 중첩된 엔티티 대신 2천 개 이상의 문자를 갖는 커다란 엔티티 하나를 계속 반복합니다. 공격은 지수적인 경우만큼 효율적이지 않지만 깊이 중첩된 엔티티를 금지하는 구문 분석기 대응책을 우회합니다.

**decompression bomb(압축해제 폭탄)**
  압축 해제 폭탄(일명 [ZIP bomb](https://en.wikipedia.org/wiki/Zip_bomb))은 gzip 압축된 HTTP 스트림이나 LZMA 압축 파일과 같은, 압축된 XML 스트림을 구문 분석할 수 있는 모든 XML 라이브러리에 적용됩니다. 공격자는 전송된 데이터의 양을 3배 이상 줄일 수 있습니다.

**large tokens(대형 토큰)**
  Expat은 완료되지 않은 토큰을 다시 구문 분석해야 합니다. Expat 2.6.0에 도입된 보호가 없으면, 이로 인해 이차 실행 시간이 발생할 수 있으며, 이는 XML을 구문 분석하는 응용 프로그램에서 서비스 거부를 일으키는 데 사용될 수 있습니다. 이 문제는 [**CVE 2023-52425**](https://www.cve.org/CVERecord?id=CVE-2023-52425)로 알려져 있습니다.
