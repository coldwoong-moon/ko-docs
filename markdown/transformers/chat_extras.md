<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/chat_extras | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 도구 사용

채팅 모델은 흔히 "함수 호출(function-calling)" 또는 "도구 사용(tool-use)"을 지원하도록 학습됩니다. 도구는 사용자가 제공하는 함수이며, 모델은 응답의 일부로 도구를 호출할지 선택할 수 있습니다. 예를 들어 모델이 계산기 도구를 사용할 수 있다면 내부적으로 계산하지 않고도 산술 연산을 수행할 수 있습니다.

이 가이드에서는 도구를 정의하는 방법, 채팅 모델에 전달하는 방법, 모델이 도구를 호출할 때 출력을 처리하는 방법을 보여 줍니다.

## 도구 전달하기

모델이 도구 사용을 지원하면 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template)의 `tools` 인수에 함수를 전달합니다. 도구는 [JSON 스키마](https://json-schema.org/learn)나 Python 함수로 전달합니다. Python 함수를 전달하면 인수, 인수 타입, 함수 docstring을 파싱해 JSON 스키마를 자동으로 생성합니다.

Python 함수를 전달하는 것은 매우 편리하지만, 파서는 [Google 스타일](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings) docstring만 처리할 수 있습니다. 도구로 사용할 수 있는 함수의 형식은 아래 예제를 참고하세요.

```py
def get_current_temperature(location: str, unit: str):
    """
    Get the current temperature at a location.

    Args:
        location: The location to get the temperature for, in the format "City, Country"
        unit: The unit to return the temperature in. (choices: ["celsius", "fahrenheit"])
    """
    return 22.  # A real function should probably actually get the temperature!

def get_current_wind_speed(location: str):
    """
    Get the current wind speed in km/h at a given location.

    Args:
        location: The location to get the wind speed for, in the format "City, Country"
    """
    return 6.  # A real function should probably actually get the wind speed!

tools = [get_current_temperature, get_current_wind_speed]
```

docstring에 `Returns:` 블록을, 함수 헤더에 반환 타입을 선택적으로 추가할 수 있지만 대부분의 모델은 이 정보를 사용하지 않습니다. 파서는 함수 안의 실제 코드도 무시합니다!

정말 중요한 것은 함수 이름, 인수 이름, 인수 타입, 그리고 함수의 목적과 인수의 목적을 설명하는 docstring입니다. 이것들이 모델이 도구를 호출할지 결정하는 데 사용하는 "시그니처"를 이룹니다.

## 도구 호출 예제

[NousResearch/Hermes-2-Pro-Llama-3-8B](https://hf.co/NousResearch/Hermes-2-Pro-Llama-3-8B)처럼 도구 사용을 지원하는 모델과 토크나이저를 불러옵니다. 하드웨어가 지원한다면 [Command-R](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/cohere)이나 [Mixtral-8x22B](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/mixtral) 같은 더 큰 모델도 고려할 수 있습니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

checkpoint = "NousResearch/Hermes-2-Pro-Llama-3-8B"
tokenizer = AutoTokenizer.from_pretrained(checkpoint)
model = AutoModelForCausalLM.from_pretrained(checkpoint, dtype="auto", device_map="auto")
```

채팅 기록을 만듭니다.

```py
messages = [
  {"role": "system", "content": "You are a bot that responds to weather queries. You should reply with the unit used in the queried location."},
  {"role": "user", "content": "Hey, what's the temperature in Paris right now?"}
]
```

다음으로 `messages`와 도구 리스트를 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template)에 전달합니다. 채팅을 토큰화하고 응답을 생성합니다.

```py
inputs = tokenizer.apply_chat_template(messages, tools=tools, add_generation_prompt=True, return_dict=True, return_tensors="pt")
outputs = model.generate(**inputs.to(model.device), max_new_tokens=128)
print(tokenizer.decode(outputs[0][len(inputs["input_ids"][0]):]))
```

```txt
<tool_call>
{"arguments": {"location": "Paris, France", "unit": "celsius"}, "name": "get_current_temperature"}
</tool_call><|im_end|>
```

채팅 모델이 docstring에 나온 올바른 매개변수로 `get_current_temperature` 도구를 호출했습니다. 파리를 바탕으로 위치가 프랑스라는 것과 온도 단위로 섭씨를 사용해야 한다는 것을 추론했습니다.

모델은 **실제로 도구를 직접 호출할 수 없습니다**. 모델은 도구 호출을 요청하며, 호출을 처리하고 호출과 결과를 채팅 기록에 추가하는 것은 개발자의 몫입니다. [응답 파싱](chat_response_parsing.md)을 지원하는 모델에서는 응답 파싱이 자동으로 처리되므로 [`parse_response`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.parse_response)를 사용해 도구 호출을 추출하면 됩니다. 다른 모델에서는 출력 문자열을 도구 호출 딕셔너리로 직접 변환해야 합니다.

어떤 방식을 사용하든 도구 호출은 `assistant` 메시지의 `tool_calls` 키에 넣어야 합니다. 이것이 권장되는 API이며, 도구를 사용하는 대부분의 모델의 채팅 템플릿에서 지원됩니다.

!!! warning

    `tool_calls`는 OpenAI API와 비슷하지만, OpenAI API는 `tool_calls` 형식으로 JSON 문자열을 사용합니다. 딕셔너리를 기대하는 Transformers에서 이를 사용하면 오류가 발생하거나 모델이 이상하게 동작할 수 있습니다.


```py
tool_call = {"name": "get_current_temperature", "arguments": {"location": "Paris, France", "unit": "celsius"}}
messages.append({"role": "assistant", "tool_calls": [{"type": "function", "function": tool_call}]})
```

도구 응답을 `tool` 역할로 채팅 기록에 추가합니다.

```py
messages.append({"role": "tool", "content": "22"})  # Note that the returned content is always a string!
```

마지막으로 모델이 도구 응답을 읽고 사용자에게 답하게 합니다.

```py
inputs = tokenizer.apply_chat_template(messages, tools=tools, add_generation_prompt=True, return_dict=True, return_tensors="pt")
out = model.generate(**inputs.to(model.device), max_new_tokens=128)
print(tokenizer.decode(out[0][len(inputs["input_ids"][0]):]))
```

```txt
The temperature in Paris, France right now is 22°C.<|im_end|>
```

!!! warning

    어시스턴트 메시지의 키 이름은 `tool_calls`이지만, 대부분의 경우 모델은 한 번에 하나의 도구 호출만 내보냅니다. 일부 오래된 모델은 여러 도구 호출을 동시에 내보내지만, 여러 도구 응답을 한꺼번에 처리하고 흔히 도구 호출 ID를 사용해 구분해야 하므로 훨씬 더 복잡합니다. 모델이 도구 호출에 기대하는 정확한 형식은 모델 카드를 참고하세요.


## JSON 스키마

도구를 정의하는 또 다른 방법은 [JSON 스키마](https://json-schema.org/learn/getting-started-step-by-step)를 전달하는 것입니다.

Python 함수를 JSON 스키마로 변환하는 저수준 함수를 직접 호출한 다음 생성된 스키마를 확인하거나 편집할 수도 있습니다. 보통은 필요하지 않지만 내부 동작을 이해하는 데 유용합니다. 도구 정의를 렌더링하기 위해 JSON 스키마에 접근해야 하는 채팅 템플릿 작성자에게 특히 중요합니다.

[`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template) 메서드는 [get_json_schema](https://github.com/huggingface/transformers/blob/14561209291255e51c55260306c7d00c159381a5/src/transformers/utils/chat_template_utils.py#L205) 함수를 사용해 Python 콜러블을 JSON 스키마로 변환합니다. 메서드도 포함됩니다. `self`와 `cls`는 암시적 수신자 인수로 취급되어 무시됩니다.

타입 힌트는 `int`, `float`, `str`, `bool` 같은 기본 타입, `Literal`이나 `Enum` 클래스(둘 다 허용되는 값의 `enum`이 됨), 그리고 이들을 포함하는 `list`, `tuple`, `dict`, `Union` 타입일 수 있습니다. 데이터클래스나 Pydantic 모델 같은 다른 클래스를 인수 타입으로 사용하면 어떤 JSON을 기대하는지 알 방법이 없으므로 오류가 발생합니다. 도구에 이런 타입이 필요하면 JSON 스키마를 직접 작성해 대신 전달하세요. 반환 타입은 모델이 생성할 필요가 없으므로 더 느슨합니다. 반환 타입 힌트를 변환할 수 없으면 스키마에서 빠질 뿐입니다.

```py
from transformers.utils import get_json_schema

def multiply(a: float, b: float):
    """
    A function that multiplies two numbers

    Args:
        a: The first number to multiply
        b: The second number to multiply
    """
    return a * b

schema = get_json_schema(multiply)
print(schema)
```

```json
{
  "type": "function",
  "function": {
    "name": "multiply",
    "description": "A function that multiplies two numbers",
    "parameters": {
      "type": "object",
      "properties": {
        "a": {
          "type": "number",
          "description": "The first number to multiply"
        },
        "b": {
          "type": "number",
          "description": "The second number to multiply"
        }
      },
      "required": ["a", "b"]
    }
  }
}
```

JSON 스키마 자체는 이미 다른 곳에 [매우 잘 문서화되어](https://json-schema.org/) 있으므로 여기서 자세히 다루지는 않습니다. 다만 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template)의 `tools` 인수에 Python 함수 대신 JSON 스키마 딕셔너리를 전달할 수 있습니다.

```py
# A simple function that takes no arguments
current_time = {
  "type": "function",
  "function": {
    "name": "current_time",
    "description": "Get the current local time as a string.",
    "parameters": {
      'type': 'object',
      'properties': {}
    }
  }
}

# A more complete function that takes two numerical arguments
multiply = {
  'type': 'function',
  'function': {
    'name': 'multiply',
    'description': 'A function that multiplies two numbers',
    'parameters': {
      'type': 'object',
      'properties': {
        'a': {
          'type': 'number',
          'description': 'The first number to multiply'
        },
        'b': {
          'type': 'number', 'description': 'The second number to multiply'
        }
      },
      'required': ['a', 'b']
    }
  }
}

model_input = tokenizer.apply_chat_template(
    messages,
    tools = [current_time, multiply]
)
```
