<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/subagents-personal-assistant | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 서브에이전트로 개인 비서 만들기

## 개요

**슈퍼바이저 패턴**은 중앙의 슈퍼바이저 에이전트가 특화된 워커 에이전트를 조율하는 [다중 에이전트](index.md) 아키텍처입니다. 이 접근법은 작업에 서로 다른 종류의 전문성이 필요할 때 뛰어납니다. 여러 도메인에 걸친 도구 선택을 관리하는 에이전트 하나를 만드는 대신, 전체 워크플로를 이해하는 슈퍼바이저가 조율하는, 초점이 분명한 전문가들을 만듭니다.

이 튜토리얼에서는 현실적인 워크플로로 이러한 이점을 보여 주는 개인 비서 시스템을 만듭니다. 시스템은 책임이 근본적으로 다른 두 전문가를 조율합니다.

- 일정 잡기, 가능 시간 확인, 이벤트 관리를 처리하는 **캘린더 에이전트**.
- 커뮤니케이션을 관리하고, 메시지 초안을 작성하고, 알림을 보내는 **이메일 에이전트**.

또한 사용자가 원하는 대로 동작(예: 발신 이메일)을 승인하고, 편집하고, 거부할 수 있도록 [휴먼 인 더 루프 검토](../human-in-the-loop.md)를 통합합니다.

!!! note

    [`langgraph-supervisor`](https://github.com/langchain-ai/langgraph-supervisor-py) 패키지에서 마이그레이션한다면, 인터럽트 및 재개 흐름을 포함한 전후 패턴은 [langgraph-supervisor에서 마이그레이션하기](https://docs.langchain.com/oss/python/migrate/langgraph-supervisor)를 참고하세요.

### 왜 슈퍼바이저를 사용하는가?

다중 에이전트 아키텍처를 사용하면 [도구](../tools.md)를 각각 개별 프롬프트나 지시가 있는 워커로 나눌 수 있습니다. 모든 캘린더 API와 이메일 API에 직접 접근하는 에이전트를 생각해 보세요. 비슷한 도구가 많은 가운데서 선택하고, 각 API의 정확한 형식을 이해하고, 여러 도메인을 동시에 처리해야 합니다. 성능이 떨어지면 관련 도구와 프롬프트를 논리적 그룹으로 분리하는 것이 도움이 될 수 있습니다(반복적인 개선을 관리하기 위한 이유도 있습니다).

### 개념

다음 개념을 다룹니다.

- [다중 에이전트 시스템](index.md)
- [휴먼 인 더 루프 검토](../human-in-the-loop.md)

## 준비

### 설치

이 튜토리얼에는 `langchain` 패키지가 필요합니다.

=== "pip"

    ```bash
    pip install langchain
    ```

=== "conda"

    ```bash
    conda install langchain -c conda-forge
    ```

자세한 내용은 [설치 안내서](../install.md)를 참고하세요.

### LangSmith

에이전트 안에서 일어나는 일을 살펴보려면 [LangSmith](https://smith.langchain.com)를 설정하세요. 그런 다음 다음 환경 변수를 설정합니다.

=== "Shell"

    ```bash
    export LANGSMITH_TRACING="true"
    export LANGSMITH_API_KEY="..."
    ```

=== "Python"

    ```python
    import getpass
    import os

    os.environ["LANGSMITH_TRACING"] = "true"
    os.environ["LANGSMITH_API_KEY"] = getpass.getpass()
    ```

### 구성 요소

LangChain의 통합 모음에서 채팅 모델을 선택해야 합니다.

=== "OpenAI"

    👉 [OpenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = init_chat_model("gpt-6.1-sol")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["OPENAI_API_KEY"] = "sk-..."

        model = ChatOpenAI(model="gpt-6.1-sol")
        ```

=== "Anthropic"

    👉 [Anthropic 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/anthropic)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[anthropic]"
        ```

    === "uv"

        ```bash
        uv add "langchain[anthropic]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = init_chat_model("claude-sonnet-4-6")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_anthropic import ChatAnthropic

        os.environ["ANTHROPIC_API_KEY"] = "sk-..."

        model = ChatAnthropic(model="claude-sonnet-4-6")
        ```

=== "Azure"

    👉 [Azure 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/azure_chat_openai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = init_chat_model(
            "azure_openai:gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import AzureChatOpenAI

        os.environ["AZURE_OPENAI_API_KEY"] = "..."
        os.environ["AZURE_OPENAI_ENDPOINT"] = "..."
        os.environ["OPENAI_API_VERSION"] = "2025-03-01-preview"

        model = AzureChatOpenAI(
            model="gpt-6.1-sol",
            azure_deployment=os.environ["AZURE_OPENAI_DEPLOYMENT_NAME"]
        )
        ```

=== "Google Gemini"

    👉 [Google GenAI 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/google_generative_ai)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[google-genai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[google-genai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["GOOGLE_API_KEY"] = "..."

        model = init_chat_model("google_genai:gemini-4-hydrogen")
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_google_genai import ChatGoogleGenerativeAI

        os.environ["GOOGLE_API_KEY"] = "..."

        model = ChatGoogleGenerativeAI(model="gemini-4-hydrogen")
        ```

=== "AWS Bedrock"

    👉 [AWS Bedrock 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/bedrock)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[aws]"
        ```

    === "uv"

        ```bash
        uv add "langchain[aws]"
        ```

    === "init_chat_model"

        ```python
        from langchain.chat_models import init_chat_model

        # Follow the steps here to configure your credentials:
        # https://docs.aws.amazon.com/bedrock/latest/userguide/getting-started.html

        model = init_chat_model(
            "us.anthropic.claude-sonnet-4-6",
            model_provider="bedrock_converse",
        )
        ```

    === "모델 클래스"

        ```python
        from langchain_aws import ChatBedrock

        model = ChatBedrock(model="us.anthropic.claude-sonnet-4-6")
        ```

=== "HuggingFace"

    👉 [HuggingFace 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/huggingface)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[huggingface]"
        ```

    === "uv"

        ```bash
        uv add "langchain[huggingface]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        model = init_chat_model(
            "microsoft/Phi-3-mini-4k-instruct",
            model_provider="huggingface",
            temperature=0.7,
            max_tokens=1024,
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint

        os.environ["HUGGINGFACEHUB_API_TOKEN"] = "hf_..."

        llm = HuggingFaceEndpoint(
            repo_id="microsoft/Phi-3-mini-4k-instruct",
            temperature=0.7,
            max_length=1024,
        )
        model = ChatHuggingFace(llm=llm)
        ```

=== "OpenRouter"

    👉 [OpenRouter 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/openrouter)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain-openrouter"
        ```

    === "uv"

        ```bash
        uv add "langchain-openrouter"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = init_chat_model(
            "auto",
            model_provider="openrouter",
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openrouter import ChatOpenRouter

        os.environ["OPENROUTER_API_KEY"] = "sk-..."

        model = ChatOpenRouter(model="auto")
        ```

=== "Vercel AI Gateway"

    👉 [Vercel AI Gateway 채팅 모델 통합 문서](https://docs.langchain.com/oss/python/integrations/chat/vercel-ai-gateway)를 읽어 보세요

    === "pip"

        ```bash
        pip install -U "langchain[openai]"
        ```

    === "uv"

        ```bash
        uv add "langchain[openai]"
        ```

    === "init_chat_model"

        ```python
        import os
        from langchain.chat_models import init_chat_model

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = init_chat_model(
            "openai:anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

    === "모델 클래스"

        ```python
        import os
        from langchain_openai import ChatOpenAI

        os.environ["AI_GATEWAY_API_KEY"] = "vck_..."

        model = ChatOpenAI(
            model="anthropic/claude-sonnet-4-6",
            base_url="https://ai-gateway.vercel.sh/v1",
            api_key=os.environ["AI_GATEWAY_API_KEY"],
        )
        ```

## 1. 도구 정의하기

먼저 구조화된 입력이 필요한 도구를 정의합니다. 실제 애플리케이션에서는 실제 API(Google Calendar, SendGrid 등)를 호출합니다. 이 튜토리얼에서는 패턴을 보여 주기 위해 스텁을 사용합니다.

```python
from langchain.tools import tool

@tool
def create_calendar_event(
    title: str,
    start_time: str,       # ISO format: "2024-01-15T14:00:00"
    end_time: str,         # ISO format: "2024-01-15T15:00:00"
    attendees: list[str],  # email addresses
    location: str = ""
) -> str:
    """Create a calendar event. Requires exact ISO datetime format."""
    # Stub: In practice, this would call Google Calendar API, Outlook API, etc.
    return f"Event created: {title} from {start_time} to {end_time} with {len(attendees)} attendees"

@tool
def send_email(
    to: list[str],  # email addresses
    subject: str,
    body: str,
    cc: list[str] = []
) -> str:
    """Send an email via email API. Requires properly formatted addresses."""
    # Stub: In practice, this would call SendGrid, Gmail API, etc.
    return f"Email sent to {', '.join(to)} - Subject: {subject}"

@tool
def get_available_time_slots(
    attendees: list[str],
    date: str,  # ISO format: "2024-01-15"
    duration_minutes: int
) -> list[str]:
    """Check calendar availability for given attendees on a specific date."""
    # Stub: In practice, this would query calendar APIs
    return ["09:00", "14:00", "16:00"]
```

## 2. 특화된 서브에이전트 만들기

다음으로 각 도메인을 처리하는 특화된 서브에이전트를 만듭니다.

### 캘린더 에이전트 만들기

캘린더 에이전트는 자연어로 된 일정 요청을 이해하고 정확한 API 호출로 변환합니다. 날짜 파싱, 가능 시간 확인, 이벤트 생성을 처리합니다.

```python
from datetime import date

from langchain.agents import create_agent

CALENDAR_AGENT_PROMPT = (
    f"Today's date is {date.today().isoformat()}. "
    "You are a calendar scheduling assistant. "
    "Parse natural language scheduling requests (e.g., 'next Tuesday at 2pm') "
    "into proper ISO datetime formats. "
    "Use get_available_time_slots to check availability when needed. "
    "If there is no suitable time slot, stop and confirm unavailability in your response. "
    "Use create_calendar_event to schedule events. "
    "Always confirm what was scheduled in your final response."
)

calendar_agent = create_agent(
    model,
    tools=[create_calendar_event, get_available_time_slots],
    system_prompt=CALENDAR_AGENT_PROMPT,
)
```

캘린더 에이전트가 자연어 일정 요청을 어떻게 처리하는지 테스트합니다.

```python
query = "Schedule a team meeting next Tuesday at 2pm for 1 hour"

for step in calendar_agent.stream(
    {"messages": [{"role": "user", "content": query}]},
    stream_mode="updates",
    version="v2",
):
    for update in step["data"].values():
        for message in update.get("messages", []):
            message.pretty_print()
```

```
================================== Ai Message ==================================
Tool Calls:
  get_available_time_slots (call_EIeoeIi1hE2VmwZSfHStGmXp)
 Call ID: call_EIeoeIi1hE2VmwZSfHStGmXp
  Args:
    attendees: []
    date: 2024-06-18
    duration_minutes: 60
================================= Tool Message =================================
Name: get_available_time_slots

["09:00", "14:00", "16:00"]
================================== Ai Message ==================================
Tool Calls:
  create_calendar_event (call_zgx3iJA66Ut0W8S3NpT93kEB)
 Call ID: call_zgx3iJA66Ut0W8S3NpT93kEB
  Args:
    title: Team Meeting
    start_time: 2024-06-18T14:00:00
    end_time: 2024-06-18T15:00:00
    attendees: []
================================= Tool Message =================================
Name: create_calendar_event

Event created: Team Meeting from 2024-06-18T14:00:00 to 2024-06-18T15:00:00 with 0 attendees
================================== Ai Message ==================================

The team meeting has been scheduled for next Tuesday, June 18th, at 2:00 PM and will last for 1 hour. If you need to add attendees or a location, please let me know!
```

에이전트는 "next Tuesday at 2pm"을 ISO 형식("2024-01-16T14:00:00")으로 파싱하고, 종료 시각을 계산하고, `create_calendar_event`를 호출하고, 자연어로 된 확인 메시지를 반환합니다.

### 이메일 에이전트 만들기

이메일 에이전트는 메시지 작성과 발송을 처리합니다. 수신자 정보를 추출하고, 알맞은 제목과 본문을 작성하고, 이메일 커뮤니케이션을 관리하는 데 집중합니다.

```python
EMAIL_AGENT_PROMPT = (
    "You are an email assistant. "
    "Compose professional emails based on natural language requests. "
    "Extract recipient information and craft appropriate subject lines and body text. "
    "Use send_email to send the message. "
    "Always confirm what was sent in your final response."
)

email_agent = create_agent(
    model,
    tools=[send_email],
    system_prompt=EMAIL_AGENT_PROMPT,
)
```

자연어 요청으로 이메일 에이전트를 테스트합니다.

```python
query = "Send the design team a reminder about reviewing the new mockups"

for step in email_agent.stream(
    {"messages": [{"role": "user", "content": query}]},
    stream_mode="updates",
    version="v2",
):
    for update in step["data"].values():
        for message in update.get("messages", []):
            message.pretty_print()
```

```
================================== Ai Message ==================================
Tool Calls:
  send_email (call_OMl51FziTVY6CRZvzYfjYOZr)
 Call ID: call_OMl51FziTVY6CRZvzYfjYOZr
  Args:
    to: ['design-team@example.com']
    subject: Reminder: Please Review the New Mockups
    body: Hi Design Team,

This is a friendly reminder to review the new mockups at your earliest convenience. Your feedback is important to ensure that we stay on track with our project timeline.

Please let me know if you have any questions or need additional information.

Thank you!

Best regards,
================================= Tool Message =================================
Name: send_email

Email sent to design-team@example.com - Subject: Reminder: Please Review the New Mockups
================================== Ai Message ==================================

I've sent a reminder to the design team asking them to review the new mockups. If you need any further communication on this topic, just let me know!
```

에이전트는 격식 없는 요청에서 수신자를 추론하고, 전문적인 제목과 본문을 작성하고, `send_email`을 호출하고, 확인 메시지를 반환합니다. 각 서브에이전트는 도메인별 도구와 프롬프트로 좁은 범위에 집중하므로 특정 작업을 뛰어나게 수행할 수 있습니다.

## 3. 서브에이전트를 도구로 감싸기

이제 각 서브에이전트를 슈퍼바이저가 호출할 수 있는 도구로 감쌉니다. 계층화된 시스템을 만드는 핵심 아키텍처 단계입니다. 슈퍼바이저는 "create_calendar_event" 같은 저수준 도구가 아니라 "schedule_event" 같은 고수준 도구를 보게 됩니다.

```python
@tool
def schedule_event(request: str) -> str:
    """Schedule calendar events using natural language.

    Use this when the user wants to create, modify, or check calendar appointments.
    Handles date/time parsing, availability checking, and event creation.

    Input: Natural language scheduling request (e.g., 'meeting with design team
    next Tuesday at 2pm')
    """
    result = calendar_agent.invoke({
        "messages": [{"role": "user", "content": request}]
    })
    return result["messages"][-1].text

@tool
def manage_email(request: str) -> str:
    """Send emails using natural language.

    Use this when the user wants to send notifications, reminders, or any email
    communication. Handles recipient extraction, subject generation, and email
    composition.

    Input: Natural language email request (e.g., 'send them a reminder about
    the meeting')
    """
    result = email_agent.invoke({
        "messages": [{"role": "user", "content": request}]
    })
    return result["messages"][-1].text
```

도구 설명은 슈퍼바이저가 각 도구를 언제 사용할지 결정하는 데 도움이 되므로 명확하고 구체적으로 작성하세요. 슈퍼바이저가 중간 추론이나 도구 호출을 볼 필요가 없으므로 서브에이전트의 최종 응답만 반환합니다.

## 4. 슈퍼바이저 에이전트 만들기

이제 서브에이전트를 오케스트레이션하는 슈퍼바이저를 만듭니다. 슈퍼바이저는 고수준 도구만 보며, 개별 API 수준이 아니라 도메인 수준에서 라우팅 결정을 내립니다.

```python
SUPERVISOR_PROMPT = (
    "You are a helpful personal assistant. "
    "You can schedule calendar events and send emails. "
    "Break down user requests into appropriate tool calls and coordinate the results. "
    "When a request involves multiple actions, use multiple tools in sequence or in parallel as appropriate."
)

supervisor_agent = create_agent(
    model,
    tools=[schedule_event, manage_email],
    system_prompt=SUPERVISOR_PROMPT,
)
```

## 5. 슈퍼바이저 사용하기

이제 여러 도메인의 조율이 필요한 복잡한 요청으로 전체 시스템을 테스트합니다.

### 예제 1: 단일 도메인의 간단한 요청

```python
query = "Schedule a team standup for tomorrow at 9am"

for step in supervisor_agent.stream(
    {"messages": [{"role": "user", "content": query}]},
    stream_mode="updates",
    version="v2",
):
    for update in step["data"].values():
        for message in update.get("messages", []):
            message.pretty_print()
```

```
================================== Ai Message ==================================
Tool Calls:
  schedule_event (call_mXFJJDU8bKZadNUZPaag8Lct)
 Call ID: call_mXFJJDU8bKZadNUZPaag8Lct
  Args:
    request: Schedule a team standup for tomorrow at 9am with Alice and Bob.
================================= Tool Message =================================
Name: schedule_event

The team standup has been scheduled for tomorrow at 9:00 AM with Alice and Bob. If you need to make any changes or add more details, just let me know!
================================== Ai Message ==================================

The team standup with Alice and Bob is scheduled for tomorrow at 9:00 AM. If you need any further arrangements or adjustments, please let me know!
```

슈퍼바이저는 이를 캘린더 작업으로 식별해 `schedule_event`를 호출하고, 캘린더 에이전트가 날짜 파싱과 이벤트 생성을 처리합니다.

!!! tip

    각 채팅 모델 호출의 프롬프트와 응답을 포함한 정보 흐름을 완전히 파악하려면 위 실행의 [LangSmith 트레이스](https://smith.langchain.com/public/91a9a95f-fba9-4e84-aff0-371861ad2f4a/r)를 확인하세요.

### 예제 2: 여러 도메인의 복잡한 요청

```python
query = (
    "Schedule a meeting with the design team next Tuesday at 2pm for 1 hour, "
    "and send them an email reminder about reviewing the new mockups."
)

for step in supervisor_agent.stream(
    {"messages": [{"role": "user", "content": query}]},
    stream_mode="updates",
    version="v2",
):
    for update in step["data"].values():
        for message in update.get("messages", []):
            message.pretty_print()
```

```
================================== Ai Message ==================================
Tool Calls:
  schedule_event (call_YA68mqF0koZItCFPx0kGQfZi)
 Call ID: call_YA68mqF0koZItCFPx0kGQfZi
  Args:
    request: meeting with the design team next Tuesday at 2pm for 1 hour
  manage_email (call_XxqcJBvVIuKuRK794ZIzlLxx)
 Call ID: call_XxqcJBvVIuKuRK794ZIzlLxx
  Args:
    request: send the design team an email reminder about reviewing the new mockups
================================= Tool Message =================================
Name: schedule_event

Your meeting with the design team is scheduled for next Tuesday, June 18th, from 2:00pm to 3:00pm. Let me know if you need to add more details or make any changes!
================================= Tool Message =================================
Name: manage_email

I've sent an email reminder to the design team requesting them to review the new mockups. If you need to include more information or recipients, just let me know!
================================== Ai Message ==================================

Your meeting with the design team is scheduled for next Tuesday, June 18th, from 2:00pm to 3:00pm.

I've also sent an email reminder to the design team, asking them to review the new mockups.

Let me know if you'd like to add more details to the meeting or include additional information in the email!
```

슈퍼바이저는 캘린더 동작과 이메일 동작이 모두 필요하다는 것을 인식하고, 회의를 위해 `schedule_event`를 호출한 다음 알림을 위해 `manage_email`을 호출합니다. 각 서브에이전트가 작업을 완료하면 슈퍼바이저가 두 결과를 일관된 응답으로 종합합니다.

!!! note

    슈퍼바이저는 기본적으로 서브에이전트에 작업을 순차적으로 배분합니다. 각 도구 호출이 완료된 뒤 다음 호출이 시작됩니다. 하지만 많은 LLM은 하나의 응답에서 도구 호출을 여러 개 발행하며(위 트레이스에서 `schedule_event`와 `manage_email`이 함께 호출된 것처럼), 런타임은 이를 병렬로 실행합니다. 명시적인 병렬 배분을 설정할 수도 있습니다. 자세한 내용은 [`create_supervisor` 레퍼런스 문서](https://reference.langchain.com/python/langgraph-supervisor/supervisor/create_supervisor)를 참고하세요.

!!! tip

    개별 채팅 모델의 프롬프트와 응답을 포함해 위 실행의 자세한 정보 흐름을 보려면 [LangSmith 트레이스](https://smith.langchain.com/public/95cd00a3-d1f9-4dba-9731-7bf733fb6a3c/r)를 참고하세요.

### 완전히 작동하는 예제

모든 것을 실행할 수 있는 스크립트로 합치면 다음과 같습니다.

??? note "전체 코드 보기"

    ```python
    """
    Personal Assistant Supervisor Example

    This example demonstrates the tool calling pattern for multi-agent systems.
    A supervisor agent coordinates specialized sub-agents (calendar and email)
    that are wrapped as tools.
    """

    from datetime import date

    from langchain.tools import tool
    from langchain.agents import create_agent
    from langchain.chat_models import init_chat_model

    # ============================================================================
    # Step 1: Define low-level API tools (stubbed)
    # ============================================================================

    @tool
    def create_calendar_event(
        title: str,
        start_time: str,  # ISO format: "2024-01-15T14:00:00"
        end_time: str,    # ISO format: "2024-01-15T15:00:00"
        attendees: list[str],  # email addresses
        location: str = ""
    ) -> str:
        """Create a calendar event. Requires exact ISO datetime format."""
        return f"Event created: {title} from {start_time} to {end_time} with {len(attendees)} attendees"

    @tool
    def send_email(
        to: list[str],      # email addresses
        subject: str,
        body: str,
        cc: list[str] = []
    ) -> str:
        """Send an email via email API. Requires properly formatted addresses."""
        return f"Email sent to {', '.join(to)} - Subject: {subject}"

    @tool
    def get_available_time_slots(
        attendees: list[str],
        date: str,  # ISO format: "2024-01-15"
        duration_minutes: int
    ) -> list[str]:
        """Check calendar availability for given attendees on a specific date."""
        return ["09:00", "14:00", "16:00"]

    # ============================================================================
    # Step 2: Create specialized sub-agents
    # ============================================================================

    model = init_chat_model("gpt-6.1-sol")  # for example

    calendar_agent = create_agent(
        model,
        tools=[create_calendar_event, get_available_time_slots],
        system_prompt=(
            f"Today's date is {date.today().isoformat()}. "
            "You are a calendar scheduling assistant. "
            "Parse natural language scheduling requests (e.g., 'next Tuesday at 2pm') "
            "into proper ISO datetime formats. "
            "Use get_available_time_slots to check availability when needed. "
            "If there is no suitable time slot, stop and confirm unavailability in your response. "
            "Use create_calendar_event to schedule events. "
            "Always confirm what was scheduled in your final response."
        )
    )

    email_agent = create_agent(
        model,
        tools=[send_email],
        system_prompt=(
            "You are an email assistant. "
            "Compose professional emails based on natural language requests. "
            "Extract recipient information and craft appropriate subject lines and body text. "
            "Use send_email to send the message. "
            "Always confirm what was sent in your final response."
        )
    )

    # ============================================================================
    # Step 3: Wrap sub-agents as tools for the supervisor
    # ============================================================================

    @tool
    def schedule_event(request: str) -> str:
        """Schedule calendar events using natural language.

        Use this when the user wants to create, modify, or check calendar appointments.
        Handles date/time parsing, availability checking, and event creation.

        Input: Natural language scheduling request (e.g., 'meeting with design team
        next Tuesday at 2pm')
        """
        result = calendar_agent.invoke({
            "messages": [{"role": "user", "content": request}]
        })
        return result["messages"][-1].text

    @tool
    def manage_email(request: str) -> str:
        """Send emails using natural language.

        Use this when the user wants to send notifications, reminders, or any email
        communication. Handles recipient extraction, subject generation, and email
        composition.

        Input: Natural language email request (e.g., 'send them a reminder about
        the meeting')
        """
        result = email_agent.invoke({
            "messages": [{"role": "user", "content": request}]
        })
        return result["messages"][-1].text

    # ============================================================================
    # Step 4: Create the supervisor agent
    # ============================================================================

    supervisor_agent = create_agent(
        model,
        tools=[schedule_event, manage_email],
        system_prompt=(
            "You are a helpful personal assistant. "
            "You can schedule calendar events and send emails. "
            "Break down user requests into appropriate tool calls and coordinate the results. "
            "When a request involves multiple actions, use multiple tools in sequence or in parallel as appropriate."
        )
    )

    # ============================================================================
    # Step 5: Use the supervisor
    # ============================================================================

    if __name__ == "__main__":
        # Example: User request requiring both calendar and email coordination
        user_request = (
            "Schedule a meeting with the design team next Tuesday at 2pm for 1 hour, "
            "and send them an email reminder about reviewing the new mockups."
        )

        print("User Request:", user_request)
        print("\n" + "="*80 + "\n")

        for step in supervisor_agent.stream(
            {"messages": [{"role": "user", "content": user_request}]},
            stream_mode="updates",
            version="v2",
        ):
            for update in step["data"].values():
                for message in update.get("messages", []):
                    message.pretty_print()
    ```

### 아키텍처 이해하기

시스템에는 세 계층이 있습니다. 맨 아래 계층에는 정확한 형식을 요구하는 엄격한 API 도구가 있습니다. 중간 계층에는 자연어를 받아 구조화된 API 호출로 변환하고 자연어 확인 메시지를 반환하는 서브에이전트가 있습니다. 맨 위 계층에는 고수준 역량으로 라우팅하고 결과를 종합하는 슈퍼바이저가 있습니다.

이러한 관심사 분리에는 여러 이점이 있습니다. 각 계층의 책임이 분명하고, 기존 도메인에 영향을 주지 않고 새 도메인을 추가할 수 있으며, 각 계층을 독립적으로 테스트하고 반복해서 개선할 수 있습니다.

## 6. 휴먼 인 더 루프 검토 추가하기

민감한 동작에는 [휴먼 인 더 루프 검토](../human-in-the-loop.md)를 통합하는 것이 현명할 수 있습니다. LangChain에는 도구 호출, 여기서는 서브에이전트가 호출하는 도구를 검토하는 [내장 미들웨어](../human-in-the-loop.md#configuring-interrupts)가 포함되어 있습니다.

두 서브에이전트에 모두 휴먼 인 더 루프 검토를 추가합니다.

- `create_calendar_event`와 `send_email` 도구가 중단하도록 설정하고 모든 [응답 타입](../human-in-the-loop.md)(`approve`, `edit`, `reject`)을 허용합니다
- [체크포인터](../short-term-memory.md)를 **최상위 에이전트에만** 추가합니다. 실행을 일시 정지하고 재개하는 데 필요합니다.

```python hl_lines="2 3 10 11 12 13 14 15 22 23 24 25 26 27 34"
from langchain.agents import create_agent
from langchain.agents.middleware import HumanInTheLoopMiddleware
from langgraph.checkpoint.memory import InMemorySaver

calendar_agent = create_agent(
    model,
    tools=[create_calendar_event, get_available_time_slots],
    system_prompt=CALENDAR_AGENT_PROMPT,
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={"create_calendar_event": True},
            description_prefix="Calendar event pending approval",
        ),
    ],
)

email_agent = create_agent(
    model,
    tools=[send_email],
    system_prompt=EMAIL_AGENT_PROMPT,
    middleware=[
        HumanInTheLoopMiddleware(
            interrupt_on={"send_email": True},
            description_prefix="Outbound email pending approval",
        ),
    ],
)

supervisor_agent = create_agent(
    model,
    tools=[schedule_event, manage_email],
    system_prompt=SUPERVISOR_PROMPT,
    checkpointer=InMemorySaver(),
)
```

쿼리를 다시 실행합니다. 이후에 접근할 수 있도록 인터럽트 이벤트를 리스트에 모읍니다.

```python
query = (
    "Schedule a meeting with the design team next Tuesday at 2pm for 1 hour, "
    "and send them an email reminder about reviewing the new mockups."
)

config = {"configurable": {"thread_id": "6"}}

interrupts = []
for step in supervisor_agent.stream(
    {"messages": [{"role": "user", "content": query}]},
    config,
    stream_mode="updates",
    version="v2",
):
    for update in step["data"].values():
        if isinstance(update, dict):
            for message in update.get("messages", []):
                message.pretty_print()
        else:
            interrupt_ = update[0]
            interrupts.append(interrupt_)
            print(f"\nINTERRUPTED: {interrupt_.id}")
```

```
================================== Ai Message ==================================
Tool Calls:
  schedule_event (call_t4Wyn32ohaShpEZKuzZbl83z)
 Call ID: call_t4Wyn32ohaShpEZKuzZbl83z
  Args:
    request: Schedule a meeting with the design team next Tuesday at 2pm for 1 hour.
  manage_email (call_JWj4vDJ5VMnvkySymhCBm4IR)
 Call ID: call_JWj4vDJ5VMnvkySymhCBm4IR
  Args:
    request: Send an email reminder to the design team about reviewing the new mockups before our meeting next Tuesday at 2pm.

INTERRUPTED: 4f994c9721682a292af303ec1a46abb7

INTERRUPTED: 2b56f299be313ad8bc689eff02973f16
```

이번에는 실행이 중단되었습니다. 인터럽트 이벤트를 살펴봅니다.

```python
for interrupt_ in interrupts:
    for request in interrupt_.value["action_requests"]:
        print(f"INTERRUPTED: {interrupt_.id}")
        print(f"{request['description']}\n")
```

```
INTERRUPTED: 4f994c9721682a292af303ec1a46abb7
Calendar event pending approval

Tool: create_calendar_event
Args: {'title': 'Meeting with the Design Team', 'start_time': '2024-06-18T14:00:00', 'end_time': '2024-06-18T15:00:00', 'attendees': ['design team']}

INTERRUPTED: 2b56f299be313ad8bc689eff02973f16
Outbound email pending approval

Tool: send_email
Args: {'to': ['designteam@example.com'], 'subject': 'Reminder: Review New Mockups Before Meeting Next Tuesday at 2pm', 'body': "Hello Team,\n\nThis is a reminder to review the new mockups ahead of our meeting scheduled for next Tuesday at 2pm. Your feedback and insights will be valuable for our discussion and next steps.\n\nPlease ensure you've gone through the designs and are ready to share your thoughts during the meeting.\n\nThank you!\n\nBest regards,\n[Your Name]"}
```

인터럽트 ID는 실행할 때마다 바뀌므로, 결정을 고를 때는 동작 요청의 도구 이름으로 매칭하고, [`Command`](https://reference.langchain.com/python/langgraph/types/Command)를 보낼 때는 인터럽트 ID를 재개 맵의 키로 사용하세요. 자세한 내용은 [휴먼 인 더 루프 안내서](../human-in-the-loop.md)를 참고하세요. 여기서는 예시로 캘린더 이벤트를 수락하고 발신 이메일의 제목은 편집합니다.

```python hl_lines="1 20"
from langgraph.types import Command

resume = {}
for interrupt_ in interrupts:
    action_request = interrupt_.value["action_requests"][0]
    if action_request["name"] == "send_email":
        # Edit email
        edited_action = {
            "name": action_request["name"],
            "args": {**action_request["args"], "subject": "Mockups reminder"},
        }
        resume[interrupt_.id] = {
            "decisions": [{"type": "edit", "edited_action": edited_action}]
        }
    else:
        resume[interrupt_.id] = {"decisions": [{"type": "approve"}]}

interrupts = []
for step in supervisor_agent.stream(
    Command(resume=resume),
    config,
    stream_mode="updates",
    version="v2",
):
    for update in step["data"].values():
        if isinstance(update, dict):
            for message in update.get("messages", []):
                message.pretty_print()
        else:
            interrupt_ = update[0]
            interrupts.append(interrupt_)
            print(f"\nINTERRUPTED: {interrupt_.id}")
```

```
================================= Tool Message =================================
Name: schedule_event

Your meeting with the design team has been scheduled for next Tuesday, June 18th, from 2:00 pm to 3:00 pm.
================================= Tool Message =================================
Name: manage_email

Your email reminder to the design team has been sent. Here’s what was sent:

- Recipient: designteam@example.com
- Subject: Mockups reminder
- Body: A reminder to review the new mockups before the meeting next Tuesday at 2pm, with a request for feedback and readiness for discussion.

Let me know if you need any further assistance!
================================== Ai Message ==================================

- Your meeting with the design team has been scheduled for next Tuesday, June 18th, from 2:00 pm to 3:00 pm.
- An email reminder has been sent to the design team about reviewing the new mockups before the meeting.

Let me know if you need any further assistance!
```

입력한 내용으로 실행이 진행됩니다.

## 7. 고급: 정보 흐름 제어하기

기본적으로 서브에이전트는 슈퍼바이저에게서 요청 문자열만 받습니다. 대화 이력이나 사용자 선호 같은 추가 컨텍스트를 전달하고 싶을 수 있습니다.

### 서브에이전트에 추가 대화 컨텍스트 전달하기

```python
from langchain.tools import tool, ToolRuntime

@tool
def schedule_event(
    request: str,
    runtime: ToolRuntime
) -> str:
    """Schedule calendar events using natural language."""
    # Customize context received by sub-agent
    original_user_message = next(
        message for message in runtime.state["messages"]
        if message.type == "human"
    )
    prompt = (
        "You are assisting with the following user inquiry:\n\n"
        f"{original_user_message.text}\n\n"
        "You are tasked with the following sub-request:\n\n"
        f"{request}"
    )
    result = calendar_agent.invoke({
        "messages": [{"role": "user", "content": prompt}],
    })
    return result["messages"][-1].text
```

이렇게 하면 서브에이전트가 전체 대화 컨텍스트를 볼 수 있으므로, "내일 같은 시간으로 잡아 줘"(이전 대화를 참조)와 같은 모호함을 해결하는 데 유용합니다.

!!! tip

    LangSmith 트레이스의 [채팅 모델 호출](https://smith.langchain.com/public/c7d54882-afb8-4039-9c5a-4112d0f458b0/r/6803571e-af78-4c68-904a-ecf55771084d)에서 서브에이전트가 받은 전체 컨텍스트를 볼 수 있습니다.

### 슈퍼바이저가 받는 것 제어하기

슈퍼바이저로 돌아가는 정보를 사용자 지정할 수도 있습니다.

```python
import json

@tool
def schedule_event(request: str) -> str:
    """Schedule calendar events using natural language."""
    result = calendar_agent.invoke({
        "messages": [{"role": "user", "content": request}]
    })

    # Option 1: Return just the confirmation message
    return result["messages"][-1].text

    # Option 2: Return structured data
    # return json.dumps({
    #     "status": "success",
    #     "event_id": "evt_123",
    #     "summary": result["messages"][-1].text
    # })
```

**중요:** 서브에이전트 프롬프트에서 최종 메시지에 모든 관련 정보가 담겨야 한다는 점을 강조하세요. 흔한 실패 유형은 서브에이전트가 도구 호출을 수행하고도 최종 응답에 결과를 포함하지 않는 것입니다.

## 8. 핵심 정리

슈퍼바이저 패턴은 각 계층의 책임이 명확한 추상화 계층을 만듭니다. 슈퍼바이저 시스템을 설계할 때는 명확한 도메인 경계에서 시작하고, 각 서브에이전트에 초점이 분명한 도구와 프롬프트를 제공하세요. 슈퍼바이저를 위해 명확한 도구 설명을 작성하고, 통합하기 전에 각 계층을 독립적으로 테스트하고, 구체적인 필요에 따라 정보 흐름을 제어하세요.

!!! tip

    **슈퍼바이저 패턴을 사용할 시점**

    서로 다른 도메인이 여러 개 있고(캘린더, 이메일, CRM, 데이터베이스), 각 도메인에 도구가 여러 개 있거나 로직이 복잡하고, 중앙 집중식 워크플로 제어를 원하고, 서브에이전트가 사용자와 직접 대화할 필요가 없을 때 슈퍼바이저 패턴을 사용하세요.

    도구가 몇 개뿐인 더 간단한 경우에는 단일 에이전트를 사용하세요. 에이전트가 사용자와 대화해야 하면 대신 [핸드오프](handoffs.md)를 사용하세요. 에이전트 사이의 대등한 협업에는 다른 다중 에이전트 패턴을 고려하세요.

## 다음 단계

에이전트 사이의 대화를 위한 [핸드오프](handoffs.md)를 알아보고, 정보 흐름을 세밀하게 조정하는 [컨텍스트 엔지니어링](../context-engineering.md)을 살펴보고, 여러 패턴을 비교하는 [다중 에이전트 개요](index.md)를 읽고, [LangSmith](https://smith.langchain.com)로 다중 에이전트 시스템을 디버깅하고 모니터링하세요.
