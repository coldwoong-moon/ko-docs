<!-- 원문: https://docs.langchain.com/oss/python/langchain/multi-agent/skills | LangChain 1.7.1 | 라이선스: MIT | 번역 상태: 완료 -->

# 스킬

**스킬** 아키텍처에서는 특화된 역량을 [에이전트의](../agents.md) 동작을 보강하는 호출 가능한 "스킬"로 묶습니다. 스킬은 주로 에이전트가 필요할 때 호출할 수 있는 프롬프트 중심의 특화입니다.
내장된 스킬 지원은 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/skills)를 참고하세요.

!!! tip

    이 패턴은 문서의 점진적 공개에 도구 호출을 사용하는 [Agent Skills](https://agentskills.io/) 및 (Jeremy Howard가 소개한) [llms.txt](https://llmstxt.org/)와 개념적으로 동일합니다. 스킬 패턴은 점진적 공개를 문서 페이지뿐 아니라 특화된 프롬프트와 도메인 지식에 적용합니다.

    LangChain 생태계 작업에서 에이전트의 성능을 높이는, 바로 사용할 수 있는 스킬은 [LangChain Skills](https://github.com/langchain-ai/langchain-skills) 저장소를 참고하세요.

```mermaid
graph LR
    A[User] --> B[Agent]
    B --> C[Skill A]
    B --> D[Skill B]
    B --> E[Skill C]
    B --> A

    classDef trigger fill:#F6FFDB,stroke:#6E8900,stroke-width:2px,color:#2E3900
    classDef process fill:#E5F4FF,stroke:#006DDD,stroke-width:2px,color:#030710

    class A trigger
    class B,C,D,E process
```

## 주요 특성

* 프롬프트 중심 특화: 스킬은 주로 특화된 프롬프트로 정의됩니다
* 점진적 공개: 스킬은 컨텍스트나 사용자의 필요에 따라 사용할 수 있게 됩니다
* 팀 분산: 여러 팀이 스킬을 독립적으로 개발하고 유지 관리할 수 있습니다
* 가벼운 조합: 스킬은 완전한 서브에이전트보다 간단합니다
* 참조 인식: 스킬은 스크립트, 템플릿, 기타 리소스를 참조할 수 있습니다

## 사용 시점

가능한 특화가 많은 단일 [에이전트](../agents.md)를 원하거나, 스킬 사이에 특정 제약을 강제할 필요가 없거나, 여러 팀이 역량을 독립적으로 개발해야 할 때 스킬 패턴을 사용하세요. 흔한 예로는 코딩 어시스턴트(언어나 작업별 스킬), 지식 베이스(도메인별 스킬), 창작 어시스턴트(형식별 스킬)가 있습니다.

## 기본 구현

```python
from langchain.tools import tool
from langchain.agents import create_agent

@tool
def load_skill(skill_name: str) -> str:
    """Load a specialized skill prompt.

    Available skills:
    - write_sql: SQL query writing expert
    - review_legal_doc: Legal document reviewer

    Returns the skill's prompt and context.
    """
    # Load skill content from file/database
    ...

agent = create_agent(
    model="gpt-6.1-sol",
    tools=[load_skill],
    system_prompt=(
        "You are a helpful assistant. "
        "You have access to two skills: "
        "write_sql and review_legal_doc. "
        "Use load_skill to access them."
    ),
)
```

전체 구현은 아래 튜토리얼을 참고하세요.

- **[튜토리얼: 필요할 때 불러오는 스킬로 SQL 어시스턴트 만들기](skills-sql-assistant.md)**

    에이전트가 특화된 프롬프트와 스키마를 처음부터가 아니라 필요할 때 불러오는, 점진적 공개를 사용하는 스킬을 구현하는 방법을 알아봅니다.

## 패턴 확장하기

사용자 지정 구현을 작성할 때 기본 스킬 패턴을 여러 방법으로 확장할 수 있습니다.

- **동적 도구 등록**: 점진적 공개를 상태 관리와 결합해 스킬을 불러올 때 새 [도구](../tools.md)를 등록합니다. 예를 들어 "database_admin" 스킬을 불러오면 특화된 컨텍스트를 추가하는 동시에 데이터베이스 전용 도구(백업, 복원, 마이그레이션)를 등록할 수 있습니다. 이는 다중 에이전트 패턴 전반에서 사용되는 것과 같은 도구 및 상태 메커니즘, 즉 도구가 상태를 업데이트해 에이전트 역량을 동적으로 바꾸는 방식을 사용합니다.

- **계층적 스킬**: 스킬은 트리 구조로 다른 스킬을 정의해 중첩된 특화를 만들 수 있습니다. 예를 들어 "data_science" 스킬을 불러오면 "pandas_expert", "visualization", "statistical_analysis" 같은 하위 스킬을 사용할 수 있게 될 수 있습니다. 각 하위 스킬은 필요에 따라 독립적으로 불러올 수 있으므로 도메인 지식을 세밀하게 점진적으로 공개할 수 있습니다. 이 계층적 접근법은 필요할 때 발견하고 불러올 수 있는 논리적 그룹으로 역량을 구성해 큰 지식 베이스를 관리하는 데 도움이 됩니다.

- **참조 인식**: 각 스킬에는 프롬프트가 하나뿐이지만, 이 프롬프트는 다른 자산의 위치를 참조하고 에이전트가 그 자산을 언제 사용해야 하는지에 대한 정보를 제공할 수 있습니다.
    그 자산이 관련 있게 되면 에이전트는 해당 파일이 존재한다는 것을 알고 작업을 완료하는 데 필요한 만큼 메모리로 읽어 들입니다.
    이 역시 점진적 공개 패턴을 따르며 컨텍스트 윈도의 정보를 제한합니다.
