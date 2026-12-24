<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/chat_response_parsing | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 응답 파싱

채팅 모델이 단일 응답 문자열이 아니라 구조화된 출력을 생성하는 경우가 점점 흔해지고 있습니다. 예를 들어 [추론 모델](https://huggingface.co/reasoning-course)은 추론 과정이 담긴 사고의 연쇄를 출력할 수 있고, [도구 호출](chat_extras.md) 모델은 함수 이름과 인수를 출력할 수 있습니다.

하지만 구조화된 출력의 문제는 LLM의 출력이 본질적으로 구조화되어 있지 않다는 점입니다. LLM API는 보통 `role`, `content`, `reasoning_content` 같은 키가 있는 메시지 딕셔너리를 받고 반환하지만, 내부적으로 LLM은 실제로 하나의 토큰 시퀀스를 이어 갈 뿐입니다. 사용자에게 보이는 API와 모델의 실제 토큰 스트림을 연결하기 위해 접착 계층을 사용합니다. 입력을 토큰 스트림으로 바꾸는 데는 다른 문서에서 다루는 [`chat_templates`](chat_templating.md)를 사용합니다. 이 문서는 그 접착 계층의 나머지 절반인 **응답 템플릿**, 즉 모델이 생성한 출력 토큰을 다시 구조화된 응답 딕셔너리로 바꾸는 시스템을 다룹니다.

여러 면에서 응답 템플릿은 채팅 템플릿의 반대 작업을 수행합니다. 채팅 템플릿에서는 메시지 리스트를 넣으면 모델에 입력할 준비가 된 토큰을 얻습니다. 응답 템플릿에서는 모델의 원시 출력 토큰을 넣으면 구조화된 메시지를 얻습니다. 채팅 템플릿처럼 응답 템플릿을 사용하면 모델이 기대하는 구체적인 형식과 제어 토큰의 복잡한 세부 사항을 신경 쓰지 않고, 모든 모델에서 동작하는 메시지 딕셔너리의 범용 API를 사용할 수 있습니다.

응답 템플릿을 이해하는 가장 좋은 방법은 실제로 동작하는 모습을 보는 것입니다. 주요 진입점은 단일 시퀀스나 배치를 받는 [`parse_response`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.parse_response) 메서드입니다.

```python
from transformers import AutoModelForCausalLM, AutoTokenizer

checkpoint = "HuggingFaceTB/SmolLM3-3B"
tokenizer = AutoTokenizer.from_pretrained(checkpoint)
model = AutoModelForCausalLM.from_pretrained(checkpoint, dtype="auto", device_map="auto")

messages = [{"role": "user", "content": "Summarize the end of the Cold War, very briefly."}]
input_ids = tokenizer.apply_chat_template(messages, add_generation_prompt=True, return_tensors="pt")["input_ids"].to(model.device)
outputs = model.generate(input_ids, max_new_tokens=1024)[0, input_ids.shape[1]:]
out_text = tokenizer.decode(outputs)
print(tokenizer.parse_response(out_text, prefix=input_ids[0]))
# Outputs a structured dict: {"role": "assistant", "reasoning_content": "...", "content": "..."}
```

토크나이저에 `response_template`이 있으면 `parse_response` 메서드가 출력 메시지를 대화에 바로 추가할 수 있는 구조화된 딕셔너리로 깔끔하게 바꿉니다. 이 메서드에는 `prefix`(프롬프트 토큰)도 전달해야 합니다. 많은 채팅 템플릿이 모델이 응답을 시작하기 전에 메시지를 시작하거나 사고 블록을 열어 두므로, 메시지를 이해하려면 파서가 프롬프트를 봐야 하기 때문입니다. 마지막 턴 이전의 접두사는 모두 버려지며, 한 번에 메시지 하나만 파싱합니다. 접두사는 마지막 메시지 전체를 보고 미리 채워진 필드를 놓치지 않기 위해서만 필요합니다!

접두사가 빠지면 미리 채워진 메시지를 조용히 잘못 파싱할 수 있으므로 `prefix`는 필수입니다. 생략하면 오류가 발생합니다. 드물게 생성 결과에 이미 완전한 메시지가 들어 있고 접두사 컨텍스트가 필요 없다고 확신하는 경우에는 `prefix=""`(또는 토큰 ID의 빈 리스트)를 전달해 명시적으로 사용하지 않도록 하세요.

토크나이저에 응답 템플릿이 설정되어 있지 않으면 `parse_response`에서 오류가 발생합니다. 가능한 한 빨리 더 많은 모델에 템플릿을 추가하고 있습니다!

## 스트리밍 응답 파싱

위의 예제에서는 생성이 끝난 후 모델 응답을 한꺼번에 파싱합니다. 하지만 메시지가 생성되는 동안 부분 메시지를 파싱하고 싶은 경우가 많습니다. 특히 모델이 끝날 때까지 1~2분 동안 정적인 페이지만 표시하고 싶지 않은 사용자용 앱에서 그렇습니다.

스트리밍 파싱이 필요하면 `ResponseParser`를 반환하는 `tokenizer.get_response_parser()`를 호출하세요. `parse_response`와 마찬가지로 채팅 프롬프트를 `prefix=`로 전달해, 채팅 템플릿이 메시지의 어떤 부분을 미리 채웠는지 파서가 알 수 있게 하세요. 반환되는 객체는 모델이 텍스트를 생성하는 대로 넣어 줄 수 있는, 상태를 유지하는 파서입니다.

```python
parser = tokenizer.get_response_parser(prefix=input_ids[0])
for event in parser.initial_events:
    render(event)  # Display the partial message to the user however you want to
for chunk in model_output:
    for event in parser.feed(chunk):
        render(event)
message, final_events = parser.finalize()
for event in final_events:
    render(event)
```

요청에 도구가 포함되어 있으면 도구도 함께 전달하세요(`get_response_parser(..., tools=tools)`). 그러면 각 영역이 닫힐 때 호출하는 도구의 JSON 스키마에 따라 도구 호출 인수의 타입이 지정되므로, 스트리밍 소비자는 `finalize()` 이후가 아니라 `region_close`에서 스키마에 맞게 타입이 지정된 인수를 볼 수 있습니다. 자세한 내용은 [도구 호출 인수의 타입 지정하기](#typing-tool-call-arguments)를 참고하세요.

생성 과정에서 나온 텍스트를 넣으면 파서가 **이벤트**를 내보냅니다. 이벤트는 현재 어떤 영역이 생성되고 있는지 나타냅니다. 영역이 완료되면 완전히 파싱된 콘텐츠와 함께 별도의 이벤트로 내보냅니다. 생성이 끝나면 `finalize()` 메서드가 남은 텍스트를 비우고, 마지막 이벤트와 완전한 메시지 딕셔너리를 내보냅니다.

`parse_response`는 배치를 받을 수 있지만 스트리밍 파싱은 항상 단일 시퀀스에 대해 동작합니다. 각 `ResponseParser`는 생성 하나의 상태를 추적합니다. 여러 생성을 동시에 스트리밍하려면 시퀀스마다 `ResponseParser`를 하나씩 만드세요.

## 스트리밍 이벤트

각 스트리밍 파싱 이벤트는 `type` 키가 있는 딕셔너리입니다. 세 종류가 있습니다.

| 유형 | 설명 | 내용 |
|---|---|---|
| `region_open` | 모델이 `content`나 `reasoning_content` 같은 새 영역을 시작했음을 나타냅니다. | `field`(str): 필드 이름입니다. |
| `region_chunk` | 현재 영역의 텍스트 청크입니다. | `field`(str): 필드 이름입니다. `text`(str): 새 청크입니다. `dirty`(bool): 청크가 파싱이 필요한 원시 텍스트이면 `True`입니다. |
| `region_close` | 영역이 끝났으며 해당 키가 확정되었음을 나타냅니다. | `field`(str): 필드 이름입니다. `value`(임의 타입): 영역의 완전히 파싱된 값입니다. |

`region_chunk` 이벤트는 바이트가 도착할 때마다 모든 영역에서 내보내므로, 스트리밍 UI는 구조화된 영역의 진행 상황도 렌더링할 수 있습니다. 텍스트와 비슷한 영역(`text`, `int`, `float`, `bool`)의 청크는 `dirty=False`로 표시됩니다. 각 청크가 이미 최종 값의 일부입니다(닫힐 때 제거되는 끝 공백 제외). JSON 형식의 도구 호출 같은 구조화된 영역의 청크는 `dirty=True`로 표시됩니다. 이는 텍스트가 파싱되지 않은 원시 본문이라는 뜻입니다. 점진적으로 표시해도 안전하지만, *파싱된* 값(딕셔너리, 리스트 등)은 대응하는 `region_close` 이벤트에서만 도착합니다. 어느 쪽이든 영역의 확정된 값은 항상 `region_close`에 담겨 있으므로, 중간 렌더링이 필요 없는 소비자는 `region_chunk` 이벤트를 그냥 무시해도 됩니다.

채팅 `prefix`가 메시지에 무언가를 기록했다면(예: 템플릿이 사고 블록을 열었거나, 모델에 넘기기 전에 어시스턴트 프리필이 응답을 시작한 경우), 파서는 이런 이벤트를 `parser.initial_events`로 노출합니다. 이는 모델 출력을 넣기 전에 렌더러에서 재생할 수 있는 리스트입니다. 접두사 안에서 열리고 *닫히기도* 한 영역은 전체 `region_open` / `region_chunk` / `region_close` 시퀀스를 만들며, 파싱된 값은 모델이 직접 작성한 것과 똑같이 출력 딕셔너리에 들어갑니다.

일반적인 이벤트 스트림은 다음과 같습니다.

```python
{"type": "region_open",  "field": "reasoning_content"}
{"type": "region_chunk", "field": "reasoning_content", "text": "I should ", "dirty": False}
{"type": "region_chunk", "field": "reasoning_content", "text": "greet the user", "dirty": False}
{"type": "region_close", "field": "reasoning_content", "value": "I should greet the user"}
{"type": "region_open",  "field": "tool_calls"}
{"type": "region_chunk", "field": "tool_calls", "text": '{"name": "greet_user", ', "dirty": True}
{"type": "region_chunk", "field": "tool_calls", "text": '"arguments": {"greeting": "Hi!"}}', "dirty": True}
{"type": "region_close", "field": "tool_calls", "value": {"type": "function", "function": {"name": "greet_user", "arguments": {"greeting": "Hi!"}}}}
```

`reasoning_content`와 `content` 같은 필드는 보통 원시 텍스트일 뿐이므로 `reasoning_content`는 `dirty=False`로 내보내집니다. 따라서 청크를 유효한 "부분 출력"으로 다룰 수 있습니다. 하지만 `tool_calls`는 원시 텍스트를 상당히 정리해야 하므로 `dirty`로 표시됩니다. 도구 호출은 JSON이나 다른 형식으로 파싱한 다음 구조를 바꿔 최종 도구 호출 딕셔너리를 생성해야 하는 경우가 많습니다. 그 결과 이런 영역의 최종 출력은 원시 텍스트와 매우 다르게 보이는 경우가 많습니다. 이 최종 파싱은 `region_close`에 도달해야만 이루어집니다. 그때까지 `dirty` 청크로 무엇을 할지는 직접 정할 수 있습니다. 그대로 표시해 사용자에게 "원시" 출력을 보여 줄 수도 있고, 깔끔하게 표시할 것이 생길 때까지 기다릴 수도 있습니다.

## 토큰 ID 파싱하기

디코딩된 텍스트로는 제어 토큰과 일반 토큰으로 똑같이 적힌 문자를 구분할 수 없습니다. 답변에서 `<|end|>`를 인용하는 모델은 턴을 끝내는 모델과 같은 텍스트를 만들며, 그 텍스트를 파싱하면 메시지가 도중에 잘립니다. 토큰 ID를 파싱하면 이를 피할 수 있습니다. 빠른 토크나이저를 사용하면 `parse_response`가 토큰 ID를 직접 파싱하고, `get_response_parser(..., token_ids=True)`는 생성된 토큰 ID를 넣어 줄 수 있는 스트리밍 파서를 반환합니다.

```python
message = tokenizer.parse_response(outputs, prefix=input_ids[0])

parser = tokenizer.get_response_parser(prefix=input_ids[0], token_ids=True)
for token_id in generated_token_ids:
    for event in parser.feed([token_id]):
        render(event)
message, final_events = parser.finalize()
```

그러면 제어 토큰은 토큰 ID로 생성되었을 때만 응답 템플릿의 구분 기호와 일치합니다. 이는 입력 쪽에서 `apply_chat_template(..., sanitize_control_tokens=True)`가 보호하는 토큰입니다. 토크나이저의 특수 토큰에 더해 `tokenizer.chat_control_tokens`에 나열된 추가 토큰, 또는 이 값이 설정되어 있지 않으면 채팅 템플릿이 기록하는 추가 토큰이 해당합니다. 응답 템플릿은 바꿀 필요가 없습니다.

응답 템플릿을 사용하기 위해 알아야 할 내용은 여기까지가 대부분입니다. 이 문서의 나머지 부분은 파싱 시스템의 내부 구조와 응답 템플릿을 작성하는 방법에 초점을 맞춥니다. 주로 개발자와 모델 작성자에게 필요한 내용입니다. 대부분은 여기에서 멈춰도 괜찮습니다!

## 고급: 응답 템플릿 작성하기

응답 템플릿을 작성하는 방법을 이해하는 가장 좋은 방법은 구체적인 예를 하나 고르는 것입니다. `SmolLM`의 원시 응답은 다음과 같은 모습일 수 있습니다.

```txt
<think>
I should greet the user
</think>

<tool_call>{"name": "greet_user", "arguments": {"greeting": "Hi!"}}</tool_call>
```

이 출력을 표준 메시지 딕셔너리 형식으로 파싱하면 다음과 같아야 합니다.

```json
{
    "role": "assistant",
    "reasoning_content": "I should greet the user",
    "tool_calls": [
        {"type": "function", "function": {"name": "greet_user", "arguments": {"greeting": "Hi!"}}}
    ]
}
```

다음은 이를 파싱하는 템플릿입니다. 겁먹지 마세요. 많은 부분은 보기만 해도 이해할 수 있습니다!

```python
{
    "defaults": {"role": "assistant"},
    "start_anchor": "<|im_start|>assistant\n",
    "fields": {
        "reasoning_content": {"open": "<think>", "close": "</think>", "content": "text"},
        "tool_calls": {
            "open": "<tool_call>",
            "close": "</tool_call>",
            "repeats": True,
            "content": "json",
            "transform": {"type": "function", "function": "{content}"},
        },
        "content": {
            "close": "<|im_end|>",
            "content": "text",
        },
    },
}
```

기본적으로 템플릿은 **필드**와 **구분 기호**를 정의합니다. 각 필드는 출력 딕셔너리의 키에 대응합니다. 필드에는 구분 기호 안의 텍스트를 파싱하기 위한 정보도 들어 있습니다. 한 가지 주의할 점이 있습니다. `content` 필드에는 `open`이 없는데, SmolLM(과 다른 여러 모델)에서는 이 필드가 특수 토큰으로 표시되지 않기 때문입니다. 대신 `content`는 다른 영역 뒤, 시퀀스가 끝나기 전의 공간에 있습니다. 이 템플릿에서는 이를 다른 영역이 차지하지 않은 모든 텍스트를 가져오는 **암시적 / 나머지** 필드로 나타냅니다.

파싱된 메시지를 대화에 추가하고 다시 렌더링할 수 있도록 필드 이름은 모델의 채팅 템플릿이 읽는 키와 일치해야 합니다. 특히 추론 필드의 이름은 `reasoning_content`로 지정하세요. 메시지 딕셔너리에서 추론을 나타내는 표준 키이며, 거의 모든 채팅 템플릿이 추론을 읽어 오는 키입니다.

`fields` 외에도 템플릿은 두 가지 최상위 키를 지원합니다.

- `defaults`(선택 사항): 출력에 미리 채워지는 값의 딕셔너리입니다(예: `{"role": "assistant"}`). 여기에 있는 키는 어떤 필드도 값을 기록하지 않았더라도 파싱된 출력에 항상 유지됩니다. 다른 키는 해당 필드가 아무것도 캡처하지 않으면 제거됩니다.
- `start_anchor`(str) / `start_anchor_pattern`(str 정규식): 채팅 프롬프트 안에서 현재 어시스턴트 메시지가 시작되는 위치를 표시합니다. `parse_response`나 `get_response_parser`에 `prefix=`를 전달하면, 파서는 이 앵커가 **마지막으로** 나타난 위치 이후만 남기도록 접두사를 자른 다음 처리하므로, 다중 턴 대화의 이전 턴이 현재 메시지의 상태를 오염시키지 않습니다. 앵커는 `prefix`에만 적용되며, 파싱하는 응답/생성 결과에는 절대 적용되지 않습니다. 일부 형식은 메시지 중간에 앵커를 정당하게 다시 내보내므로(gpt-oss harmony 출력은 모든 채널을 `<|start|>assistant`로 엽니다), 앵커까지 응답을 잘라 내면 모델 자체의 추론과 도구 호출이 사라지기 때문입니다. 따라서 생성 결과만으로는 이전 대화가 섞이는 것을 막기에 충분하지 않습니다. 프롬프트를 `prefix=`로 전달하세요. ChatML 방식 모델의 앵커는 보통 `"<|im_start|>assistant\n"`입니다. `start_anchor`와 `start_anchor_pattern` 중 정확히 하나를 설정해야 합니다.

예를 들어 다음과 같은 다중 턴 접두사가 있다고 합시다(어시스턴트 턴이 **두** 개라는 점에 주목하세요).

```txt
<|im_start|>user
Hi<|im_end|>
<|im_start|>assistant
Hello!<|im_end|>
<|im_start|>user
Again?<|im_end|>
<|im_start|>assistant
```

파서는 **마지막** `<|im_start|>assistant\n`까지 모두 잘라 내어 앞선 `"Hello!"` 턴을 버립니다. 규칙은 *마지막 어시스턴트 턴을 제외한 모든 것을 항상 버린다*는 것입니다.

채팅 템플릿과 마찬가지로 응답 템플릿은 토크나이저 어트리뷰트로 저장되며 토크나이저와 함께 저장됩니다. 채팅 템플릿과 달리 별도의 파일이 아니라 `tokenizer_config.json` 안에 저장합니다. Jinja 스크립트인 채팅 템플릿과 달리 형식이 JSON에 자연스럽게 맞기 때문입니다.

```python
tokenizer.response_template = template
tokenizer.save_pretrained(...)  # Written as a key in tokenizer_config.json
```

## 고급: 필드 API 레퍼런스

각 필드는 여러 키를 지원하며, 이는 두 종류로 나눌 수 있습니다. 먼저 필드를 캡처하는 방식을 정의하는 키가 있습니다.

| 키 | 타입 | 목적 |
|---|---|---|
| `open` | str 또는 list[str] | 이 영역을 여는 리터럴 문자열입니다. 문자열 리스트는 "이 중 하나와 일치"를 뜻합니다. |
| `open_pattern` | str(정규식) | `open`을 대신하는 정규식입니다. 이름이 있는 그룹은 `transform`에서 사용할 수 있는 캡처 변수가 됩니다. |
| `close` | str 또는 list[str] | 이 영역을 닫는 리터럴 문자열(또는 문자열 리스트)입니다. 생략하면 스트림이 끝날 때까지 이어집니다. |
| `close_pattern` | str(정규식) | `close`를 대신하는 정규식입니다. 이름이 있는 그룹은 `transform`에서 사용할 수 있는 캡처 변수가 됩니다. |
| `repeats` | bool | True이면 필드가 리스트이며 일치할 때마다 추가됩니다. 기본값은 `false`입니다. |
| `join` | str | `repeats`와 함께 사용하면 리스트 대신 이 구분자로 일치 항목을 문자열 하나로 연결합니다. |
| `optional` | bool | False이고 영역이 한 번도 일치하지 않으면 오류가 발생합니다. 기본값은 `true`입니다. |

필드에는 `open`이나 `open_pattern` 중 **하나만** 있어야 하며 둘 다 있으면 안 됩니다. `close`와 `close_pattern`도 마찬가지입니다.

필드에서 `close`/`close_pattern`을 완전히 생략할 수 있으며, 이 경우 영역은 생성된 텍스트가 끝날 때까지 열려 있습니다. 메시지 끝까지 이어지는 마지막 필드에 유용합니다.

`open`과 `open_pattern`이 **모두 없는** 필드는 **암시적** 필드입니다. 열려 있는 명시적 영역이 없을 때마다 활성화되므로 나머지 텍스트를 캡처합니다. 암시적 필드는 최대 하나만 있을 수 있습니다. `content`에 특수 토큰 태그가 없고 다른 필드 뒤에 일반 텍스트로 작성될 때 가장 자주 사용합니다.

여는 구분 기호와 닫는 구분 기호 외에 `repeats`도 지정할 수 있습니다. 이는 필드가 리스트이고 구분 기호가 여러 번 일치할 수 있음을 나타냅니다. 모델이 여러 도구 호출을 동시에 내보내는 병렬 도구 호출에서 가장 흔히 사용합니다.

```python
'<tool_call>{"name": "a", ...}</tool_call><tool_call>{"name": "b", ...}</tool_call>'
# Returns `"tool_calls": [{... "a" ...}, {... "b" ...}]` in a template with repeats: true
```

하지만 반복되는 모든 필드가 리스트가 되어야 하는 것은 아닙니다. 일부 모델은 메시지 하나에서 여러 `reasoning_content`나 `content` 블록을 내보내며, 이 경우 자연스러운 출력은 하나로 연결된 문자열입니다. `join`(구분자 문자열이며 보통 `""`)을 설정하면 `repeats` 필드가 리스트로 모으는 대신 일치 항목을 연결합니다.

```python
field = {"reasoning_content": {"open": "<think>", "close": "</think>", "repeats": True, "join": "\n"}}
input = "<think>first</think>...<think>second</think>"
# Returns: {"reasoning_content": "first\nsecond"}
```

`join` 필드의 각 일치 항목은 문자열로 파싱되어야 합니다. 스트리밍할 때 `region_close`에는 여전히 각 블록의 고유한 값이 담기며, 구분자는 최종 메시지 딕셔너리에만 나타납니다.

마지막으로, 반드시 있어야 하는 필드에는 `optional: false`를 지정할 수 있습니다. 이런 필드가 없으면 그 필드가 빠진 메시지 딕셔너리를 그냥 반환하는 대신 오류가 발생합니다.

생성이 끝나면 닫는 구분 기호가 나오지 않았더라도 열려 있는 모든 영역을 닫고 확정합니다.

### 필드의 콘텐츠 파싱하기

필드를 캡처하는 방법을 정의한 다음에는 캡처한 원시 텍스트를 파싱하는 방법도 지정해야 합니다. 이를 제어하는 키는 네 가지입니다.

| 키 | 타입 | 목적 |
|---|---|---|
| `content` | str | 이 영역 안의 콘텐츠 유형입니다. 기본값은 `"text"`입니다. 유형마다 자체 파서가 있습니다. |
| `content_args` | dict | 이 영역의 콘텐츠 파서에 전달할 인수입니다. |
| `transform` | dict/list | 파싱된 본문의 구조를 바꾸는, 파싱 후에 적용하는 선택적 템플릿입니다(**변환** 참고). |
| `transform_each` | bool | True이면 파싱된 콘텐츠가 리스트여야 하며 `transform`이 요소별로 적용됩니다. |

첫 번째(이자 가장 중요한) 키는 `content`입니다. 필드의 콘텐츠 유형을 나타내며, 필드에서 캡처한 원시 텍스트를 최종 출력으로 변환하는 데 사용할 파서를 결정합니다. `content_args`는 파서를 설정하는 데 사용하며, 별도의 코드 없이 다양한 형식의 특이점을 지원할 수 있게 합니다. 각 파서 유형과 인수를 차례로 살펴보겠습니다.

#### 기본 유형
`text`, `int`, `float`, `bool`은 기본 유형입니다. 이 콘텐츠 유형은 모두 공백을 제거한 다음 필요하면 간단한 타입 변환을 수행합니다. `content_args`는 없습니다. 단, `text`는 캡처한 텍스트의 시작과 끝에서 공백을 제거하는 인수 `strip`을 지원하며 기본값은 `true`입니다.

```python
field = {"count": {"open": "<n>", "close": "</n>", "content": "int"}}
input = "<n> 42 </n>"
# Returns: {"count": 42}
```

#### json

`json` 파서는 캡처한 텍스트를 JSON으로 파싱합니다. 도구 호출 인수를 비롯해 중첩된 구조가 있는 모든 것에 주로 사용합니다. 모델이 실제로 JSON을 망가뜨리는 다양한 방식을 처리하기 위한 선택적 `content_args`를 몇 가지 받습니다.

- `unquoted_keys`(bool, 기본값 `false`): 키 이름이 따옴표 없이 그대로 적혀 있을 때(예: `{name: "foo"}`) 활성화합니다. 엄격한 JSON 대신 Javascript 방식의 객체 리터럴을 내보내는 모델에 유용합니다.
- `string_delims`(`[open, close]` 쌍의 리스트, 선택 사항): 문자열 값을 `"..."` 대신 사용자 정의 구분 기호로 감싸는 모델에 사용합니다. 각 쌍은 여는 표시와 닫는 표시를 지정합니다.
- `allow_non_json`(bool, 기본값 `false`): 파싱에 실패하면 예외를 발생시키는 대신 공백을 제거한 원시 텍스트를 반환합니다. 모델이 *보통은* JSON을 내보내지만 가끔 일반 텍스트를 내보내는 필드의 대체 방법으로 유용합니다.

`unquoted_keys`와 `string_delims`는 모두 표준이 아닌, JSON과 거의 같지만 완전히 같지는 않은 출력을 내보내는 모델을 처리하기 위한 것이므로 소수의 모델에서만 필요합니다.

```python
field = {"args": {"open": "<args>", "close": "</args>", "content": "json", "content_args": {"unquoted_keys": True}}}
input = '<args>{city: "London"}</args>'
# Returns: {"args": {"city": "London"}}
```

#### xml-inline

`xml-inline` 파서는 XML과 비슷한 태그가 평평하게 나열된 영역을 위한 것으로, 각 태그가 딕셔너리의 항목 하나가 됩니다. 각 인수를 JSON 덩어리가 아니라 별도의 태그로 내보내는 모델의 `tool_calls` 필드 안에서 가장 자주 사용합니다.

- `tag_pattern`(str, **필수**): 태그 하나와 일치하는 정규식입니다. 이름이 있는 그룹 `key`(결과 딕셔너리의 키)와 `value`(딕셔너리 값이 되는 원시 텍스트)가 있어야 합니다.
- `value_parser`(dict, 선택 사항): 캡처한 각 `value`에 적용하는 중첩 콘텐츠 파서입니다. `name`(`"json"`, `"int"` 같은 파서)과 선택적 `args`(해당 파서의 `content_args`)가 있는 딕셔너리입니다. 생략하면 값은 원시 문자열로 유지됩니다.
- `value_parser_by`(dict, 선택 사항): 태그에 있는 다른 정보로 각 태그의 값 파서를 고릅니다. `group`(`tag_pattern`에 있는, 이름이 있는 다른 그룹)과 `parsers`(그 그룹이 캡처한 값을 파서에 매핑하는 딕셔너리이며, 각 파서는 `value_parser`와 같은 `{"name": ..., "args": ...}` 형식)가 있는 딕셔너리입니다. `parsers`에 항목이 없는 캡처는 `value_parser`를 사용합니다.
- `merge_duplicates`(bool, 기본값 `false`): 같은 키가 여러 번 나타나면 나중에 일치한 값이 앞의 값을 덮어쓰게 하는 대신 값을 리스트로 모읍니다.

예를 들어 Qwen3은 각 도구 호출 인수를 별도의 `<parameter>` 태그로 내보내며, 다음과 같이 파싱합니다.

```python
"tool_calls": {
    "open_pattern": r"<tool_call>\s*<function=(?P<name>\w+)>",
    "close": "</tool_call>",
    "repeats": True,
    "content": "xml-inline",
    "content_args": {
        "tag_pattern": r"<parameter=(?P<key>\w+)>\s*(?P<value>.*?)\s*</parameter>",
        "value_parser": {"name": "json", "args": {"allow_non_json": True}},
    },
    "transform": {"type": "function", "function": {"name": "{name}", "arguments": "{content}"}},
}
```

중첩된 `value_parser`에 주목하세요. 각 매개변수 값 자체도 `json` 파서를 거칩니다(일반 문자열도 통과하도록 `allow_non_json`을 사용함). 위의 `tool_calls` 필드에 다음 입력을 넣으면

```python
input = "<tool_call><function=get_weather><parameter=city>London</parameter><parameter=units>celsius</parameter></function></tool_call>"
# Returns: {"tool_calls": [{"type": "function", "function": {"name": "get_weather", "arguments": {"city": "London", "units": "celsius"}}}]}
```

일부 형식에서는 각 값을 어떻게 읽어야 하는지 모델이 알려 줍니다. 아래에서는 `string` 어트리뷰트가 값이 리터럴 문자열인지 JSON인지 표시하고 `value_parser_by`가 이를 따르므로, `"2"`와 `2`가 구별됩니다.

```python
"content_args": {
    "tag_pattern": r'<parameter name="(?P<key>[^"]+)" string="(?P<string>true|false)">(?P<value>.*?)</parameter>',
    "value_parser_by": {
        "group": "string",
        "parsers": {"true": {"name": "text", "args": {"strip": False}}, "false": {"name": "json"}},
    },
}
input = '<parameter name="label" string="true">2</parameter><parameter name="count" string="false">2</parameter>'
# Returns: {"label": "2", "count": 2}
```

#### kv-lines

`kv-lines` 파서는 줄로 구분된 `key: value` 쌍(YAML과 비슷한 메타데이터나 `.env` 파일을 떠올리면 됩니다)을 처리합니다. 각 줄은 결과 딕셔너리의 항목 하나가 됩니다. 모든 인수는 선택 사항입니다.

- `line_sep`(str, 기본값 `"\n"`): 쌍 사이의 구분자입니다.
- `kv_sep`(str, 기본값 `":"`): 한 줄 안에서 키와 값 사이의 구분자입니다. 첫 번째로 나타난 것만 분할 지점으로 사용하므로 값에 구분자가 들어 있어도 됩니다.
- `strip`(bool, 기본값 `true`): 각 키와 값에서 앞뒤 공백을 제거합니다.
- `value_parser`(dict, 선택 사항): 각 값에 적용하는 중첩 콘텐츠 파서이며, `xml-inline`과 같은 `{"name": ..., "args": ...}` 형식입니다. 생략하면 값은 원시 문자열로 유지됩니다.

비어 있거나 `kv_sep`가 없는 줄은 조용히 건너뛰므로, 캡처한 영역에 빈 줄이 섞여 있어도 괜찮습니다.

```python
field = {"metadata": {"open": "<meta>", "close": "</meta>", "content": "kv-lines"}}
input = "<meta>name: alice\nage: 30</meta>"
# Returns: {"metadata": {"name": "alice", "age": "30"}}
```

`age`는 `"30"`을 문자열로 유지합니다. `30`으로 파싱하려면 `{"name": "int"}`인 `value_parser`를 추가하세요.

#### python-call-list

`python-call-list` 파서는 `[get_weather(city="Paris", days=2)]`처럼 키워드 인수가 있는 함수 호출의 리스트로 작성된 도구 호출을 처리합니다. LFM2와 Llama 4를 포함한 여러 모델 계열이 이 형식을 사용합니다. `{"name": ..., "arguments": {...}}` 딕셔너리의 리스트를 반환하므로 보통 `transform_each`와 함께 사용합니다. `content_args`는 없습니다.

- 인수 값은 문자열(작은따옴표 또는 큰따옴표), 숫자, 리스트, 키가 문자열인 딕셔너리, `True`/`False`/`None` 또는 이를 JSON으로 표기한 `true`/`false`/`null`입니다.
- 함수와 인수의 이름은 ASCII이며 `get-weather`처럼 `-`와 `.`이 들어갈 수 있습니다. `from` 같은 Python 키워드도 유효한 이름입니다.
- 형식은 엄격합니다. `add_numbers(2, 3.5)` 같은 위치 인수를 포함해 그 밖의 모든 것에서는 `ValueError`가 발생합니다.

모델 출력은 절대 코드로 평가되지 않습니다. 정확한 문법은 [python-call-list 형식](#framework-developers-the-python-call-list-format)에 있습니다.

```python
field = {
    "tool_calls": {
        "open": "<|tool_call_start|>",
        "close": "<|tool_call_end|>",
        "content": "python-call-list",
        "transform_each": True,
        "transform": {"type": "function", "function": {"name": "{name}", "arguments": "{arguments}"}},
    }
}
input = '<|tool_call_start|>[get_weather(city="Paris", days=2)]<|tool_call_end|>'
# Returns: {"tool_calls": [{"type": "function", "function": {"name": "get_weather", "arguments": {"city": "Paris", "days": 2}}}]}
```

### 도구 호출 인수의 타입 지정하기

때로는 응답 파서가 모델 출력을 잘못된 타입으로 파싱할 수 있습니다. 예를 들어 float `1.5`를 "1.50"으로 파싱할 수 있습니다. 도구가 한 타입의 인수를 기대하는데 다른 타입으로 받으면 도구 호출에 문제가 생길 수 있습니다. 이를 피하려면 요청의 `tools`를 [`parse_response`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.parse_response)나 `ResponseParser`에 전달해 각 도구의 JSON 스키마 `parameters`에 따라 캐스팅할 수 있습니다. 도구는 [`apply_chat_template`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.PreTrainedTokenizerBase.apply_chat_template)과 같은 형식, 즉 JSON 스키마나 스키마로 자동 변환되는 타입 힌트와 docstring이 있는 Python 함수로 받습니다.

```python
tools = [{
    "type": "function",
    "function": {
        "name": "set_alarm",
        "parameters": {
            "type": "object",
            "properties": {
                "hour": {"type": "integer"},
                "enabled": {"type": "boolean"},
                "label": {"type": "string"},
            },
        },
    },
}]
message = parse_response(model_out, template, prefix="", tools=tools)
# message["tool_calls"][0]["function"]["arguments"] ==
# {"hour": 7, "enabled": True, "label": "wake up"}
```

`xml-inline` 파서가 `value_parser_by`를 사용하는 필드는 모델의 출력이 각 값을 읽는 방법을 이미 알려 주었으므로 캐스팅하지 않습니다.


### 변환

대부분의 필드에는 `transform` 키가 필요하지 않습니다. 파싱된 본문의 구조를 최종 출력에 맞게 바꿔야 하거나 구분 기호의 정보를 결과에 병합해야 할 때 사용합니다. 구조가 복잡한 경우가 많은 `tool_calls` 필드에서 가장 흔히 나타납니다.

`transform`은 **템플릿**입니다. 출력 형태를 나타내는 딕셔너리(또는 리스트)이며, `"{name}"` 형태의 모든 문자열은 해당하는 값으로 대체됩니다. `content`(이 영역의 파싱된 본문)와 `open_pattern` / `close_pattern`이 캡처한 이름이 있는 그룹의 값에 접근할 수 있습니다. 매우 흔한 사용 사례는 도구 호출 딕셔너리를 `function` 키가 있는 바깥쪽 딕셔너리로 감싸는 것입니다. 이는 표준 도구 호출 형식의 일부입니다.

```python
"tool_calls": {
    "open": "<tool_call>",
    "close": "</tool_call>",
    "repeats": True,
    "content": "json",
    "transform": {"type": "function", "function": "{content}"},
},
```

따라서 다음 원시 출력은

```txt
<tool_call>{"name": "greet_user", "arguments": {"greeting": "Hi!"}}</tool_call>
```

다음과 같이 됩니다(`repeats: True`가 `tool_calls`를 리스트로 만든다는 점에 주목하세요).

```json
[{"type": "function", "function": {"name": "greet_user", "arguments": {"greeting": "Hi!"}}}]
```

`"{content}"`처럼 문자열 전체가 자리 표시자이면 조회한 값을 타입을 보존한 채 반환합니다. 따라서 위에서 파싱된 JSON 딕셔너리는 `function`의 값으로 바로 들어갑니다. 자리 표시자는 문자열 전체여야 합니다. 텍스트와 자리 표시자를 섞는 것(`"abc {name} def"`)은 허용되지 않습니다. f-string이 아닙니다!

자리 표시자에는 `"{content.args}"`처럼 점으로 구분된 경로도 사용할 수 있습니다. 이는 `content`를 조회한 다음 파싱된 딕셔너리의 `args` 키로 내려갑니다. 키 이름이 표준 형식과 일치하지 않는 도구 호출 본문의 구조를 이 방식으로 바꿉니다. 예를 들어 `{"name": ..., "args": ...}`를 내보내는 모델에서는 `args`의 이름을 `arguments`로 바꿔야 합니다.

```python
"tool_calls": {
    "open": "<tool>",
    "close": "</tool>",
    "repeats": True,
    "content": "json",
    "transform": {"type": "function", "function": {"name": "{content.name}", "arguments": "{content.args}"}},
},
```

확인할 수 없는 경로(여기에서는 본문에 `args`가 없는 도구 호출)를 사용하면 잘못된 형식의 도구 호출을 내보내는 대신 오류가 발생합니다.

`transform`은 활용 범위가 매우 넓으며, 모델 출력의 형식이 표준 API와 크게 다를 때 필요합니다. GPT-OSS가 좋은 예입니다. 함수 이름을 JSON 본문이 아니라 채널 헤더에 포함하므로, `open_pattern`의 이름이 있는 그룹으로 캡처하고 변환 안에서 `content`와 병합해야 합니다. `open_pattern`과 `close_pattern`에 있는 이름이 있는 그룹은 모두 `content`와 함께 변수로 사용할 수 있습니다.

```python
"tool_calls": {
    "open_pattern": r"<\|channel\|>commentary to=functions\.(?P<name>\w+).*?<\|message\|>",
    "close": "<|call|>",
    "repeats": True,
    "content": "json",
    "transform": {"type": "function", "function": {"name": "{name}", "arguments": "{content}"}},
},
```

함수 이름은 JSON 본문이 아니라 채널 헤더에 있으므로 다음 출력은

```txt
<|channel|>commentary to=functions.get_current_weather <|constrain|>json<|message|>{"location": "San Francisco, CA"}<|call|>
```

다음과 같이 됩니다.

```json
[{"type": "function", "function": {"name": "get_current_weather", "arguments": {"location": "San Francisco, CA"}}}]
```

때로는 필드의 파싱된 콘텐츠 *자체가* 레코드의 리스트이고 각 레코드의 구조를 바꿔야 합니다. Cohere 템플릿이 좋은 예입니다. 모든 도구 호출을 단일 JSON 배열 안에 내보내므로, 요소별로 변환을 적용하도록 `transform_each: True`로 설정합니다. 각 배열 요소의 키가 템플릿 범위로 언패킹되므로 `"{tool_name}"`은 현재 요소에서 `tool_name`을 조회합니다.

```python
"tool_calls": {
    "open": "<|START_ACTION|>",
    "close": "<|END_ACTION|>",
    "content": "json",
    "transform_each": True,
    "transform": {"type": "function", "function": {"name": "{tool_name}", "arguments": "{parameters}"}},
},
```

이렇게 하면 다음과 같은 출력을

```json
[
    {"tool_name": "greet_user", "parameters": {"greeting": "Hi!"}},
    {"tool_name": "search", "parameters": {"query": "weather tomorrow"}}
]
```

표준 API에 맞는 다음과 같은 출력으로 변환합니다.

```json
[
    {"type": "function", "function": {"name": "greet_user", "arguments": {"greeting": "Hi!"}}},
    {"type": "function", "function": {"name": "search", "arguments": {"query": "weather tomorrow"}}}
]
```

`transform_each` 플래그는 `content`가 이미 리스트일 때만 필요합니다. 각 일치 항목이 요소 하나를 제공하는(그리고 `repeats: True`가 이를 누적하는) 더 흔한 경우에는 기본적으로 변환이 각 요소에 적용됩니다.

## 프레임워크 개발자: 정규식 이식성

`open_pattern`, `close_pattern`, `start_anchor_pattern`은 정규식 문자열입니다. 대부분의 사용자, 심지어 대부분의 모델 작성자에게도 문제가 되지 않지만, 다른 언어로 응답 파싱을 구현하는 개발자라면 구현 세부 사항을 알고 있어야 합니다. 이 절은 Python 이외의 환경에서 채팅 템플릿을 동작시키기 위해 Jinja 파서 전체를 구현해야 했던 모든 분에게 바칩니다. 아래의 간단한 지침을 따르면 응답 템플릿은 훨씬 덜 힘들 것입니다.

- 채팅 파싱에 쓰는 모든 정규식에 Python의 [`regex`](https://pypi.org/project/regex/) 모듈을 사용합니다. 모든 Python3 문자열은 유니코드이므로 **모든 정규식 매칭은 유니코드를 인식합니다**. 이는 특히 `\w` 같은 흔한 문자에 영향을 줍니다. 엔진에서 관련 유니코드 플래그를 반드시 설정하세요.
- 모든 정규식을 `re.DOTALL`은 활성화하고 `re.MULTILINE`은 비활성화한 상태로 컴파일합니다. 따라서 `.`은 `\n`과 일치하지만 `^`와 `$`는 줄바꿈이 아니라 전체 입력의 시작/끝에만 일치합니다.
- 이름이 있는 그룹에는 `(?P<name>...)` 문법을 사용합니다. 다른 정규식 구현은 이름이 있는 캡처 그룹의 문법이 매우 다르므로, 정규식에서 이 패턴을 찾아 로컬 구현에 맞게 다시 작성해야 할 수 있습니다.
- 언제 데이터를 내보낼 수 있는지 결정하기 위해 부분 정규식 매칭을 사용합니다. 영역의 끝이 여러 토큰으로 이루어질 수 있고 이 영역 종료 구분 기호는 내보내지 않아야 하기 때문에 필요합니다. 그래서 토큰이 경계의 일부가 아니라 영역 안에 있다고 확신할 때까지 토큰을 보류합니다. 즉 영역 종료 정규식이 부분적으로 일치할 때마다 정규식이 일치하거나 실패할 때까지 데이터를 보류합니다. 정규식 엔진이 부분 매칭을 지원하지 않아도 응답 템플릿을 구현할 수 있지만, 이 문제의 다른 해결책을 찾아야 할 수 있습니다. 간단한 방법 하나는 종료 구분 기호를 확실히 볼 때까지 이런 영역을 보류하거나 `dirty`로 내보내는 것입니다.
- 정규식 엔진이 (드물게) `(?!...)` 같은 전후방 탐색을 지원하지 않을 수 있습니다. 응답 템플릿에서 흔히 사용되지는 않지만 나타날 수 있으며 저희는 이를 지원합니다! 이런 경우 오류를 발생시키거나, 전후방 탐색을 직접 추출해 정규식 엔진이 일치 가능성을 찾았을 때 코드에서 적용해야 할 수 있습니다.
- 역참조, 원자 그룹, 소유 수량자, 재귀 같은 다른 고급 기능은 일반적으로 응답 템플릿에서 사용하지 않습니다. 모델 작성자가 사용하지 않도록 설득할 것이므로 아마 무시해도 안전할 것입니다.

## 프레임워크 개발자: python-call-list 형식

`python-call-list` 콘텐츠 파서는 일반적인 Python 문법을 받지 않습니다. 모든 구현이 직접 작성한 같은 파서를 사용하고 같은 입력에 같은 결과를 반환할 수 있도록 아래의 작은 문법만 받습니다. 문법은 의도적으로 엄격합니다. 채팅 템플릿이 렌더링하는 것과 모델이 내보낸다고 문서화된 것을 다루며, 그 밖의 모든 것은 오류입니다.

```
call-list  = ws "[" ws [ call *( sep call ) ] ws "]" ws
call       = name ws "(" ws [ argument *( sep argument ) ] ws ")"
argument   = name ws "=" ws value
sep        = ws "," ws

value      = string / number / list / dict / constant
list       = "[" ws [ value *( sep value ) ] ws "]"
dict       = "{" ws [ pair *( sep pair ) ] ws "}"
pair       = string ws ":" ws value
constant   = "True" / "False" / "None" / "true" / "false" / "null"

name       = name-start *name-char *( ( "-" / "." ) 1*name-char )
name-start = ALPHA / "_"
name-char  = ALPHA / DIGIT / "_"
number     = [ "-" ] int [ "." 1*DIGIT ] [ ( "e" / "E" ) [ "+" / "-" ] 1*DIGIT ]
int        = "0" / ( %x31-39 *DIGIT )
string     = "'" *( char / escape ) "'"  /  DQUOTE *( char / escape ) DQUOTE
char       = any character except backslash, the closing quote, LF and CR
escape     = "\" ( "\" / "'" / DQUOTE / "/" / "b" / "f" / "n" / "r" / "t" / "u" 4HEXDIG )
ws         = *( SP / TAB / LF / CR )
```

- **결과.** 소스 순서대로 나열된 `{"name": ..., "arguments": {...}}`의 리스트입니다. `[]`는 빈 리스트가 됩니다.
- **이름.** ASCII 문자, 숫자, `_`로 이루어지며 문자나 `_`로 시작합니다. 그 사이에는 `-`와 `.`을 사용할 수 있으므로 `get-weather`와 `github.search`는 이름이지만 `get-`와 `a..b`는 이름이 아닙니다. 예약어는 없습니다. `from`, `class`, `None`, `true`는 유효한 함수 이름이자 인수 이름입니다. 이름과 딕셔너리 키는 일반 데이터이므로 `__proto__`나 `constructor`는 일반 키로 처리되어야 합니다.
- **상수.** 인수는 항상 이름과 그 뒤의 `=`로 시작합니다. 상수는 값 위치에만 있으며, 여기에서 따옴표가 없는 단어는 정확히 여섯 상수 중 하나여야 합니다. `True`/`true`, `False`/`false`, `None`/`null`은 같은 세 값에 대응합니다.
- **숫자.** JSON의 숫자 문법입니다. 소수부와 지수가 없는 숫자는 정수이고 나머지는 모두 float입니다. -(2^53 - 1)부터 2^53 - 1까지의 범위를 벗어난 정수는 어떤 구현도 반올림된 값을 반환하지 않도록 모든 언어에서 오류입니다. 무한대로 오버플로되는 float(`1e999`)는 오류이고, 언더플로되는 float(`1e-999`)는 `0.0`입니다.
- **문자열.** 두 따옴표 방식은 똑같이 동작합니다. 이스케이프는 JSON의 이스케이프에 `\'`를 더한 것입니다. `\uXXXX` 서로게이트 쌍은 문자 하나가 되며, 짝이 없는 서로게이트는 이스케이프되었든 원시 상태이든 오류입니다. `\d`, `\x41`, 뒤에 16진수 네 자리가 오지 않는 `\u`를 포함해 다른 모든 백슬래시 시퀀스는 오류입니다. 문자열에는 원시 줄바꿈이 들어갈 수 없지만 탭 같은 다른 원시 문자는 허용됩니다.
- **공백.** 공백 문자, 탭, LF, CR만 허용됩니다. 문자열 밖에 있는 다른 모든 공백 문자는 오류입니다.
- **쉼표.** 항목 사이에만 허용됩니다. 끝에 붙은 쉼표는 오류입니다.
- **중복.** 반복된 인수 이름이나 반복된 딕셔너리 키는 오류입니다.
- **중첩.** 리스트와 딕셔너리는 호출 리스트 자체를 제외하고 최대 100단계까지 중첩됩니다. 101번째 단계는 비어 있더라도 일반적인 오류입니다.
- **오류.** 문법을 벗어난 모든 것은 영역 전체의 오류입니다. 부분 결과는 없습니다.

숫자 타입이 하나뿐인 언어는 `1.0`과 `1`을 구분할 수 없으므로 테스트할 때 숫자를 값으로 비교하세요.

`[add_numbers(2, 3.5)]` 같은 위치 인수는 아직 지원되지 않으며 오류가 발생합니다. 일부 모델은 실제로 위치 인수를 내보냅니다. 이를 지원하려면 호출된 도구의 매개변수로 값의 이름을 정해야 하므로 `tools`가 필요합니다.

[`tests/fixtures/chat_parsing/python_call_list.json`](https://github.com/huggingface/transformers/blob/main/tests/fixtures/chat_parsing/python_call_list.json)의 테스트 케이스는 여러 구현이 공유합니다. 허용되는 각 입력은 주어진 출력과 정확히 같게 파싱되어야 하고, 거부되는 각 입력에서는 오류가 발생해야 합니다.
