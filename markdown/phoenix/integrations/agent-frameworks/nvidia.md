<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/nvidia | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# NVIDIA

여러 프레임워크에서 엔터프라이즈 에이전트를 데이터 소스와 도구에 연결하는 라이브러리인 NVIDIA NeMo Agent Toolkit으로 실행하는 워크플로를 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 워크플로 스팬 | [NeMo Agent Toolkit](https://docs.nvidia.com/nemo/agent-toolkit/latest/workflows/observe/observe-workflow-with-phoenix.html)에 내장 |

=== "Python"

    1. **설치**

        [NeMo Agent Toolkit](https://docs.nvidia.com/nemo/agent-toolkit/latest/index.html) 저장소의 루트 디렉터리에서 Phoenix 하위 패키지와 함께 툴킷을 설치합니다.

        ```bash
        uv pip install -e '.[phoenix]'
        ```

    2. **Phoenix에 연결**

        워크플로 구성 파일에 텔레메트리 설정을 추가합니다.

        ```yaml
        general:
          telemetry:
            tracing:
              phoenix:
                _type: phoenix
                endpoint: http://localhost:6006/v1/traces
                project: my_workflow_project
        ```

        툴킷은 Phoenix의 전체 OTLP 트레이스 URL인 `endpoint`로 트레이스를 보냅니다. Phoenix는 `project`가 지정하는 프로젝트에 트레이스를 묶습니다.

    3. **앱 실행**

        툴킷 저장소의 루트 디렉터리에서 예제 워크플로와 그 플러그인을 설치합니다. 그런 다음 Phoenix 텔레메트리 설정으로 실행합니다.

        ```bash
        # Install the workflow and plugins
        uv pip install -e examples/observability/simple_calculator_observability/

        # Run the workflow with Phoenix telemetry settings
        nat run --config_file examples/observability/simple_calculator_observability/configs/config-phoenix.yml --input "What is 1*2?"
        ```

        워크플로가 실행되는 동안 트레이스 데이터가 Phoenix에 나타납니다.

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 워크플로 실행은 트레이스입니다. 지연 시간과 토큰 수 같은 실행 세부 정보를 살펴보고 트레이스에 평가를 실행하세요.

## 관련 문서

- **[LangChain](langchain.md)**

- **[CrewAI](crewai.md)**
