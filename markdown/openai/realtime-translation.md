<!-- 원문: https://github.com/openai/openai-python/blob/v3.76.1/docs/realtime-translation.md | OpenAI SDK 3.76.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 실시간 번역

웹소켓으로 번역을 사용하려면 `openai[realtime]`을 설치하세요. `client.realtime.translations.connect()` 메서드는 타입이 지정된 연결을 제공합니다. `TranslationSession`은 종료와 정리 규칙을 추가합니다.

```python
import base64

from openai import OpenAI
from openai.lib.realtime_translation import TranslationSession

with OpenAI() as client:
    with TranslationSession(client.realtime.translations, model="gpt-realtime-translate") as connection:
        connection.send(
            {
                "type": "session.input_audio_buffer.append",
                "audio": base64.b64encode(pcm_audio).decode("ascii"),
            }
        )
        connection.send({"type": "session.close"})
        while True:
            event = connection.recv()
            if event.type == "session.output_transcript.delta":
                print(event.delta, end="", flush=True)
            if event.type == "session.closed":
                break
```

여기서 `pcm_audio`는 세션이 받는 형식의 오디오 바이트를 담고 있습니다. 비동기 애플리케이션에서는 `AsyncOpenAI`, `AsyncTranslationSession`, `async with`를 사용하고 `send()`와 `recv()`를 await하세요.

`session.close`를 한 번 보내면 추가 입력이 중단됩니다. 뒤따르는 오디오와 텍스트를 유지하려면 `session.closed`가 올 때까지 계속 수신하세요. 종료 명령을 반복해도 아무 일도 일어나지 않으며, 종료 후 새 입력을 보내면 `OpenAIError`가 발생합니다. `session.closed` 전에 소켓이 닫히는 것은 성공적인 완료가 아니라 오류입니다. 이 도우미는 재연결하거나 명령을 재생하지 않습니다. 수신이 취소되거나 애플리케이션 코드에서 예외가 발생하는 경우를 포함해, 컨텍스트를 빠져나갈 때 연결을 닫습니다.

연결마다 수신자를 하나만 사용하세요. 서버 오류 이벤트와 알 수 없는 향후 이벤트는 호출자에게 계속 보입니다. `extra_query`, `extra_headers`, `websocket_connection_options`는 요청과 연결을 구성합니다. 도우미는 연결을 열기 전에 지원되지 않는 공급자와 `intent` 쿼리 매개변수를 거부합니다.
