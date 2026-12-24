<!-- 원문: https://docs.langchain.com/langsmith/coding-agents | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 코딩 에이전트의 비용과 풀 리퀘스트 모니터링하기

팀의 코딩 에이전트 비용을 추적하고, 그 지출을 코딩 에이전트가 연 GitHub 또는 GitLab 풀 리퀘스트에 연결합니다.

Claude Code, Codex, Cursor 같은 팀의 코딩 에이전트에서 트레이스를 보내 각 코딩 에이전트의 비용을 확인합니다. GitHub나 GitLab을 연결하면 각 [스레드](threads.md)가 연 풀 리퀘스트에 연결되어 풀 리퀘스트별 지출을 볼 수 있습니다. 차트에서 눈에 띄는 풀 리퀘스트나 사용자의 지출이 보이면, 그 지출에 해당하는 스레드를 열어 코딩 에이전트가 무엇을 했는지 확인하세요.

!!! note

    Coding agent 유형은 [베타](https://docs.langchain.com/langsmith/release-stages)입니다.

## 설정하기

풀 리퀘스트 연결과 에이전트 Overview의 코딩 차트는 Coding 유형의 에이전트에만 나타납니다.

### Coding 유형으로 에이전트 만들기

공식 LangSmith 플러그인으로 아직 존재하지 않는 에이전트 ID에 트레이스를 보내면 LangSmith가 에이전트를 만들고 유형을 **Coding**으로 설정합니다. [코딩 에이전트 메타데이터 계약](coding-agent-metadata-contract.md)을 따르는 통합도 똑같이 동작합니다.

유형을 직접 설정하려면 [에이전트를 만들 때](create-an-agent.md) **Agent type**을 **Coding**으로 설정하세요.

기존 에이전트의 유형을 바꾸려면 워크스페이스 설정을 관리하는 권한이 필요합니다. 바꾸려면 에이전트 Overview에서 **Agent settings** 아이콘을 클릭하고 **Change agent type**을 선택합니다.

### 에이전트로 트레이스 보내기

팀이 사용하는 각 코딩 에이전트의 추적을 설정하고 트레이스를 Coding 유형의 LangSmith 에이전트로 보냅니다. 각 안내에서 그 에이전트로 트레이스를 보내는 방법을 보여 줍니다.

모든 코딩 에이전트의 트레이스를 하나의 LangSmith 에이전트로 보낼 수 있습니다. 그러면 모든 코딩 에이전트에 같은 [평가자](evaluators.md)를 실행하고 하니스(Claude Code 같은 코딩 에이전트)별로 비교할 수 있습니다.

| 코딩 에이전트 | 추적 설정 |
|---|---|
| Claude Code | [플러그인 설치하기](trace-claude-code.md#install-the-plugin) |
| OpenAI Codex | [플러그인 설치하기](https://docs.langchain.com/langsmith/trace-with-codex#install-the-plugin) |
| Cursor | [플러그인 설치하기](https://docs.langchain.com/langsmith/trace-with-cursor#install-the-plugin) |
| Devin | [플러그인 설치하기](https://docs.langchain.com/langsmith/trace-with-devin#install-the-plugin) |
| GitHub Copilot | [추적 설정하기](https://docs.langchain.com/langsmith/trace-with-vscode-copilot#configure-tracing) |
| Deep Agents Code | [LangSmith로 추적하기](https://docs.langchain.com/oss/python/deepagents/code/quickstart#trace-with-langsmith) |

모든 엔지니어의 세션을 추적하려면 관리자가 모바일 기기 관리(MDM) 도구로 Claude Code, Codex, Cursor 플러그인을 설치하고 트레이스를 보낼 에이전트와 워크스페이스를 고정할 수 있습니다. 관리 파일과 고정할 수 있는 설정은 [Claude Code](trace-claude-code.md#lock-settings), [Codex](https://docs.langchain.com/langsmith/trace-with-codex#lock-settings), [Cursor](https://docs.langchain.com/langsmith/trace-with-cursor#lock-settings)의 설정 고정 안내를 참고하세요.

### GitHub 또는 GitLab 연결하기

풀 리퀘스트 추적은 [LangSmith Engine](https://docs.langchain.com/langsmith/engine)과 같은 GitHub 및 GitLab 연결을 사용합니다. 계정을 연결하려면 에이전트의 모든 환경을 업데이트할 권한이 필요합니다. 제공자마다 추가 요구 사항이 있습니다.

- **GitHub**: GitHub App을 처음 설치하려면 저장소에 설치할 권한이 필요하며, GitHub 조직에서 관리자 승인을 요구할 수 있습니다. 이미 저장소를 Engine에 연결했다면 그 설치가 연결 대화 상자에 나타나며, GitHub를 다시 인가하지 않고 연결할 수 있습니다.
- **GitLab**: 워크스페이스 관리자가 워크스페이스 설정에서 계정을 연결합니다.

자세한 내용은 [Engine에 저장소 연결하기](https://docs.langchain.com/langsmith/engine-repositories)를 참고하세요.

BYOC와 셀프 호스팅 LangSmith에서 GitHub 연결은 LangSmith가 소유한 App이 아니라 관리자가 설치용으로 등록한 Engine GitHub App을 사용합니다. 코딩 에이전트에 GitHub를 연결하기 전에 그 App을 설정하세요. [셀프 호스팅 및 BYOC에서 Engine용 GitHub 설정하기](https://docs.langchain.com/langsmith/engine-self-hosted-github)를 참고하세요.

에이전트 Overview에서 **Track pull requests**를 클릭하고 GitHub 또는 GitLab 계정을 연결합니다. 워크스페이스의 다른 에이전트에 이미 연결된 설치를 재사용할 수 있습니다.

LangSmith는 GitHub나 GitLab이 열기, 업데이트, 병합 같은 풀 리퀘스트 활동을 보고할 때 풀 리퀘스트를 연결합니다. 트레이스의 Git 메타데이터에 풀 리퀘스트의 저장소와 소스 브랜치가 기록된 스레드를 연결합니다. 연결하기 전에 병합된 풀 리퀘스트는 나타나지 않습니다. 병합까지 걸린 시간, 병합된 풀 리퀘스트당 비용, 풀 리퀘스트 카드는 개발자가 풀 리퀘스트를 열고 병합하면서 채워집니다.

풀 리퀘스트에 스레드가 표시되지 않으면 트레이스에 저장소와 브랜치가 기록되는지 확인하세요.

- **GitHub Copilot**: 열린 폴더에 Git 원격이 있으면 기록합니다.
- **Deep Agents Code**: [Git 트레이스 귀속을 끄지](https://docs.langchain.com/oss/python/deepagents/code/config-file#disable-git-trace-attribution) 않는 한 기록합니다.

## 에이전트 Overview 읽기

맨 위의 요약 카드는 각 지표를 이전 기간과 비교합니다.

- **항상 표시**: **LLM cost**, **Threads**, **Turns / thread**.
- **GitHub나 GitLab을 연결하기 전**: **Tokens**와 **Cost / 1M tokens**.
- **연결한 후**: **Cost / merged PR**, **Cache rate**, 병합률도 표시하는 **Time to merge**. 이들이 **Tokens**와 **Cost / 1M tokens**를 대체합니다.

카드를 선택하면 시간에 따른 지표가 차트로 표시됩니다. 풀 리퀘스트 상태, 사용자, 사용자 그룹, Git 사용자, 저장소, 하니스, 제공자, 모델, 메타데이터 키 같은 차원으로 차트를 그룹화할 수 있습니다. 막대나 카테고리를 클릭하면 해당 스레드의 필터링된 보기가 열립니다.

요약 아래에 Overview는 다음 카드를 표시합니다.

- **Work type**: 요청하는 작업의 종류(기능, 버그 수정, 리팩터링, 조사, 리뷰, 주제 외)별 스레드입니다. 이 카드에는 사전 구성된 Coding Work Type 평가자가 필요하며, 카드에서 설정 과정을 안내합니다.
- **Skill usage**: 코딩 에이전트가 어떤 스킬을 호출하는지 보여 줍니다.
- **Cost per PR by state**: 열린, 닫힌, 병합된 풀 리퀘스트의 평균 비용입니다.
- **Top PRs by cost**: 시간 범위에서 비용이 가장 많이 든 풀 리퀘스트와 각각의 상태, 작성자, 스레드, 턴, 비용입니다. 각 행은 풀 리퀘스트로 연결됩니다.
- **Cost by conversation length**: 턴 수로 그룹화한 스레드와 총비용, 스레드당 및 턴당 평균 비용입니다.

## 사용 예

### 비용이 많이 드는 풀 리퀘스트 찾기

**Top PRs by cost**를 사용해 비용이 가장 많이 든 풀 리퀘스트를 찾습니다. 풀 리퀘스트의 스레드를 열어 사용한 모델과 사용자를 확인하세요.

### 스레드를 짧게 했을 때의 효과 확인하기

새 턴마다 지금까지의 대화를 보내므로 긴 스레드는 턴당 비용이 더 높습니다. 엔지니어에게 새 스레드를 더 자주 시작하도록 요청했다면 **Cost by conversation length**를 사용해 긴 스레드가 줄어드는지 확인하세요.

### 모델 비교하기

팀이 모델을 바꿀 때 시간에 따른 비용을 모델별로 그룹화해 전후의 지출을 비교합니다. 같은 시간 범위에서 **Time to merge** 카드의 병합률을 확인해 풀 리퀘스트가 여전히 병합되는지 살펴보세요.

## 함께 보기

- [Claude Code 세션 추적하기](trace-claude-code.md)
- [OpenAI Codex 추적하기](https://docs.langchain.com/langsmith/trace-with-codex)
- [Cursor 추적하기](https://docs.langchain.com/langsmith/trace-with-cursor)
- [Devin 세션 추적하기](https://docs.langchain.com/langsmith/trace-with-devin)
- [GitHub Copilot 추적하기](https://docs.langchain.com/langsmith/trace-with-vscode-copilot)
- [Deep Agents Code 추적하기](https://docs.langchain.com/oss/python/deepagents/code/quickstart#trace-with-langsmith)
- [LLM Gateway를 통해 코딩 에이전트 라우팅하기](https://docs.langchain.com/langsmith/llm-gateway-coding-agents)
- [코딩 에이전트 메타데이터 계약](coding-agent-metadata-contract.md)
- [비용 추적](cost-tracking.md)
