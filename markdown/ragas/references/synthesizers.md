<!-- 원문: https://docs.ragas.io/en/stable/references/synthesizers/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 합성기


<a id="ragas.testset.synthesizers"></a>

<a id="ragas.testset.synthesizers.base.BaseSynthesizer"></a>

## `BaseSynthesizer` {#ragas.testset.synthesizers.BaseSynthesizer}

`dataclass`

```python
BaseSynthesizer(
    name: str = '',
    llm: t.Union[BaseRagasLLM, 'InstructorBaseRagasLLM'] = _default_llm_factory(),
    llm_context: t.Optional[str] = None,
)
```

기반 클래스: `ABC`, `t.Generic[Scenario]`, `PromptMixin`

시나리오와 샘플을 합성하기 위한 기반 클래스입니다.

[`ragas/testset/synthesizers/base.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/base.py)의 소스 코드

## `default_query_distribution` {#ragas.testset.synthesizers.default_query_distribution}

```python
default_query_distribution(
    llm: t.Union[BaseRagasLLM, InstructorBaseRagasLLM],
    kg: t.Optional[KnowledgeGraph] = None,
    llm_context: t.Optional[str] = None,
) -> QueryDistribution
```

[`ragas/testset/synthesizers/__init__.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/testset/synthesizers/__init__.py#L24-L56)의 소스 코드

