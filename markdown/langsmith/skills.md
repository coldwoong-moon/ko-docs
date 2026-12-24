<!-- 원문: https://docs.langchain.com/langsmith/skills | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LangSmith 스킬

코딩 에이전트가 LangSmith에서 에이전트를 추적하고, 평가하고, 모니터링할 수 있도록 LangChain Skills를 설치합니다.

Agent Skills는 코딩 에이전트를 위한 지침을 묶은, 필요할 때 사용하는 재사용 가능한 기능입니다. [`langchain-skills`](https://github.com/langchain-ai/langchain-skills) 플러그인에는 LangSmith를 사용하기 위한 스킬이 포함되어 있습니다. 추적 추가, 데이터셋과 평가자 구축, 실험 실행, 프로덕션 에이전트 모니터링을 다룹니다. 같은 플러그인에서 LangChain, LangGraph, Deep Agents로 에이전트를 만드는 방법도 다룹니다. 터미널에서 LangSmith 데이터를 직접 다루려면 [LangSmith CLI](langsmith-cli.md)를 사용하세요.

스킬 구성은 릴리스마다 바뀝니다. 현재 목록은 [`skills` 디렉터리](https://github.com/langchain-ai/langchain-skills/tree/main/skills)를 둘러보거나 에이전트에서 스킬을 나열해 확인하세요.

!!! note

    LangSmith 스킬은 더 이상 업데이트되지 않는 사용 중단된 `langsmith-skills` 저장소에서 `langchain-skills`로 옮겨졌습니다. 전환하려면 [`langsmith-skills`에서 마이그레이션하기](#migrate-from-langsmith-skills)를 참고하세요.

## 플러그인 설치하기

이 플러그인은 스킬과 함께 LangChain 문서 및 API 레퍼런스에 대한 MCP 연결을 제공합니다. 플러그인을 설치하는 것이 권장 방법입니다.

=== "Claude Code"

    ```text
    /plugin marketplace add langchain-ai/langchain-skills
    /plugin install langchain-skills@langchain-skills
    ```

=== "Codex"

    ```bash
    codex plugin marketplace add langchain-ai/langchain-skills
    codex plugin add langchain-skills@langchain-skills
    ```

=== "Deep Agents Code"

    ```bash
    dcode plugin marketplace add langchain-ai/langchain-skills
    dcode plugin install langchain-skills@langchain-skills
    ```

Claude Code 명령은 Claude Code 세션 안에서 실행하세요. Claude Code v2.1.292 이상에서는 대신 셸에서 명령 하나로 설치할 수 있습니다.

```bash
claude plugin install langchain-skills --marketplace langchain-ai/langchain-skills
```

## 자동 업데이트 켜기

스킬은 자주 바뀝니다. 에이전트가 오래된 사본 대신 최신 지침을 불러오도록 자동 업데이트를 켜세요.

- **Claude Code**: Claude Code는 서드파티 마켓플레이스의 자동 업데이트를 꺼 둡니다. `/plugin`을 실행하고 **Marketplaces**로 이동해 `langchain-skills`를 선택한 다음 **Enable auto-update**를 선택하세요. 즉시 업데이트하려면 `/plugin marketplace update langchain-skills`를 실행합니다.
- **Deep Agents Code**: 이 플러그인은 백그라운드 업데이트를 사용하도록 설정되어 있습니다. 업데이트 후 `/reload`를 실행하거나 새 세션을 시작하세요.
- **Codex**: 로컬 Git 마켓플레이스 설치에는 문서화된 자동 업데이트 설정이 없습니다. 업데이트하려면 `codex plugin marketplace upgrade langchain-skills`를 실행하세요.

업데이트한 뒤에는 새 에이전트 세션을 시작해 업데이트된 스킬을 불러오세요. 스크립트 설정과 관리형 워크스페이스는 저장소 README의 [Updates](https://github.com/langchain-ai/langchain-skills#updates)를 참고하세요.

## 스킬만 설치하기

플러그인 없이 스킬을 설치하려면 `npx skills`를 사용합니다. 이 방법으로는 문서 MCP 서버가 등록되지 않습니다.

=== "Local (current project)"

    ```bash
    npx skills add langchain-ai/langchain-skills --skill '*' --yes
    ```

=== "Global (all projects)"

    ```bash
    npx skills add langchain-ai/langchain-skills --skill '*' --yes --global
    ```

=== "Link to a specific agent (for example, Claude Code)"

    ```bash
    npx skills add langchain-ai/langchain-skills --agent claude-code --skill '*' --yes --global
    ```

!!! tip

    `npx skills`는 자동으로 업데이트되지 않습니다. 업데이트하려면 `npx skills update`를 실행한 다음 새 에이전트 세션을 시작하세요.

다른 에이전트나 복제한 체크아웃에서 설치하는 방법은 저장소 README의 [Installation](https://github.com/langchain-ai/langchain-skills#installation)을 참고하세요.

## LangSmith에 연결하기

플러그인이나 스킬을 설치하는 데는 LangSmith API 키가 필요하지 않습니다. 코딩 에이전트가 LangSmith 워크스페이스를 쿼리하거나 관리하게 하려면 같은 컴퓨터에 [LangSmith CLI](langsmith-cli.md#install)를 설치하고 인증하세요.

```bash
langsmith auth login
```

인증할 때 원하는 워크스페이스를 선택하세요. 셀프 호스팅 인스턴스와 프로필은 [인증](langsmith-cli.md#authenticate)을 참고하세요.

직접 만든 애플리케이션을 추적하거나 평가하려면 [LangSmith API 키](create-account-api-key.md)로 LangSmith SDK를 설정하세요. 키를 `LANGSMITH_API_KEY` 환경 변수로 설정하고 소스 관리에 포함하지 마세요.

## `langsmith-skills`에서 마이그레이션하기

에이전트가 겹치는 두 벌의 지침을 불러오지 않도록 `langchain-skills`를 설치하기 전에 `langsmith-skills` 스킬을 제거하세요.

- **Claude Code 플러그인**: `claude plugin marketplace remove langsmith-skills`를 실행합니다. 플러그인도 함께 제거됩니다.
- **`npx skills`**: 다음 명령을 한 번 실행한 다음, 스킬을 설치한 각 프로젝트에서 `--global` 없이 다시 실행합니다.

    ```bash
    npx skills remove langsmith-trace langsmith-dataset langsmith-evaluator \
      langsmith-custom-apps langsmith-experiment-diagnosis \
      langsmith-graph-evaluator langsmith-online-eval-engineering --global --yes
    ```

- **`install.sh` 또는 복사한 폴더**: `~/.claude/skills/`, `.claude/skills/`, `~/.agents/skills/`, `.agents/skills/`처럼 스킬을 설치한 각 디렉터리에서 `langsmith-*` 폴더를 삭제합니다.

설치 방법별 정확한 명령은 저장소 README의 [Migrate from the standalone skills](https://github.com/langchain-ai/langchain-skills#migrate-from-the-standalone-skills)를 참고하세요. 그런 다음 [플러그인을 설치](#install-the-plugin)하고 [자동 업데이트를 켜세요](#turn-on-auto-update).
