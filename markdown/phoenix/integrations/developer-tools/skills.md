<!-- 원문: https://arize.com/docs/phoenix/integrations/developer-tools/skills | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 스킬

추적, 평가, 오류 분석, CLI에 대한 Phoenix의 규칙을 코딩 에이전트에 가르쳐 처음부터 제대로 하게 합니다.

스킬은 앱을 계측하거나 평가자를 작성하는 등 작업이 스킬과 맞을 때 코딩 에이전트가 불러오는 지시 모음입니다. Phoenix의 공개 스킬은 [Phoenix 저장소](https://github.com/Arize-ai/phoenix/tree/main/skills)에 있습니다.

## 스킬 얻기

플러그인이나 MCP 서버로 [에이전트를 연결했다면](coding-agents.md) 이미 스킬이 있습니다. 더 설치할 것이 없습니다.

| 에이전트 연결 방식 | 얻는 스킬 | 최신 상태를 유지하는 방식 |
| --- | --- | --- |
| [MCP 서버](../mcp.md) | `phoenix-cli`를 제외한 모든 공개 스킬 | Phoenix와 함께 배포되므로 연결한 Phoenix 서버의 버전과 맞습니다. |
| [Claude Code, Codex, Cursor 플러그인](coding-agents.md#plugins) | 모든 공개 스킬(파일) | 플러그인을 업데이트하면 업데이트됩니다. |
| `npx skills add` | 선택한 스킬(파일) | 사본입니다. 업데이트하려면 명령을 다시 실행하세요. |

MCP 서버는 에이전트에 따라 두 가지 방법 중 하나로 스킬을 전달합니다.

- **네이티브 MCP 스킬.** [MCP 스킬 확장](https://modelcontextprotocol.io/extensions/skills/overview)을 지원하는 에이전트는 서버의 스킬을 로컬 스킬 옆에 나열하고 로컬 스킬처럼 불러옵니다. [VS Code](https://code.visualstudio.com/updates/v1_147)와 [Claude Code](https://code.claude.com/docs/en/mcp#use-skills-from-mcp-servers)가 지원합니다. 버전, 설정, 플랜 요구 사항은 해당 문서를 참고하세요.
- **`load_skill` 도구.** 다른 에이전트는 연결할 때 서버가 보내는 지시에서 각 스킬의 이름과 설명을 읽습니다. 에이전트는 작업에 필요할 때만 `load_skill`로 스킬의 전체 지시를 불러옵니다.

직접 만든 [사용자 지정 스킬](#add-your-own-skills)도 같은 방식으로 에이전트에 전달됩니다.

`phoenix-cli`는 셸에서 `px` 명령을 실행하므로 MCP로 제공되지 않습니다. 사용하려면 파일로 설치하세요.

## 스킬을 파일로 설치하기

`.claude/skills/` 같은 에이전트의 스킬 디렉터리에 스킬을 설치하려면 다음을 실행합니다.

```bash
npx skills add Arize-ai/phoenix
```

명령은 어떤 스킬을 어떤 에이전트에 설치할지 묻습니다. 스킬 하나만 설치하려면 `--skill`을 추가하세요(예: `--skill phoenix-cli`).

에이전트가 MCP를 지원하지 않거나, 플러그인 없이 [Phoenix CLI](cli.md)를 사용하면서 `phoenix-cli` 스킬을 원할 때 스킬을 파일로 설치하세요. 파일과 MCP 서버가 모두 있는 에이전트에는 MCP 스킬이 두 출처에서 보입니다. 이는 정상입니다. 두 사본이 다르면 MCP 사본이 Phoenix 서버와 맞는 것입니다.

## 에이전트가 스킬로 할 수 있는 일

- **[phoenix-cli](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-cli/SKILL.md)**

    `px` CLI로 LLM 앱을 디버깅합니다. 트레이스, 실험, 데이터셋, 프롬프트를 다룹니다. 플러그인과 파일 설치에서만 제공됩니다.

- **[phoenix-error-analysis](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-error-analysis/SKILL.md)**

    샘플링한 트레이스를 읽고, 자유 형식 메모를 작성한 다음, 평가 대상과 수정 우선순위를 정하는 실패 분류 체계로 묶습니다.

- **[phoenix-evals](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-evals/SKILL.md)**

    코드 기반 워크플로와 심사자로서의 LLM 워크플로 전반에서 AI/LLM 앱의 평가자를 만들고 실행합니다.

- **[phoenix-experiments](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-experiments/SKILL.md)**

    데이터셋과 실험으로 LLM 앱이나 프롬프트의 변경을 테스트하고, 실행을 비교해 무엇을 배포할지 결정합니다.

- **[phoenix-judge-alignment](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-judge-alignment/SKILL.md)**

    심사자로서의 LLM 평가자를 사람이 단 레이블과 비교해 확인하고, 프롬프트를 수정하고, 신뢰할지 결정합니다.

- **[phoenix-tracing](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-tracing/SKILL.md)**

    Python과 TypeScript에서 OpenInference 추적 컨벤션과 계측을 구현합니다.

- **[phoenix-harbor](https://github.com/Arize-ai/phoenix/blob/main/skills/phoenix-harbor/SKILL.md)**

    Harbor 에이전트 평가를 설정하고 그 Phoenix 실험, 점수, ATIF 트레이스를 해석합니다.

`phoenix-error-analysis`를 사용하는 프롬프트 예시는 다음과 같습니다.

```text
Review the last 50 traces in my support-agent project and tell me what categories of failures we have
```

## 더 알아보기

- [코딩 에이전트 연결하기](coding-agents.md)는 각 에이전트의 권장 설정을 제공합니다.
- [Phoenix CLI](cli.md)는 `phoenix-cli` 스킬이 에이전트에 사용법을 가르치는 도구입니다.
- [Agent Skills 명세](https://agentskills.io/specification)는 이 스킬이 따르는 형식입니다.

## 자체 스킬 추가하기

Phoenix 서버에서 `PHOENIX_SKILLS_PATHS`를 자체 [Agent Skills](https://agentskills.io/specification)가 있는 하나 이상의 디렉터리로 설정하세요. MCP 서버가 내장 스킬과 함께 제공합니다.

```bash
PHOENIX_SKILLS_PATHS=/opt/skills/team-analysis,/srv/agents/skills
```

각 스킬은 `SKILL.md` 프런트매터의 `name`과 이름이 같은 디렉터리이며, 프런트매터에는 `description`도 필요합니다. MCP 서버는 스킬의 `SKILL.md`와 `references/` 아래의 파일을 제공합니다. 스킬이 `skills/list`에도 나타나려면 [Agent Skills 명세](https://agentskills.io/specification)를 따라야 합니다. 예를 들어 `name`은 소문자, 숫자, 단일 하이픈을 사용하는 64자 이하여야 하고 양 끝에 하이픈이 없어야 하며, `description`은 1,024자 이하여야 합니다. 스킬이 이 규칙을 어기면 서버가 경고를 기록하고 `load_skill`로만 제공합니다.

## 다음 단계

- [추적 설정하기](../../get-started/get-started-tracing.md): 고객 지원 에이전트를 추적하고 첫 번째 트레이스를 Phoenix로 보냅니다.
- [MCP 서버](../mcp.md): 코딩 에이전트를 실시간 Phoenix 데이터에 연결합니다.
