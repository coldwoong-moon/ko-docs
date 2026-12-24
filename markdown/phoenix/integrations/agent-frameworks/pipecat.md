<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/pipecat | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Pipecat

Pipecat 음성 에이전트를 추적합니다. 대화 턴마다 스팬이 하나씩 생기고, 그 아래에 음성 인식(speech-to-text), LLM, 도구, 음성 합성(text-to-speech) 단계가 있으며, 대화 ID별로 세션으로 묶입니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 턴 스팬과, 각 파이프라인 단계의 STT, LLM, 도구, TTS 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-pipecat) |

=== "Python"

    1. **설치**

        [Pipecat](https://www.pipecat.ai)은 실시간 음성 및 멀티모달 대화형 에이전트를 위한 오픈 소스 Python 프레임워크입니다. 대화의 오디오 전송, 음성 인식, LLM, 음성 합성 단계를 하나의 스트리밍 파이프라인으로 실행합니다. 계측기는 각 사용자-어시스턴트 턴을 부모 스팬으로 기록하고, 턴 동안 실행된 모든 파이프라인 단계를 자식 스팬으로 기록합니다.

        계측기를 Pipecat 버전에 맞추세요. Pipecat 1.3은 `PipelineTask`를 `PipelineWorker`로 대체했으며, 계측기 2.0 이상만 `PipelineWorker`를 감쌉니다.

        | `openinference-instrumentation-pipecat` | `pipecat-ai` | Python |
        | :--- | :--- | :--- |
        | `>=2.0` | `>=1.3` | `>=3.11` |
        | `>=1.0, <2.0` | `>=1.0, <1.3` | `>=3.11` |
        | `<=0.1.4` | `<1.0` | `>=3.10` |

        예제는 OpenAI의 음성 인식, LLM, 음성 합성 서비스와, WebRTC 전송을 사용하는 Pipecat의 개발 러너를 사용하므로 `openai`, `runner`, `webrtc` extra를 설치합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-pipecat 'pipecat-ai[openai,runner,webrtc]'
        ```

    2. **Phoenix에 연결**

        API 키를 환경 변수로 설정합니다.

        ```bash
        export OPENAI_API_KEY=[your_key_here]
        export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
        export PHOENIX_API_KEY=[your_phoenix_api_key]
        export PHOENIX_PROJECT_NAME=[your_phoenix_project_name]
        ```

        파이프라인을 만들기 전에 Phoenix를 등록하세요. `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`로 보내며, Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 함께 사용합니다. Pipecat 계측기는 `openinference_instrumentor` 진입점을 통해 검색되므로 `auto_instrument=True`가 이를 켭니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "pipecat-voice-agent"),
            auto_instrument=True,
        )
        ```

        !!! info

            예를 들어 자체 `TracerProvider`를 사용하는 경우처럼 계측기를 수동으로 켜려면, `openinference.instrumentation.pipecat`의 `PipecatInstrumentor().instrument(tracer_provider=tracer_provider)`를 사용하세요.

    3. **앱 실행**

        평소처럼 파이프라인을 만드세요. 대화의 모든 턴이 같은 Phoenix [세션](../../tracing/llm-traces/sessions.md)에 들어가도록 `PipelineWorker`에 `conversation_id`를 추가하세요. 개발 러너는 클라이언트가 연결되면 `bot()`을 호출합니다.

        ```python title="app.py"
        from datetime import datetime

        from pipecat.frames.frames import LLMRunFrame
        from pipecat.pipeline.pipeline import Pipeline
        from pipecat.pipeline.runner import PipelineRunner
        from pipecat.pipeline.worker import PipelineParams, PipelineWorker
        from pipecat.processors.aggregators.llm_context import LLMContext
        from pipecat.processors.aggregators.llm_response_universal import LLMContextAggregatorPair
        from pipecat.runner.types import RunnerArguments
        from pipecat.runner.utils import create_transport
        from pipecat.services.openai.llm import OpenAILLMService
        from pipecat.services.openai.stt import OpenAISTTService
        from pipecat.services.openai.tts import OpenAITTSService
        from pipecat.transports.base_transport import BaseTransport

        conversation_id = f"demo_{datetime.now().strftime('%Y%m%d_%H%M%S')}"

        async def run_bot(transport: BaseTransport, runner_args: RunnerArguments) -> None:
            stt = OpenAISTTService(api_key=os.getenv("OPENAI_API_KEY"), model="gpt-4o-transcribe")
            llm = OpenAILLMService(api_key=os.getenv("OPENAI_API_KEY"))
            tts = OpenAITTSService(api_key=os.getenv("OPENAI_API_KEY"), voice="ballad")

            context = LLMContext(
                [{"role": "system", "content": "You are a helpful voice assistant. Keep answers short."}]
            )
            user_aggregator, assistant_aggregator = LLMContextAggregatorPair(context)

            pipeline = Pipeline(
                [
                    transport.input(),
                    stt,
                    user_aggregator,
                    llm,
                    tts,
                    transport.output(),
                    assistant_aggregator,
                ]
            )

            worker = PipelineWorker(
                pipeline,
                params=PipelineParams(enable_metrics=True, enable_usage_metrics=True),
                conversation_id=conversation_id,  # groups this conversation's turns into one Phoenix session
            )

            @transport.event_handler("on_client_connected")
            async def on_client_connected(transport, client):
                await worker.queue_frames([LLMRunFrame()])

            runner = PipelineRunner(handle_sigint=runner_args.handle_sigint)
            await runner.run(worker)
            tracer_provider.force_flush()

        async def bot(runner_args: RunnerArguments) -> None:
            transport = await create_transport(runner_args)
            await run_bot(transport, runner_args)

        if __name__ == "__main__":
            from pipecat.runner.run import main

            main()
        ```

        `python app.py`를 실행하고, 러너가 출력하는 URL을 열고, 봇과 대화하세요. 도구 호출이 있는 전체 봇은 [계측기의 예제](https://github.com/Arize-ai/openinference/blob/main/python/instrumentation/openinference-instrumentation-pipecat/examples/trace/001-trace.py)를 참고하세요. Pipecat 자체의 추적 설정은 [Pipecat OpenTelemetry 문서](https://docs.pipecat.ai/server/utilities/opentelemetry)를 참고하세요.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 턴은 트레이스 하나이며, `conversation_id`가 같은 턴은 **Sessions** 탭에 함께 있습니다.

        - **턴**: 각 사용자-어시스턴트 교환은 부모 스팬이며, 오디오 입력부터 오디오 출력까지의 전체 지연 시간이 있습니다.
        - **LLM 스팬**: LLM 서비스의 프롬프트, 응답, 토큰 수, 모델 메타데이터입니다.
        - **음성 인식 및 음성 합성 스팬**: 입력 오디오의 전사와 출력 오디오의 합성이며, 각각의 지연 시간이 있습니다.
        - **도구 스팬**: LLM 서비스가 도구를 호출할 때의 입력, 출력, 소요 시간입니다.
        - **오류**: 파이프라인 단계의 실패가 스팬 오류로 표시됩니다.

## 관련 문서

- **[LiveKit Agents](livekit-agents.md)**

- **[OpenAI](../llm-providers/openai.md)**
