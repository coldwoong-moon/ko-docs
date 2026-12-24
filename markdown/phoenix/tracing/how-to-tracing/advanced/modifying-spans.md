<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/advanced/modifying-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 내보낼 스팬 필터링하기

애플리케이션을 계측하다 보면 특정 스팬이 Phoenix로 전송되지 않게 걸러 내거나 수정하고 싶을 때가 있습니다. 예를 들어 민감한 정보나 중복된 정보가 담긴 스팬을 걸러 내고 싶을 수 있습니다.

이렇게 하려면 사용자 지정 `SpanProcessor`를 사용하고 OpenTelemetry `TracerProvider`에 연결하세요.

=== "Python"

    ```python
    from phoenix.otel import register
    from phoenix.otel import BatchSpanProcessor
    from opentelemetry.context import Context
    from opentelemetry.sdk.trace import ReadableSpan, Span

    class FilteringSpanProcessor(BatchSpanProcessor):
        def _filter_condition(self, span: Span) -> bool:
            # returns True if the span should be filtered out
            return span.name == "secret_span"

        def on_start(self, span: Span, parent_context: Context) -> None:
            if self._filter_condition(span):
                return
            super().on_start(span, parent_context)

        def on_end(self, span: ReadableSpan) -> None:
            if self._filter_condition(span):
                logger.info("Filtering span: %s", span.name)
                return
            super().on_end(span)

    tracer_provider = register()
    tracer_provider.add_span_processor(
        FilteringSpanProcessor(
            endpoint="http://localhost:6006/v1/traces",
            protocol="http/protobuf",
        )
    )
    ```

    이 예제에서는 상속한 `BatchSpanProcessor`의 `on_start`와 `on_end` 훅을 우회해 이름이 "secret\_span"인 스팬을 걸러 냅니다.

    스팬을 보존하는 편이 낫다면 이 로직을 확장해 스팬을 수정하고 민감한 정보를 가릴 수 있습니다.

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 애플리케이션이 보내는 스팬, 트레이스, 세션을 봅니다.
- [스팬 어트리뷰트 마스킹하기](masking-span-attributes.md): 입력과 출력을 숨기되 스팬은 유지합니다.
