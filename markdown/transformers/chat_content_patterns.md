<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/chat_content_patterns | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 채팅 메시지 패턴

채팅 모델은 대화를 딕셔너리의 리스트로 기대합니다. 각 딕셔너리는 `role`과 `content` 키를 사용합니다. `content` 키에는 모델에 전달하는 사용자 메시지가 들어갑니다. 대규모 언어 모델은 텍스트와 도구를 받고, 멀티모달 모델은 텍스트를 이미지, 비디오, 오디오와 결합합니다.

Transformers는 각 모달리티 유형을 명시적으로 지정하는 통합 형식을 사용하므로, 하나의 메시지에서 입력을 쉽게 섞고 조합할 수 있습니다.

이 가이드에서는 각 모달리티, 도구, 배치 추론, 다중 턴 대화의 메시지 형식 패턴을 다룹니다.

## 텍스트

텍스트는 가장 기본적인 콘텐츠 유형이며 다른 모든 패턴의 토대입니다. 메시지를 `"content"`에 문자열로 전달합니다.

```py
message = [
    {
        "role": "user",
        "content": "Explain the French Bread Law."
    }
]
```

나중에 이미지, 비디오, 오디오를 추가할 때 코드의 일관성을 유지하려면 명시적인 `"type": "text"` 형식을 사용할 수도 있습니다.

```py
message = [
    {
        "role": "user",
        "content": [{"type": "text", "text": "Explain the French Bread Law."}]
    }
]
```

## 도구

[도구](chat_extras.md)는 실시간 날씨 데이터 가져오기처럼, 채팅 모델이 스스로 생성하는 대신 호출할 수 있는 함수입니다.

`assistant` 역할은 도구 요청을 처리합니다. `"tool_calls"` 키에 `"type": "function"`을 설정하고 `"function"` 키에 도구를 제공합니다. assistant의 도구 요청을 메시지에 추가합니다.

```py
weather = {"name": "get_current_temperature", "arguments": {"location": "Paris, France", "unit": "celsius"}}
message.append(
    {
        "role": "assistant", 
        "tool_calls": [{"type": "function", "function": weather}]
    }
)
```

`tool` 역할은 결과를 처리합니다. 결과를 `"content"`에 추가합니다. 이 값은 항상 문자열이어야 합니다.

```py
message.append({"role": "tool", "content": "22"})
```

## 멀티모달

멀티모달 모델은 이 형식을 확장해 이미지, 비디오, 오디오를 처리합니다. 각 입력은 `"type"`을 지정하고 `"url"` 또는 `"path"`로 미디어를 제공합니다.

### 이미지

`"type": "image"`로 설정하고 링크에는 `"url"`을, 로컬 파일에는 `"path"`를 사용합니다.

```py
message = [
    {
        "role": "user",
        "content": [
            {"type": "image", "url": "https://assets.bonappetit.com/photos/57ad4ebc53e63daf11a4ddc7/master/w_1280,c_limit/kouign-amann.jpg"},
            {"type": "text", "text": "What pastry is shown in the image?"}
        ]
    }
]
```

### 비디오

`"type": "video"`로 설정하고 링크에는 `"url"`을, 로컬 파일에는 `"path"`를 사용합니다.

```py
message = [
    {
        "role": "user",
        "content": [
            {"type": "video", "url": "https://static01.nyt.com/images/2019/10/01/dining/01Sourdough-GIF-1/01Sourdough-GIF-1-superJumbo.gif"},
            {"type": "text", "text": "What is shown in this video?"}
        ]
    }
]
```

### 오디오

`"type": "audio"`로 설정하고 링크에는 `"url"`을, 로컬 파일에는 `"path"`를 사용합니다.

```py
message = [
    {
        "role": "user",
        "content": [
            {"type": "audio", "url": "https://huggingface.co/datasets/Narsil/asr_dummy/resolve/main/mlk.flac"},
            {"type": "text", "text": "Transcribe the speech."}
        ]
    }
]
```

### 여러 유형 혼합

`content` 리스트는 어떤 유형의 조합도 받습니다. 모델이 모든 입력을 함께 처리하므로 비교나 교차 모달 추론이 가능합니다.

```py
message = [
    {
        "role": "user",
        "content": [
            {"type": "image", "url": "https://assets.bonappetit.com/photos/57ad4ebc53e63daf11a4ddc7/master/w_1280,c_limit/kouign-amann.jpg"},
            {"type": "video", "url": "https://static01.nyt.com/images/2019/10/01/dining/01Sourdough-GIF-1/01Sourdough-GIF-1-superJumbo.gif"},
            {"type": "text", "text": "What does the image and video share in common?"},
        ],
    },
    {
        "role": "user",
        "content": [
            {"type": "image", "url": "https://assets.bonappetit.com/photos/57ad4ebc53e63daf11a4ddc7/master/w_1280,c_limit/kouign-amann.jpg"},
            {"type": "image", "url": "https://assets.bonappetit.com/photos/57e191f49f19b4610e6b7693/master/w_1600%2Cc_limit/undefined"},
            {"type": "text", "text": "What type of pastries are these?"},
        ],
    }
]
```

## 배치

배치 추론은 하나의 순전파에서 여러 대화를 처리해 처리량과 효율성을 높입니다. 각 대화를 자체 리스트로 감싼 다음 리스트의 리스트로 함께 전달합니다.

```py
messages = [
    [
        {"role": "user",
        "content": [
                {"type": "image", "url": "https://assets.bonappetit.com/photos/57ad4ebc53e63daf11a4ddc7/master/w_1280,c_limit/kouign-amann.jpg"},
                {"type": "text", "text": "What type of pastry is this?"}
            ]
        },
    ],
    [
        {"role": "user",
        "content": [
                {"type": "image", "url": "https://assets.bonappetit.com/photos/57e191f49f19b4610e6b7693/master/w_1600%2Cc_limit/undefined"},
                {"type": "text", "text": "What type of pastry is this?"}
            ]
        },
    ],
]
```

## 다중 턴

대화는 `"user"`와 `"assistant"` 역할이 번갈아 나오는 여러 차례의 주고받음으로 이루어집니다. 각 턴은 리스트에 새 메시지를 추가해 모델이 전체 대화 기록에 접근할 수 있게 합니다. 이 맥락은 모델이 더 적절한 응답을 생성하는 데 도움이 됩니다.

```py
message = [
    {
        "role": "user",
        "content": [
            {"type": "image", "url": "https://assets.bonappetit.com/photos/57ad4ebc53e63daf11a4ddc7/master/w_1280,c_limit/kouign-amann.jpg"},
            {"type": "text", "text": "What pastry is shown in the image?"}
        ]
    },
    {
        "role": "assistant",
        "content": [{"type": "text", "text": "This is kouign amann, a laminated dough pastry (i.e., dough folded with layers of butter) that also incorporates sugar between layers so that during baking the sugar caramelizes."}]
    },
    {
        "role": "user",
        "content": [
            {"type": "image", "url": "https://static01.nyt.com/images/2023/07/21/multimedia/21baguettesrex-hbkc/21baguettesrex-hbkc-videoSixteenByNineJumbo1600.jpg"},
            {"type": "text", "text": "Compare it to this image now."}
        ]
    }
]
```
