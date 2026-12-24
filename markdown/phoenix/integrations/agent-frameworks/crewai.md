<!-- 원문: https://arize.com/docs/phoenix/integrations/agent-frameworks/crewai | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# CrewAI

CrewAI 앱의 모든 크루, 에이전트, 태스크, 모델 호출을 추적합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | 크루, 에이전트, 도구 스팬과 모델 클라이언트 계측기의 LLM 스팬 | [OpenInference](https://github.com/Arize-ai/openinference/tree/main/python/instrumentation/openinference-instrumentation-crewai) |

=== "Python"

    1. **설치**

        [CrewAI](https://www.crewai.com/)는 역할을 수행하는 자율 AI 에이전트를 협업하는 크루와 플로로 묶는 오픈 소스 Python 프레임워크입니다.

        CrewAI 계측기는 크루, 에이전트, 태스크를 기록합니다. 모델 호출을 보려면 CrewAI가 모델을 호출할 때 사용하는 클라이언트의 계측기도 설치하세요. 그 클라이언트는 CrewAI 버전에 따라 다릅니다.

        - 0.63.0보다 이전의 CrewAI는 LangChain을 통해 모델을 호출합니다. `openinference-instrumentation-langchain`을 설치하세요.
        - CrewAI 0.63.0 이상은 LiteLLM을 통해 모델을 호출합니다. `openinference-instrumentation-litellm`을 설치하세요.
        - 현재 CrewAI 버전은 OpenAI SDK를 통해 OpenAI 모델을 호출하고, 네이티브 클라이언트가 없는 제공자에만 LiteLLM을 사용합니다. 예제에서는 `openinference-instrumentation-openai`를 설치합니다.

        현재 계측기는 CrewAI 1.10.1 이상을 지원합니다.

        ```bash
        pip install arize-phoenix-otel openinference-instrumentation-crewai openinference-instrumentation-openai crewai
        ```

    2. **Phoenix에 연결**

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 보냅니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `auto_instrument=True`는 설치된 모든 OpenInference 계측기를 켜며, 여기서는 CrewAI와 OpenAI입니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "crewai-app"),
            auto_instrument=True,
        )
        ```

    3. **앱 실행**

        평소처럼 크루를 실행하세요. 에이전트는 `gpt-4o-mini`를 호출하며, CrewAI는 환경에서 `OPENAI_API_KEY`를 읽습니다.

        ```python title="app.py"
        from crewai import Agent, Crew, Process, Task

        # Define your agents with roles and goals
        researcher = Agent(
            role="Senior Research Analyst",
            goal="Uncover cutting-edge developments in AI and data science",
            backstory="""You work at a leading tech think tank.
            Your expertise lies in identifying emerging trends.
            You have a knack for dissecting complex data and presenting actionable insights.""",
            verbose=True,
            allow_delegation=False,
            llm="gpt-4o-mini",
        )
        writer = Agent(
            role="Tech Content Strategist",
            goal="Craft compelling content on tech advancements",
            backstory="""You are a renowned Content Strategist, known for your insightful and engaging articles.
            You transform complex concepts into compelling narratives.""",
            verbose=True,
            allow_delegation=True,
            llm="gpt-4o-mini",
        )

        # Create tasks for your agents
        task1 = Task(
            description="""Conduct a comprehensive analysis of the latest advancements in AI in 2024.
            Identify key trends, breakthrough technologies, and potential industry impacts.""",
            expected_output="Full analysis report in bullet points",
            agent=researcher,
        )

        task2 = Task(
            description="""Using the insights provided, develop an engaging blog
            post that highlights the most significant AI advancements.
            Your post should be informative yet accessible, catering to a tech-savvy audience.
            Make it sound cool, avoid complex words so it doesn't sound like AI.""",
            expected_output="Full blog post of at least 4 paragraphs",
            agent=writer,
        )

        # Instantiate your crew with a sequential process
        crew = Crew(
            agents=[researcher, writer],
            tasks=[task1, task2],
            verbose=True,
            process=Process.sequential,
        )

        # Get your crew to work!
        result = crew.kickoff()

        print("######################")
        print(result)
        ```

    4. **트레이스 확인**

        Phoenix에서 프로젝트를 여세요. 각 `kickoff`는 트레이스 하나이며, 크루에 대한 CHAIN 스팬, 에이전트가 실행하는 각 태스크에 대한 AGENT 스팬, 모델 호출에 대한 LLM 스팬이 있습니다. 크루를 추적하고 평가하는 과정은 [Tracing & Eval of CrewAI Application](https://www.youtube.com/watch?v=Yc5q3l6F7Ww)을 시청하세요.

## 관련 문서

- **[OpenAI](../llm-providers/openai.md)**

- **[LiteLLM](../llm-providers/litellm.md)**
