<!-- 원문: https://docs.langchain.com/langsmith/sample-traces | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 샘플링 비율 설정하기

트래픽이 많은 애플리케이션에서는 모든 트레이스를 LangSmith에 기록하고 싶지 않을 수 있습니다. 샘플링 비율을 사용하면 기록할 트레이스의 비율을 제어해 관측 요구와 비용 사이의 균형을 맞출 수 있습니다.

이 안내에서는 `LANGSMITH_TRACING_SAMPLING_RATE` 환경 변수로 전역 샘플링 비율을 설정하는 방법과, 어떤 작업을 추적할지 더 세밀하게 제어하기 위해 `Client` 인스턴스마다 다른 샘플링 비율을 적용하는 방법을 보여 줍니다.

!!! tip

    런타임 조건(데이터 민감도, 테넌트, 기능 플래그 등)에 따라 특정 요청의 추적을 켜거나 끄려면 [조건부 추적](conditional-tracing.md)을 참고하세요.

## 전역 샘플링 비율 설정하기

!!! note

    이 절은 [LangSmith SDK](reference.md)나 [LangChain](https://docs.langchain.com/oss/python/langchain/overview)을 사용하는 경우에 해당하며, LangSmith API로 직접 기록하는 경우에는 해당하지 않습니다.

기본적으로 모든 트레이스가 LangSmith에 기록됩니다. LangSmith에 기록되는 트레이스 수를 줄이려면 `LANGSMITH_TRACING_SAMPLING_RATE` 환경 변수를 `0`(트레이스 없음)과 `1`(모든 트레이스) 사이의 실수로 설정하세요. 예를 들어 다음 환경 변수를 설정하면 트레이스의 75%가 기록됩니다.

```bash
export LANGSMITH_TRACING_SAMPLING_RATE=0.75
```

이 설정은 `traceable` 데코레이터와 `RunTree` 객체에 적용됩니다.

## 클라이언트별로 다른 샘플링 비율 설정하기

특정 `Client` 인스턴스에 샘플링 비율을 설정하고 [`tracing_context`](annotate-code.md#use-the-trace-context-manager-python-only) 컨텍스트 관리자를 사용할 수도 있습니다.

```python
from langsmith import Client, tracing_context

# Create clients with different sampling rates
client_1 = Client(tracing_sampling_rate=0.5)  # 50% sampling
client_2 = Client(tracing_sampling_rate=0.25)  # 25% sampling
client_no_trace = Client(tracing_sampling_rate=0.0)  # No tracing

# Use different sampling rates for different operations
with tracing_context(client=client_1):
    # Your code here - will be traced with 50% sampling rate
    agent_1.invoke(...)

with tracing_context(client=client_2):
    # Your code here - will be traced with 25% sampling rate
    agent_1.invoke(...)

with tracing_context(client=client_no_trace):
    # Your code here - will not be traced
    agent_1.invoke(...)
```

이렇게 하면 작업 수준에서 샘플링 비율을 제어할 수 있습니다.

## 샘플링과 조건부 추적

샘플링은 트레이스 양을 **확률적으로** 제어하고, [조건부 추적](conditional-tracing.md)은 비즈니스 로직에 따라 **결정적으로** 제어합니다.

애플리케이션 동작의 통계적 대표성을 유지하면서 전체 트레이스 양을 줄이고 싶을 때는 **샘플링**을 사용하세요.

다음과 같이 특정 요청에 대해 보장된 추적 동작이 필요할 때는 [조건부 추적](conditional-tracing.md)을 사용하세요.

- 데이터를 보존하지 않는 정책이 있는 고객의 추적 끄기.
- 테넌트에 따라 트레이스를 서로 다른 프로젝트로 보내기.
- 절대 추적하면 안 되는 민감한 데이터 처리하기.

두 방법을 결합해 관측 전략을 세밀하게 제어할 수 있습니다.
