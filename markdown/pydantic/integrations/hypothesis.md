<!-- 원문: https://docs.pydantic.dev/2.14/integrations/hypothesis/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

[Hypothesis](https://hypothesis.readthedocs.io/)는
[속성 기반 테스트](https://increment.com/testing/in-praise-of-property-based-testing/)를 위한 Python 라이브러리입니다.
Hypothesis는 타입 어노테이션이 있는 클래스를 생성하는 방법을 추론할 수 있으며, 기본적으로 내장 타입,
많은 표준 라이브러리 타입, 그리고
[`typing`](https://docs.python.org/3/library/typing.html)과
[`typing_extensions`](https://pypi.org/project/typing-extensions/) 모듈의 제네릭 타입을 지원합니다.

Pydantic v2.0은 Hypothesis에 대한 내장 지원을 중단했으며 통합 Hypothesis 플러그인을 더 이상 함께 제공하지 않습니다.

!!! warning
    우리는 다른 메커니즘을 연구하기 위해 Hypothesis 플러그인을 일시적으로 제거하고 있습니다. 자세한 내용은 [annotated-types/annotated-types#37](https://github.com/annotated-types/annotated-types/issues/37) 이슈를 참조하세요.

    Hypothesis 플러그인은 향후 릴리스에서 돌아올 수 있습니다. 업데이트를 받으려면 [pydantic/pydantic#4682](https://github.com/pydantic/pydantic/issues/4682)를 구독하세요.
