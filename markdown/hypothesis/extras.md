<!-- 원문: https://hypothesis.readthedocs.io/en/latest/extras.html | Hypothesis 6.177.3 | 라이선스: MPL-2.0 | 번역 상태: 완료 -->

# 퍼스트파티 확장

Hypothesis는 호환성을 최대화하고 설치를 최대한 쉽게 하기 위해 의존성을 최소한으로 유지합니다.

그래서 특정 패키지와의 통합은 `extra` 모듈로 제공하며, 이 모듈이 동작하려면 각각의 의존성을 설치해야 합니다. 이런 의존성은 `pip install hypothesis[django]`처럼 setuptools의 extra 기능으로 설치할 수 있습니다. 이렇게 하면 호환되는 버전이 설치되는지 확인합니다.

해당 패키지를 사용하는 프로젝트에 그냥 hypothesis를 설치하고, 버전 제약은 무시한 채 잘되기를 바랄 수도 있습니다.

일반적으로 “Hypothesis는 어떤 버전과 호환되나요?”는 답하기 어렵고 정기적으로 테스트하기는 더 어려운 질문입니다. Hypothesis는 항상 호환되는 최신 버전으로 테스트하며, 각 패키지에는 예상되는 호환 범위가 적혀 있습니다. 이 가운데 어떤 것에서든 버그를 만나면 의존성의 버전을 알려 주세요.

다음은 Hypothesis에서 사용할 수 있는 추가 기능과 그 문서입니다.

- [hypothesis[cli]](reference/integrations.md#hypothesis-cli)
- [hypothesis[codemods]](reference/integrations.md#codemods)
- [hypothesis[django]](reference/api.md#hypothesis-django)
- [hypothesis[fuzz]](hypofuzz/index.md)
- [hypothesis[numpy]](reference/strategies.md#hypothesis-numpy)
- [hypothesis[lark]](reference/strategies.md#hypothesis-lark)
- [hypothesis[pytz]](reference/strategies.md#hypothesis-pytz)
- [hypothesis[dateutil]](reference/strategies.md#hypothesis-dateutil)
- [hypothesis[dpcontracts]](reference/integrations.md#hypothesis-dpcontracts)
