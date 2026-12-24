<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/chat_templating_writing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 채팅 템플릿 작성하기

채팅 템플릿은 토크나이저의 [`chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.chat_template) 어트리뷰트에 저장된 [Jinja](https://jinja.palletsprojects.com/en/stable/templates/) 템플릿입니다. Jinja는 Python과 비슷한 코드와 문법을 작성할 수 있는 템플릿 언어입니다.

```jinja
{%- for message in messages %}
    {{- '<|' + message['role'] + '|>\n' }}
    {{- message['content'] + eos_token }}
{%- endfor %}
{%- if add_generation_prompt %}
    {{- '<|assistant|>\n' }}
{%- endif %}
```

잠시 들여다보면 다소 낯선 `{%-` 문법이 있을 뿐 실제로는 Python과 매우 비슷하다는 것을 알 수 있습니다. 템플릿은 메시지 리스트를 순회하면서 각 메시지의 역할과 콘텐츠를 출력하고, 이어서 시퀀스 종료 토큰을 출력합니다. `add_generation_prompt=True`이면 대화 끝에 어시스턴트 메시지의 시작 헤더를 추가합니다.

작성한 템플릿을 문자열로 불러와 토크나이저의 `chat_template` 어트리뷰트에 할당합니다. 설정하면 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template)을 호출할 때마다 이 템플릿이 사용됩니다. [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.save_pretrained)나 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.push_to_hub)를 호출할 때마다 토크나이저와 함께 저장되기도 합니다. 템플릿은 토크나이저 디렉터리의 `chat_template.jinja` 파일에 저장됩니다. 이 파일을 직접 편집해 템플릿을 바꿀 수 있으며, 템플릿 문자열을 조작하는 것보다 쉬운 경우가 많습니다. Transformers가 지원하는 디스크상의 다른 형태는 아래의 [채팅 템플릿 저장하고 불러오기](#storing-and-loading-chat-templates)를 참고하세요.

## 템플릿 작성 팁

Jinja 템플릿 작성을 시작하는 가장 쉬운 방법은 기존 템플릿을 참고하는 것입니다. 채팅 모델에서 `print(tokenizer.chat_template)`을 사용해 어떤 템플릿을 쓰는지 확인하세요. 도구 사용 모델의 템플릿은 매우 복잡할 수 있으므로, 도구를 호출하거나 RAG를 지원하지 않는 간단한 모델부터 시작하세요. 마지막으로, 형식과 문법에 관한 자세한 내용은 [Jinja 문서](https://jinja.palletsprojects.com/en/stable/templates/#synopsis)를 살펴보세요.

하지만 특히 채팅 템플릿을 작성할 때 만날 수 있는 구체적인 팁과 함정이 있으며, 이 절에서는 그중 일부를 더 자세히 다룹니다.

### 멀티모달 채팅 템플릿 작성하기

멀티모달 템플릿에서는 `chat_template` 어트리뷰트를 토크나이저가 아니라 **프로세서**에 설정합니다. 메시지의 `content` 키는 단일 문자열이 아니라 콘텐츠 딕셔너리의 리스트인 경우가 많습니다. 리스트에 있는 각 콘텐츠 항목의 유형을 확인하고 그에 맞게 처리하는 것이 좋습니다.

일반적으로 템플릿은 이미지나 비디오 데이터에 직접 접근하지 않아야 합니다. 이는 보통 템플릿 렌더링이 끝난 후 프로세서가 처리합니다. 대신 템플릿은 이미지나 비디오 콘텐츠를 만나면 `<|image|>`나 `<|video|>` 같은 특수 토큰 하나를 출력해야 합니다. 프로세서가 나중에 이 특수 토큰 하나를 이미지 또는 비디오 토큰의 시퀀스로 확장합니다. 출력해야 할 정확한 토큰은 작업 중인 모델에 따라 다릅니다. 기존 멀티모달 프로세서를 불러와 데이터를 어떻게 처리하는지 살펴보는 것을 강력히 권장합니다.

아래 예제 템플릿은 이미지와 텍스트가 섞인 콘텐츠를 처리합니다.

```jinja
{%- for message in messages %}
    {%- if loop.index0 == 0 %}
        {{- bos_token }}
    {%- endif %}
    {{- '<|start_header_id|>' + message['role'] + '<|end_header_id|>\n\n' }}
    {%- if message['content'] is string %}
        {{- message['content'] }}
    {%- else %}
        {%- for content in message['content'] %}
            {%- if content['type'] == 'image' %}
                {{- '<|image|>' }}
            {%- elif content['type'] == 'text' %}
                {{- content['text'] }}
            {%- endif %}
        {%- endfor %}
    {%- endif %}
    {{- '<|eot_id|>' }}
{%- endfor %}
{%- if add_generation_prompt %}
    {{- '<|start_header_id|>assistant<|end_header_id|>\n\n' }}
{%- endif %}
```

이 멀티모달 템플릿은 위의 더 간단한 템플릿과 매우 비슷하지만, `content` 리스트가 있는지 확인하고 이를 순회하면서 필요한 곳에 `<|image|>` 토큰을 렌더링합니다. 이렇게 하면 이미지를 사용자 텍스트의 "흐름 속에" 삽입할 수 있습니다.

모든 모델이 이렇게 동작하는 것은 아닙니다. 예를 들어 일부 모델은 모든 이미지를 사용자 메시지의 끝으로 옮길 수 있습니다. 채팅 템플릿은 항상 모델을 학습할 때 사용한 형식과 일치해야 합니다.

### 공백 제거하기

Jinja는 텍스트 블록 앞뒤의 공백을 모두 출력합니다. 모델 학습 중에 없던 공백이 추가되면 성능이 떨어질 수 있으므로 채팅 템플릿에서는 문제가 될 수 있습니다. 공백을 제거하려면 Jinja 줄 문법에 `-`를 추가하세요. 그러면 렌더링된 출력에 들여쓰기가 실수로 출력되지 않으면서, Python 방식의 들여쓰기와 줄바꿈으로 템플릿을 작성할 수 있습니다.

아래 예제 템플릿은 `-`를 사용하지 않아 출력에 불필요한 공백이 출력됩니다.

```jinja
{% for message in messages %}
    {{ message['role'] + message['content'] }}
{% endfor %}
```

의도한 콘텐츠만 출력되도록 `-`를 사용하는 것을 강력히 권장합니다.

```jinja
{%- for message in messages %}
    {{- message['role'] + message['content'] }}
{%- endfor %}
```

### 특수 변수와 콜러블

템플릿에 항상 있는 것은 `messages` 변수와 `add_generation_prompt` 불리언뿐입니다. 하지만 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template) 메서드에 **전달된 다른 모든 키워드 인수**에도 접근할 수 있습니다.

이는 유연성을 제공하며, 명세를 설계할 때 미처 생각하지 못한 사용 사례도 지원할 수 있게 합니다. 가장 흔한 추가 변수는 JSON 스키마 형식의 도구 리스트가 들어 있는 `tools`입니다. 원하는 변수 이름을 아무거나 사용할 수 있지만, 관례를 따라 이 용도에는 `tools`를 사용하는 것을 강력히 권장합니다. 그러면 템플릿이 표준 API와 더 잘 호환됩니다.

`tokenizer.special_tokens_map`에 들어 있는 모든 토큰에도 접근할 수 있으며, 여기에는 보통 `bos_token`과 `eos_token` 같은 특수 토큰이 포함됩니다. `{{- bos_token }}`처럼 이름으로 직접 접근하세요.

사용할 수 있는 콜러블 함수가 두 개 있습니다. 호출하려면 `{{- function_name(argument) }}`을 사용하세요.

- `raise_exception(msg)`는 `TemplateException`을 발생시킵니다. 디버깅하거나 사용자에게 잘못된 템플릿 사용을 알릴 때 유용합니다.
- `strftime_now(format_str)`은 현재 날짜와 시간을 특정 형식으로 가져오며, 시스템 메시지에 자주 필요합니다. Python의 [datetime.now().strftime(format_str)](https://docs.python.org/3/library/datetime.html#datetime.datetime.now)과 같습니다.

### Python 이외의 Jinja와의 호환성

Jinja는 여러 언어로 구현되어 있으며 문법은 대체로 같습니다. Python에서 템플릿을 작성하면 문자열의 [lower](https://docs.python.org/3/library/stdtypes.html#str.lower)나 딕셔너리의 [items](https://docs.python.org/3/library/stdtypes.html#dict.items) 같은 Python 메서드를 사용할 수 있습니다. 하지만 Javascript나 Rust로 배포할 때처럼 Python이 아닌 구현에서 템플릿을 사용하면 동작하지 않습니다.

모든 Jinja 구현에서 호환되도록 아래와 같이 변경하세요.

- Python 메서드를 Jinja 필터로 바꿉니다. 예를 들어 `string.lower()`는 `string|lower`로, `dict.items()`는 `dict|dictitems`로 바꿉니다. 대부분의 변경은 같은 패턴을 따르지만 `string.strip()`은 예외로 `string|trim`으로 바꿉니다. 전체 필터 목록은 [내장 필터](https://jinja.palletsprojects.com/en/3.1.x/templates/#builtin-filters) 목록을 참고하세요.
- Python에만 있는 `True`, `False`, `None`을 각각 `true`, `false`, `none`으로 바꿉니다.
- 딕셔너리나 리스트를 직접 렌더링하면 다른 구현에서 다른 결과가 나올 수 있습니다. 예를 들어 문자열 항목이 작은따옴표에서 큰따옴표로 바뀔 수 있습니다. 이를 피하고 일관성을 유지하려면 [tojson](https://jinja.palletsprojects.com/en/3.1.x/templates/#jinja-filters.tojson) 필터를 추가하세요.

### 큰 템플릿

더 최신 모델이나 [도구 호출](chat_extras.md)과 RAG 같은 기능이 있는 모델에는 100줄이 넘을 수도 있는 더 큰 템플릿이 필요합니다. 큰 템플릿은 별도의 파일로 작성하는 편이 더 쉬울 수 있습니다. 별도 파일의 줄 번호는 템플릿 파싱이나 실행 오류의 줄 번호와 정확히 일치하므로 잠재적인 문제를 디버깅하기가 더 쉽습니다.

별도의 파일에 템플릿을 작성하고 채팅 템플릿으로 추출합니다.

```py
open("template.jinja", "w").write(tokenizer.chat_template)
```

편집한 템플릿을 토크나이저에 다시 불러올 수도 있습니다.

```py
tokenizer.chat_template = open("template.jinja").read()
```

## 채팅 템플릿 저장하고 불러오기

채팅 템플릿은 여러 형식으로 디스크에 저장됩니다. 최신 체크포인트는 템플릿을 독립된 `.jinja` 파일로 저장하고, 오래된 체크포인트는 토크나이저나 프로세서 설정에 포함합니다.

### 저장 형식

템플릿은 다음 형식 중 어느 것으로든 저장될 수 있습니다.

- `chat_template.jinja`(권장). 저장소 루트에 있는, 채팅 템플릿 하나가 들어 있는 독립된 Jinja 파일입니다. [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.save_pretrained)가 기본적으로 기록하는 형식입니다. 템플릿을 별도의 파일에 저장하면 살펴보고, 편집하고, 차이를 비교하기 쉽습니다. 토크나이저와 프로세서 모두 `chat_template.jinja`를 같은 방식으로 불러옵니다.
- `additional_chat_templates/<name>.jinja`. 모델이 이름이 지정된 여러 템플릿(예: `default` 템플릿과 별도의 `tool_use` 템플릿)을 제공할 때 사용하는 독립된 Jinja 파일의 디렉터리입니다. `default` 템플릿은 여전히 저장소 루트의 `chat_template.jinja`에 들어가지만, 이름이 지정된 다른 템플릿은 모두 `additional_chat_templates/<name>.jinja`에 들어가며 파일 이름에서 확장자를 뺀 부분이 템플릿 이름입니다.

!!! warning

    아래의 레거시 형식은 하위 호환되는 불러오기만을 위해 유지됩니다. 어느 쪽으로도 채팅 템플릿을 기록하지 마세요.


- `tokenizer_config.json`의 `chat_template` 필드. 독립된 `.jinja` 파일 이전에 사용하던, 불러오기만 가능한 레거시 형식입니다. 템플릿은 `tokenizer_config.json`에 JSON 문자열로 포함됩니다. 모델에 이름이 지정된 템플릿이 여러 개 있으면 필드는 단일 문자열 대신 `{"name": ..., "template": ...}` 딕셔너리의 리스트입니다. 이 형식을 사용하는 기존 저장소는 계속 불러올 수 있지만, [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.save_pretrained)는 대신 최신 `.jinja` 형식을 기록합니다.

- `chat_template.json`. 오래된 멀티모달 프로세서 체크포인트에서 사용하던, 불러오기만 가능한 레거시 형식입니다. `{"chat_template": "<template string>"}` 형태의 JSON 파일입니다. 이 형식을 사용하는 기존 저장소는 계속 불러올 수 있지만, [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.save_pretrained)는 대신 최신 `.jinja` 형식을 기록합니다. 레거시 `chat_template.json`과 최신 `.jinja` 파일이 섞여 있는 프로세서 저장소는 불러올 때 오류가 발생합니다.

### 불러오기 우선순위

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.from_pretrained)를 호출하면 Transformers는 고정된 우선순위에 따라 저장 형식을 결정합니다. 독립된 `.jinja` 파일은 설정에 포함된 템플릿보다 우선합니다. 로더는 다음과 같이 동작합니다.

1. `tokenizer_config.json`에 있는 `chat_template` 필드(프로세서의 경우 레거시 `chat_template.json`)를 읽습니다.
2. 저장소 루트에 `chat_template.jinja`가 있으면 읽어서 `default` 템플릿으로 사용하며, 1단계를 재정의합니다.
3. `additional_chat_templates/`에 있는 모든 `.jinja` 파일을 읽고, 확장자를 뺀 파일 이름을 키로 사용해 병합합니다.

결과에 `default` 템플릿 하나만 있으면 [`chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.chat_template)은 그 문자열로 설정됩니다. 이름이 지정된 템플릿이 여러 개 있으면 `chat_template`은 `{name: template_string}` 딕셔너리가 됩니다. 이 경우 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.apply_chat_template)은 도구가 전달되면 `tool_use` 항목을, 그렇지 않으면 `default`를 고릅니다.

### 저장하기

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.save_pretrained)와 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.push_to_hub)는 기본적으로 `.jinja` 형식을 기록합니다. 단일 문자열 템플릿은 `chat_template.jinja`가 됩니다. 이름이 지정된 템플릿의 딕셔너리는 `default` 항목을 `chat_template.jinja`에 기록하고, 나머지 항목마다 `additional_chat_templates/` 아래에 파일 하나를 기록합니다. 중복을 피하기 위해 `tokenizer_config.json`에서 `chat_template` 필드를 제거합니다.

레거시 형식 중 하나로 템플릿을 저장하는 방법은 지원되지 않습니다. 레거시 형식은 오래된 저장소를 불러오기 위해서만 유지됩니다.

### 오래된 저장소 업데이트하기

`tokenizer_config.json`이나 `chat_template.json`에 포함된 템플릿을 불러온 다음 다시 저장해 권장되는 `.jinja` 형식으로 마이그레이션하세요.

불러오기 단계에서는 저장소가 어떤 레거시 형식을 사용하든 `chat_template`으로 정규화하고, [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub)는 `chat_template.jinja` 파일을 반환합니다.

```py
from transformers import AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("your-org/your-model")
tokenizer.push_to_hub("your-org/your-model")
```

## 도구용 템플릿

도구용 템플릿을 작성하는 정해진 형식은 없지만 표준 API를 따르는 것이 가장 좋습니다. 그러면 사용자가 모델에서 도구를 사용하기 위해 별도의 코드를 작성하지 않아도 여러 모델에서 템플릿을 널리 사용할 수 있습니다.

!!! warning

    공백과 특수 토큰 같은 형식은 모델마다 다릅니다. 모든 것이 모델을 학습할 때 사용한 형식과 정확히 일치하는지 확인하세요.


다음 절에서는 도구용 템플릿을 작성하기 위한 표준 API의 요소를 나열합니다.

### 도구 정의

[도구](chat_extras.md)는 Python 함수나 JSON 스키마로 전달됩니다. 함수를 전달하면 JSON 스키마가 자동으로 생성되어 템플릿에 전달됩니다. 템플릿이 접근하는 `tools` 변수는 항상 JSON 스키마의 리스트입니다.

템플릿은 항상 도구를 JSON 스키마로 받지만, 모델을 학습할 때 사용한 형식에 맞추기 위해 렌더링할 때 이 형식을 크게 바꿔야 할 수 있습니다. 예를 들어 [Command-R](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/cohere)은 Python 함수 헤더로 정의된 도구로 학습되었습니다. 템플릿은 내부에서 JSON 스키마 유형을 변환하고 입력 도구를 Python 헤더로 렌더링합니다.

아래 예제는 JSON 스키마 형식으로 도구를 정의하는 방법을 보여 줍니다.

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

채팅 템플릿에서 도구 정의를 처리하는 예는 아래와 같습니다. 구체적인 토큰과 레이아웃은 모델을 학습할 때 사용한 것에 맞게 바꿔야 합니다.

```jinja
{%- if tools %}
    {%- for tool in tools %}
        {{- '<tool>' + tool['function']['name'] + '\n' }}
        {%- for argument in tool['function']['parameters']['properties'] %}
            {{- argument + ': ' + tool['function']['parameters']['properties'][argument]['description'] + '\n' }}
        {%- endfor %}
        {{- '\n</tool>' }}
    {%- endfor %}
{%- endif %}
```

### 도구 호출

도구 정의를 렌더링하는 것 외에도 템플릿에서 **도구 호출**과 **도구 응답**을 렌더링해야 합니다.

도구 호출은 일반적으로 `"assistant”` 메시지의 `tool_calls` 키로 전달됩니다. 대부분의 도구 호출 모델은 단일 도구 호출만 지원하지만 이 값은 항상 리스트이므로, 리스트에는 보통 요소가 하나만 들어 있습니다.

```json
{
  "role": "assistant",
  "tool_calls": [
    {
      "type": "function",
      "function": {
        "name": "multiply",
        "arguments": {
          "a": 5,
          "b": 6
        }
      }
    }
  ]
}
```

도구 호출을 처리하는 일반적인 패턴은 아래와 같습니다. 이를 출발점으로 사용할 수 있지만, 템플릿이 모델을 학습할 때 사용한 형식과 실제로 일치하는지 확인하세요!

```jinja
{%- if message['role'] == 'assistant' and 'tool_calls' in message %}
    {%- for tool_call in message['tool_calls'] %}
            {{- '<tool_call>' + tool_call['function']['name'] + '\n' + tool_call['function']['arguments']|tojson + '\n</tool_call>' }}
    {%- endfor %}
{%- endif %}
```

### 도구 응답

도구 응답은 `tool` 역할이 있는 메시지 딕셔너리입니다. 도구 호출보다 훨씬 간단하며, 보통 `role`, `name`, `content` 키만 들어 있습니다.

```json
{
  "role": "tool",
  "name": "multiply",
  "content": "30"
}
```

일부 템플릿에는 `name` 키조차 필요하지 않을 수 있으며, 이 경우 `content` 키만 읽도록 템플릿을 작성할 수 있습니다.

```jinja
{%- if message['role'] == 'tool' %}
    {{- "<tool_result>" + message['content'] + "</tool_result>" }}
{%- endif %}
```

## 기여하기

템플릿이 준비되면 토크나이저의 `chat_template` 어트리뷰트에 설정하고 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template)으로 테스트하세요. 예상대로 동작하면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/tokenizer#transformers.PreTrainedTokenizer.push_to_hub)로 Hub에 업로드하세요.

모델 소유자가 아니더라도 채팅 템플릿이 비어 있거나 잘못된 모델에 템플릿을 추가하면 도움이 됩니다. 모델 저장소에 [풀 리퀘스트](https://hf.co/docs/hub/repositories-pull-requests-discussions)를 열어 템플릿을 추가하세요!

```py
tokenizer.chat_template = template
tokenizer.push_to_hub("amazing_company/cool_model", commit_message="Add chat template", create_pr=True)
```
