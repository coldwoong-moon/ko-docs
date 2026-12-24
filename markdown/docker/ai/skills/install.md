<!-- 원문: https://docs.docker.com/ai/skills/install/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Docker Skills 설치하기

에이전트나 조직에서 관리하는 설치 방법을 선택하세요. 네이티브 플러그인, Gemini CLI 확장, 여러 클라이언트를 지원하는 스킬 CLI는 각각 별개의 옵션이며, 스킬 CLI가 사전 요구 사항은 아닙니다.

## Claude Code {#claude-code}

Claude Code에서 Docker의 마켓플레이스를 추가한 다음 플러그인을 설치합니다.

```text
/plugin marketplace add docker/skills
/plugin install docker-skills@docker
```

마켓플레이스 설정은 [Claude Code의 플러그인 문서](https://code.claude.com/docs/en/discover-plugins)를 참고하세요.

## GitHub Copilot CLI {#github-copilot-cli}

GitHub Copilot CLI에서 Docker의 마켓플레이스를 추가한 다음 플러그인을 설치합니다.

```console
$ copilot plugin marketplace add docker/skills
$ copilot plugin install docker-skills@docker
```

마켓플레이스 설정은 [Copilot CLI의 플러그인 문서](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/plugins-finding-installing)를 참고하세요.

## Cursor {#cursor}

Cursor에서 저장소 기반 마켓플레이스를 사용하려면 Teams 또는 Enterprise 요금제와 팀 마켓플레이스를 추가할 권한이 있는 사람(Enterprise의 경우 관리자)이 필요합니다. 그 사람에게 **Dashboard → Plugins & MCPs → Team Marketplaces → Add Marketplace**를 열고, **Import from Repo**를 선택하고, `https://github.com/docker/skills`를 입력하고, Docker 플러그인을 마켓플레이스에 추가하고, 접근 설정을 저장해 달라고 요청하세요. 마켓플레이스를 사용할 수 있게 되면 **Customize**를 열고, `docker-skills`를 찾아 **Install**을 선택하고, 프로젝트 또는 사용자 범위를 선택합니다. 팀에서 마켓플레이스를 가져올 수 없으면 [스킬 CLI](#skills-cli)를 사용하세요. 마켓플레이스 권한과 설치 모드는 [Cursor의 플러그인 안내](https://cursor.com/docs/plugins)를 참고하세요.

## Codex {#codex}

Codex CLI에서 Docker의 저장소를 플러그인 마켓플레이스로 추가합니다.

```console
$ codex plugin marketplace add docker/skills
```

Codex CLI에서 `/plugins`를 입력하고, Docker 마켓플레이스에서 `docker-skills` 플러그인을 찾아 플러그인 브라우저를 통해 설치합니다. 스킬을 사용하려면 새 세션을 시작하세요. 플러그인은 Codex CLI와 ChatGPT 데스크톱 앱에서 사용할 수 있으며 Codex IDE 확장에서는 사용할 수 없습니다. 클라이언트에서 플러그인을 사용할 수 없으면 [스킬 CLI](#skills-cli)를 사용하세요. [Codex 플러그인 안내](https://developers.openai.com/codex/plugins/)와 [마켓플레이스 설정](https://developers.openai.com/codex/plugins/build/)을 참고하세요.

## Gemini CLI {#gemini-cli}

저장소를 Gemini CLI 확장으로 설치합니다.

```console
$ gemini extensions install https://github.com/docker/skills
```

확장 구성은 [Gemini CLI 확장 문서](https://geminicli.com/docs/extensions/)를 참고하세요.

## Google Antigravity {#google-antigravity}

Antigravity는 작업 공간의 `.agents/skills/`에서 표준 `SKILL.md` 디렉터리를 읽습니다. 프로젝트 디렉터리에서 [스킬 CLI](#skills-cli)를 사용하고 Antigravity와 필요한 스킬을 선택합니다.

```console
$ npx skills add docker/skills --agent antigravity
```

또는 [검토된 Docker Skills 태그를 클론](#git-clone-or-manual-copy)하고, 선택한 각 디렉터리를 `skills/` 폴더에서 `<workspace-root>/.agents/skills/<skill-folder>/`로 복사하되 `SKILL.md`와 지원 파일을 함께 유지하세요. 다른 검색 위치는 Google의 [Antigravity 에이전트 스킬 문서](https://antigravity.google/docs/skills)를 참고하세요. Gemini CLI 확장은 별도의 설치 방법이며 Antigravity 플러그인이 아닙니다.

## 스킬 CLI를 사용하는 기타 지원 에이전트 {#skills-cli}

프로젝트 디렉터리에서 대화형 설치 프로그램을 실행합니다.

```console
$ npx skills add docker/skills
```

메시지가 표시되면 지원되는 에이전트와 필요한 스킬을 선택합니다. 기본 설치 범위는 프로젝트이며, 사용자 범위로 설치하려면 `--global`을 사용하세요. 지원되는 에이전트와 옵션은 [스킬 CLI 문서](https://skills.sh/docs)를 참고하세요.

## Docker Sandboxes {#docker-sandboxes}

!!! note "Note"

    `sbx skills` 설치 프로그램은 실험적이며 변경되거나 제거될 수 있습니다. 자동화하기 전에 설치된 릴리스에서 `sbx skills --help`를 확인하세요.

저장소에서 공유 샌드박스 스킬 저장소로 설치합니다.

```console
$ sbx skills add docker/skills
```

공유 저장소 관리, 마운트 동작, 호스트 가져오기는 [에이전트 스킬 공유](../../sandboxes-cli/workflows/agent-skills.md)를 참고하세요.

## Docker Agent {#docker-agent}

Docker Agent는 문서화된 [검색 경로](../docker-agent/features/skills/index.md)에 설치된 스킬을 사용하며, 스킬을 설치하거나 업데이트하지는 않습니다. [스킬 CLI](#skills-cli)로 설치하거나 [선택한 스킬을 복사](#git-clone-or-manual-copy)하여 이러한 경로 중 하나에 넣은 다음 `agent.yaml`에서 선택합니다.

```yaml
agents:
  root:
    model: dmr/ai/qwen3
    instruction: Help with Docker development tasks.
    skills: true
    toolsets:
      - type: filesystem
```

`skills: true`는 발견된 모든 스킬을 포함합니다. 선택을 제한하려면 스킬 이름 목록을 사용하세요. 경로와 구성은 [Docker Agent 스킬 검색](../docker-agent/features/skills/index.md)을 참고하세요.

## Git 클론 또는 수동 복사 {#git-clone-or-manual-copy}

관리형 설치 프로그램이 클라이언트에 맞지 않으면 검토된 Docker Skills의 [태그된 리비전](https://github.com/docker/skills/tags)을 선택하고 `vX.Y.Z`를 해당 태그로 바꿉니다.

```console
$ git clone --branch vX.Y.Z --depth 1 https://github.com/docker/skills.git
```

`skills/` 아래에서 선택한 각 디렉터리를 에이전트 문서에 나온 검색 경로로 복사합니다. `SKILL.md`와 모든 지원 파일을 함께 유지하세요.

## 설치 확인하기

먼저 상황에 맞게 설치된 플러그인 또는 확장 보기, `npx skills list`, `sbx skills ls`를 확인합니다. 수동으로 복사한 경우 대상 위치에 읽을 수 있는 `SKILL.md`와 지원 파일이 있는지 확인합니다. 이렇게 하면 파일이 설치되었는지는 확인할 수 있지만 에이전트가 스킬을 로드했는지는 확인할 수 없습니다.

새 에이전트 세션을 시작하고 스킬에 맞는 Docker 작업을 요청합니다. 예를 들어 “캐시 효율성과 비루트 실행 관점에서 내 Dockerfile을 검토해 줘. 설치된 스킬 중 어떤 것을 로드했는지 알려 주고 `SKILL.md` 경로를 보여 줘.”라고 요청합니다. 클라이언트가 스킬 활동을 표시하면 예상한 파일을 로드했는지 확인합니다. 그렇지 않으면 해당 파일의 특정 지침을 물어보고 설치된 사본과 비교합니다. 스킬을 사용할 수 없으면 설치 경로와 범위를 확인하세요.

## 업데이트 및 문제 해결

- 네이티브 플러그인과 확장은 해당 클라이언트로, CLI로 관리하는 스킬은 일치하는 범위에서 `npx skills update`로(사용자 범위에는 `--global` 추가), 저장소에서 설치한 샌드박스 스킬은 사용 가능한 경우 `sbx skills update`로 업데이트합니다. 호스트에서 가져온 샌드박스 스킬은 호스트 파일을 업데이트하고 `sbx skills import`를 다시 실행한 다음 샌드박스를 다시 시작합니다. Docker Agent는 발견된 파일을 관리하는 설치 프로그램에 의존합니다.
- 고정된 스냅샷이 필요하면 [Docker Skills 태그](https://github.com/docker/skills/tags)를 선택하고, 계속 바뀌는 저장소 URL 대신 해당 태그된 리비전을 사용합니다. 수동으로 복사한 디렉터리는 스스로 업데이트되지 않으므로, 검토된 다른 태그로 이동할 때는 디렉터리 전체를 교체합니다.
- 플러그인이나 확장이 나타나지 않으면 의도한 범위에서 활성화되어 있는지, 조직에서 해당 저장소를 허용하는지 확인합니다.
- 에이전트가 설치된 스킬을 찾지 못하면 검색 경로와 선택한 에이전트 및 범위를 확인한 다음 새 세션을 시작합니다. Docker Agent의 경우 `skills:` 필터도 확인합니다. Sandboxes의 경우 공유 저장소가 마운트되어 있고 스킬이 그 저장소에 추가되었거나 가져와졌는지 확인합니다.
- 링크를 따라가지 못하거나 지원 파일이 없으면 전체 스킬 디렉터리의 실제 사본으로 다시 설치합니다.
