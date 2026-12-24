<!-- 원문: https://docs.python.org/3.15/library/superseded.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 대체된 모듈

이 장에서 설명하는 모듈은 대부분의 사용 사례에서 다른 모듈로 대체되었으며, 주로 하위 호환성을 유지하기 위해 유지됩니다.

이 장에는 문제 공간의 제한된 부분 집합만 다루고 있으며 더 일반적으로 적용할 수 있는 해결책이 표준 라이브러리의 다른 곳에 있는 모듈이 나타날 수 있습니다 (예를 들어, [`getopt`](getopt.md#module-getopt "getopt: Portable parser for command line options; support both short and long option names.")는 [`optparse`](optparse.md#module-optparse "optparse: Command-line option parsing library.")와 [`argparse`](argparse.md#module-argparse "argparse: Command-line option and argument parsing library.")가 제공하는 더 폭넓은 명령 줄 옵션 구문 분석과 인자 구문 분석 기능이 아니라, “C `getopt()` API를 파이썬에서 흉내 내기”라는 매우 구체적인 작업을 다룹니다).

또는, 완전히 폐지되어 향후 릴리스에서 제거되기를 기다리고 있거나, [약하게 폐지되어](../glossary.md#term-soft-deprecated) 새 프로젝트에서의 사용이 적극적으로 권장되지 않는 모듈이 이 장에 나타날 수 있습니다. [**PEP 594**](https://peps.python.org/pep-0594/)를 통해 다양한 낡은 모듈이 제거되면서, 현재 후자의 범주에 속하는 모듈은 없습니다.

- [`getopt` — 명령 줄 옵션용 C 스타일 구문 분석기](getopt.md)
- [`profile` — 순수 파이썬 프로파일러](profile.md)
