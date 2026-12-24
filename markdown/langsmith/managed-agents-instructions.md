<!-- 원문: https://docs.langchain.com/langsmith/python/managed-agents-instructions | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Managed Agents에 지침 추가하기

instructions.md에서 관리형 에이전트의 시스템 프롬프트를 정의합니다.

지침은 항상 적용되는 에이전트 동작을 정의합니다. 지침은 에이전트 시스템 프롬프트의 핵심을 이룹니다.

!!! note

    LangSmith Managed Agents는 [LangSmith Cloud](cloud.md), [Bring Your Own Cloud (BYOC)](byoc.md), [셀프 호스팅 LangSmith v0.18 이상](managed-agents-deploy.md#select-a-self-hosted-instance)에서 [베타](release-stages.md)로 제공됩니다. BYOC에는 Managed Agents CLI와 SDK v0.10 이상을, 셀프 호스팅에는 v0.11 이상을 사용하세요.

에이전트의 지침을 프로젝트 루트의 `instructions.md`에 넣습니다.

```text
my-agent/
  instructions.md
```

전체 프로젝트 구성은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.

## 지침 추가하기

`instructions.md`를 만들거나 수정해 에이전트의 역할, 동작, 제약, 도구 사용 안내를 정의합니다.

```markdown title="instructions.md"
# Assistant

You are a helpful assistant.
```

LangSmith Managed Agents는 실행할 때마다 에이전트의 시스템 프롬프트에 지침을 삽입합니다.
에이전트는 런타임에 이 지침을 수정할 수 없습니다.

## 배포

`mda deploy`를 실행하면 LangSmith Managed Agents가 `instructions.md`를 에이전트의 [Context Hub](managed-agents-context-hub.md)로 동기화합니다.

그런 다음 LangSmith UI에서 지침을 편집하면 변경 사항이 에이전트에 적용됩니다.

이후 배포할 때 프로젝트의 사본을 다시 동기화하므로, 오래 유지할 변경 사항은 저장소의 `instructions.md` 파일을 원본(source of truth)으로 삼는 것이 가장 좋습니다.

무엇이 동기화되고 무엇이 동기화되지 않는지, 배포에서 저장소를 여는 방법은 무엇인지는 [Context Hub](managed-agents-context-hub.md)를 참고하세요.

## 지침을 사용하는 경우

| 개념 | 역할 | 로드 시점 |
| --- | --- | --- |
| **지침** | 항상 적용되는 시스템 프롬프트 | 실행할 때마다 |
| **[스킬](managed-agents-skills.md)** | 작업별 절차 | 에이전트가 선택할 때 |
| **[메모리](managed-agents-memory.md)** | 에이전트가 갱신할 수 있는 지식 | 지속 메모리가 활성화되었을 때 |

자세한 내용은 [프로젝트 구조](managed-agents-project-structure.md)를 참고하세요.
