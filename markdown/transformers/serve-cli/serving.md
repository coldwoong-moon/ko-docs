<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/serve-cli/serving | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Serve CLI

`transformers serve` CLI는 로컬 서버나 자체 호스팅 서버를 위한 가벼운 선택지입니다. vLLM 같은 전용 추론 엔진의 추가 런타임과 운영 오버헤드가 없습니다. 평가, 실험, 중간 정도 부하의 배포에 사용하세요. [연속 배치](../continuous_batching.md) 같은 기능은 처리량을 늘리고 지연 시간을 줄입니다.

!!! tip

    대규모 프로덕션 배포에는 Transformer 모델을 백엔드로 하는 vLLM이나 SGLang을 사용하세요. 자세한 내용은 [추론 백엔드](../community_integrations/transformers_as_backend.md) 가이드에서 알아보세요.


`transformers serve` 명령은 [OpenAI SDK](https://platform.openai.com/docs/overview)와 호환되는 로컬 서버를 시작합니다. 이 서버는 많은 서드파티 애플리케이션과 함께 동작하며 아래 REST API를 지원합니다.

- `/v1/chat/completions`는 텍스트, 이미지, 오디오, 비디오 요청을 처리합니다
- `/v1/completions`는 자유 형식 프롬프트를 사용하는 레거시 텍스트 완성을 처리합니다
- `/v1/responses`는 [Responses API](https://platform.openai.com/docs/api-reference/responses)를 지원합니다
- `/v1/audio/transcriptions`는 오디오 전사를 처리합니다
- `/v1/systemone`은 유형이 지정된 질문(선택, 점수, 예/아니요)에 허용된 모든 답의 확률과 함께 답합니다
- `/v1/models`는 서드파티 통합에서 사용할 수 있는 모델을 나열합니다
- `/load_model`은 SSE로 모델 불러오기 진행 상황을 스트리밍합니다

서빙 의존성을 설치합니다.

```bash
pip install transformers[serving]
```

`transformers serve`를 실행해 서버를 시작합니다. 기본 서버 주소는 http://localhost:8000 입니다.

```shell
transformers serve
```

## v1/chat/completions

`v1/chat/completions` API는 [Chat Completions API](https://platform.openai.com/docs/api-reference/chat)를 기반으로 합니다. LLM, VLM, 멀티모달 모델에 대한 텍스트, 이미지, 오디오, 비디오 요청을 지원합니다. `curl`, `InferenceClient`, [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트와 함께 사용하세요.

`v1/chat/completions`, `v1/completions`, `v1/responses`에서 스트리밍되는 텍스트는 하나 이상의 토큰으로 이루어진 청크로 도착합니다. 클라이언트가 모델의 생성 속도보다 느리게 읽으면 대기 중인 텍스트가 청크 하나로 전송됩니다. 답변의 청크 수는 부하에 따라 달라지므로, 청크를 세지 말고 청크의 텍스트를 이어 붙이세요.

`v1/chat/completions`나 `v1/completions`의 스트리밍 답변은 OpenAI의 API와 마찬가지로 요청에서 `stream_options={"include_usage": true}`로 요구할 때만 토큰 사용량을 보고합니다. 이때 사용량은 `choices` 리스트가 비어 있는 별도의 마지막 청크로 도착합니다.

### 텍스트 기반 완성


=== "huggingface_hub"

    ```python
    from huggingface_hub import InferenceClient

    messages = [{"role": "user", "content": "What is the Transformers library known for?"}]
    client = InferenceClient("http://localhost:8000")

    result = client.chat_completion(messages, model="Qwen/Qwen2.5-0.5B-Instruct", max_tokens=256)
    print(result.choices[0].message.content)
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```shell
    The Transformers library is primarily known for its ability to create and manipulate large-scale language models [...]
    ```

=== "huggingface_hub (stream)"

    ```python
    from huggingface_hub import InferenceClient

    messages = [{"role": "user", "content": "What is the Transformers library known for?"}]
    client = InferenceClient("http://localhost:8000")

    stream = client.chat_completion(messages, model="Qwen/Qwen2.5-0.5B-Instruct", max_tokens=256, stream=True)
    for chunk in stream:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```shell
    The Transformers library is primarily known for its ability to create and manipulate large-scale language models [...]
    ```

=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    completion = client.chat.completions.create(
        model="Qwen/Qwen2.5-0.5B-Instruct",
        messages=[
            {
                "role": "user",
                "content": "What is the Transformers library known for?"
            }
        ],
    )
    print(completion.choices[0].message.content)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```shell
    The Transformers library is primarily known for its ability to create and manipulate large-scale language models [...]
    ```

=== "openai (stream)"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    completion = client.chat.completions.create(
        model="Qwen/Qwen2.5-0.5B-Instruct",
        messages=[
            {
                "role": "user",
                "content": "What is the Transformers library known for?"
            }
        ],
        stream=True,
    )

    for chunk in completion:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```shell
    The Transformers library is primarily known for its ability to create and manipulate large-scale language models [...]
    ```

=== "curl"

    ```shell
    curl -X POST http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-0.5B-Instruct",
        "messages": [{"role": "user", "content": "What is the Transformers library known for?"}],
        "temperature": 0.9,
        "max_tokens": 256
      }'
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "ade3578d-e2c3-47ed-b651-c014991a92f6",
      "choices": [
        {
          "finish_reason": "length",
          "index": 0,
          "message": {
            "content": "The Transformers library is primarily known for its ability to create and manipulate large-scale language models [...]",
            "role": "assistant"
          }
        }
      ],
      "created": 1776184004,
      "model": "Qwen/Qwen2.5-0.5B-Instruct@main",
      "object": "chat.completion",
      "usage": {
        "completion_tokens": 256,
        "prompt_tokens": 37,
        "total_tokens": 293
      }
    }
    ```

=== "curl (stream)"

    ```shell
    curl -X POST http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-0.5B-Instruct",
        "messages": [{"role": "user", "content": "What is the Transformers library known for?"}],
        "temperature": 0.9,
        "max_tokens": 256,
        "stream": true
      }'
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"id":"596d3941-754d-43b4-8773-9bf9940049f5","choices":[{"delta":{"role":"assistant"},"index":0}],"created":1776183469,"model":"Qwen/Qwen2.5-0.5B-Instruct@main","object":"chat.completion.chunk","system_fingerprint":""}

    data: {"id":"596d3941-754d-43b4-8773-9bf9940049f5","choices":[{"delta":{"content":"The"},"index":0}],"created":1776183469,"model":"Qwen/Qwen2.5-0.5B-Instruct@main","object":"chat.completion.chunk","system_fingerprint":""}

    (...)
    ```


### 이미지 기반 완성


=== "huggingface_hub"

    ```python
    from huggingface_hub import InferenceClient

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What's in this image?"},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg",
                    }
                },
            ],
        }
    ]
    client = InferenceClient("http://localhost:8000")

    result = client.chat_completion(messages, model="Qwen/Qwen2.5-VL-7B-Instruct", max_tokens=256)
    print(result.choices[0].message.content)
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```xmp
    The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon, given the barren, rocky landscape and the dark sky in the background. The astronaut is holding a large egg that has cracked open, revealing a small creature inside. The scene is imaginative and playful, combining elements of space exploration with a whimsical twist involving the egg and the creature.
    ```

=== "huggingface_hub (stream)"

    ```python
    from huggingface_hub import InferenceClient

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "What's in this image?"},
                {
                    "type": "image_url",
                    "image_url": {
                        "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg",
                    }
                },
            ],
        }
    ]
    client = InferenceClient("http://localhost:8000")

    stream = client.chat_completion(messages, model="Qwen/Qwen2.5-VL-7B-Instruct", max_tokens=256, stream=True)
    for chunk in stream:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```xmp
    The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon, given the barren, rocky landscape and the dark sky in the background. The astronaut is holding a large egg that has cracked open, revealing a small creature inside. The scene is imaginative and playful, combining elements of space exploration with a whimsical twist involving the egg and the creature.
    ```

=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    completion = client.chat.completions.create(
        model="Qwen/Qwen2.5-VL-7B-Instruct",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "What's in this image?"},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg",
                        }
                    },
                ],
            }
        ],
    )
    print(completion.choices[0].message.content)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```xmp
    The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon, given the barren, rocky landscape and the dark sky in the background. The astronaut is holding a large egg that has cracked open, revealing a small creature inside. The scene is imaginative and playful, combining elements of space exploration with a whimsical twist involving the egg and the creature.
    ```

=== "openai (stream)"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    completion = client.chat.completions.create(
        model="Qwen/Qwen2.5-VL-7B-Instruct",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "What's in this image?"},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg",
                        }
                    },
                ],
            }
        ],
        stream=True,
    )

    for chunk in completion:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```xmp
    The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon, given the barren, rocky landscape and the dark sky in the background. The astronaut is holding a large egg that has cracked open, revealing a small creature inside. The scene is imaginative and playful, combining elements of space exploration with a whimsical twist involving the egg and the creature.
    ```

=== "curl"

    ```shell
    curl http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-VL-7B-Instruct",
        "messages": [
          {
            "role": "user",
            "content": [
              {
                "type": "text",
                "text": "What's in this image?"
              },
              {
                "type": "image_url",
                "image_url": {
                  "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg"
                }
              }
            ]
          }
        ],
        "max_tokens": 256
      }'
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "choices": [
        {
          "finish_reason": "stop",
          "index": 0,
          "message": {
            "content": "The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon [...]",
            "role": "assistant"
          }
        }
      ],
      "created": 1753366665,
      "model": "Qwen/Qwen2.5-VL-7B-Instruct@main",
      "object": "chat.completion",
      "usage": {
        "completion_tokens": 50,
        "prompt_tokens": 120,
        "total_tokens": 170
      }
    }
    ```

=== "curl (stream)"

    ```shell
    curl http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-VL-7B-Instruct",
        "stream": true,
        "messages": [
          {
            "role": "user",
            "content": [
              {
                "type": "text",
                "text": "What's in this image?"
              },
              {
                "type": "image_url",
                "image_url": {
                  "url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg"
                }
              }
            ]
          }
        ],
        "max_tokens": 256
      }'
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"id":"f47ac10b-58cc-4372-a567-0e02b2c3d479","choices":[{"delta":{"role":"assistant"},"index":0}],"created":1753366665,"model":"Qwen/Qwen2.5-VL-7B-Instruct@main","object":"chat.completion.chunk","system_fingerprint":""}

    data: {"id":"f47ac10b-58cc-4372-a567-0e02b2c3d479","choices":[{"delta":{"content":"The "},"index":0}],"created":1753366701,"model":"Qwen/Qwen2.5-VL-7B-Instruct@main","object":"chat.completion.chunk","system_fingerprint":""}

    (...)
    ```


### 오디오 기반 완성

[Gemma 4](https://huggingface.co/google/gemma-4-E2B-it)와 [Qwen2.5-Omni](https://huggingface.co/Qwen/Qwen2.5-Omni-3B) 같은 멀티모달 모델은 OpenAI `input_audio` 콘텐츠 유형으로 오디오 입력을 받습니다. 오디오를 Base64로 인코딩하고 형식(`mp3` 또는 `wav`)을 지정하세요.


=== "huggingface_hub"

    ```python
    import base64
    from huggingface_hub.utils import httpx
    from huggingface_hub import InferenceClient

    audio_url = "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"
    audio_b64 = base64.b64encode(httpx.get(audio_url, follow_redirects=True).content).decode()

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Transcribe this audio."},
                {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "mp3"}},
            ],
        }
    ]
    client = InferenceClient("http://localhost:8000")

    result = client.chat_completion(messages, model="google/gemma-4-E2B-it", max_tokens=256)
    print(result.choices[0].message.content)
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```
    This week, I traveled to Chicago to deliver my final farewell address to the nation, following in the tradition of presidents before me. It was an opportunity to say thank you. Whether we've seen eye to eye or rarely agreed at all, my conversations with you, the American people, in living rooms and schools, at farms and on factory floors, at diners, and on distant military outposts, all these conversations are what have kept me honest.
    ```

=== "huggingface_hub (stream)"

    ```python
    import base64
    from huggingface_hub.utils import httpx
    from huggingface_hub import InferenceClient

    audio_url = "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"
    audio_b64 = base64.b64encode(httpx.get(audio_url, follow_redirects=True).content).decode()

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Transcribe this audio."},
                {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "mp3"}},
            ],
        }
    ]
    client = InferenceClient("http://localhost:8000")

    stream = client.chat_completion(messages, model="google/gemma-4-E2B-it", max_tokens=256, stream=True)
    for chunk in stream:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```
    This week, I traveled to Chicago to deliver my final farewell address to the nation, following in the tradition of presidents before me. It was an opportunity to say thank you. Whether we've seen eye to eye or rarely agreed at all, my conversations with you, the American people, in living rooms and schools, at farms and on factory floors, at diners, and on distant military outposts, all these conversations are what have kept me honest.
    ```

=== "openai"

    ```python
    import base64
    from huggingface_hub.utils import httpx
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    audio_url = "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"
    audio_b64 = base64.b64encode(httpx.get(audio_url, follow_redirects=True).content).decode()

    completion = client.chat.completions.create(
        model="google/gemma-4-E2B-it",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Transcribe this audio."},
                    {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "mp3"}},
                ],
            }
        ],
    )
    print(completion.choices[0].message.content)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    This week, I traveled to Chicago to deliver my final farewell address to the nation, following in the tradition of presidents before me. It was an opportunity to say thank you. Whether we've seen eye to eye or rarely agreed at all, my conversations with you, the American people, in living rooms and schools, at farms and on factory floors, at diners, and on distant military outposts, all these conversations are what have kept me honest.
    ```

=== "openai (stream)"

    ```python
    import base64
    from huggingface_hub.utils import httpx
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    audio_url = "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"
    audio_b64 = base64.b64encode(httpx.get(audio_url, follow_redirects=True).content).decode()

    completion = client.chat.completions.create(
        model="google/gemma-4-E2B-it",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Transcribe this audio."},
                    {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "mp3"}},
                ],
            }
        ],
        stream=True,
    )

    for chunk in completion:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    This week, I traveled to Chicago to deliver my final farewell address to the nation, following in the tradition of presidents before me. It was an opportunity to say thank you. Whether we've seen eye to eye or rarely agreed at all, my conversations with you, the American people, in living rooms and schools, at farms and on factory floors, at diners, and on distant military outposts, all these conversations are what have kept me honest.
    ```

=== "curl"

    ```shell
    # First, base64-encode the audio file and build the JSON payload
    AUDIO_B64=$(curl -sL https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3 | base64 -w 0)

    cat <<EOF > /tmp/audio_request.json
    {
      "model": "google/gemma-4-E2B-it",
      "messages": [
        {
          "role": "user",
          "content": [
            {"type": "text", "text": "Transcribe this audio."},
            {"type": "input_audio", "input_audio": {"data": "$AUDIO_B64", "format": "mp3"}}
          ]
        }
      ]
    }
    EOF

    curl http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d @/tmp/audio_request.json
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "choices": [
        {
          "finish_reason": "stop",
          "index": 0,
          "message": {
            "content": "This week, I traveled to Chicago to deliver my final farewell address to the nation [...]",
            "role": "assistant"
          }
        }
      ],
      "created": 1753366665,
      "model": "google/gemma-4-E2B-it@main",
      "object": "chat.completion",
      "usage": {
        "completion_tokens": 85,
        "prompt_tokens": 200,
        "total_tokens": 285
      }
    }
    ```

=== "curl (stream)"

    ```shell
    # First, base64-encode the audio file and build the JSON payload
    AUDIO_B64=$(curl -sL https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3 | base64 -w 0)

    cat <<EOF > /tmp/audio_request.json
    {
      "model": "google/gemma-4-E2B-it",
      "stream": true,
      "messages": [
        {
          "role": "user",
          "content": [
            {"type": "text", "text": "Transcribe this audio."},
            {"type": "input_audio", "input_audio": {"data": "$AUDIO_B64", "format": "mp3"}}
          ]
        }
      ]
    }
    EOF

    curl http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d @/tmp/audio_request.json
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"id":"cb997e1d-98b9-414a-be89-1880288610ef","choices":[{"delta":{"role":"assistant"},"index":0}],"created":1776254856,"model":"google/gemma-4-E2B-it@main","object":"chat.completion.chunk","system_fingerprint":""}

    data: {"id":"cb997e1d-98b9-414a-be89-1880288610ef","choices":[{"delta":{"content":"This"},"index":0}],"created":1776254856,"model":"google/gemma-4-E2B-it@main","object":"chat.completion.chunk","system_fingerprint":""}

    (...)
    ```


!!! warning

    `audio_url` 콘텐츠 유형은 OpenAI 표준에 속하지 않는 확장이며 향후 버전에서 바뀔 수 있습니다.


Base64 인코딩을 건너뛰려면 `audio_url` 콘텐츠 유형을 사용해 URL로 오디오를 전달할 수도 있습니다.

```python
completion = client.chat.completions.create(
    model="google/gemma-4-E2B-it",
    messages=[
        {
            "role": "user",
            "content": [
                {"type": "text", "text": "Transcribe this audio."},
                {"type": "audio_url", "audio_url": {"url": "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"}},
            ],
        }
    ],
)
```

### 비디오 기반 완성

!!! warning

    `video_url` 콘텐츠 유형은 OpenAI 표준에 속하지 않는 확장이며 향후 버전에서 바뀔 수 있습니다.


비디오 입력에는 `video_url` 콘텐츠 유형을 사용합니다. 모델이 오디오를 지원하면(예: Gemma 4, Qwen2.5-Omni) 서버가 비디오에서 오디오 트랙을 추출해 시각 프레임과 함께 처리합니다.

!!! tip

    비디오 처리에는 [torchcodec](https://github.com/pytorch/torchcodec)이 필요합니다. `pip install torchcodec`으로 설치하세요.


=== "huggingface_hub"

    ```python
    from huggingface_hub import InferenceClient

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
                {"type": "text", "text": "What is happening in the video and what is the song about?"},
            ],
        }
    ]
    client = InferenceClient("http://localhost:8000")

    result = client.chat_completion(messages, model="google/gemma-4-E2B-it", max_tokens=256)
    print(result.choices[0].message.content)
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```
    The video captures a live music performance at a music festival or a large concert. There are several musicians on stage, including a central figure playing an acoustic guitar and singing. The foreground is filled with the backs of the audience, indicating a large crowd watching the show. The stage is dramatically lit with bright spotlights and blue and white stage lighting, with haze and smoke creating an immersive atmosphere.

    The lyrics of the song are: "I don't care 'bout street, from that fresh street, 'cause there's no problem, another one I want to be, in the storm..."
    ```

=== "huggingface_hub (stream)"

    ```python
    from huggingface_hub import InferenceClient

    messages = [
        {
            "role": "user",
            "content": [
                {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
                {"type": "text", "text": "What is happening in the video and what is the song about?"},
            ],
        }
    ]
    client = InferenceClient("http://localhost:8000")

    stream = client.chat_completion(messages, model="google/gemma-4-E2B-it", max_tokens=256, stream=True)
    for chunk in stream:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    `InferenceClient`는 출력된 문자열을 반환합니다.

    ```
    The video captures a live music performance at a music festival or a large concert. There are several musicians on stage, including a central figure playing an acoustic guitar and singing. The foreground is filled with the backs of the audience, indicating a large crowd watching the show. The stage is dramatically lit with bright spotlights and blue and white stage lighting, with haze and smoke creating an immersive atmosphere.

    The lyrics of the song are: "I don't care 'bout street, from that fresh street, 'cause there's no problem, another one I want to be, in the storm..."
    ```

=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    completion = client.chat.completions.create(
        model="google/gemma-4-E2B-it",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
                    {"type": "text", "text": "What is happening in the video and what is the song about?"},
                ],
            }
        ],
        max_tokens=256,
    )
    print(completion.choices[0].message.content)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    The video captures a live music performance at a music festival or a large concert. There are several musicians on stage, including a central figure playing an acoustic guitar and singing. The foreground is filled with the backs of the audience, indicating a large crowd watching the show. The stage is dramatically lit with bright spotlights and blue and white stage lighting, with haze and smoke creating an immersive atmosphere.

    The lyrics of the song are: "I don't care 'bout street, from that fresh street, 'cause there's no problem, another one I want to be, in the storm..."
    ```

=== "openai (stream)"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    completion = client.chat.completions.create(
        model="google/gemma-4-E2B-it",
        messages=[
            {
                "role": "user",
                "content": [
                    {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
                    {"type": "text", "text": "What is happening in the video and what is the song about?"},
                ],
            }
        ],
        max_tokens=256,
        stream=True,
    )

    for chunk in completion:
        token = chunk.choices[0].delta.content
        if token:
            print(token, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    The video captures a live music performance at a music festival or a large concert. There are several musicians on stage, including a central figure playing an acoustic guitar and singing. The foreground is filled with the backs of the audience, indicating a large crowd watching the show. The stage is dramatically lit with bright spotlights and blue and white stage lighting, with haze and smoke creating an immersive atmosphere.

    The lyrics of the song are: "I don't care 'bout street, from that fresh street, 'cause there's no problem, another one I want to be, in the storm..."
    ```

=== "curl"

    ```shell
    curl http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "google/gemma-4-E2B-it",
        "messages": [
          {
            "role": "user",
            "content": [
              {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
              {"type": "text", "text": "What is happening in the video and what is the song about?"}
            ]
          }
        ],
        "max_tokens": 256
      }'
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "choices": [
        {
          "finish_reason": "length",
          "index": 0,
          "message": {
            "content": "The video captures a live music performance at a music festival or a large concert [...]",
            "role": "assistant"
          }
        }
      ],
      "created": 1753366665,
      "model": "google/gemma-4-E2B-it@main",
      "object": "chat.completion",
      "usage": {
        "completion_tokens": 256,
        "prompt_tokens": 350,
        "total_tokens": 606
      }
    }
    ```

=== "curl (stream)"

    ```shell
    curl http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "google/gemma-4-E2B-it",
        "stream": true,
        "messages": [
          {
            "role": "user",
            "content": [
              {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
              {"type": "text", "text": "What is happening in the video and what is the song about?"}
            ]
          }
        ],
        "max_tokens": 256
      }'
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"id":"cb997e1d-98b9-414a-be89-1880288610ef","choices":[{"delta":{"role":"assistant"},"index":0}],"created":1776254856,"model":"google/gemma-4-E2B-it@main","object":"chat.completion.chunk","system_fingerprint":""}

    data: {"id":"cb997e1d-98b9-414a-be89-1880288610ef","choices":[{"delta":{"content":"Based"},"index":0}],"created":1776254856,"model":"google/gemma-4-E2B-it@main","object":"chat.completion.chunk","system_fingerprint":""}

    (...)
    ```


### 다중 턴 대화
다중 턴 대화를 하려면 `user` 역할과 `assistant` 역할이 번갈아 나오는 전체 대화 기록을 `messages` 리스트에 포함하세요. OpenAI와 호환되는 모든 서버와 마찬가지로 이 API는 상태를 저장하지 않으므로, 모든 요청에 완전한 대화 기록이 들어 있어야 합니다.

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

completion = client.chat.completions.create(
    model="Qwen/Qwen2.5-0.5B-Instruct",
    messages=[
        {"role": "user", "content": "What is the capital of France?"},
        {"role": "assistant", "content": "The capital of France is Paris."},
        {"role": "user", "content": "How many people live there?"},
    ],
)
print(completion.choices[0].message.content)
```

후속 질문 "How many people live there?"는 이전 컨텍스트에 의존하므로 모델은 파리에 관해 답합니다.

```
As of 2021, the population of Paris is approximately 2.2 million people.
```

## v1/completions

`v1/completions` API는 [레거시 Completions API](https://platform.openai.com/docs/api-reference/completions)를 기반으로 합니다. `/v1/chat/completions`와 달리 채팅 메시지 대신 자유 형식 텍스트 `prompt`를 받고 생성된 텍스트를 `choices[].text`에 반환합니다. 베이스(인스트럭트가 아닌) 모델과 채팅 템플릿이 필요 없는 텍스트 완성 작업에 유용합니다. 중간 채우기 텍스트 삽입을 위한 `suffix`도 지원합니다.


=== "curl"

    ```shell
    curl -X POST http://localhost:8000/v1/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-0.5B",
        "prompt": "The capital of France is",
        "max_tokens": 20
      }'
    ```

    명령은 다음 응답을 반환합니다.

    ```json
    {
      "id": "chatcmpl-abc123",
      "object": "text_completion",
      "created": 1234567890,
      "model": "Qwen/Qwen2.5-0.5B@main",
      "choices": [
        {
          "text": " Paris, and the capital of the United States is Washington, D.C.",
          "index": 0,
          "logprobs": null,
          "finish_reason": "stop"
        }
      ],
      "usage": {
        "prompt_tokens": 5,
        "completion_tokens": 16,
        "total_tokens": 21
      }
    }
    ```

=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    # Non-streaming
    completion = client.completions.create(
        model="Qwen/Qwen2.5-0.5B",
        prompt="The capital of France is",
        max_tokens=20,
    )
    print(completion.choices[0].text)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 다음을 반환합니다.

    ```shell
     Paris, and the capital of the United States is Washington, D.C.
    ```

    스트리밍도 지원합니다.

    ```python
    stream = client.completions.create(
        model="Qwen/Qwen2.5-0.5B",
        prompt="The capital of France is",
        max_tokens=20,
        stream=True,
    )
    for chunk in stream:
        print(chunk.choices[0].text, end="")
    ```


## v1/responses

[Responses API](https://platform.openai.com/docs/api-reference/responses)는 생성을 위한 OpenAI의 최신 API 엔드포인트입니다. 상태를 유지하는 상호 작용을 지원하고 내장 도구를 통합해 모델의 능력을 확장합니다. OpenAI는 새 프로젝트에 Chat Completions API보다 Responses API를 사용하도록 [권장](https://platform.openai.com/docs/guides/migrate-to-responses)합니다.

`v1/responses` API는 `curl` 명령과 [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트를 통해 텍스트, 이미지, 오디오, 비디오 요청을 지원합니다. OpenAI의 API와 마찬가지로 요청은 `"stream": true`로 설정할 때만 스트리밍됩니다.

### 텍스트 기반 응답


=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    response = client.responses.create(
        model="Qwen/Qwen2.5-0.5B-Instruct",
        input="Tell me a three sentence bedtime story about a unicorn.",
        max_output_tokens=256,
        stream=False,
    )
    print(response.output[0].content[0].text)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```shell
    Once upon a time, in a faraway land, there lived a beautiful unicorn named Luna [...]
    ```

=== "openai (stream)"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    response = client.responses.create(
        model="Qwen/Qwen2.5-0.5B-Instruct",
        input="Tell me a three sentence bedtime story about a unicorn.",
        max_output_tokens=256,
        stream=True,
    )

    for event in response:
        if hasattr(event, "delta") and event.delta:
            print(event.delta, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```shell
    Once upon a time, in a faraway land, there lived a beautiful unicorn named Luna [...]
    ```

=== "curl"

    ```shell
    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-0.5B-Instruct",
        "input": "Tell me a three sentence bedtime story about a unicorn.",
        "max_output_tokens": 256,
        "stream": false
      }'
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "resp_8693af9b-b561-4267-bd1a-22d1b43284cb",
      "created_at": 1776258580.7114341,
      "model": "Qwen/Qwen2.5-0.5B-Instruct@main",
      "object": "response",
      "output": [
        {
          "id": "msg_8693af9b-b561-4267-bd1a-22d1b43284cb",
          "content": [
            {
              "annotations": [],
              "text": "Once upon a time, in a faraway land, there lived a beautiful unicorn named Luna [...]",
              "type": "output_text"
            }
          ],
          "role": "assistant",
          "status": "completed",
          "type": "message"
        }
      ],
      "status": "completed"
    }
    ```

=== "curl (stream)"

    ```shell
    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-0.5B-Instruct",
        "stream": true,
        "input": "Tell me a three sentence bedtime story about a unicorn.",
        "max_output_tokens": 256
      }'
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"response":{"id":"resp_req_0","created_at":1754059817.783648,"model":"Qwen/Qwen2.5-0.5B-Instruct@main","object":"response","output":[],"status":"queued"},"sequence_number":0,"type":"response.created"}

    data: {"content_index":0,"delta":"Once ","item_id":"msg_req_0","output_index":0,"sequence_number":5,"type":"response.output_text.delta"}

    data: {"content_index":0,"delta":"upon ","item_id":"msg_req_0","output_index":0,"sequence_number":6,"type":"response.output_text.delta"}

    (...)
    ```


### 이미지 기반 응답

Responses API는 이미지, 오디오, 비디오 입력도 지원합니다.


=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    response = client.responses.create(
        model="Qwen/Qwen2.5-VL-7B-Instruct",
        input=[
            {"type": "input_text", "text": "What's in this image?"},
            {
                "type": "input_image",
                "image_url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg",
            },
        ],
        max_output_tokens=256,
        stream=False,
    )
    print(response.output[0].content[0].text)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```xmp
    The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon, given the barren, rocky landscape and the dark sky in the background. The astronaut is holding a large egg that has cracked open, revealing a small creature inside. The scene is imaginative and playful, combining elements of space exploration with a whimsical twist involving the egg and the creature.
    ```

=== "openai (stream)"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    response = client.responses.create(
        model="Qwen/Qwen2.5-VL-7B-Instruct",
        input=[
            {"type": "input_text", "text": "What's in this image?"},
            {
                "type": "input_image",
                "image_url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg",
            },
        ],
        max_output_tokens=256,
        stream=True,
    )

    for event in response:
        if hasattr(event, "delta") and event.delta:
            print(event.delta, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```xmp
    The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon, given the barren, rocky landscape and the dark sky in the background. The astronaut is holding a large egg that has cracked open, revealing a small creature inside. The scene is imaginative and playful, combining elements of space exploration with a whimsical twist involving the egg and the creature.
    ```

=== "curl"

    ```shell
    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-VL-7B-Instruct",
        "input": [
          {"type": "input_text", "text": "What'\''s in this image?"},
          {"type": "input_image", "image_url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg"}
        ],
        "max_output_tokens": 256,
        "stream": false
      }'
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "resp_f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "created_at": 1776258580.7114341,
      "model": "Qwen/Qwen2.5-VL-7B-Instruct@main",
      "object": "response",
      "output": [
        {
          "id": "msg_f47ac10b-58cc-4372-a567-0e02b2c3d479",
          "content": [
            {
              "annotations": [],
              "text": "The image depicts an astronaut in a space suit standing on what appears to be the surface of the moon [...]",
              "type": "output_text"
            }
          ],
          "role": "assistant",
          "status": "completed",
          "type": "message"
        }
      ],
      "status": "completed"
    }
    ```

=== "curl (stream)"

    ```shell
    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-VL-7B-Instruct",
        "stream": true,
        "input": [
          {"type": "input_text", "text": "What'\''s in this image?"},
          {"type": "input_image", "image_url": "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/diffusers/astronaut.jpg"}
        ],
        "max_output_tokens": 256
      }'
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"response":{"id":"resp_f47ac10b-58cc-4372-a567-0e02b2c3d479","created_at":1776258580.7114341,"model":"Qwen/Qwen2.5-VL-7B-Instruct@main","object":"response","output":[],"status":"queued"},"sequence_number":0,"type":"response.created"}

    data: {"content_index":0,"delta":"The ","item_id":"msg_f47ac10b","output_index":0,"sequence_number":5,"type":"response.output_text.delta"}

    (...)
    ```


### 오디오 기반 응답


=== "openai"

    ```python
    import base64
    from huggingface_hub.utils import httpx
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    audio_url = "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"
    audio_b64 = base64.b64encode(httpx.get(audio_url, follow_redirects=True).content).decode()

    response = client.responses.create(
        model="google/gemma-4-E2B-it",
        input=[
            {"type": "input_text", "text": "Transcribe this audio."},
            {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "mp3"}},
        ],
        max_output_tokens=256,
        stream=False,
    )
    print(response.output[0].content[0].text)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    This week, I traveled to Chicago to deliver my final farewell address to the nation, following in the tradition of presidents before me. It was an opportunity to say thank you. Whether we've seen eye to eye or rarely agreed at all, my conversations with you, the American people, in living rooms and schools, at farms and on factory floors, at diners, and on distant military outposts, all these conversations are what have kept me honest.
    ```

=== "openai (stream)"

    ```python
    import base64
    from huggingface_hub.utils import httpx
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    audio_url = "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"
    audio_b64 = base64.b64encode(httpx.get(audio_url, follow_redirects=True).content).decode()

    response = client.responses.create(
        model="google/gemma-4-E2B-it",
        input=[
            {"type": "input_text", "text": "Transcribe this audio."},
            {"type": "input_audio", "input_audio": {"data": audio_b64, "format": "mp3"}},
                ],
            }
        ],
        max_output_tokens=256,
        stream=True,
    )

    for event in response:
        if hasattr(event, "delta") and event.delta:
            print(event.delta, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    This week, I traveled to Chicago to deliver my final farewell address to the nation, following in the tradition of presidents before me. It was an opportunity to say thank you. Whether we've seen eye to eye or rarely agreed at all, my conversations with you, the American people, in living rooms and schools, at farms and on factory floors, at diners, and on distant military outposts, all these conversations are what have kept me honest.
    ```

=== "curl"

    ```shell
    # First, base64-encode the audio file and build the JSON payload
    AUDIO_B64=$(curl -sL https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3 | base64 -w 0)

    cat <<EOF > /tmp/audio_request.json
    {
      "model": "google/gemma-4-E2B-it",
      "input": [
        {"type": "input_text", "text": "Transcribe this audio."},
        {"type": "input_audio", "input_audio": {"data": "$AUDIO_B64", "format": "mp3"}}
      ],
      "max_output_tokens": 256,
      "stream": false
    }
    EOF

    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d @/tmp/audio_request.json
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "resp_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
      "created_at": 1776258580.7114341,
      "model": "google/gemma-4-E2B-it@main",
      "object": "response",
      "output": [
        {
          "id": "msg_a1b2c3d4-e5f6-7890-abcd-ef1234567890",
          "content": [
            {
              "annotations": [],
              "text": "This week, I traveled to Chicago to deliver my final farewell address to the nation [...]",
              "type": "output_text"
            }
          ],
          "role": "assistant",
          "status": "completed",
          "type": "message"
        }
      ],
      "status": "completed"
    }
    ```

=== "curl (stream)"

    ```shell
    # First, base64-encode the audio file and build the JSON payload
    AUDIO_B64=$(curl -sL https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3 | base64 -w 0)

    cat <<EOF > /tmp/audio_request.json
    {
      "model": "google/gemma-4-E2B-it",
      "stream": true,
      "input": [
        {"type": "input_text", "text": "Transcribe this audio."},
        {"type": "input_audio", "input_audio": {"data": "$AUDIO_B64", "format": "mp3"}}
      ],
      "max_output_tokens": 256
    }
    EOF

    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d @/tmp/audio_request.json
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"response":{"id":"resp_a1b2c3d4-e5f6-7890-abcd-ef1234567890","created_at":1776258580.7114341,"model":"google/gemma-4-E2B-it@main","object":"response","output":[],"status":"queued"},"sequence_number":0,"type":"response.created"}

    data: {"content_index":0,"delta":"This ","item_id":"msg_a1b2c3d4","output_index":0,"sequence_number":5,"type":"response.output_text.delta"}

    (...)
    ```


!!! warning

    `audio_url` 콘텐츠 유형은 OpenAI 표준에 속하지 않는 확장이며 향후 버전에서 바뀔 수 있습니다.


Base64 인코딩을 건너뛰려면 `audio_url` 콘텐츠 유형을 사용해 URL로 오디오를 전달할 수도 있습니다.

```python
response = client.responses.create(
    model="google/gemma-4-E2B-it",
    input=[
        {"type": "input_text", "text": "Transcribe this audio."},
        {"type": "audio_url", "audio_url": {"url": "https://huggingface.co/datasets/hf-internal-testing/dummy-audio-samples/resolve/main/obama_first_45_secs.mp3"}},
    ],
    max_output_tokens=256,
    stream=False,
)
```

### 비디오 기반 응답

!!! warning

    `video_url` 콘텐츠 유형은 OpenAI 표준에 속하지 않는 확장이며 향후 버전에서 바뀔 수 있습니다.


!!! tip

    비디오 처리에는 [torchcodec](https://github.com/pytorch/torchcodec)이 필요합니다. `pip install torchcodec`으로 설치하세요.


=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    response = client.responses.create(
        model="google/gemma-4-E2B-it",
        input=[
            {"type": "input_text", "text": "What is happening in the video and what is the song about?"},
            {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
        ],
        max_output_tokens=256,
        stream=False,
    )
    print(response.output[0].content[0].text)
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    The video captures a live music performance at a music festival or a large concert. There are several musicians on stage, including a central figure playing an acoustic guitar and singing. The foreground is filled with the backs of the audience, indicating a large crowd watching the show. The stage is dramatically lit with bright spotlights and blue and white stage lighting, with haze and smoke creating an immersive atmosphere.

    The lyrics of the song are: "I don't care 'bout street, from that fresh street, 'cause there's no problem, another one I want to be, in the storm..."
    ```

=== "openai (stream)"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

    response = client.responses.create(
        model="google/gemma-4-E2B-it",
        input=[
            {"type": "input_text", "text": "What is happening in the video and what is the song about?"},
            {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}},
        ],
        max_output_tokens=256,
        stream=True,
    )

    for event in response:
        if hasattr(event, "delta") and event.delta:
            print(event.delta, end="")
    ```

    [OpenAI](https://platform.openai.com/docs/quickstart) 클라이언트는 출력된 문자열을 반환합니다.

    ```
    The video captures a live music performance at a music festival or a large concert. There are several musicians on stage, including a central figure playing an acoustic guitar and singing. The foreground is filled with the backs of the audience, indicating a large crowd watching the show. The stage is dramatically lit with bright spotlights and blue and white stage lighting, with haze and smoke creating an immersive atmosphere.

    The lyrics of the song are: "I don't care 'bout street, from that fresh street, 'cause there's no problem, another one I want to be, in the storm..."
    ```

=== "curl"

    ```shell
    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d '{
        "model": "google/gemma-4-E2B-it",
        "input": [
          {"type": "input_text", "text": "What is happening in the video and what is the song about?"},
          {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}}
        ],
        "max_output_tokens": 256,
        "stream": false
      }'
    ```

    명령은 JSON 문자열을 반환합니다.

    ```json
    {
      "id": "resp_b2c3d4e5-f6a7-8901-bcde-f12345678901",
      "created_at": 1776258580.7114341,
      "model": "google/gemma-4-E2B-it@main",
      "object": "response",
      "output": [
        {
          "id": "msg_b2c3d4e5-f6a7-8901-bcde-f12345678901",
          "content": [
            {
              "annotations": [],
              "text": "The video captures a live music performance at a music festival or a large concert [...]",
              "type": "output_text"
            }
          ],
          "role": "assistant",
          "status": "completed",
          "type": "message"
        }
      ],
      "status": "completed"
    }
    ```

=== "curl (stream)"

    ```shell
    curl http://localhost:8000/v1/responses \
      -H "Content-Type: application/json" \
      -d '{
        "model": "google/gemma-4-E2B-it",
        "stream": true,
        "input": [
          {"type": "input_text", "text": "What is happening in the video and what is the song about?"},
          {"type": "video_url", "video_url": {"url": "https://huggingface.co/datasets/merve/vlm_test_images/resolve/main/concert.mp4"}}
        ],
        "max_output_tokens": 256
      }'
    ```

    명령은 청크의 스트림을 반환합니다.

    ```shell
    data: {"response":{"id":"resp_b2c3d4e5-f6a7-8901-bcde-f12345678901","created_at":1776258580.7114341,"model":"google/gemma-4-E2B-it@main","object":"response","output":[],"status":"queued"},"sequence_number":0,"type":"response.created"}

    data: {"content_index":0,"delta":"Based ","item_id":"msg_b2c3d4e5","output_index":0,"sequence_number":5,"type":"response.output_text.delta"}

    (...)
    ```


### 다중 턴 대화
다중 턴 대화에서는 `role` 키가 있는 메시지의 리스트를 `input` 필드에 전달합니다. OpenAI와 호환되는 모든 서버와 마찬가지로 이 API는 상태를 저장하지 않으므로, 모든 요청에 완전한 대화 기록이 들어 있어야 합니다.

```python
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="<random_string>")

response = client.responses.create(
    model="Qwen/Qwen2.5-0.5B-Instruct",
    input=[
        {"role": "user", "content": "What is the capital of France?"},
        {"role": "assistant", "content": "The capital of France is Paris."},
        {"role": "user", "content": "How many people live there?"},
    ],
    max_output_tokens=256,
    stream=False,
)
print(response.output[0].content[0].text)
```

후속 질문 "How many people live there?"는 이전 컨텍스트에 의존하므로 모델은 파리에 관해 답합니다.

```
As of 2021, Paris has a population of approximately 2.8 million people.
```

## v1/systemone

`v1/systemone` 엔드포인트는 [TypeSafe의 System One API](https://api.typesafe.ai/openapi.json)를 따라 공유된 `state`에 관한, 유형이 지정된 질문에 답합니다. 지원 티켓 라우팅, 긴급도 평가, 행동 선택 같은 결정에 사용하세요.

요청에는 서빙되는 모델을 감싼 [`DecisionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DecisionPipeline)이 답하므로, 엔드포인트와 파이프라인은 같은 프롬프트를 만들고 같은 답을 반환합니다. 모델은 텍스트를 생성하지 않고 프롬프트마다 순전파 한 번으로 허용된 답의 점수를 매깁니다. 이 엔드포인트는 채팅 템플릿이 있는 자기회귀 모델을 지원합니다.

모델, 평가할 상태, 이름을 키로 하는 질문을 전송합니다.


=== "curl"

    ```shell
    curl http://localhost:8000/v1/systemone \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen2.5-1.5B-Instruct",
        "state": "Our integration has been failing for 3 days and we are losing sales!",
        "questions": {
          "team": {
            "type": "choice",
            "instructions": "Which team handles this?",
            "criteria": {"billing": null, "technical": "Bugs or integration problems"}
          },
          "urgency": {
            "type": "score",
            "instructions": "How urgent is this ticket?",
            "criteria": ["low", "medium", "high"]
          },
          "upset": {"type": "noul", "instructions": "Is the customer upset?"}
        }
      }'
    ```

=== "TypeSafe (TypeScript)"

    Node.js 20 이상용 [TypeSafe SDK](https://github.com/typesafe-ai/typesafe-sdk-js)를 설치합니다.

    ```shell
    npm install @typesafe-ai/sdk
    ```

    `baseURL`을 서버 루트로 설정하세요. SDK가 `/v1/systemone`을 추가합니다. SDK에는 API 키가 필요하지만 로컬 서버에서는 자리 표시자를 사용해도 됩니다.

    ```typescript
    import { choice, noul, score, TypeSafeClient } from "@typesafe-ai/sdk";

    const client = new TypeSafeClient({
      baseURL: "http://localhost:8000",
      apiKey: "<random_string>",
    });

    const response = await client.systemOne({
      model: "Qwen/Qwen2.5-1.5B-Instruct",
      state: "Our integration has been failing for 3 days and we are losing sales!",
      questions: {
        team: choice("Which team handles this?", {
          billing: null,
          technical: "Bugs or integration problems",
        }),
        urgency: score("How urgent is this ticket?", ["low", "medium", "high"]),
        upset: noul("Is the customer upset?"),
      },
    });

    console.log(response.answers.team.choice);
    console.log(response.answers.urgency.score);
    console.log(response.answers.upset.noul);
    ```

    클라이언트는 선택된 팀, 긴급도 점수, 고객이 화가 났을 확률을 출력합니다. 예를 들면 다음과 같습니다.

    ```shell
    technical
    1.6739138662815094
    0.851952850818634
    ```


답은 질문과 같은 이름을 사용합니다. 예를 들면 다음과 같습니다.

```json
{
  "model": "Qwen/Qwen2.5-1.5B-Instruct@main",
  "answers": {
    "team": {"type": "choice", "choice": "technical", "probabilities": {"billing": 0.000006962256520637311, "technical": 0.999993085861206}, "confidence": 0.9999861717224121},
    "urgency": {"type": "score", "score": 1.6739138662815094, "legend": {"0": "low", "1": "medium", "2": "high"}, "probabilities": {"0": 0.0031353600788861513, "1": 0.31981542706489563, "2": 0.6770492196083069}, "confidence": 0.5108707791659981},
    "upset": {"type": "noul", "noul": 0.851952850818634}
  },
  "usage": {"input_tokens": 213, "output_tokens": 0}
}
```

| 질문 유형 | `criteria` | 답 |
| :--- | :--- | :--- |
| `choice` | 설명에 매핑된 옵션 이름이며, 설명은 `null`일 수 있습니다. | 가장 가능성이 높은 옵션, 옵션별 확률, 신뢰도입니다. |
| `score` | 가장 낮은 것부터 가장 높은 것 순서로 나열한 레벨 설명입니다. | 확률로 가중한 레벨 인덱스, 확률, 범례, 신뢰도입니다. |
| `noul` | `true`와 `false`에 대한 선택적 설명입니다. | `true`의 확률입니다. |

`state`, 선택 사항인 `instructions`, 설명에는 텍스트나 JSON 객체와 배열이 들어갈 수 있습니다. 각 요청은 최대 64개의 질문을 받으며, 질문마다 선택지나 점수 레벨이 최소 하나 있어야 하고 답 레이블당 최대 하나까지 허용됩니다(기본 `A`–`Z` 레이블에서는 26개).

질문은 모델을 불러오기 전에 [`DecisionPipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.DecisionPipeline)의 질문과 같은 방식으로 검증합니다. 잘못된 요청에는 `422`를 반환하며, 메시지에는 잘못된 질문이 모두 각각의 올바른 예와 함께 나열되고 철자가 틀린 유형과 필드에 가까운 후보가 제안됩니다.

```text
Question 'team': expected a `type` among noul, choice, score, got type 'Choice'. Did you mean 'choice'?
Question 'upset': unknown field 'instruction'. Did you mean 'instructions'? A noul question looks like {"type": "noul", ...}
```

비전을 지원하는 모델에는 System One API에서처럼 `assets`를 추가합니다. 원하는 자리 표시자(UUID가 가장 안전함)를 키로 해서 최대 4개의 이미지를 넣을 수 있습니다. `state`, `instructions`, `criteria`의 문자열에서 자리 표시자가 나타나는 곳마다 모델이 그 위치에서 이미지를 봅니다. 애셋은 `{"type": "image", "format": "png", "data_base64": "..."}`이며 원격 이미지 URL은 받지 않습니다. 모델에는 이미지를 처리하는 프로세서가 필요합니다.

```json
{
  "model": "Qwen/Qwen2.5-VL-3B-Instruct",
  "state": "The customer sent 6f1c0e2a and asks if it is damaged.",
  "assets": {"6f1c0e2a": {"type": "image", "format": "png", "data_base64": "iVBORw0..."}},
  "questions": {"damaged": {"type": "noul", "instructions": "Is the product in the photo damaged?"}}
}
```

### 결정 설정

결정 모델에는 프롬프트, 답 레이블, 보정 설정을 저장하는 공통 표준이 아직 없습니다. 이는 모델 구현마다 다르므로 `--decision-config`로 명시적으로 제공할 수 있습니다.

기본적으로 질문에는 대체 프롬프트와 사고가 비활성화된 모델의 채팅 템플릿을 사용합니다. 답 레이블은 선택과 점수에서는 `A`–`Z`이고 불리언에서는 `Yes`/`No`입니다. 확률은 온도 1에서 이 레이블에 대해 계산한 소프트맥스입니다.

모델에 대해 이 기본값을 재정의하려면 `--decision-config`를 전달합니다.

```shell
transformers serve openjev/openjev --decision-config decision.json
```

JSON 파일은 세 가지 선택적 필드를 지원합니다.

| 필드 | 의미 |
| :--- | :--- |
| `labels` | 옵션 순서로 나열한 질문 유형별 답 레이블입니다(`noul`은 `true`, `false` 순서). 각각 서로 다르고 알려진 단일 토큰이어야 합니다. |
| `temperature` | 질문 유형별 양수 온도이며 `softmax(label_logits / temperature)`로 적용됩니다. |
| `chat_template` | 채팅 형식과 어시스턴트 접두사를 포함한 전체 프롬프트를 대체하는 인라인 Jinja 템플릿입니다. |

예를 들어 기본 프롬프트를 유지하면서 레이블과 보정을 바꾸려면 다음과 같이 합니다.

```json
{
  "labels": {"noul": ["A", "B"]},
  "temperature": {"choice": 0.85, "score": 0.85, "noul": 1.5547129}
}
```

사용자 정의 템플릿(여기에서는 Gemma 3용)은 전체 프롬프트를 작성하고 답을 읽는 위치에 `<|mark|>`를 기록합니다. 이미지가 있는 문자열은 텍스트와 이미지 파트의 리스트로 전달됩니다.

```jinja
{%- macro text(x) -%}
{%- if x is string or x is none %}{{ x or "" }}{% elif x is mapping %}{{ x|tojson }}{% else -%}
{%- for part in x %}{% if part.type == "image" %}<start_of_image>{% else %}{{ part.text }}{% endif %}{% endfor -%}
{%- endif -%}
{%- endmacro -%}
<start_of_turn>user
{{ text(state) }}

{{ text(question.instructions) }}
{% for option in question.options %}{{ question.labels[loop.index0] }}. {{ option }}: {{ text(question.descriptions[loop.index0]) }}
{% endfor %}<end_of_turn>
<start_of_turn>model
<|mark|>
```

`--decision-config` 파일에 `chat_template`으로 인라인하거나, 모델 저장소에서 `decision.json` 옆에 `decision_template.jinja`로 제공하세요.

## v1/audio/transcriptions

`v1/audio/transcriptions` 엔드포인트는 음성 텍스트 변환 모델로 오디오를 전사합니다. [오디오 전사 API](https://platform.openai.com/docs/api-reference/audio/createTranscription) 형식을 따릅니다.

```shell
curl -X POST http://localhost:8000/v1/audio/transcriptions \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/audio.wav" \
  -F "model=openai/whisper-large-v3"
```

명령은 다음 응답을 반환합니다.

```shell
{
  "text": "Transcribed text from the audio file",
}
```

## v1/models

`v1/models` 엔드포인트는 서버가 서빙할 수 있는 모델을 OpenAI 호환 형식으로 반환합니다. 서드파티 도구는 이 엔드포인트를 사용해 사용 가능한 모델을 찾습니다.

```shell
curl http://localhost:8000/v1/models
```

나열되는 내용은 서버를 시작한 방식에 따라 달라집니다.

- `transformers serve`는 필요할 때 모델을 불러오므로, 엔드포인트는 로컬 Hugging Face 캐시에 다운로드된 모델과, 로컬 경로에서 서빙되는 모델처럼 불러왔지만 캐시에는 없는 모델을 나열합니다.
- `transformers serve <model>`은 해당 모델에 대해서만 답하므로 엔드포인트는 그 모델만 나열합니다.

불러오기 전에 모델이 목록에 나타나게 하려면 모델을 다운로드하세요.

```bash
transformers download Qwen/Qwen2.5-0.5B-Instruct
```

각 모델에는 OpenAI 형식에 속하지 않는 `status`가 있습니다. 모델이 메모리에 있으면 `loaded`이고, 다운로드되어 있으며 모델 이름을 지정한 첫 요청에서 불러올 상태이면 `unloaded`입니다.

```json
{
  "object": "list",
  "data": [
    {
      "id": "Qwen/Qwen2.5-0.5B-Instruct",
      "object": "model",
      "created": 1776183469,
      "owned_by": "Qwen",
      "status": {"value": "unloaded"}
    }
  ]
}
```

## 모델 불러오기

`/load_model` 엔드포인트는 모델을 미리 불러오고 [Server-Sent Events](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)(SSE)로 진행 상황을 스트리밍합니다. `transformers chat` CLI는 이를 자동으로 사용하므로, 사용자는 멈춘 프롬프트 대신 다운로드와 불러오기 진행 상황을 볼 수 있습니다. 추론 요청을 보내기 전에 모델을 워밍업할 때 사용하세요.

### 요청

```shell
curl -N -X POST http://localhost:8000/load_model \
  -H "Content-Type: application/json" \
  -d '{"model": "Qwen/Qwen2.5-0.5B-Instruct"}'
```

`model` 필드는 Hugging Face 모델 식별자이며, 선택적으로 `@revision` 접미사를 붙일 수 있습니다(`Qwen/Qwen2.5-0.5B-Instruct@main`). 리비전을 생략하면 기본값은 `main`입니다.

### 응답

응답은 SSE 스트림(`Content-Type: text/event-stream`)입니다. 각 프레임은 `data:` 줄에 있는 JSON 객체입니다.

```
data: {"status": "loading", "model": "Qwen/Qwen2.5-0.5B-Instruct@main", "stage": "processor"}
```

모든 이벤트에는 최소한 `status`와 `model` 필드가 있습니다. 추가 필드는 상태에 따라 달라집니다.

| 필드 | 존재하는 경우 | 설명 |
|---|---|---|
| `status` | 항상 | `loading`, `ready`, `error` 중 하나 |
| `model` | 항상 | 표준 형식의 `model_id@revision` |
| `stage` | `status == "loading"` | `processor`, `config`, `download`, `weights` 중 하나(아래 단계 참고) |
| `progress` | `download`와 `weights` 단계 | `current`와 `total`(정수 또는 null)이 있는 객체 |
| `cached` | `status == "ready"` | 모델이 이미 메모리에 있었으면 `true` |
| `message` | `status == "error"` | 오류 설명 |

### 단계

불러오기는 다음 단계를 순서대로 거칩니다. 일부 단계는 건너뛸 수 있습니다(파일이 이미 로컬에 캐시되어 있으면 `download`를 건너뜁니다).

| 단계 | 진행률 여부 | 설명 |
|---|---|---|
| `processor` | 아니요 | 토크나이저/프로세서 불러오기 |
| `config` | 아니요 | 모델 설정 불러오기 |
| `download` | 예(바이트) | 모델 파일 다운로드 |
| `weights` | 예(항목) | 가중치 텐서를 메모리로 불러오기 |

스트림은 정확히 하나의 종료 이벤트인 `ready`(성공) 또는 `error`(실패)로 끝납니다.

## 시간 제한

`transformers serve`는 각 요청에 이름이 지정된 모델이라면 어떤 모델이든 요청을 처리합니다. 각 모델은 필요할 때 불러와 GPU 메모리에 유지됩니다. GPU 메모리를 확보하기 위해 300초 동안 활동이 없으면 모델이 자동으로 언로드됩니다. `--model-timeout`을 다른 초 단위 값으로 설정하거나, 언로드를 비활성화하려면 `-1`로 설정하세요. 명령줄에서 지정한 모델(`transformers serve MODEL`)은 언로드되지 않습니다. 각 모델은 자체 프로세스에서 실행되므로, 생성하는 동안 서버의 프로세스는 HTTP를 처리하고, 프롬프트를 토큰화하고, 토큰을 디코딩할 수 있습니다. 모델을 언로드하면 해당 프로세스가 중지됩니다.

모델의 프로세스가 종료되면(비정상 종료 또는 메모리 부족으로 시스템이 종료) 해당 요청은 실패하고 `/health`는 503으로 답하며, 서버를 실행하는 주체(스크립트, systemd, Kubernetes)가 다시 시작할 수 있도록 서버가 오류와 함께 종료됩니다.

```shell
transformers serve --model-timeout 400
```

프롬프트는 모델의 컨텍스트에 답변할 공간을 남겨 두어야 합니다. 프롬프트가 더 길면 오류 코드 400이 반환됩니다. 프롬프트만 확인하며, 컨텍스트가 끝나는 곳에서 답변을 자르지는 않습니다. `--max-model-len`을 설정하면 제한을 낮출 수 있으며, 컨텍스트가 매우 긴 모델에서 메모리를 절약합니다.

### 불러오기 예제

아래 예제는 새로 다운로드한 모델, 로컬 캐시에서 불러온 모델(다운로드 단계 생략), 이미 메모리에 있는 모델의 응답을 보여 줍니다.


=== "fresh load"

    ```
    data: {"status": "loading", "model": "org/model@main", "stage": "processor"}
    data: {"status": "loading", "model": "org/model@main", "stage": "config"}
    data: {"status": "loading", "model": "org/model@main", "stage": "download", "progress": {"current": 0, "total": 269100000}}
    data: {"status": "loading", "model": "org/model@main", "stage": "download", "progress": {"current": 134600000, "total": 269100000}}
    data: {"status": "loading", "model": "org/model@main", "stage": "download", "progress": {"current": 269100000, "total": 269100000}}
    data: {"status": "loading", "model": "org/model@main", "stage": "weights", "progress": {"current": 1, "total": 272}}
    data: {"status": "loading", "model": "org/model@main", "stage": "weights", "progress": {"current": 272, "total": 272}}
    data: {"status": "ready", "model": "org/model@main", "cached": false}
    ```

=== "cached files"

    ```
    data: {"status": "loading", "model": "org/model@main", "stage": "processor"}
    data: {"status": "loading", "model": "org/model@main", "stage": "config"}
    data: {"status": "loading", "model": "org/model@main", "stage": "weights", "progress": {"current": 1, "total": 272}}
    data: {"status": "loading", "model": "org/model@main", "stage": "weights", "progress": {"current": 272, "total": 272}}
    data: {"status": "ready", "model": "org/model@main", "cached": false}
    ```

=== "in memory"

    ```
    data: {"status": "ready", "model": "org/model@main", "cached": true}
    ```


## 도구 호출

`transformers serve` 서버는 OpenAI 방식의 함수 호출을 지원합니다. 도구 사용을 학습한 모델은 애플리케이션이 실행할 구조화된 함수 호출을 생성합니다.

!!! note

    도구 호출은 토크나이저에 도구 호출 토큰이 선언된 모든 모델에서 동작합니다. Qwen과 Gemma 4는 별도 설정 없이 동작합니다. 특정 모델의 지원을 요청하려면 [이슈](https://github.com/huggingface/transformers/issues/new/choose)를 열어 주세요.


OpenAI 형식을 따르는 함수 명세의 리스트로 도구를 정의합니다.

```py
import json
from openai import OpenAI

client = OpenAI(base_url="http://localhost:8000/v1", api_key="<KEY>")

tools = [
  {
    "type": "function",
    "function": {
      "name": "get_weather",
      "description": "Get the current weather in a location",
      "parameters": {
        "type": "object",
        "properties": {
          "location": {
            "type": "string",
            "description": "The city name, e.g. San Francisco"
          },
          "unit": {
            "type": "string",
            "enum": ["celsius", "fahrenheit"],
            "description": "temperature unit"
          }
        },
        "required": ["location"]
      }
    }
  }
]
```

[create](https://platform.openai.com/docs/api-reference/responses/create)의 `extra_body` 인수에 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig) 매개변수를 전달해 생성을 사용자 정의합니다.

```py
generation_config = {
  "max_new_tokens": 512,
  "temperature": 0.7,
  "top_p": 0.9,
  "top_k": 50,
  "do_sample": True,
  "repetition_penalty": 1.1,
  "no_repeat_ngram_size": 3,
}

response = client.responses.create(
  model="Qwen/Qwen2.5-7B-Instruct",
  instructions="You are a helpful weather assistant. Use the get_weather tool to answer questions.",
  input="What's the weather like in San Francisco?",
  tools=tools,
  stream=True,
  extra_body={"generation_config": json.dumps(generation_config)}
)

for event in response:
  print(event)
```

### 다중 턴 도구 호출

모델이 도구 호출을 반환하면 함수를 로컬에서 실행한 다음, 후속 요청으로 결과를 다시 보내 모델의 최종 답변을 받습니다. 패턴은 두 API에서 조금 다릅니다. 전체 명세는 [OpenAI 함수 호출 가이드](https://developers.openai.com/api/docs/guides/function-calling?api-mode=chat)를 참고하세요.

아래 예제는 위에서 정의한 `tools` 리스트를 재사용합니다.


=== "v1/chat/completions"

    도구 결과를 일치하는 `tool_call_id`와 함께 `role: "tool"` 메시지로 전달합니다.

    ```py
    # Model returns a tool call
    messages = [{"role": "user", "content": "What's the weather like in San Francisco?"}]
    response = client.chat.completions.create(
        model="Qwen/Qwen2.5-7B-Instruct",
        messages=messages,
        tools=tools,
    )
    assistant_message = response.choices[0].message

    # Execute the tool locally
    tool_call = assistant_message.tool_calls[0]
    result = {"temperature": 22, "condition": "sunny"}  # your actual function call here

    # Send the tool result back
    messages.append(assistant_message)
    messages.append({
        "role": "tool",
        "tool_call_id": tool_call.id,
        "content": json.dumps(result),
    })
    final_response = client.chat.completions.create(
        model="Qwen/Qwen2.5-7B-Instruct",
        messages=messages,
        tools=tools,
    )
    print(final_response.choices[0].message.content)
    ```

=== "v1/responses"

    도구 결과를 후속 요청의 `input` 리스트에 `function_call_output` 항목으로 전달합니다.

    ```py
    user_message = {"role": "user", "content": "What's the weather like in San Francisco?"}
    response = client.responses.create(
        model="Qwen/Qwen2.5-7B-Instruct",
        input=[user_message],
        tools=tools,
        stream=False,
    )
    tool_call = next(item for item in response.output if item.type == "function_call")

    result = {"temperature": 22, "condition": "sunny"}

    final_response = client.responses.create(
        model="Qwen/Qwen2.5-7B-Instruct",
        input=[
            user_message,
            tool_call.model_dump(exclude_none=True),
            {"type": "function_call_output", "call_id": tool_call.call_id, "output": json.dumps(result)},
        ],
        tools=tools,
        stream=False,
    )
    print(final_response.output_text)
    ```


## 추론 과정

추론 모델은 최종 답변 전에 숨겨진 사고의 연쇄를 내보냅니다. 서버는 이런 사고 구간을 감지하고, 보이는 답변에서 구분 기호를 제거하고, 클라이언트가 따로 렌더링할 수 있도록 추론 텍스트를 전용 필드로 제공합니다.

- Chat Completions는 추론을 어시스턴트 메시지의 `reasoning_content`로 반환합니다.
- Responses API는 추론을 `message` 항목 앞에 오는 `reasoning` 출력 항목으로 반환합니다.

추론 감지는 사고 구간이 어디에서 시작하고 끝나는지 서버에 알려 주는 [응답 템플릿](../chat_response_parsing.md)에 의존합니다. 서버는 다음 두 곳에서 순서대로 템플릿을 찾습니다.

1. 모델이 제공하는 경우 토크나이저의 `response_template` 어트리뷰트.
2. 아직 템플릿을 제공하지 않는 토크나이저를 위해 모델 아키텍처에 따라 선택되는 내장 대체 템플릿.

둘 다 없는 모델은 응답 파싱 없이 서빙됩니다. 모델이 `<think>...</think>` 태그를 내보내더라도 디코딩된 원시 텍스트가 `content`로 반환되고 추론 필드는 제공되지 않습니다.

### 서버에서 추론 활성화하기

`--reasoning`을 사용해 채팅 템플릿이 사고 토큰을 내보낼지 제어합니다.

| 값 | 동작 |
|---|---|
| `auto`(기본값) | 채팅 템플릿의 기본값을 따릅니다. |
| `on` | 채팅 템플릿 kwargs에 `enable_thinking=True`를 설정해 사고를 강제로 켭니다. |
| `off` | `enable_thinking=False`를 설정해 사고를 강제로 끕니다. |

```sh
transformers serve Qwen/Qwen3-1.7B --reasoning on
```

!!! warning

    모든 모델이 추론을 지원하지는 않습니다. `--reasoning`은 모델의 채팅 템플릿이 `enable_thinking` 변수를 처리할 때(또는 토크나이저에 사고 구분 기호가 선언되어 있을 때)만 동작합니다. 다른 모델에서는 플래그가 조용히 무시됩니다.


`--reasoning on`과 `--reasoning off`는 채팅 템플릿 변수 `enable_thinking`을 설정하는 방식으로 동작합니다. 일부 채팅 템플릿은 사고를 켜고 끄는 데 다른 변수 이름을 사용하거나 프롬프트 렌더링 방식을 바꾸는 추가 변수를 받습니다. `--chat-template-kwargs`를 사용해 모든 채팅 템플릿 변수를 JSON 객체로 직접 전달할 수 있습니다.

```sh
transformers serve Qwen/Qwen3-1.7B \
  --chat-template-kwargs '{"enable_thinking": true}'
```

클라이언트가 요청 본문에 `chat_template_kwargs`를 보내면 서버를 다시 시작하지 않고 단일 요청에 대해 서버 기본값을 재정의할 수도 있습니다.

### Chat Completions

스트리밍하지 않는 응답에는 어시스턴트 메시지에 `content`와 함께 `reasoning_content`가 들어 있습니다.


=== "openai"

    ```python
    from openai import OpenAI

    client = OpenAI(base_url="http://localhost:8000/v1", api_key="<KEY>")

    completion = client.chat.completions.create(
        model="Qwen/Qwen3-1.7B",
        messages=[{"role": "user", "content": "What is 17 * 23?"}],
    )
    message = completion.choices[0].message
    print("reasoning:", message.reasoning_content)
    print("answer:", message.content)
    ```

=== "openai (stream)"

    스트리밍은 `content` 델타보다 먼저 `reasoning_content` 델타를 내보냅니다. 각 필드를 따로 이어 붙이세요.

    ```python
    chunks = list(
        client.chat.completions.create(
            model="Qwen/Qwen3-1.7B",
            messages=[{"role": "user", "content": "What is 17 * 23?"}],
            stream=True,
        )
    )
    reasoning = "".join(getattr(c.choices[0].delta, "reasoning_content", None) or "" for c in chunks)
    content = "".join(c.choices[0].delta.content or "" for c in chunks)
    ```

=== "curl"

    ```shell
    curl -X POST http://localhost:8000/v1/chat/completions \
      -H "Content-Type: application/json" \
      -d '{
        "model": "Qwen/Qwen3-1.7B",
        "messages": [{"role": "user", "content": "What is 17 * 23?"}],
        "chat_template_kwargs": {"enable_thinking": true}
      }'
    ```

    응답의 어시스턴트 메시지에는 `reasoning_content`가 들어 있습니다.

    ```json
    {
      "choices": [
        {
          "message": {
            "role": "assistant",
            "content": "17 * 23 = 391.",
            "reasoning_content": "Let me compute 17 * 23. 17 * 20 = 340, 17 * 3 = 51, so 340 + 51 = 391."
          },
          "finish_reason": "stop",
          "index": 0
        }
      ]
    }
    ```


### Responses API

Responses API는 추론을 `message` 항목 앞에 오는 별도의 `reasoning` 출력 항목으로 반환합니다.


=== "openai"

    ```python
    response = client.responses.create(
        model="Qwen/Qwen3-1.7B",
        input="What is 17 * 23?",
        stream=False,
    )
    reasoning_item = next(i for i in response.output if i.type == "reasoning")
    message_item = next(i for i in response.output if i.type == "message")
    print("reasoning:", reasoning_item.content[0].text)
    print("answer:", message_item.content[0].text)
    ```

=== "openai (stream)"

    스트리밍은 먼저 추론 항목을 열고 `response.reasoning_text.delta` 이벤트를 내보낸 다음, 이를 닫고 메시지 항목을 열어 `response.output_text.delta` 이벤트를 내보냅니다.

    ```python
    stream = client.responses.create(
        model="Qwen/Qwen3-1.7B",
        input="What is 17 * 23?",
        stream=True,
    )

    for event in stream:
        if event.type == "response.reasoning_text.delta":
            print(event.delta, end="")
        elif event.type == "response.output_text.delta":
            print(event.delta, end="")
    ```


### 다중 턴 왕복

다중 턴 대화에서는 이전 응답의 추론 텍스트를 다음 요청에 포함하세요. 서버는 이를 채팅 템플릿에 전달하고, 템플릿은 이를 이전 어시스턴트 턴의 일부로 렌더링해 모델이 자신의 이전 사고 과정을 볼 수 있게 합니다.


=== "v1/chat/completions"

    이전 어시스턴트 메시지에 `reasoning_content`를 붙입니다.

    ```python
    first = client.chat.completions.create(
        model="Qwen/Qwen3-1.7B",
        messages=[{"role": "user", "content": "What is 17 * 23?"}],
    ).choices[0].message

    second = client.chat.completions.create(
        model="Qwen/Qwen3-1.7B",
        messages=[
            {"role": "user", "content": "What is 17 * 23?"},
            {
                "role": "assistant",
                "content": first.content,
                "reasoning_content": first.reasoning_content,
            },
            {"role": "user", "content": "Now multiply that result by 2."},
        ],
    )
    print(second.choices[0].message.content)
    ```

=== "v1/responses"

    이전 `reasoning` 항목을 어시스턴트 메시지 앞의 입력 항목으로 다시 전달합니다.

    ```python
    first = client.responses.create(
        model="Qwen/Qwen3-1.7B",
        input="What is 17 * 23?",
        stream=False,
    )
    reasoning_item = next(i for i in first.output if i.type == "reasoning")
    message_item = next(i for i in first.output if i.type == "message")

    second = client.responses.create(
        model="Qwen/Qwen3-1.7B",
        input=[
            {"role": "user", "content": "What is 17 * 23?"},
            reasoning_item.model_dump(exclude_none=True),
            {"role": "assistant", "content": message_item.content[0].text},
            {"role": "user", "content": "Now multiply that result by 2."},
        ],
        stream=False,
    )
    print(second.output_text)
    ```


## API 서버

API 서버는 CPU 코어 하나에서 HTTP를 처리하고, 프롬프트를 렌더링하고 토큰화하고, 답변을 디코딩하고 스트리밍하는 프로세스입니다. 작거나 빠른 모델에 동시 클라이언트가 많아 API 서버가 한계가 되면 `--api-server-count`로 여러 개를 실행하세요. 이때 명령줄에 모델을 지정해야 하며, API 서버들은 이 모델을 공유합니다. 모델은 자체 프로세스에 한 번만 불러옵니다. `--continuous-batching`을 사용하면 모든 API 서버의 요청이 함께 배치로 처리됩니다. 이 프로세스 중 하나가 멈추면 서버가 나머지를 중지하고 오류와 함께 종료됩니다.

```sh
transformers serve Qwen/Qwen2.5-0.5B-Instruct --continuous-batching --api-server-count 2
```

## 포트 포워딩

포트 포워딩을 사용하면 원격 서버에서 모델을 서빙할 수 있습니다. 서버에 SSH로 접속할 수 있는지 확인한 다음 로컬 머신에서 다음 명령을 실행하세요.

```bash
ssh -N -f -L 8000:localhost:8000 your_server_account@your_server_IP -p port_to_ssh_into_your_server
```

## 재현성

모델을 위치 인수로 전달하면 요청별 모델 힌트가 필요 없고 안정적이고 반복 가능한 실행을 얻을 수 있습니다.

```sh
transformers serve Qwen/Qwen2.5-0.5B-Instruct \
  --continuous-batching \
  --dtype "bfloat16"
```
