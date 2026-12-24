<!-- 원문: https://docs.pydantic.dev/2.14/examples/pydantic_ai/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

[Pydantic AI](https://pydantic.dev/docs/ai/overview/)는 Pydantic 팀이 만든 Python 에이전트 프레임워크로, [구조화된 출력](https://pydantic.dev/docs/ai/core-concepts/output/#structured-output)의 스키마 생성과 검증에 Pydantic 검증을 사용합니다.
에이전트에 `output_type`을 지정하면 LLM이 Pydantic 모델 스키마와 일치하는 데이터를 반환하도록 제약할 수 있습니다.

## LLM 구조화된 출력

```python {test="skip"}
from pydantic_ai import Agent

from pydantic import BaseModel, Field, ValidationInfo, field_validator


class City(BaseModel):
    name: str
    country: str
    population: int = Field(description='Estimated population', gt=0)

    @field_validator('country')
    @classmethod
    def country_must_be_valid(cls, v: str, info: ValidationInfo) -> str:
        valid_countries: list[str] = info.context or []
        if v not in valid_countries:
            raise ValueError(f'Unknown country: {v!r}')
        return v


agent = Agent(
    'openai:gpt-5-mini',
    output_type=list[City],
    # Pydantic validation context (not sent to the model)
    validation_context=['Japan', 'United States', 'Germany'],
)

result = agent.run_sync('List the 3 largest cities in Japan')
print(result.output)
#> [City(name='Tokyo', country='Japan', population=13960000), ...]
```

검증이 실패하면(예를 들어 모델이 검증기가 거부하는 국가를 반환하면), Pydantic AI는 검증 에러를 모델에 다시
전달하고 재시도를 요청합니다. 실제 애플리케이션에서 이것이 일어나는 것을 보려면
[Logfire](../integrations/logfire.md)로 계측하세요. Logfire는
[Pydantic AI](https://pydantic.dev/docs/ai/integrations/logfire/) 실행과 그 안의 검증을 기록합니다. 각 에이전트 실행에는
모델이 생성한 출력, 검증기가 발생시킨 에러, 그리고 뒤따른 재시도가 표시됩니다.
