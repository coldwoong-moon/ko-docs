<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-skills | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 스킬 추가하기

재사용할 수 있는 작업별 지침을 관리형 에이전트에 추가합니다.

스킬은 작업별 절차와 보조 파일을 재사용할 수 있는 디렉터리로 묶습니다. LangSmith Managed Agents는 스킬을 자동으로 찾습니다. 에이전트는 작업이 프런트매터의 설명과 일치할 때만 스킬의 전체 내용을 로드합니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

각 스킬을 프로젝트 루트의 `skills/` 아래에 넣습니다.

```text
my-agent/
  agent.py
  skills/
    research/
      SKILL.md
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

## 스킬 추가하기

작업이 프런트매터의 설명과 일치할 때만 에이전트가 따라야 하는 절차에 스킬을 사용합니다.

1. **스킬 디렉터리 만들기**

    각 스킬 디렉터리에는 `name`과 `description` 프런트매터가 있는 `SKILL.md` 파일이 필요합니다.

    ```markdown title="skills/research/SKILL.md"
    ---
    name: research
    description: Gather and synthesize context before answering complex questions.
    ---

    # Research

    Use this skill when a task needs more than a direct answer.

    1. Identify what information is missing.
    2. Use `query_db` to look up relevant records.
    3. Summarize findings before responding to the user.
    ```

    스킬 작성 패턴과 전체 형식은 [스킬](https://docs.langchain.com/oss/python/deepagents/skills)을 참고하세요.

    점진적 공개(progressive disclosure)를 이해하려면 [에이전트가 스킬을 사용하는 방식](#how-the-agent-uses-skills)을 참고하세요.

2. **보조 파일 추가하기(선택)**

    스킬 디렉터리에는 보조 스크립트, 참고 파일, 템플릿도 넣을 수 있습니다. 에이전트가 언제 사용할지 알 수 있도록 `SKILL.md`에서 이 파일들을 언급하세요.

    ```text
    skills/
      research/
        SKILL.md
        templates/
          report.md
        scripts/
          fetch_sources.py
    ```

## 에이전트가 스킬을 사용하는 방식

시작할 때 에이전트는 각 스킬의 `name`과 `description`을 봅니다. 작업이 스킬의 설명과 일치하면 에이전트는 전체 `SKILL.md`를 읽고 그 지침을 따릅니다. 보조 파일은 필요할 때만 로드됩니다.

에이전트는 런타임에 스킬을 수정할 수 없습니다.

## 배포

`mda deploy`를 실행하면 LangSmith Managed Agents가 `skills/` 아래의 모든 UTF-8 파일을 에이전트의 [Context Hub](managed-agents-context-hub.md)로 동기화합니다.

그런 다음 LangSmith UI에서 스킬을 편집하고 그 변경 사항을 에이전트에 적용할 수 있습니다.

이후 배포할 때 프로젝트의 사본을 다시 동기화하고 로컬에 없는 배포된 스킬 파일은 제거하므로, 오래 유지할 변경 사항은 저장소의 스킬 파일을 원본으로 삼는 것이 가장 좋습니다.

무엇이 동기화되고 무엇이 동기화되지 않는지, 배포에서 저장소를 여는 방법은 무엇인지는 [Context Hub](managed-agents-context-hub.md)를 참고하세요.

## 스킬을 사용하는 경우

| 개념 | 역할 | 로드 시점 |
| --- | --- | --- |
| **[지침](managed-agents-instructions.md)** | 항상 적용되는 시스템 프롬프트 | 실행할 때마다 |
| **스킬** | 작업별 절차 | 에이전트가 선택할 때 |
| **[메모리](managed-agents-memory.md)** | 에이전트가 갱신할 수 있는 지식 | 지속 메모리가 활성화되었을 때 |

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요. 스킬을 많이 포함한 완전한 프로젝트는 [디자인 에이전트](managed-agents-design-agent.md) 및 [Persistent Agent](https://github.com/langchain-samples/Persistent-Agent) 템플릿을 참고하세요.
