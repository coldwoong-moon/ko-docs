<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/docs/beta-realtime-api.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

## Realtime

타입:

```python
from openai.types.beta.realtime import (
    ConversationCreatedEvent,
    ConversationItem,
    ConversationItemContent,
    ConversationItemCreateEvent,
    ConversationItemCreatedEvent,
    ConversationItemDeleteEvent,
    ConversationItemDeletedEvent,
    ConversationItemInputAudioTranscriptionCompletedEvent,
    ConversationItemInputAudioTranscriptionDeltaEvent,
    ConversationItemInputAudioTranscriptionFailedEvent,
    ConversationItemRetrieveEvent,
    ConversationItemTruncateEvent,
    ConversationItemTruncatedEvent,
    ConversationItemWithReference,
    ErrorEvent,
    InputAudioBufferAppendEvent,
    InputAudioBufferClearEvent,
    InputAudioBufferClearedEvent,
    InputAudioBufferCommitEvent,
    InputAudioBufferCommittedEvent,
    InputAudioBufferSpeechStartedEvent,
    InputAudioBufferSpeechStoppedEvent,
    RateLimitsUpdatedEvent,
    RealtimeClientEvent,
    RealtimeResponse,
    RealtimeResponseStatus,
    RealtimeResponseUsage,
    RealtimeServerEvent,
    ResponseAudioDeltaEvent,
    ResponseAudioDoneEvent,
    ResponseAudioTranscriptDeltaEvent,
    ResponseAudioTranscriptDoneEvent,
    ResponseCancelEvent,
    ResponseContentPartAddedEvent,
    ResponseContentPartDoneEvent,
    ResponseCreateEvent,
    ResponseCreatedEvent,
    ResponseDoneEvent,
    ResponseFunctionCallArgumentsDeltaEvent,
    ResponseFunctionCallArgumentsDoneEvent,
    ResponseOutputItemAddedEvent,
    ResponseOutputItemDoneEvent,
    ResponseTextDeltaEvent,
    ResponseTextDoneEvent,
    SessionCreatedEvent,
    SessionUpdateEvent,
    SessionUpdatedEvent,
    TranscriptionSessionUpdate,
    TranscriptionSessionUpdatedEvent,
)
```

### Sessions

타입:

```python
from openai.types.beta.realtime import Session, SessionCreateResponse
```

메서드:

- <code title="post /realtime/sessions">client.beta.realtime.sessions.<a href="https://github.com/openai/openai-python/blob/v3.76.1/src/openai/resources/beta/realtime/sessions.py">create</a>(\*\*<a href="https://github.com/openai/openai-python/blob/v3.76.1/src/openai/types/beta/realtime/session_create_params.py">params</a>) -> <a href="https://github.com/openai/openai-python/blob/v3.76.1/src/openai/types/beta/realtime/session_create_response.py">SessionCreateResponse</a></code>

### TranscriptionSessions

타입:

```python
from openai.types.beta.realtime import TranscriptionSession
```

메서드:

- <code title="post /realtime/transcription_sessions">client.beta.realtime.transcription_sessions.<a href="https://github.com/openai/openai-python/blob/v3.76.1/src/openai/resources/beta/realtime/transcription_sessions.py">create</a>(\*\*<a href="https://github.com/openai/openai-python/blob/v3.76.1/src/openai/types/beta/realtime/transcription_session_create_params.py">params</a>) -> <a href="https://github.com/openai/openai-python/blob/v3.76.1/src/openai/types/beta/realtime/transcription_session.py">TranscriptionSession</a></code>
