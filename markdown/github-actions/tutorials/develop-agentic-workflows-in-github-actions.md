<!-- 원문: https://docs.github.com/en/actions/tutorials/develop-agentic-workflows-in-github-actions | GitHub Actions  | 라이선스: CC BY 4.0 | 번역 상태: 완료 -->

# GitHub Actions에서 에이전트 워크플로 개발하기

GitHub Agentic Workflows를 사용해 마크다운 지침을 타사 코딩 에이전트가 구동하는 자동화로 전환하세요.

## 소개

GitHub Agentic Workflows를 사용하면 마크다운으로 리포지토리 자동화를 정의하고 이를 실행할 AI 코딩 에이전트를 선택할 수 있습니다. `gh aw` 확장은 각 에이전트 워크플로를 GitHub Actions 워크플로로 컴파일합니다.

작성, 디버깅, 최적화를 비롯한 전체 워크플로 수명 주기 자체도 에이전트 방식입니다. 원하는 내용을 자연어로 설명하면 코딩 에이전트가 워크플로를 만들고, 다듬고, 문제를 해결해 줍니다.

이 튜토리얼에서는 코딩 에이전트를 사용해 변경 사항이 적절하게 테스트되었는지 확인하는 자동화된 풀 리퀘스트 검토자를 만듭니다.

## 사전 요구 사항

시작하기 전에 다음이 있는지 확인하세요.

- GitHub Actions가 활성화되어 있고 쓰기 권한이 있는 리포지토리
- 설치 및 인증된 GitHub CLI 버전 2.0.0 이상
- Claude Code, OpenAI Codex, Google Gemini CLI 또는 Copilot CLI 같은 지원되는 코딩 에이전트에 대한 접근 권한과 필요한 자격 증명

GitHub CLI를 인증하려면 다음을 실행하세요.

```shell
gh auth login --scopes repo,workflow
```

## `gh aw` 확장 설치하기

GitHub CLI용 GitHub Agentic Workflows 확장을 설치하세요.

```shell
gh extension install github/gh-aw
```

## 에이전트 선택 및 인증 구성하기

워크플로에 가장 적합한 에이전트 CLI를 선택하세요. Claude Code, OpenAI Codex, Google Gemini CLI, Copilot CLI는 모두 GitHub Agentic Workflows를 실행할 수 있습니다.

이 문서에서는 에이전트의 자격 증명을 리포지토리 시크릿으로 추가하는 간단한 설정을 안내합니다. Claude Code, OpenAI Codex 또는 Google Gemini CLI를 사용하는 경우 에이전트의 API 키를 리포지토리 시크릿으로 저장하세요.

| 에이전트 CLI | `engine` 값 | 리포지토리 시크릿 |
| --- | --- | --- |
| Claude Code | `claude` | Anthropic API 키가 포함된 `ANTHROPIC_API_KEY` |
| OpenAI Codex | `codex` | OpenAI API 키가 포함된 `OPENAI_API_KEY` |
| Google Gemini CLI | `gemini` | Google AI Studio API 키가 포함된 `GEMINI_API_KEY` |
| Copilot CLI(기본값) | `copilot` | 조직 리포지토리에는 시크릿이 필요하지 않습니다(아래 참고). 개인 리포지토리의 경우 **Copilot Requests**가 **Read**로 설정된 세분화된 개인용 액세스 토큰이 포함된 `COPILOT_GITHUB_TOKEN`이 필요합니다. |

Pi(실험적) 같은 다른 엔진도 지원됩니다. 전체 목록은 [GitHub Agentic Workflows 인증 참조](https://github.github.com/gh-aw/reference/auth/?utm_source=agentic-workflow-actions-docs-linking-gh-aw-auth-reference&utm_medium=docs&utm_campaign=universe-2026)를 참고하세요.

### GitHub Copilot의 조직 청구

조직 소유 리포지토리에서 GitHub Copilot을 사용하는 경우 개인용 액세스 토큰 대신 GitHub Actions에 기본 제공되는 `GITHUB_TOKEN`을 사용할 수 있습니다. 워크플로 프런트매터의 `permissions`에 `copilot-requests: write`를 추가하면 별도의 시크릿이 필요하지 않습니다. 설정 단계는 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows#using-the-built-in-github_token)를 참고하세요.

### GitHub UI에서 시크릿 저장하기

Claude Code, OpenAI Codex, Google Gemini CLI 또는 GitHub Copilot 개인 리포지토리에 대한 시크릿을 추가하려면 다음을 수행하세요.

1. GitHub에서 리포지토리로 이동합니다.
1. 리포지토리 이름 아래에서 **Settings**를 클릭합니다.
1. 사이드바에서 **Secrets and variables**를 클릭한 다음 **Actions**를 클릭합니다.
1. **New repository secret**을 클릭합니다.
1. **Name** 필드에 위 표의 시크릿 이름을 입력합니다.
1. **Secret** 필드에 값을 입력합니다.
1. **Add secret**을 클릭합니다.

## 워크플로 만들기

코딩 에이전트를 사용해 자연어 설명에서 워크플로를 만드세요.

1. 리포지토리 루트에서 에이전트 방식 작성을 위해 리포지토리를 초기화합니다. 이렇게 하면 코딩 에이전트가 워크플로를 만들고 편집하는 데 도움이 되는 스킬과 지침이 추가됩니다.

    ```shell
    gh aw init
    ```

1. 리포지토리의 컨텍스트에서 코딩 에이전트 세션을 시작합니다. 예를 들어 Claude Code, OpenAI Codex, Google Gemini CLI, Copilot CLI 또는 VS Code 에이전트 모드를 사용합니다.
1. `agentic-workflows` 스킬을 사용하고 원하는 워크플로를 설명합니다.

    ```text
    /agentic-workflows create a pr reviewer that ensure the changes are tested.
    ```

    에이전트는 `.github/workflows/`에 워크플로 마크다운 파일을 만들고, 해당하는 `.lock.yml` GitHub Actions 워크플로 파일을 컴파일한 다음, 두 파일을 검토하고 커밋하도록 요청합니다.

1. 생성된 워크플로를 검토한 다음 에이전트에게 파일을 커밋하고 푸시하도록 요청합니다.

!!! tip "Tip"

    워크플로가 실행된 후 같은 에이전트 방식 접근법을 사용해 워크플로를 업데이트하고 개선할 수 있습니다. 검토 기준을 다듬거나, 검사를 더 추가하거나, 실패한 실행을 디버그하도록 모두 자연어로 에이전트에게 요청하세요. 나중에 워크플로 프런트매터를 편집하는 경우 변경 사항을 커밋하기 전에 `gh aw compile`을 실행하세요.

## 워크플로 실행하기

생성된 워크플로는 풀 리퀘스트에서 자동으로 트리거되므로 다음에 리포지토리에서 풀 리퀘스트를 열거나 업데이트할 때 실행됩니다.

1. 리포지토리에서 풀 리퀘스트를 엽니다.
1. GitHub에서 리포지토리로 이동하고 **Actions** 탭을 클릭합니다.
1. 왼쪽 사이드바에서 에이전트가 만든 워크플로를 선택합니다.
1. 실행이 완료되면 워크플로는 변경 사항에 충분한 테스트가 포함되어 있는지 기록한 풀 리퀘스트 검토를 남깁니다.

## 다음 단계

- 주간 이슈 활동 보고서를 생성하는 워크플로를 만들려면 [GitHub Agentic Workflows 만들기](https://docs.github.com/en/copilot/how-tos/github-agentic-workflows/creating-github-agentic-workflows)를 참고하세요.
- 고급 엔진 구성, 안전한 출력, 더 많은 워크플로 예는 [GitHub Agentic Workflows 문서 사이트](https://github.github.com/gh-aw/?utm_source=linking-agentic-workflows-actions-docs-gh-aw-repo&utm_medium=docs&utm_campaign=universe-2026)를 참고하세요.
