<!-- 원문: https://docs.langchain.com/langsmith/fleet/skills | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 스킬

스킬을 사용하여 에이전트에 특정 기능에 대한 접근 권한을 제공합니다.

스킬은 에이전트에 전문 워크플로와 도메인 지식을 제공하는 재사용 가능한 기능입니다. 각 스킬은 에이전트의 장기 메모리 `memories/skills/<skill-name>`에 저장됩니다. 스킬의 이름과 설명은 에이전트가 시작될 때 로드됩니다. 이 정보를 바탕으로 에이전트는 스킬을 사용할지 결정할 수 있습니다. 전체 스킬 파일은 에이전트가 현재 작업과 관련이 있다고 판단할 때만 로드됩니다. 참조된 추가 리소스도 관련성이 생기면 에이전트가 로드할 수 있습니다.

스킬을 사용하면 다음과 같은 도움이 됩니다.

- 현재 작업과 관련된 컨텍스트만 제공하여 토큰 사용량을 절약합니다.
- 시스템 프롬프트에 컨텍스트가 지나치게 많아져 환각이나 잘못된 응답으로 이어지는 것을 방지합니다.

!!! info

    Fleet 스킬은 [Deep Agents](https://docs.langchain.com/oss/python/deepagents/skills)를 기반으로 하며 [Agent Skills 명세](https://agentskills.io/specification)를 따릅니다. 스킬 구조, `SKILL.md` 형식, 작성 모범 사례에 대한 자세한 내용은 [Deep Agents 스킬 문서](https://docs.langchain.com/oss/python/deepagents/skills)를 참고하세요.

## 비공개 스킬과 공유 스킬

스킬은 단일 에이전트에 **비공개**이거나 워크스페이스 전체에 **공유**될 수 있습니다.

- **비공개 스킬**: 해당 스킬이 속한 에이전트에만 비공개이며 에이전트의 장기 메모리에 저장됩니다.
- **공유 스킬**: 워크스페이스와 공유되며 [**Skills**](https://smith.langchain.com/agents/skills) 페이지에 나열됩니다.

    - 워크스페이스의 모든 에이전트에 표시됩니다.
    - 스킬을 만든 사용자만 편집하거나 삭제할 수 있습니다.
    - 워크스페이스의 모든 에이전트에 추가할 수 있으며 스킬이 업데이트되면 동기화 상태를 유지합니다.
    - 범용 채팅에서 자동으로 접근합니다.

## 효과적인 스킬 설명 작성하기

설명은 스킬이 하는 일을 나타내는 라벨이 아니라 스킬을 언제 사용해야 하는지에 대한 지침으로 작성하세요. 에이전트는 설명만을 기준으로 작업을 라우팅합니다. 스킬을 사용하기로 결정한 후에만 전체 스킬 파일을 읽습니다.

예를 들어 "Helps with email"(이메일을 도와줌) 대신 "Use when drafting, replying to, or summarizing emails. Covers tone adjustments, follow-up scheduling, and inbox triage."(이메일 초안을 작성하거나, 답장하거나, 요약할 때 사용. 어조 조정, 후속 일정 잡기, 받은편지함 분류를 다룸)라고 작성하세요.

설명이 너무 넓으면 스킬이 작업을 올바르게 처리할 수 있는데도 에이전트가 사용하지 않을 수 있습니다. 설명이 다른 스킬과 겹치면 에이전트가 잘못된 스킬로 라우팅하거나 선택하지 못할 수 있습니다. 스킬 라이브러리가 커지면 설명이 겹치는지 검토하고 모호한 설명은 범위를 좁히세요.

## 스킬 만들기

스킬을 만드는 방법은 두 가지입니다.

- **AI 사용**: 자연어로 스킬을 설명하면 에이전트가 대신 만들어 줍니다. 추가 리소스도 추가할 수 있습니다. 에이전트가 추가 파일을 인식하려면 `SKILL.md`에서 해당 파일을 참조해야 합니다.
- **수동**: `SKILL.md` 파일로 스킬을 만듭니다.

!!! note

    기본적으로 스킬은 해당 스킬이 속한 에이전트에 **비공개**이며 에이전트의 장기 메모리에 저장됩니다. [스킬을 워크스페이스와 공유](#share-a-skill)할 수 있습니다.

=== "With AI"

    [Fleet](https://smith.langchain.com/agents)에서 에이전트를 선택하고 스킬을 만들도록 프롬프트를 입력합니다.

    ??? note "에이전트가 웹을 사용하여 주제를 조사하도록 돕는 스킬을 만듭니다."

        에이전트가 웹을 사용하여 주제를 조사하도록 돕는 스킬을 만들어 줘. 주제, 사람, 회사, 기술, 이벤트를 조사하라는 요청이나 웹에서 정보를 수집하고 종합해야 하는 질문을 받았을 때 사용해. 뉴스 조회, 경쟁 분석, 배경 조사, 사실 확인 작업을 다뤄. 대부분의 쿼리에는 `tavily_web_search`를 우선 사용해.

    이전 대화를 언제든지 재사용 가능한 스킬로 바꿀 수도 있습니다. 작업을 완료한 후 에이전트에게 워크플로를 기록하도록 요청하세요.

    ??? note "이 대화를 재사용 가능한 스킬로 바꿉니다."

        방금 한 작업을 스킬로 만들어서 앞으로 반복할 수 있게 해 줘.

=== "From a template"

    1. [**Fleet > Skills**](https://smith.langchain.com/agents/skills)로 이동합니다.
    1. 사용 가능한 템플릿을 살펴보고 에이전트에 추가할 템플릿을 선택합니다.

=== "Manually"

    1. [Fleet](https://smith.langchain.com/agents)에서 에이전트를 선택합니다.
    1. 사이드바에서 **Knowledge** 서랍을 펼칩니다.
    1. **Skills** 섹션에서 **+ Add skill**을 클릭합니다.
    1. 스킬 이름, 설명, 지침을 입력합니다.

!!! tip

    새 에이전트를 만들 때 도움이 되는 스킬이 있으면 Fleet이 관련 스킬을 자동으로 생성합니다. 이 스킬은 기본적으로 비공개입니다. 에이전트 사이드바에서 [워크스페이스와 공유](#share-a-skill)할 수 있습니다.

## 반복되는 실수 고치기

에이전트가 실수하면 보통 그 자리에서 바로잡습니다. 스킬을 사용하면 이 방식이 달라집니다. 에이전트가 해당 유형의 작업을 만날 때마다 따라야 할 명시적인 규칙을 제공하므로 같은 실수가 다시 일어나지 않습니다.

에이전트가 작업을 잘못 처리하면 바로잡은 다음 그 수정 내용을 기록하도록 요청하세요.

??? note "이 수정 내용을 스킬로 기록합니다."

    이 수정 내용을 스킬로 만들어서 항상 이 방식으로 처리하게 해 줘.

에이전트는 올바른 동작을 담은 `SKILL.md`를 만듭니다. 이후 세션에서는 처음부터 추론하는 대신 해당 작업을 처리하기 전에 스킬을 읽습니다.

## 비공개 스킬 편집하기

1. [Fleet](https://smith.langchain.com/agents)에서 에이전트를 선택합니다.
1. 사이드바에서 **Knowledge** 서랍을 펼칩니다.
1. **Skills** 섹션에서 편집할 스킬을 선택합니다.
1. 스킬 이름, 설명 또는 지침을 업데이트합니다.

## 공유 스킬 편집하기

!!! note

    공유 스킬은 만든 사용자만 편집할 수 있습니다.

1. [**Fleet > Skills**](https://smith.langchain.com/agents/skills)로 이동합니다.
1. 편집할 스킬을 선택합니다.
1. 스킬 이름, 설명 또는 지침을 업데이트합니다.
1. **Save Changes**를 클릭합니다.

## 스킬 공유하기

1. [Fleet](https://smith.langchain.com/agents)에서 에이전트를 선택합니다.
1. 사이드바에서 **Knowledge** 서랍을 펼칩니다.
1. **Skills** 섹션에서 공유할 스킬을 선택합니다.
1. **Share**를 클릭합니다.

공유하면 스킬이 [**Skills**](https://smith.langchain.com/agents/skills) 페이지에 나타납니다. 에이전트 사이드바에서 워크스페이스의 모든 에이전트에 공유 스킬을 추가할 수 있으며, 범용 채팅은 공유 스킬을 자동으로 인식합니다.

!!! note

    공유 스킬을 만든 사람만 편집하거나 삭제할 수 있습니다.

## 비공개 스킬 삭제하기

비공개 스킬은 해당 에이전트의 메모리에 저장되므로 삭제하면 영구적으로 제거됩니다.

1. [Fleet](https://smith.langchain.com/agents)에서 에이전트를 선택합니다.
1. 사이드바에서 **Knowledge** 서랍을 펼칩니다.
1. **Skills** 섹션에서 삭제할 스킬의 아이콘을 클릭합니다.

## 공유 스킬 삭제하기

공유 스킬은 만든 사용자만 삭제할 수 있습니다.

!!! warning

    스킬을 삭제하면 워크스페이스와 이를 사용하는 모든 에이전트에서 제거됩니다. 이 작업은 되돌릴 수 없습니다.

1. [**Fleet > Skills**](https://smith.langchain.com/agents/skills)로 이동합니다.
1. 삭제할 스킬을 선택합니다.
1. **Delete skill** 아이콘을 클릭합니다.

## 로컬 개발에서 Fleet 스킬 사용하기

LangSmith CLI로 Fleet 워크스페이스에서 스킬을 다운로드하고 로컬에 설치하여 Claude Code, Cursor, Codex 같은 코딩 에이전트에서 사용하세요.

기본적으로 파일은 `~/.agents/skills/[skill-name]/`에 저장되고 `~/.claude/skills/[skill-name]/`에 심볼릭 링크로 연결됩니다.

```bash
langsmith fleet skills pull [skill-name] [flags]
```

| 플래그 | 설명 |
|------|-------------|
| `--global=false` | 홈 디렉터리 대신 프로젝트 수준 디렉터리(`.agents/` 및 `.claude/`)에 설치합니다. |
| `--agent` | 특정 에이전트(`claude`, `cursor`, `codex`)를 대상으로 합니다. |
| `--copy` | 심볼릭 링크 대신 파일을 복사합니다. |
| `--format pretty` | 설치된 스킬의 파일 트리를 표시합니다. |

예를 들면 다음과 같습니다.

```bash
$ langsmith fleet skills pull web-research --format pretty
Installed skill "web-research" to ~/.agents/skills/web-research
  Linked: ~/.claude/skills/web-research

web-research/
├── SKILL.md
└── references/
    └── search-tips.md
```
