<!-- 원문: https://docs.python.org/3.15/howto/cporting.html | Python 3.15.3 | 라이선스: PSF-2.0 / 0BSD(코드 예제) | 번역 상태: 완료 -->

# 확장 모듈을 파이썬 3에 이식하기

확장 모듈을 파이썬 3에 이식하는 것에 관해서는 다음과 같은 리소스를 추천합니다:

- 파이썬 2에서 파이썬 3으로 옮겨가는 것에 관한 일반적인 책인 *Supporting Python 3: An in-depth guide*의 [Migrating C extensions](http://python3porting.com/cextensions.html) 장은 독자에게 확장 모듈을 이식하는 과정을 안내합니다.
- *py3c* 프로젝트의 [Porting guide](https://py3c.readthedocs.io/en/latest/guide.html)는 지원 코드와 함께 전문적인 제안을 제공합니다.
- [권장하는 제삼자 도구](https://docs.python.org/3.15/c-api/intro.html#c-api-tools)는 파이썬의 C API에 대한 추상화를 제공합니다. 이러한 도구 중 하나를 사용하려면 일반적으로 확장을 다시 작성해야 하지만, 그러면 라이브러리가 다양한 파이썬 버전과 구현 간의 차이를 처리합니다.
