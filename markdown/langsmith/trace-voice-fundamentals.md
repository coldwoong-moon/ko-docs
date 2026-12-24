<!-- 원문: https://docs.langchain.com/langsmith/trace-voice-fundamentals | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 음성 추적 기초

대화 오디오, 단일 트레이스 대화, 오디오 모달리티 플래그를 포함해 LangSmith에서 음성 및 오디오 에이전트를 추적하는 모범 사례입니다.

음성 에이전트의 [추적](observability-concepts.md#traces)은 텍스트 에이전트의 추적과 다릅니다. 대화는 연속적이고 양방향이며 중단될 수 있습니다. 사용자는 에이전트가 말하는 동안 끼어들고, 문장 중간에 주제를 바꾸고, 1초 미만의 응답을 기대합니다. 이러한 시스템을 디버깅하고 평가하려면 트레이스가 대화를 서로 끊긴 텍스트 교환의 나열이 아니라 오디오를 인식하는 하나의 단위로 캡처해야 합니다.

이 페이지는 LangSmith에서 음성 애플리케이션을 추적하는 핵심 규칙을 다룹니다. 사용하는 프레임워크나 모델 제공자([OpenAI Realtime](https://docs.langchain.com/langsmith/trace-openai-realtime), [Gemini Live](https://docs.langchain.com/langsmith/trace-gemini-live), [LiveKit](https://docs.langchain.com/langsmith/trace-with-livekit), [Pipecat](https://docs.langchain.com/langsmith/trace-with-pipecat) 또는 자체 구현)와 관계없이 이 패턴을 따르세요.

!!! note

    이 규칙은 지원되는 [추적 설정](observability.md) 중 하나로 LangSmith에 트레이스를 내보내고 있다고 가정합니다. UI에서의 오디오 렌더링과 재생은 [멀티모달 트레이스 기록하기](log-multimodal-traces.md)와 [트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)를 참고하세요.

## 두 가지 아키텍처, 두 가지 트레이스 형태

음성 에이전트를 만드는 방식에 따라 트레이스의 모양이 결정됩니다. 흔히 쓰이는 아키텍처는 두 가지이며, 근본적으로 다른 트레이스를 만듭니다.

### 캐스케이드

캐스케이드(cascade)는 단일 목적의 개별 모델을 연결합니다. 음성-텍스트 변환(STT)이 사용자의 오디오를 전사하고, 언어 모델(LLM)이 텍스트를 추론해 할 일을 결정하고, 텍스트-음성 변환(TTS)이 답변을 합성합니다. 그 사이에 미들웨어, 도구 호출, 검색 단계가 있습니다.

각 단계가 입력과 출력이 명확한 개별 모델 호출이므로 캐스케이드는 다른 에이전트 파이프라인처럼 추적됩니다. 트레이스는 `STT`, `LLM`, `TTS`, 도구, 미들웨어 실행의 트리입니다. 단계는 병렬로 실행될 수 있으며, 대화의 턴마다 새로운 STT → LLM → TTS 주기가 반복됩니다. 이 실행들에는 의미 있는 입력/출력 쌍이 있습니다(오디오 입력 → 전사 출력, 프롬프트 입력 → 완성 출력).

캐스케이드 음성 에이전트를 만드는 가장 일반적인 두 프레임워크는 [LiveKit](https://docs.langchain.com/langsmith/trace-with-livekit)과 [Pipecat](https://docs.langchain.com/langsmith/trace-with-pipecat)입니다.

### 음성 대 음성(S2S)

음성 대 음성(speech-to-speech) 모델([OpenAI Realtime API](https://docs.langchain.com/langsmith/trace-openai-realtime)나 [Gemini Live](https://docs.langchain.com/langsmith/trace-gemini-live) 등)은 오디오를 네이티브로 처리하고, 일반적으로 웹소켓인 하나의 지속적인 연결로 오디오 답변을 보냅니다. 추적할 STT/LLM/TTS 분해가 없습니다.

대신 모델 서버와 클라이언트는 오디오 청크, 전사 조각, 도구 호출 요청, 턴 경계, 중단, 오류 등의 **이벤트** 스트림을 주고받습니다. 자연스러운 추적 단위는 요청/응답 쌍이 아니라 **이벤트 페이로드**입니다. 기록하는 이벤트마다 스팬 하나가 되며, 그 내용은 전송된 페이로드입니다.

이 페이지의 나머지 부분은 두 아키텍처에 모두 적용되는 규칙을 설명합니다. 이벤트 스트림의 세부 사항은 [OpenAI Realtime](https://docs.langchain.com/langsmith/trace-openai-realtime)과 [Gemini Live](https://docs.langchain.com/langsmith/trace-gemini-live)의 제공자 가이드에서 다룹니다.

## 핵심 규칙

LangSmith에서 음성 트레이스를 최대한 활용하기 위해 권장하는 방법입니다. 인프라와 구현에 가장 적합한 방식으로 음성 애플리케이션을 추적하되, 여기서 제안하는 구조를 따르면 트레이스가 일관되고 디버깅과 평가가 쉬워집니다.

세 가지 상위 수준 규칙을 권장합니다.

1. 대화를 여러 트레이스로 나누지 말고 [**각 대화를 하나의 트레이스로 추적**](#trace-each-conversation-as-a-single-trace)합니다.
2. [**결합된 단일 오디오 파일을 녹음**](#record-a-single-combined-audio-file)해 루트 실행에 첨부합니다.
3. 음성 트레이스로 렌더링되고 필터링되도록 `ls_modality`로 [**트레이스를 오디오로 표시**](#mark-the-trace-as-audio)합니다.

### 각 대화를 하나의 트레이스로 추적하기

대화는 하나의 상호작용이므로 하나의 트레이스로 유지하고, 전체 대화를 나타내는 루트 실행 하나 아래에 개별 모델 호출이나 이벤트를 중첩하는 것이 좋습니다.

대화를 여러 트레이스로 나누지 마세요. 교환마다 새 트레이스를 시작하면 교환 **사이**에 있는 정보를 잃게 됩니다.

- **중단**: 사용자가 에이전트의 말에 끼어들어 에이전트가 멈추는 경우(barge-in).
- **타이밍과 지연 시간**: 화자 사이의 간격과 에이전트가 응답하는 데 걸린 시간.
- **컨텍스트**: 대화의 앞부분에 대한 참조.
- **대화 수준의 결과**: 사용자의 목표가 최종적으로 해결되었는지 여부.

루트 실행 아래에 무엇이 있는지는 [아키텍처](#two-architectures-two-trace-shapes)에 따라 다릅니다. [캐스케이드](#cascade)의 경우 자식은 모델 호출과 미들웨어입니다.

```text
conversation                      ← root run (whole conversation; combined audio; ls_modality="audio")
│
├─ stt                            ← a transcription call
├─ llm                            ← a model call (may include middleware and tool runs)
├─ tts                            ← a synthesis call
└─ ...                            ← the pattern repeats as the conversation continues
```

[음성 대 음성](#speech-to-speech-s2s) 에이전트의 경우 자식은 소켓을 통해 전송된 **이벤트**입니다.

```text
conversation                      ← root run (whole conversation; combined audio; ls_modality="audio")
│
├─ input_transcription            ← a fragment of the user's speech transcript
├─ output_transcription           ← a fragment of the agent's speech transcript
├─ function_call: get_weather     ← the model requested a tool
├─ function_response: get_weather ← the tool result heading back to the model
├─ turn_complete                  ← a turn boundary reported by the server
└─ interrupted                    ← the server detected user barge-in
```

!!! note

    음성 에이전트에는 신뢰할 수 있는 "턴" 개념이 없습니다. 화자들은 겹쳐 말하고, 끼어들고, 말끝을 흐립니다. 실행을 인위적인 턴으로 묶지 마세요. 대신 실제 단위인 캐스케이드의 모델 호출이나 음성 대 음성 스트림의 이벤트 페이로드를 추적하세요.

관련 실행을 묶는 방법에 대한 배경은 [트레이스 중첩하기](nest-traces.md)를 참고하세요. 한 사용자의 여러 개별 세션을 묶으려면 [스레드](threads.md)를 사용하세요.

### 결합된 단일 오디오 파일 녹음하기

사용자와 에이전트가 **모두** 담긴 오디오 파일 **하나**를 루트 실행에 첨부하세요. 모델이 생성한 오디오가 아니라 **클라이언트에서 실제로 재생된 것**을 녹음해야 합니다.

클라이언트에서 녹음하세요. 일반적인 방법은 한 채널에는 사용자의 마이크를, 다른 채널에는 스피커에서 캡처한 에이전트의 음성을 담은 스테레오 WAV입니다. 생성된 오디오와 들리는 오디오가 같지 않기 때문에 이 점이 중요합니다. 네트워크 지연, 손실되거나 순서가 바뀐 패킷, 끼어들기가 모두 사용자의 실제 경험을 바꿉니다. 에이전트의 말을 문장 중간에 끊은 끼어들기는 녹음에서도 잘린 것으로 나타나야 합니다. 실제로 그렇게 일어났기 때문입니다. 생성되었지만 들리지 않았을 수도 있는 것이 아니라 재생된 것을 녹음해야 트레이스가 실제 상호작용에 충실해집니다.

[첨부 파일 API](upload-files-with-traces.md)를 사용해 파일을 첨부합니다.

```python title="Python"
from langsmith import traceable
from langsmith.schemas import Attachment

@traceable(name="conversation", metadata={"ls_modality": "audio"})
def run_conversation(session_id: str, conversation_audio: bytes):
    # conversation_audio: a single recording of what was played to the client
    # (e.g. stereo WAV: user mic on L, agent speech at the speaker on R)
    ...
    return {"conversation": Attachment(mime_type="audio/wav", data=conversation_audio)}
```

!!! tip

    오디오 파일은 클 수 있습니다. 대량의 프로덕션 워크로드에서는 다운샘플링하거나, 압축 형식(MP3나 Opus 등)을 사용하거나, 전체를 녹음할 대화를 샘플링하는 것을 고려하세요.

### 트레이스를 오디오로 표시하기

루트 실행에서 `ls_modality` 메타데이터 필드를 `"audio"`로 설정하세요. 그러면 트레이스가 음성 트레이스로 표시되어 LangSmith가 적절하게 렌더링하고, 프로젝트에서 음성 트레이스를 [필터링](filter-traces.md)할 수 있습니다.

```python title="Python"
from langsmith import traceable

@traceable(
    name="conversation",
    metadata={"ls_modality": "audio"},
)
def run_conversation(session_id: str):
    ...
```

!!! note

    다른 `ls_` 메타데이터 필드는 [메타데이터 매개변수 레퍼런스](ls-metadata-parameters.md)를 참고하세요.

## 다음 단계

- **[OpenAI Realtime 추적하기](https://docs.langchain.com/langsmith/trace-openai-realtime)**

    OpenAI Realtime API로 만든 음성 에이전트를 추적합니다.

- **[Gemini Live 추적하기](https://docs.langchain.com/langsmith/trace-gemini-live)**

    Gemini Live API로 만든 음성 에이전트를 추적합니다.

- **[LiveKit 추적하기](https://docs.langchain.com/langsmith/trace-with-livekit)**

    LiveKit Agents로 만든 음성 에이전트를 추적합니다.

- **[Pipecat 추적하기](https://docs.langchain.com/langsmith/trace-with-pipecat)**

    Pipecat으로 만든 음성 에이전트를 추적합니다.

- **[트레이스와 함께 파일 업로드하기](upload-files-with-traces.md)**

    대화 오디오 녹음을 트레이스에 첨부합니다.

- **[멀티모달 트레이스 기록하기](log-multimodal-traces.md)**

    LangSmith UI에서 오디오와 기타 미디어를 렌더링합니다.
