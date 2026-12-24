<!-- 원문: https://docs.python.org/3.15/library/html.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# `html` — 하이퍼텍스트 마크업 언어 지원

**소스 코드:** [Lib/html/__init__.py](https://github.com/python/cpython/tree/3.15/Lib/html/__init__.py)

---

이 모듈은 HTML을 조작하는 유틸리티를 정의합니다.

**html.escape(*s*, *quote=True*)**
  문자열 *s*의 문자 `&`, `<` 및 `>`를 HTML에서 안전한 시퀀스로 변환합니다. HTML에서 이러한 문자를 포함할 수 있는 텍스트를 표시해야 할 때 사용하십시오. 선택적 플래그 *quote*가 참(기본값)이면, 문자 (`"`)와 (`'`)도 변환됩니다; 이는 `<a href="...">`처럼 따옴표로 구분된 HTML 어트리뷰트 값에 포함할 때 도움이 됩니다. *quote*가 거짓으로 설정되면, 문자 (`"`)와 (`'`)는 변환되지 않습니다.

  버전 3.2에 추가.

**html.unescape(*s*)**
  문자열 *s*의 모든 이름과 숫자 문자 참조(예를 들어, `&gt;`, `&#62;`, `&#x3e;`)를 해당 유니코드 문자로 변환합니다. 이 함수는 유효하거나 유효하지 않은 문자 참조 모두에 대해 HTML 5 표준에 정의된 규칙과 [`HTML 5 이름 문자 참조 목록`](html.entities.md#html.entities.html5 "html.entities.html5")을 사용합니다.

  버전 3.4에 추가.

---

`html` 패키지의 서브 모듈은 다음과 같습니다:

- [`html.parser`](html.parser.md#module-html.parser "html.parser: A simple parser that can handle HTML and XHTML.") – 관대한 구문 분석 모드가 있는 HTML/XHTML 구문 분석기
- [`html.entities`](html.entities.md#module-html.entities "html.entities: Definitions of HTML general entities.") – HTML 엔티티 정의
